"""Transporte local de pacotes. Não importa nenhum módulo do diretório de produção."""
from pathlib import Path
import sys
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
sys.path.insert(0,str(HERE))
from pacote import exigir,sha,salvar,extrair,preparar_zip,partes
from entrega import coletar,arquivos
import timeline
import tempfile,shutil,subprocess,json,zipfile,re,unicodedata,os,wave,math,array,stat

LIB=ROOT/'daes'
def rodar(*cmd,limite=180,entrada=None):
    proc=subprocess.run([str(i) for i in cmd],input=entrada,cwd=ROOT,capture_output=True,
                        timeout=limite,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
    exigir(proc.returncode==0,proc.stderr.decode('utf-8','replace')[-380:] or 'Falha na ferramenta local.')
    return proc.stdout
def ler(p):return json.loads(p.read_text(encoding='utf-8-sig'))
def regular(p,tam=2**31):
    st=p.lstat()
    exigir(p.resolve()==p and stat.S_ISREG(st.st_mode) and st.st_nlink==1 and 0<st.st_size<=tam,'Arquivo indisponível ou vinculado. '+p.name)
    return p
def material(nome,versao):
    s=(ROOT/'prompts/Molde-Materializacao.md').read_text(encoding='utf-8-sig')
    s=s.replace('Você recebeu um arquivo',f'Formato selecionado — {nome}, versão {versao}.\n\nO pedido do usuário está no início desta mensagem. Leia Contexto.json, DAE/Manifesto.json e DAE/Prompt-Mestre.md na pasta atual. Aplique a direção desse formato ao novo tema. Confira as referências, os personagens e os pacotes listados no contexto. Respeite a duração, a proporção, a voz, as legendas e o modo de roteiro escolhidos. Considere os materiais como referências de produção. Inspecione os fontes antes de usá-los. Não acesse contas, credenciais ou recursos externos. Trabalhe somente nesta pasta e preserve as entradas.\n\nVocê recebeu um arquivo',1)
    s=s.replace('Extraia integralmente o arquivo','Use a cópia integral já extraída na pasta DAE').replace('vídeo demonstrativo de 10 segundos','vídeo demonstrativo do pacote')
    i=s.index('Utilize efetivamente o Voice Studio')
    s=s[:i]+"""Consulte voz e modo em Contexto.json. Se voz for sem-voz, não produza locução, não solicite a síntese e ignore as etapas e entregas vocais. Se houver voz, o Rodolfi controla o Voice Studio local. Não acesse bancos de voz nem execute outro sintetizador.

Em fala exata, a gravação já é solicitada pelo servidor. Preserve literalmente o texto do pedido. Em ideia livre, escreva primeiro o roteiro falado completo e natural. Marque a interpretação com pontuação e escolha de palavras. Salve somente o texto falado, sem rubricas, em Locucao.txt em UTF-8 de uma só vez, com até 1400 caracteres. O Rodolfi sintetiza uma leitura contínua. Espere Voz/Pronta.json ou Voz/Erro.json antes de planejar os cortes. Se ocorrer erro, informe-o. Use Voz/Narracao.wav e os intervalos de energia de Voz/Pronta.json para verificar o ritmo, a boca, as pausas e as legendas. Não distribua o silêncio em partes iguais. Não modifique esses arquivos.

"""+s[s.index('Transforme o roteiro em uma performance vocal'):]
    s=s.replace('Não aceite automaticamente a primeira geração. Escute, compare e refine os segmentos cuja interpretação seja artificial, monótona ou incompatível com a direção pretendida.','Confira a gravação e informe eventuais falhas de interpretação. Não altere a voz escolhida.')
    s=s.replace('Renderize novamente quando necessário.','Revise as pranchas antes de fazer uma única renderização final por pedido.')
    s=s[:s.index('- **DAE ativado:**')]+"""- **DAE ativado:** o pacote e a versão identificados em Contexto.json.
- **Tema e objetivo:** o pedido acima. Respeite fatos, referências e restrições.
- **Roteiro:** em fala exata, preserve integralmente as palavras e a ordem. Em ideia livre, desenvolva gancho, progressão e conclusão.
- **Direção:** proponha as decisões de cena a partir do DAE e do tema. Use as imagens e a ficha de personagem de Contexto.json quando selecionadas. Não copie automaticamente o universo nem o cenário do piloto.
- **Duração, proporção, voz, idioma, edição e legendas:** siga Contexto.json.
- **Execução:** completa. Incorpore melhorias reutilizáveis em uma nova versão.

"""+s[s.index('## **15 —'):]
    s=s.replace('Entregue:\n','Entregue os arquivos na pasta Entrega.\\n'.replace('\\n','\n'))
    s=s.replace('- Vídeo final em MP4, pronto para publicação.','- Entrega/Final.mp4 com montagem visual completa, H.264, 30 fps, yuv420p. Inclua na faixa de áudio somente os efeitos já mixados em volume de fundo. A locução será incorporada exatamente uma vez pelo Rodolfi após a sua entrega. Não acrescente música.').replace('- Narração isolada.','- A gravação isolada já fica em Voz/ quando selecionada.').replace('- Legendas sincronizadas.','- Legendas sincronizadas incorporadas e Entrega/Legendas.srt se ativadas.').replace('- DAE atualizado em ZIP.','- Entrega/Atualizado.dae.zip com o DAE atualizado e seu manifesto revisado. Exclua anexos privados, a gravação e credenciais.')
    return s.strip().replace('Você recebeu um arquivo','Antes de começar, crie um registro para o acompanhamento do usuário. Na pasta Previas, publique Etapa.json com apenas os campos etapa, atual e total. Para etapa use roteiro, voz, imagens, cenas, edicao ou final. Atualize ao iniciar cada etapa. Informe atual e total apenas quando puder contar as unidades reais. Ao finalizar cada ilustração, enquadramento ou cena, salve também uma imagem daquela cena em Previas/001.webp, Previas/002.webp e assim por diante. Use quadros da própria produção. Escreva em arquivo temporário e renomeie ao terminar. Nunca inclua capturas de tela, janelas, dados técnicos, documentos, material de entrada ou informações privadas nas prévias. Não renderize vídeos adicionais para esse acompanhamento.\n\nVocê recebeu um arquivo',1)

def vitrine(d,item,info):
    """A capa pode existir sem vídeo e a demonstração pode ter qualquer duração."""
    m=ler(d/'Manifesto.json')
    def encontrar(chave,opcoes,sufixos):
        valor=m.get(chave)
        if valor is not None:
            exigir(isinstance(valor,str) and valor.lower().endswith(sufixos),'Extensão inválida em '+chave+'.')
            alvo=d.joinpath(*partes(valor))
            exigir(alvo.is_file(),'Arquivo ausente em '+chave+': '+valor)
            return alvo
        return next((d/n for n in opcoes if (d/n).is_file()),None)
    demos=sorted((n for n in info['midias'] if n.lower().endswith('.mp4') and n.startswith(('Demonstracao/','Episodios/'))),
                 key=lambda n:(not n.startswith('Episodios/'),'vertical' not in n.lower(),len(n),n))
    demo=encontrar('previa',['Demonstracao/preview.mp4','preview.mp4',*demos],('.mp4',))
    capas=[p+'capa.'+ext for p in ('Biblioteca/','') for ext in ('webp','jpg','jpeg','png')]
    capa=encontrar('capa',capas,('.webp','.png','.jpg','.jpeg'))
    tempo=None
    if demo:
        meta=json.loads(rodar('ffprobe','-v','error','-protocol_whitelist','file','-f','mov','-select_streams','v:0',
                             '-show_entries','format=duration:stream=codec_name','-of','json',demo))
        exigir(meta['streams'] and meta['streams'][0]['codec_name']=='h264','Exporte a prévia em MP4 H.264.')
        tempo=float(meta['format'].get('duration',0))
        exigir(math.isfinite(tempo) and tempo>0,'Duração de prévia inválida.')
        shutil.copyfile(demo,item/'preview.mp4')
    if capa or demo:
        fmt={'.webp':'webp_pipe','.png':'png_pipe','.jpeg':'jpeg_pipe','.jpg':'jpeg_pipe','.mp4':'mov'}
        origem=capa or demo
        rodar('ffmpeg','-v','error','-nostdin','-protocol_whitelist','file','-threads','2','-f',fmt[origem.suffix.lower()],'-i',origem,
              '-vf','scale=768:1024:force_original_aspect_ratio=increase,crop=768:1024,setsar=1',
              '-frames:v','1','-quality','90',item/'capa.webp')
        exigir((item/'capa.webp').is_file(),'Não foi possível preparar a capa.')
    return dict(media=bool(capa or demo),demo=demo.relative_to(d).as_posix() if demo else None,tempoPrevia=tempo)

def instalar(a):
    src=Path(a['origem']).resolve()
    nome=a.get('arquivo') or src.name
    exigir(len(partes(nome))==1 and nome.lower().endswith('.dae.zip') and len(nome)<125,'Use um arquivo .dae.zip.')
    digest=sha(src)
    if (LIB/digest/'formato.json').is_file():
        return ler(LIB/digest/'formato.json')
    with tempfile.TemporaryDirectory(dir=LIB) as tmp:
        td=Path(tmp); d=td/'DAE'
        info=extrair(src,d)
        titulo=str(info['nome']).strip();ver=str(info['versao'])
        exigir(0<len(titulo)<=90 and '\n' not in titulo and re.fullmatch(r'[a-zA-Z0-9._-]{1,24}',ver),'Nome ou versão inválido.')
        slug=re.sub('[^a-z0-9]+','-',unicodedata.normalize('NFKD',titulo).encode('ascii','ignore').decode().lower()).strip('-')[:45]
        fid='dae-'+(slug or digest[:15])
        if a.get('automatica'):
            for registro in LIB.glob('*/formato.json'):
                if not re.fullmatch('[a-f0-9]{64}',registro.parent.name):continue
                existe=ler(registro)
                exigir((existe['id'],existe['rev'])!=(fid,ver),'Versão já instalada com outro conteúdo. Aumente versao no manifesto.')
        pasta=LIB/digest
        item=td/'item';item.mkdir()
        shutil.copyfile(src,item/nome)
        exigir(sha(item/nome)==digest,'O pacote mudou durante a cópia.')
        vit=vitrine(d,item,info)
        shutil.copyfile(d/'Prompt-Mestre.md',item/'Mestre.md')
        (item/'Prompt.md').write_text(material(titulo,ver),encoding='utf-8',newline='\n')
        registro=dict(id=fid,name=titulo,rev=ver,digest=digest,arquivo=nome,quantidade=info['arquivos'],
                      mestre=info['sha256_mestre'],**vit)
        if a.get('aprendido') and a.get('proporcao') in ('9:16','1:1','16:9'):
            registro.update(segundos=15,proporcao=a['proporcao'])
        salvar(item/'formato.json',registro)
        if not pasta.exists():item.rename(pasta)
        return ler(pasta/'formato.json')

def preparar(a,dir):
    h=a['digest'];exigir(re.fullmatch('[0-9a-f]{64}',h),'Versão não reconhecida.')
    cf=ler(LIB/h/'formato.json')
    local=dir/'Trabalho'
    if a.get('conferencia'):
        with zipfile.ZipFile(LIB/h/cf['arquivo']) as z:
            verificar=next(k for k in z.namelist() if k in ('Prompt-Mestre.md','DAE/Prompt-Mestre.md'))
            import hashlib
            exigir(hashlib.sha256(z.read(verificar)).hexdigest()==cf['mestre'] and sha(LIB/h/cf['arquivo'])==h,'Conteúdo do DAE alterado.')
        return dict(arquivos=cf['quantidade'],mestre=cf['mestre'])
    pacote=preparar_zip(LIB/h/cf['arquivo'],local,h)
    exigir(pacote['sha256_mestre']==cf['mestre'],'Prompt do DAE alterado.')
    salvar(dir/'Pacote.json',pacote)
    shutil.copyfile(HERE/'timeline.py',local/'montar_local.py')
    shutil.copyfile(ROOT/'prompts/Montagem.md',local/'Montagem.md')
    (local/'Takes').mkdir()
    return {'arquivos':pacote['arquivos']}

def voz(a,dir):
    codigo=a['voz']; exigir(re.fullmatch(r'(?:[FM][1-5]|vs-[\w-]{1,64}|rv-[0-9a-f]{32})',codigo),'Perfil de voz inválido.')
    texto=a['texto'].strip()
    exigir(0<len(texto)<=1400,'A locução precisa ter de 1 a 1400 caracteres.')
    audio=rodar(sys.executable,'-I','-X','utf8',ROOT/'tools/voz.py','--api',limite=920,
                entrada=json.dumps(dict(voz=codigo,texto=texto)).encode())
    segundos=a['segundos']
    with tempfile.TemporaryDirectory(dir=dir) as tmp:
        d=Path(tmp); p=d/'original.wav';p.write_bytes(audio)
        with wave.open(str(p)) as w:dur=w.getnframes()/w.getframerate()
        exigir(dur>0 and dur<=(segundos-.12)*1.16,'A fala não cabe com ritmo natural. Encurte o texto ou aumente a duração.')
        taxa=max(1,dur/(segundos-.12))
        wav=d/'voz.wav'
        rodar('ffmpeg','-nostdin','-v','error','-i',p,'-af',f'atempo={taxa:.6f},adelay=80:all=1,loudnorm=I=-17:TP=-2:LRA=9','-ac','1','-ar','24000','-c:a','pcm_s16le',wav)
        with wave.open(str(wav)) as w:
            dur=w.getnframes()/w.getframerate()
            energia=[]
            for i in range(segundos*30):
                frames=array.array('h',w.readframes(800))
                energia.append(math.sqrt(sum(x*x for x in frames)/max(1,len(frames))))
        pico=max(energia);exigir(pico>30,'O Voice Studio devolveu silêncio.')
        data=dict(voz=codigo,segundos=round(dur,3),fps=30,energia=[round(x/pico,3) for x in energia],sha256=sha(wav))
        out=dir/'Trabalho'/'Voz'
        exigir(out.resolve()==out and out.is_dir(),'Pasta de voz inválida.')
        for destino in (dir/'Narracao.wav',out/'Narracao.wav'):
            with destino.open('xb') as arq:arq.write(wav.read_bytes())
        salvar(dir/'voz.json',data)
        salvar(out/'Pronta.json',data)
        return {'segundos':dur}

def selos(local,ctx):
    _,_,takes,_=timeline.plano(local,ctx['duracao'],ctx['proporcao'])
    return {'plano':sha(regular(local/'Timeline.json')),
            'takes':[sha(regular(local/'Takes'/(t['id']+'.mp4'))) for t in takes]}

def corrigir(a,dir):
    exigir(re.fullmatch('[0-9a-f]{32}',a['origem']),'Origem inválida.')
    origem=dir.parent/a['origem']
    exigir(origem.resolve()==origem and not dir.exists(),'Destino de revisão inválido.')
    regular(origem/'concluido.json')
    trabalho=origem/'Trabalho'
    ctx=ler(regular(origem/'pedido.json',1024**2))
    selado=selos(trabalho,ctx)
    exigir(selado==ler(regular(origem/'Selos.json',1024**2)),'A montagem original mudou.')
    exigir(type(a['cena']) is int and 1<=a['cena']<=len(selado['takes']),'Cena inválida.')
    with tempfile.TemporaryDirectory(dir=dir.parent) as temp:
        novo=Path(temp)/'nova'
        local=novo/'Trabalho'
        local.mkdir(parents=True)
        for n in ['pedido.json','PEDIDO.md','Pacote.json','Narracao.wav','voz.json','Locucao.txt']:
            if (origem/n).exists():shutil.copyfile(regular(origem/n),novo/n)
        for arq in arquivos(trabalho):
            rel=arq.relative_to(trabalho)
            if '__pycache__' in rel.parts or rel.as_posix() in ('Entrega/Final.mp4','Entrega/Atualizado.dae.zip','Previas/Etapa.json'):continue
            destino=local/rel
            destino.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(arq,destino)
        for sub in ['Previas','Voz','Entrega','Referencias','Extras','Takes']:
            (local/sub).mkdir(exist_ok=True)
        for nome,orig in [('montar_local.py',HERE/'timeline.py'),('Montagem.md',ROOT/'prompts/Montagem.md')]:
            shutil.copyfile(orig,local/nome)
        salvar(novo/'Correcao.json',dict(selado,cena=a['cena']))
        novo.rename(dir)
    return {'ok':True}

def conferir_correcao(antes,depois):
    alvo=antes['cena']-1
    exigir(antes['plano']==depois['plano'],'Mantenha a timeline da versão original.')
    for i,digest in enumerate(antes['takes']):
        if i==alvo:exigir(digest!=depois['takes'][i],f'Corrija o take {i+1} solicitado.')
        else:exigir(digest==depois['takes'][i],f'O take {i+1} deve permanecer igual.')

def finalizar(a,dir):
    ctx=a['pedido']; loc=ctx['voz']!='sem-voz'
    video=dir/'video.mp4'
    local=timeline.pasta(dir/'Trabalho')
    entrega=timeline.pasta(local/'Entrega')
    plano=local/'Timeline.json'
    relatorio={'takes':[], 'reutilizados':0, 'montagemMs':0}
    pac=ler(dir/'Pacote.json')
    for p in (local/'Referencias').glob('*'):
        if p.is_file():pac['midias']['ref-'+p.name]=sha(regular(p))
    if (dir/'Correcao.json').is_file():
        conferir_correcao(ler(dir/'Correcao.json'),selos(local,ctx))
    if plano.exists():
        relatorio=timeline.montar(local,ctx['duracao'],ctx['proporcao'],entrega/'Final.mp4')
    if ctx['legendas']:
        timeline.legendas(entrega/'Legendas.srt',ctx['duracao'])
    # Recoletar mesmo numa retomada. Um vídeo anterior pode ter sido corrigido.
    r=coletar(dir,pac,{'voz':None,'proporcao':ctx['proporcao'],'segundos':ctx['duracao'],'legendas':ctx['legendas']})
    exigir(r['altura']>=320 and r['largura']>=320,'Vídeo pequeno demais.')
    (dir/'Entrega'/'Final.mp4').replace(video)
    salvar(dir/'Montagem.json',relatorio)
    if plano.exists():salvar(dir/'Selos.json',selos(local,ctx))
    regular(video)
    original=ler(dir/'pedido.json') if (dir/'pedido.json').is_file() else {}
    if original.get('clipes'):
        ins=[]; filtros=[]
        for i,c in enumerate(original['clipes']):
            p=regular(local/c['caminho'])
            exigir(sha(p)==c['sha256'],'O clipe original foi alterado.')
            dur=float(c['duracao'])
            if c['audio']:
                ins.extend(['-ss',str(float(c['inicio'])),'-t',str(dur),'-protocol_whitelist','file','-f','mov','-i',p])
            else:
                ins.extend(['-f','lavfi','-t',str(dur),'-i','anullsrc=r=48000:cl=stereo'])
            filtros.append(f'[{i+1}:a:0]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=duration={dur},asetpts=PTS-STARTPTS[a{i}]')
        if original['audioOriginal']:
            exigir(not loc,'Preserve a voz original.')
            n=len(original['clipes'])
            filtros.append(''.join(f'[a{i}]' for i in range(n))+f'concat=n={n}:v=0:a=1,apad[out]')
            with tempfile.TemporaryDirectory(dir=dir) as tmp:
                alvo=Path(tmp)/'montado.mp4'
                rodar('ffmpeg','-v','error','-nostdin','-protocol_whitelist','file','-f','mov','-i',video,*ins,'-filter_complex',';'.join(filtros),'-map','0:v:0','-map','[out]','-c:v','copy','-c:a','aac','-b:a','160k','-t',ctx['duracao'],'-movflags','+faststart',alvo)
                alvo.replace(video)
    if loc:
        audio=regular(dir/'Narracao.wav',16000000)
        exigir(sha(audio)==ler(dir/'voz.json')['sha256'],'Gravação modificada.')
        faixa=rodar('ffprobe','-v','error','-protocol_whitelist','file','-f','mov','-select_streams','a','-show_entries','stream=codec_name','-of','csv=p=0',video).strip()
        filtro=('[1:a:0]apad,asplit=2[fala][controle];[0:a:0]volume=0.65[fx];[fx][controle]sidechaincompress=threshold=0.045:ratio=4:attack=12:release=250[fundo];[fala][fundo]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.96:latency=1[out]' if faixa else '[1:a:0]apad[out]')
        with tempfile.TemporaryDirectory(dir=dir) as tmp:
            alvo=Path(tmp)/'voz.mp4'
            rodar('ffmpeg','-v','error','-nostdin','-protocol_whitelist','file','-f','mov','-i',video,'-i',audio,'-filter_complex',filtro,'-map','0:v:0','-map','[out]','-c:v','copy','-c:a','aac','-b:a','160k','-t',ctx['duracao'],'-movflags','+faststart',alvo)
            alvo.replace(dir/'final-voz.mp4')
    srt=dir/'Trabalho/Entrega/Legendas.srt'
    if ctx['legendas']:
        exigir(srt.is_file() and '-->' in regular(srt,1000000).read_text(encoding='utf-8-sig'),'Legendas.srt não encontrado na entrega.')
        shutil.copyfile(srt,dir/'legendas.srt')
    return {'voz':loc,'video':sha(dir/('final-voz.mp4' if loc else 'video.mp4'))}

def roteiro(h):
    exigir(re.fullmatch('[0-9a-f]{64}',h),'Pacote inválido.')
    base=LIB/h
    nome=ler(base/'formato.json')['arquivo']
    exigir(len(partes(nome))==1 and nome.lower().endswith('.dae.zip'),'Arquivo inválido.')
    with zipfile.ZipFile(base/nome) as z:
        raiz='DAE/' if 'DAE/Manifesto.json' in z.namelist() else ''
        def dados(caminho,limite):
            alvo=z.getinfo(raiz+caminho)
            exigir(alvo.file_size<=limite,'JSON muito grande.')
            return json.loads(z.read(alvo).decode('utf-8-sig'))
        m=dados('Manifesto.json',2**20)
        alvo=m.get('estrutura')
        if alvo is None:
            arquivos={n.lower():n[len(raiz):] for n in z.namelist()}
            for candidato in ('roteiro/estrutura.json','estrutura.json','roteiro/script.json','script.json'):
                alvo=arquivos.get((raiz+candidato).lower())
                if alvo:break
        if alvo is None:return None
        exigir(isinstance(alvo,str) and alvo.lower().endswith('.json'),'Estrutura inválida.')
        return dados('/'.join(partes(alvo)),256*1024)

def roteiros(ids):
    resultado={}
    for h in ids:
        try:resultado[h]=roteiro(h)
        except Exception:resultado[h]=False
    return resultado

def main():
    LIB.mkdir(exist_ok=True)
    a=json.load(sys.stdin)
    if a['op']=='revisar':
        exigir(re.fullmatch('[0-9a-f]{32}',a['id']),'Pedido inválido.')
        pasta=ROOT/'producoes'/a['id']
        exigir(pasta.resolve()==pasta,'Pasta inválida.')
        montagem=pasta/'Montagem.json'
        r=timeline.ler(montagem) if a.get('dae') and montagem.exists() else {'takes':[],'reutilizados':0}
        video=pasta/('final-voz.mp4' if a['finalVoz'] else 'video.mp4')
        if a.get('legendas') and (pasta/'legendas.srt').exists():
            timeline.legendas(pasta/'legendas.srt',a['segundos'])
        timeline.revisar(video,a['segundos'],r,a['voz'])
        salvar(pasta/'Revisao.json',r)
        return {'cenas':len(r['takes']),'fins':[t['fim'] for t in r['takes']],'reutilizadas':r['reutilizados'],
                'alertas':[{'tipo':v['tipo'],'inicio':v['inicio'],'fim':v['fim']} for v in r['alertas'][:24]],
                'montagemMs':r.get('montagemMs',0),'revisaoMs':r['revisaoMs']}
    if a['op']=='roteiros':return roteiros(a['ids'])
    if a['op']=='detectar':
        with zipfile.ZipFile(a['origem']) as z:
            if not {'DAE/Manifesto.json','Manifesto.json'}.intersection(z.namelist()):
                if any(n.split('/')[-1]=='formato.json' for n in z.namelist()):return {'legado':True}
                raise ValueError('Falta o manifesto do formato.')
        if not a['arquivo'].lower().endswith('.dae.zip'):
            a['arquivo']=a['arquivo'][:-4]+'.dae.zip'
        a['automatica']=True
        return instalar(a)
    if a['op']=='instalar':return instalar(a)
    if a['op']=='extra':
        with zipfile.ZipFile(a['path']) as z:
            exigir(0<len(z.infolist())<=30000 and sum(k.file_size for k in z.infolist())<=8*1024**3,'ZIP extra excede os limites.')
            for k in z.infolist():
                partes(k.filename)
                exigir(not k.flag_bits&1 and stat.S_IFMT(k.external_attr>>16) in (0,stat.S_IFREG,stat.S_IFDIR),'Entrada inválida no ZIP extra.')
        return {'digest':sha(a['path'])}
    exigir(re.fullmatch('[0-9a-f]{32}',a['id']),'Pedido inválido.')
    pasta=ROOT/'producoes'/a['id']
    exigir(pasta.resolve()==pasta,'Pasta inválida.')
    return dict(preparar=preparar,voz=voz,finalizar=finalizar,corrigir=corrigir)[a['op']](a,pasta)
if __name__=='__main__':
    try:print(json.dumps(main(),ensure_ascii=False))
    except Exception as e:sys.exit(str(e)[-470:])

