"""Montagem local por take. Só usa arquivos de mídia, nunca executa o conteúdo do plano."""
import hashlib
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import sys
import tempfile
import time

FPS = 30
VERSAO = 'rodolfi/timeline-1'


def exigir(ok, msg):
    if not ok:
        raise ValueError(msg)


def arquivo(p, limite=2**31):
    s = p.lstat()
    exigir(p.resolve() == p and stat.S_ISREG(s.st_mode) and s.st_nlink == 1
           and 0 < s.st_size <= limite, 'Arquivo ausente, inválido ou vinculado.')
    return p


def pasta(p):
    p.mkdir(exist_ok=True)
    exigir(p.resolve() == p and p.is_dir(), 'Pasta vinculada.')
    return p


def ler(p):
    return json.loads(arquivo(p, 1024**2).read_text(encoding='utf-8-sig'))


def salvar(p, valor):
    with tempfile.NamedTemporaryFile('w', dir=p.parent, encoding='utf8', delete=False) as f:
        json.dump(valor, f, ensure_ascii=False, allow_nan=False, indent=2)
    os.replace(f.name, p)


def sha(p):
    with arquivo(p).open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def rodar(*args):
    r = subprocess.run(args, capture_output=True, timeout=300, encoding='utf8',
                       errors='replace', creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
    exigir(not r.returncode, 'Não foi possível processar a mídia. Confira a codificação.')
    return r.stdout, r.stderr


def entrada(p):
    return ['-protocol_whitelist', 'file', '-f', 'mov', '-threads', '2', '-i', str(arquivo(p))]


def info(p):
    out, _ = rodar('ffprobe', '-v', 'error', '-protocol_whitelist', 'file', '-f', 'mov',
                   '-show_entries', 'stream=codec_type,width,height,nb_frames,duration',
                   '-of', 'json', str(arquivo(p)))
    return json.loads(out)['streams']


def plano(raiz, segundos, proporcao):
    dados = ler(raiz/'Timeline.json')
    exigir(dados.get('schema') == VERSAO, 'Confira a versão da timeline.')
    takes = dados.get('takes')
    exigir(isinstance(takes, list) and 1 <= len(takes) <= 80, 'Use de 1 a 80 takes.')
    w, h = dados.get('largura'), dados.get('altura')
    a, b = map(int, proporcao.split(':'))
    exigir(all(type(x) is int and 320 <= x <= 4096 and x % 2 == 0 for x in (w, h))
           and w*b == h*a, 'Resolução incompatível com o pedido.')
    fim, ids, lista = 0, set(), []
    for i, t in enumerate(takes, 1):
        chave, novo, corte = t.get('id'), t.get('fim'), t.get('corte', 0)
        exigir(isinstance(chave, str) and re.fullmatch('[a-z0-9_-]{1,40}', chave)
               and chave not in ids, f'Take {i} sem ID válido e único.')
        ids.add(chave)
        exigir(type(novo) is int and fim < novo <= segundos*FPS
               and type(corte) is int and 0 <= corte <= 36000, f'Confira o tempo do take {i}.')
        lista.append(dict(id=chave, inicio=fim, fim=novo, corte=corte))
        fim = novo
    exigir(fim == segundos*FPS, 'A timeline não cobre a duração pedida.')
    return w, h, lista, dados.get('efeitos') is True


def normalizar(raiz, cache, tmp, t, w, h):
    origem = raiz/'Takes'/(t['id']+'.mp4')
    n = t['fim']-t['inicio']
    inicio = t['corte']
    chave = hashlib.sha256(json.dumps([VERSAO, FPS, w, h, inicio, n, sha(origem)]).encode()).hexdigest()
    destino, selo = cache/(chave+'.mp4'), cache/(chave+'.json')
    if destino.exists() and selo.exists():
        try:
            if ler(selo)['sha256'] == sha(destino):
                return destino, True
        except (OSError, ValueError, KeyError, TypeError):
            pass
    filtro = (f'fps={FPS},trim=start_frame={inicio}:end_frame={inicio+n},setpts=PTS-STARTPTS,'
              f'scale={w}:{h}:force_original_aspect_ratio=decrease:force_divisible_by=2,'
              f'pad={w}:{h}:(ow-iw)/2:(oh-ih)/2,setsar=1,format=yuv420p')
    saida = tmp/'take.mp4'
    rodar('ffmpeg', '-nostdin', '-v', 'error', '-xerror', *entrada(origem), '-map', '0:v:0',
          '-an', '-vf', filtro, '-c:v', 'libx264', '-threads', '2', '-preset', 'veryfast',
          '-crf', '16', '-bf', '0', '-video_track_timescale', '30000', str(saida))
    streams = info(saida)
    exigir(streams and int(streams[0].get('nb_frames', 0)) == n, 'Faltam quadros no take.')
    os.replace(saida, destino)
    salvar(selo, {'sha256': sha(destino)})
    return destino, False


def montar(raiz, segundos, proporcao, destino):
    inicio = time.monotonic()
    w, h, takes, efeitos = plano(raiz, segundos, proporcao)
    cache = pasta(raiz/'CacheTakes')
    pasta(raiz/'Takes')
    arquivos = []
    with tempfile.TemporaryDirectory(dir=cache) as td:
        tmp = Path(td)
        for i, t in enumerate(takes, 1):
            try:
                p, hit = normalizar(raiz, cache, tmp, t, w, h)
            except (OSError, ValueError, subprocess.TimeoutExpired) as e:
                salvar(raiz/'Revisao.json', {'corrigir': [t['id']], 'take': i,
                       'acao': 'Revise o MP4, o corte e a quantidade de quadros deste take e remonte.'})
                raise ValueError(f'Corrija o take {i} e remonte.') from e
            t['reutilizado'] = hit
            arquivos.append(p)
        # ffconcat recebe somente nomes hexadecimais produzidos pelo próprio motor.
        with tempfile.NamedTemporaryFile('w', suffix='.txt', dir=cache, delete=False) as f:
            for p in arquivos:
                f.write('file '+p.name+'\n')
        try:
            args = ['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-protocol_whitelist',
                    'file', '-format_whitelist', 'concat,mov', '-f', 'concat', '-safe', '1', '-i', f.name]
            if efeitos:
                args += ['-protocol_whitelist', 'file', '-f', 'wav', '-i', str(arquivo(raiz/'Efeitos.wav')),
                         '-map', '1:a:0', '-af', 'apad,alimiter=limit=0.95:latency=1',
                         '-c:a', 'aac', '-b:a', '160k']
            final = tmp/'montagem.mp4'
            rodar(*args, '-map', '0:v:0', '-c:v', 'copy', '-t', str(segundos),
                  '-movflags', '+faststart', str(final))
            v = next(s for s in info(final) if s['codec_type'] == 'video')
            exigir(int(v['nb_frames']) == segundos*FPS, 'Confira os quadros da montagem.')
            os.replace(final, destino)
        finally:
            os.unlink(f.name)
    return {'takes': takes, 'montagemMs': round((time.monotonic()-inicio)*1000),
            'reutilizados': sum(t['reutilizado'] for t in takes)}


def legendas(p, segundos):
    texto = arquivo(p, 1000000).read_text(encoding='utf-8-sig').strip()
    def tempo(x):
        h, m, s, ms = map(int, re.split('[:,.]', x))
        exigir(m < 60 and s < 60, 'Tempo de legenda inválido.')
        return ((h*60+m)*60+s)*1000+ms
    anterior = -1
    for trecho in re.split(r'\n[ \t]*\n+', texto):
        linhas = trecho.strip().splitlines()
        if linhas and linhas[0].strip().isdigit():
            linhas.pop(0)
        exigir(len(linhas) >= 2, 'Falta texto na legenda.')
        padrao = r'(\d{2}:\d{2}:\d{2}[,.]\d{3})'
        par = re.match(padrao+r'\s*-->\s*'+padrao+r'(?:\s|$)', linhas[0].strip())
        exigir(par, 'Confira os tempos das legendas.')
        a, b = map(tempo, par.groups())
        exigir(anterior <= a < b <= segundos*1000+40, 'Legenda fora da ordem ou da duração.')
        anterior = a


def revisar(video, segundos, relatorio, voz=False):
    inicio = time.monotonic()
    filtros = 'scale=240:-2,blackdetect=d=0.5:pic_th=0.99,freezedetect=n=-55dB:d=2'
    args = ['ffmpeg', '-nostdin', '-hide_banner', '-nostats', '-xerror', *entrada(video),
            '-map', '0:v:0', '-vf', filtros]
    if voz:
        args += ['-map', '0:a:0', '-af', 'volumedetect']
    else:
        args += ['-map', '0:a?']
    _, log = rodar(*args, '-f', 'null', '-')
    if voz:
        pico = re.search(r'max_volume:\s*(-?[\d.]+)', log)
        exigir(pico and float(pico[1]) > -60, 'Áudio da narração ausente ou silencioso.')
    alertas = []
    for tipo, padrao in [('preto', r'black_start:([\d.]+) black_end:([\d.]+)'),
                         ('imovel', r'freeze_start: ([\d.]+)')]:
        for match in re.finditer(padrao, log):
            a = float(match[1])
            if tipo == 'preto':
                b = float(match[2])
            else:
                fim = re.search(r'freeze_end: ([\d.]+)', log[match.end():])
                b = float(fim[1]) if fim else segundos
            ids = [t['id'] for t in relatorio['takes'] if t['inicio'] < b*FPS and t['fim'] > a*FPS]
            alertas.append(dict(tipo=tipo, inicio=a, fim=b, takes=ids))
    relatorio.update(alertas=alertas, revisaoMs=round((time.monotonic()-inicio)*1000))
    return relatorio


def executar():
    raiz = Path.cwd().resolve()
    ctx = ler(raiz/'Contexto.json')
    segundos = ctx['duracao']
    exigir(type(segundos) is int and 3 <= segundos <= 120, 'Duração inválida.')
    destino = pasta(raiz/'Entrega')/'Final.mp4'
    r = montar(raiz, segundos, ctx['proporcao'], destino)
    revisar(destino, segundos, r)
    salvar(raiz/'Revisao.json', r)
    if ctx.get('legendas'):
        legendas(destino.with_name('Legendas.srt'), segundos)
    print(json.dumps(r, ensure_ascii=False))


if __name__ == '__main__':
    try:
        executar()
    except Exception as e:
        sys.exit(str(e))
