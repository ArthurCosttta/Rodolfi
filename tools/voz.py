"""Integra o processo de síntese do VoiceStudio instalado. Perfis do Voice Studio em modo de leitura."""
import argparse,base64,json,os,sqlite3,struct,subprocess,sys,tempfile,wave,threading
from pathlib import Path
from contextlib import contextmanager,closing

ROAM=Path(os.getenv('APPDATA',str(Path.home()/'AppData/Roaming')))
LOCAL=Path(os.getenv('LOCALAPPDATA',str(Path.home()/'AppData/Local')))
BACKEND=ROAM/'VoiceStudio/runtime/project/backend'
SIDECAR=BACKEND/'engines/supertonic3/sidecar.py'
OMNI=ROAM/'OmniVoice'
PY=OMNI/'engines/supertonic3/supertonic3/.venv/Scripts/python.exe'
HF=LOCAL/'OmniVoice/hf_cache'
DB=OMNI/'omnivoice.db'
DEFAULT='F3'
FRASE='Será que uma folha de papel consegue segurar uma moeda?'
AMOSTRAS=Path(__file__).resolve().parent/'amostras'
def vozes():
    if not (SIDECAR.is_file() and PY.is_file() and DB.is_file()):return []
    try:
        with closing(sqlite3.connect(DB.as_uri()+'?mode=ro',uri=True,timeout=2)) as db:
            ok=db.execute('SELECT value FROM settings WHERE key=?',('supertonic3_license_accepted',)).fetchone()
            if not ok or str(ok[0]).lower() not in ('1','true'):return []
    except sqlite3.Error:return []
    snaps=HF/'models--Supertone--supertonic-3/snapshots'
    return sorted({p.stem for p in snaps.glob('*/voice_styles/[FM][1-5].json') if p.is_file()})

def enviar(p,msg):
    b=json.dumps(msg).encode()
    p.stdin.write(struct.pack('!I',len(b))+b)
    p.stdin.flush()

def receber(p):
    while True:
        h=p.stdout.read(4)
        if len(h)!=4:raise ValueError('O motor do Voice Studio encerrou antes de concluir.')
        n=struct.unpack('!I',h)[0]
        if n>32*1024**2:raise ValueError('Divida o texto em trechos menores.')
        m=json.loads(p.stdout.read(n))
        if m['op']=='progress':continue
        if m['op']=='error':raise ValueError('Voice Studio · '+str(m.get('message','falha na síntese'))[:220])
        return m

@contextmanager
def motor(voz):
    if voz not in vozes():raise ValueError('Voz indisponível. Confira o Supertonic 3 no Voice Studio.')
    env={**os.environ,'HF_HUB_OFFLINE':'1','TRANSFORMERS_OFFLINE':'1','HF_HUB_CACHE':str(HF),
         'HF_HUB_DISABLE_PROGRESS_BARS':'1','OMP_NUM_THREADS':'2','MKL_NUM_THREADS':'2','OPENBLAS_NUM_THREADS':'1',
         'PYTHONPATH':str(BACKEND),'PYTHONUTF8':'1'}
    with tempfile.TemporaryFile() as log:
        p=subprocess.Popen([str(PY),str(SIDECAR)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=log,
            env=env,cwd=BACKEND,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
        timer=threading.Timer(180,p.kill);timer.daemon=True;timer.start()
        try:
            if receber(p)['op']!='ready':raise ValueError('Falha ao abrir o motor de voz.')
            def render(texto,path,estilo=voz):
                if not isinstance(texto,str) or not 1<=len(texto.strip())<=1400:raise ValueError('Use um trecho de até 1400 caracteres.')
                enviar(p,dict(op='synthesize',text=texto,voice=estilo,lang='pt',total_steps=10,speed=1.0))
                m=receber(p)
                audio=base64.b64decode(m['audio_pcm_b64'],validate=True)
                if len(audio)!=m['n_samples']*2 or not audio:raise ValueError('Amostra incompleta.')
                with wave.open(str(path),'wb') as f:
                    f.setparams((1,2,m['sample_rate'],0,'NONE',''));f.writeframes(audio)
                return m['n_samples']/m['sample_rate']
            yield render
        except Exception:
            if p.poll() is not None and os.getenv('RODOLFI_DEBUG'):
                log.seek(0);print(log.read()[-1500:].decode('utf8','replace'),file=sys.stderr)
            raise
        finally:
            timer.cancel()
            if p.poll() is None:
                try:enviar(p,{'op':'shutdown'});p.wait(timeout=5)
                except (BrokenPipeError,subprocess.TimeoutExpired,OSError):p.kill();p.wait()

import uuid,re,math,array
PERFIS=LOCAL/'Rodolfi'/'vozes'
RUNTIME=BACKEND.parent/'.venv/Scripts/python.exe'

def perfis():
    out={}
    if DB.is_file():
        with closing(sqlite3.connect(DB.as_uri()+'?mode=ro',uri=True,timeout=2)) as db:
            for id,nome,arq,txt in db.execute("select id,name,ref_audio_path,ref_text from voice_profiles where kind='clone'"):
                if not arq or Path(arq).name!=arq or not re.fullmatch('[a-zA-Z0-9_-]{1,64}',id):continue
                path=OMNI/'voices'/arq
                if path.is_file() and path.resolve().parent==(OMNI/'voices').resolve():
                    out['vs-'+id]=(nome,path,txt)
    for p in PERFIS.glob('*.json'):
        if not re.fullmatch('[0-9a-f]{32}',p.stem):continue
        try:
            j=json.loads(p.read_text(encoding='utf8'))
            wav=p.with_suffix('.wav')
            if wav.is_file() and not wav.is_symlink():out['rv-'+p.stem]=(j['nome'],wav,j['texto'])
        except (ValueError,KeyError,OSError):continue
    return out

def registrar(j):
    nome=j['nome'].strip()
    texto=j['texto'].strip()
    if not (j.get('autorizo') is True and 1<=len(nome)<=48 and 1<=len(texto)<=800):raise ValueError('Preencha nome, transcrição e autorização.')
    if any(nome.casefold()==a[0].casefold() for a in perfis().values()):raise ValueError('Esse nome já existe. Escolha outro.')
    raw=base64.b64decode(j['audio'],validate=True)
    if not 0<len(raw)<=12*1024**2:raise ValueError('Use até 12 MB.')
    PERFIS.mkdir(exist_ok=True,parents=True)
    id=uuid.uuid4().hex
    with tempfile.TemporaryDirectory(dir=PERFIS) as tmp:
        wav=Path(tmp)/'voz.wav'
        p=subprocess.run(['ffmpeg','-nostdin','-v','error','-protocol_whitelist','pipe','-i','pipe:0','-t','31','-vn','-ac','1','-ar','24000','-c:a','pcm_s16le',str(wav)],input=raw,stderr=subprocess.PIPE,timeout=35)
        if p.returncode:raise ValueError('Áudio inválido. Tente WAV ou MP3.')
        with wave.open(str(wav)) as f:
            if not 3<=f.getnframes()/24000<=30.05:raise ValueError('Use um trecho de 3 a 30 segundos.')
            pcm=array.array('h',f.readframes(f.getnframes()))
            if max(map(abs,pcm))<125:raise ValueError('Gravação silenciosa. Escolha outra.')
        meta=Path(tmp)/'perfil.json'
        meta.write_text(json.dumps(dict(nome=nome,texto=texto,autorizo=True)),encoding='utf8')
        wav.rename(PERFIS/(id+'.wav'))
        meta.rename(PERFIS/(id+'.json'))
    print(json.dumps(dict(id='rv-'+id,nome=nome)))

def sintetizar(id,txt,saida):
    pf=perfis().get(id)
    if not pf:raise ValueError('Perfil de voz indisponível.')
    if not pf[2]:raise ValueError('Falta a transcrição do áudio no Voice Studio.')
    if not isinstance(txt,str) or not 1<=len(txt.strip())<=1400:raise ValueError('Use de 1 a 1400 caracteres.')
    env={**os.environ,'HF_HUB_OFFLINE':'1','TRANSFORMERS_OFFLINE':'1','HF_HUB_CACHE':str(HF),'HF_HUB_DISABLE_PROGRESS_BARS':'1','OMP_NUM_THREADS':'2','PYTHONUTF8':'1'}
    cmd=[str(RUNTIME),'-I','-X','utf8',str(Path(__file__).resolve()),'--omni','--voz',id,'--saida',str(saida.resolve())]
    proc=subprocess.run(cmd,input=txt.encode('utf8'),capture_output=True,env=env,timeout=600,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
    if proc.returncode:raise ValueError('Falha no OmniVoice. '+proc.stderr.decode('utf8','replace').strip()[-210:])
    with wave.open(str(saida)) as f:return f.getnframes()/f.getframerate()

def omni(id,saida):
    if not saida or saida.exists():raise ValueError('Use um novo destino WAV.')
    _,wav,ref=perfis()[id]
    import torch,soundfile as sf
    from omnivoice import OmniVoice
    torch.set_num_threads(2)
    gpu=torch.cuda.is_available()
    model=OmniVoice.from_pretrained('k2-fsa/OmniVoice',device_map='cuda:0' if gpu else 'cpu',dtype=torch.float16 if gpu else torch.float32,local_files_only=True)
    data,rate=sf.read(str(wav),dtype='float32',always_2d=True)
    with torch.inference_mode():
        audio=model.generate(text=sys.stdin.buffer.read().decode('utf8'),language='pt',ref_audio=(torch.from_numpy(data.mean(axis=1)).unsqueeze(0),rate),ref_text=ref)[0]
    if hasattr(audio,'detach'):audio=audio.detach().cpu().float().numpy()
    sf.write(str(saida),audio.reshape(-1),model.sampling_rate,format='WAV',subtype='PCM_16')


def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--amostras',action='store_true')
    ap.add_argument('--listar',action='store_true')
    ap.add_argument('--api',action='store_true')
    ap.add_argument('--voz',default=DEFAULT)
    ap.add_argument('--texto',type=Path)
    ap.add_argument('--saida',type=Path)
    ap.add_argument('--omni',action='store_true')
    ap.add_argument('--registrar',action='store_true')
    a=ap.parse_args()
    if a.omni:return omni(a.voz,a.saida)
    if a.registrar:return registrar(json.load(sys.stdin))
    if a.amostras:
        nomes=vozes()
        if not nomes:raise ValueError('Confira o Voice Studio.')
        AMOSTRAS.mkdir(exist_ok=True)
        with motor(nomes[0]) as falar, tempfile.TemporaryDirectory(dir=AMOSTRAS) as d:
            for nome in nomes:
                alvo=Path(d)/(nome+'.wav')
                dur=falar(FRASE,alvo,nome)
                alvo.replace(AMOSTRAS/alvo.name)
                print(nome,round(dur,2),flush=True)
        return
    if a.listar:
        nomes=vozes()
        print(json.dumps({'vozes':nomes,'perfis':[dict(id=k,nome=v[0]) for k,v in perfis().items()],'padrao':DEFAULT if DEFAULT in nomes else (nomes or ['sem-voz'])[0]}))
        return
    if a.api:
        j=json.load(sys.stdin)
        voz=j.get('voz')
        if voz in perfis():
            if j.get('tipo')=='referencia':
                sys.stdout.buffer.write(perfis()[voz][1].read_bytes())
            else:
                with tempfile.TemporaryDirectory() as d:
                    alvo=Path(d)/'voz.wav'
                    sintetizar(voz,j['texto'],alvo)
                    sys.stdout.buffer.write(alvo.read_bytes())
            return
        if j.get('texto')==FRASE and voz in vozes():
            arquivo=AMOSTRAS/(voz+'.wav')
            if arquivo.is_file():
                sys.stdout.buffer.write(arquivo.read_bytes())
                return
        with tempfile.TemporaryDirectory() as tmp:
            alvo=Path(tmp)/'voz.wav'
            with motor(voz) as falar:falar(j.get('texto'),alvo)
            sys.stdout.buffer.write(alvo.read_bytes())
        return
    if not a.saida or a.saida.exists():raise ValueError('Indique um arquivo novo para --saida.')
    if a.texto and a.voz in perfis():
        print(sintetizar(a.voz,a.texto.read_text(encoding='utf-8-sig'),a.saida))
        return
    if a.texto:
        with motor(a.voz) as falar:print(falar(a.texto.read_text(encoding='utf-8-sig'),a.saida))
    else:raise ValueError('Use --texto com um TXT.')
if __name__=='__main__':
    try:main()
    except Exception as e:sys.exit(str(e)[:400])
