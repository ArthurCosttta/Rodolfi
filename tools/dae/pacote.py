"""Inspeção e cópia de DAEs. Este módulo não executa os fontes do ZIP."""
import hashlib
import json
import os
from pathlib import Path, PureWindowsPath
import shutil
import stat
import tempfile
import unicodedata
import zipfile

def exigir(cond, msg):
    if not cond:
        raise ValueError(msg)

def sha(arquivo):
    with Path(arquivo).open("rb") as arq:
        return hashlib.file_digest(arq,"sha256").hexdigest()

def salvar(destino, dados):
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=destino.parent,
                                     delete=False) as arq:
        json.dump(dados,arq,ensure_ascii=False,indent=2)
    Path(arq.name).replace(destino)

def partes(nome):
    itens=nome.removesuffix("/").split("/")
    for t in itens:
        exigir(t and t not in (".","..") and t==t.rstrip(". ") and
               not any(c in '<>:"\\|?*' or ord(c)<32 for c in t)
               and not PureWindowsPath(t).is_reserved(), "Caminho inseguro no ZIP.")
        exigir(t.casefold() not in {".git",".codex",".agents","agents.md","agents.override.md"},
               "O ZIP contém configuração do agente ou de repositório.")
    return itens

def extrair(arquivo, pasta):
    exigir(not pasta.exists(),"A pasta do conteúdo precisa ser nova.")
    with zipfile.ZipFile(arquivo) as z:
        infos=z.infolist()
        exigir(0<len(infos)<=30000 and sum(a.file_size for a in infos)<=8*1024**3,
               "Confira o limite local de 30 mil entradas e 8 GiB descompactados.")
        vistos=set()
        nomes=[]
        for a in infos:
            exigir(a.orig_filename==a.filename and not a.flag_bits&1 and
                   stat.S_IFMT(a.external_attr>>16) in (0,stat.S_IFREG,stat.S_IFDIR)
                   and not a.external_attr&0x400, "Entrada criptografada, especial ou vinculada.")
            itens=partes(a.filename)
            key=unicodedata.normalize("NFC","/".join(itens)).casefold()
            exigir(key not in vistos,"Nomes em conflito no ZIP.")
            vistos.add(key)
            if not a.is_dir():
                nomes.append((a,itens))
        manifests=[i for _,i in nomes if i[-1]=="Manifesto.json" and
                   i[:-1] in ([],["DAE"])]
        exigir(len(manifests)==1,"Esperado Manifesto.json na raiz ou em DAE/.")
        raiz=manifests[0][:-1]
        exigir(all(i[:len(raiz)]==raiz for _,i in nomes),"Há arquivos fora de DAE/.")
        exigir(shutil.disk_usage(pasta.parent).free>sum(a.file_size for a,_ in nomes),
               "Espaço insuficiente para extrair o DAE.")
        pasta.mkdir()
        midias={}
        for a,itens in nomes:
            p=pasta.joinpath(*itens[len(raiz):])
            p.parent.mkdir(parents=True,exist_ok=True)
            exigir(p.resolve().is_relative_to(pasta.resolve()),"Caminho inválido.")
            h=hashlib.sha256()
            with z.open(a) as origem,p.open("xb") as destino:
                while bloco:=origem.read(1024*1024):
                    h.update(bloco)
                    destino.write(bloco)
            if p.suffix.lower() in {".mp4",".m4v",".mov",".srt",".wav",".zip"}:
                midias[p.relative_to(pasta).as_posix()]=h.hexdigest()
    for nome in ["Manifesto.json","Prompt-Mestre.md"]:
        exigir((pasta/nome).is_file() and 0<(pasta/nome).stat().st_size<2**20,
               "Falta um arquivo legível de até 1 MiB em DAE/"+nome)
    m=json.loads((pasta/"Manifesto.json").read_text(encoding="utf-8-sig"))
    exigir(isinstance(m,dict) and m.get("nome") and m.get("versao"),"Faltam nome ou versão.")
    exigir((pasta/"Prompt-Mestre.md").read_text(encoding="utf-8-sig").strip(),"Prompt mestre vazio.")
    if m.get("entrada"):
        exigir((pasta.joinpath(*partes(m["entrada"]))).is_file(),"Entrada do manifesto ausente.")
    return {"nome":m["nome"],"versao":m["versao"],"arquivos":len(nomes),
            "prompt_mestre":"DAE/Prompt-Mestre.md","entrada":m.get("entrada"),
            "sha256_mestre":sha(pasta/"Prompt-Mestre.md"),"midias":midias}

def preparar_zip(origem, trabalho, esperado=None):
    exigir(origem.is_file() and origem.name.lower().endswith(".dae.zip"),"Escolha um .dae.zip.")
    trabalho.mkdir()
    copia=trabalho/origem.name
    with origem.open("rb") as a,copia.open("xb") as b:
        shutil.copyfileobj(a,b,1024*1024)
    digest=sha(copia)
    exigir(digest==sha(origem) and (not esperado or digest==esperado),
           "O ZIP mudou. Confira a versão selecionada.")
    return dict(zip=copia.name,sha256=digest,**extrair(copia,trabalho/"DAE"))

