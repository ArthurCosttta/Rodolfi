"""Importação local de pastas e arquivos .dae.zip. Não executa código do pacote."""
from pathlib import Path
import hashlib, json, sys, shutil, stat, tempfile, threading, zipfile
sys.path.insert(0,str(Path(__file__).resolve().parent))
from integrar import instalar, ROOT, LIB
from pacote import partes, salvar, exigir

ENTRADA=ROOT/'Entrada-DAE'
RELATORIO=ROOT/'.rodolfi'/'entrada.json'
MAX=2**31
def comum(p):
    st=p.lstat()
    exigir(not stat.S_ISLNK(st.st_mode) and not getattr(st,'st_file_attributes',0)&0x400,'Atalhos e vínculos não são aceitos.')
    exigir(stat.S_ISDIR(st.st_mode) or (stat.S_ISREG(st.st_mode) and st.st_nlink==1),'Arquivo especial não permitido.')
    return st

def inventario(origem):
    st=comum(origem)
    if not stat.S_ISDIR(st.st_mode):
        exigir(st.st_size<=MAX,'O ZIP ultrapassa 2 GiB.')
        return [(origem.name,st.st_size,st.st_mtime_ns)]
    itens=[];total=0
    def visitar(dir):
        nonlocal total
        for arq in sorted(dir.iterdir(),key=lambda p:p.name):
            nome=arq.name.lower()
            if nome in ('desktop.ini','thumbs.db','.ds_store','__pycache__','.venv','node_modules','.git'):continue
            exigir(not nome.startswith('.') and nome not in ('auth.json','credentials.json','id_rsa','token.json') and arq.suffix.lower() not in ('.pem','.key','.pfx','.p12','.db','.sqlite'),'Retire arquivos ocultos, bancos ou credenciais do pacote.')
            caminho=arq.relative_to(origem).as_posix()
            partes(caminho)
            st=comum(arq)
            if stat.S_ISDIR(st.st_mode):
                visitar(arq);continue
            total+=st.st_size
            exigir(total<=8*1024**3 and len(itens)<30000,'A pasta ultrapassa 8 GiB ou 30 mil arquivos.')
            itens.append((caminho,st.st_size,st.st_mtime_ns))
    visitar(origem)
    return itens

def empacotar(origem,itens,destino):
    arquivos={k for k,_,_ in itens}
    base='DAE/' if 'DAE/Manifesto.json' in arquivos else ''
    for n in ('Manifesto.json','Prompt-Mestre.md'):
        exigir(base+n in arquivos,'Falta '+base+n+'.')
    with zipfile.ZipFile(destino,'x') as z:
        for nome,tam,_ in itens:
            p=origem/nome
            exigir(p.resolve()==p and comum(p).st_size==tam,'A pasta mudou durante a leitura.')
            i=zipfile.ZipInfo(nome)
            i.file_size=tam
            if p.suffix.lower() in ('.json','.md','.txt','.py','.js','.svg','.csv','.html','.css'):
                i.compress_type=zipfile.ZIP_DEFLATED
            with p.open('rb') as src,z.open(i,'w') as dst:shutil.copyfileobj(src,dst,1024**2)
            exigir(z.fp.tell()<=MAX,'O ZIP ultrapassa 2 GiB.')
    exigir(destino.stat().st_size<=MAX,'O ZIP ultrapassa 2 GiB.')

def importar(origem,itens):
    with tempfile.TemporaryDirectory(dir=LIB) as local:
        arq=Path(local)/'entrada.dae.zip'
        if origem.is_dir():
            nome=origem.name.removesuffix('.dae')+'.dae.zip'
            empacotar(origem,itens,arq)
        else:
            nome=origem.name
            shutil.copyfile(origem,arq)
        exigir(inventario(origem)==itens,'A cópia ainda está em andamento.')
        return instalar(dict(origem=str(arq),arquivo=nome,automatica=True))

def sincronizar(anteriores,observados,esperar=True):
    resultados={};novos={}
    for p in sorted(ENTRADA.iterdir(),key=lambda e:e.name.casefold()):
        if p.name.startswith('.') or not(p.is_dir() or p.name.lower().endswith('.dae.zip')):continue
        estado=anteriores.get(p.name,{})
        chave=''
        try:
            itens=inventario(p)
            chave=hashlib.sha256(json.dumps(itens).encode()).hexdigest()
            novos[p.name]=chave
            if esperar and observados.get(p.name)!=chave:
                if estado:resultados[p.name]=estado
                continue
            if estado.get('marca')==chave:
                if estado.get('erro') or (LIB/estado['digest']/'formato.json').is_file():
                    resultados[p.name]=estado
                    continue
            f=importar(p,itens)
            resultados[p.name]=dict(marca=chave,nome=f['name'],versao=f['rev'],digest=f['digest'],id=f['id'])
        except Exception as e:
            resultados[p.name]=dict(marca=chave,erro=str(e)[:360])
    if resultados!=anteriores or not RELATORIO.exists():salvar(RELATORIO,resultados)
    return resultados,novos

def main():
    ENTRADA.mkdir(exist_ok=True)
    LIB.mkdir(exist_ok=True)
    RELATORIO.parent.mkdir(exist_ok=True)
    exigir(ENTRADA.resolve()==ENTRADA and LIB.resolve()==LIB,'Use pastas locais sem atalhos.')
    try:anteriores=json.loads(RELATORIO.read_text(encoding='utf-8-sig'))
    except (FileNotFoundError,ValueError):anteriores={}
    observados={}
    if '--relatorio' in sys.argv:
        if not anteriores:print('Ainda não há cadastros pela pasta de entrada. Mantenha o estúdio aberto.')
        for nome,r in anteriores.items():
            print(nome,'—',r.get('erro') or 'Instalado · '+r['nome']+' v'+r['versao'])
        return
    if '--seguir' not in sys.argv:
        dados,_=sincronizar({},observados,False)
        for nome,r in dados.items():print(nome,'—',r.get('erro') or r['nome']+' v'+r['versao'])
        if not dados:print('Coloque uma pasta ou um .dae.zip em Entrada-DAE.')
        return
    encerrado=threading.Event()
    def fim():
        try:sys.stdin.buffer.read()
        finally:encerrado.set()
    threading.Thread(target=fim,daemon=True).start()
    while not encerrado.is_set():
        try:
            anteriores,observados=sincronizar(anteriores,observados)
        except OSError:pass
        encerrado.wait(4)
if __name__=='__main__':main()
