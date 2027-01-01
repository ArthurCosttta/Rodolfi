"""Confere vídeos inéditos no espaço do pedido, sem executar o DAE."""
from pathlib import Path
import json
import os
import shutil
import stat
import tempfile
import subprocess
from pacote import exigir, sha, salvar

def arquivos(pasta):
    def vinculo(p):
        st=p.lstat()
        return stat.S_ISLNK(st.st_mode) or getattr(st,"st_file_attributes",0)&0x400
    exigir(pasta.resolve()==pasta and not vinculo(pasta),"Pasta do pedido alterada.")
    for atual,dirs,nomes in os.walk(pasta,followlinks=False):
        dirs[:]=[k for k in dirs if not vinculo(Path(atual)/k)]
        for n in nomes:
            p=Path(atual)/n
            if not vinculo(p) and p.is_file() and p.stat().st_nlink==1 and p.resolve().is_relative_to(pasta):
                yield p

def examinar(path,pedido):
    ffprobe=shutil.which("ffprobe")
    exigir(ffprobe,"FFprobe não encontrado.")
    cmd=[ffprobe,"-v","error","-protocol_whitelist","file","-f","mov","-show_streams",
         "-show_format","-of","json",str(path)]
    dados=json.loads(subprocess.check_output(cmd,stderr=subprocess.PIPE,timeout=40))
    streams=dados["streams"]
    videos=[s for s in streams if s["codec_type"]=="video" and not s.get("disposition",{}).get("attached_pic")]
    exigir(len(videos)==1 and videos[0]["codec_name"]=="h264","É necessário um vídeo H.264.")
    v=videos[0]; w,h=v["width"],v["height"]
    x,y=map(int,pedido["proporcao"].split(":"))
    exigir(w*y==h*x,"Proporção diferente.")
    for valor in [dados["format"]["duration"],v["duration"]]:
        exigir(abs(float(valor)-pedido["segundos"])<0.041,"Duração diferente.")
    som=any(s["codec_type"]=="audio" and s["codec_name"]=="aac" for s in streams)
    exigir(not pedido.get("voz") or som,"Falta a faixa AAC solicitada.")
    return {"largura":w,"altura":h,"segundos":float(v["duration"]),"aac":som}

def coletar(pasta,pacote,pedido,voz=None):
    trabalho=pasta/"Trabalho"
    antigos=set(pacote["midias"].values())|{pacote["sha256"]}
    opcoes=[];extras=[];avisos=[]
    if voz:
        exigir(sha(trabalho/voz["arquivo"])==voz["sha256"],"A gravação original mudou.")
    tem_plano=(trabalho/'Timeline.json').is_file()
    for p in arquivos(trabalho):
        if tem_plano and p.relative_to(trabalho).parts[0].lower() in ('cachetakes','takes'):continue
        tipo=p.suffix.lower()
        if tipo not in (".mp4",".srt",".zip",".wav"):continue
        rel=p.relative_to(trabalho).as_posix()
        digest=sha(p)
        if digest in antigos:continue
        if tipo!=".mp4":
            if tipo!=".zip" or p.name.lower().endswith(".dae.zip"):
                extras.append({"caminho":rel,"sha256":digest})
            continue
        try:info=examinar(p,pedido)
        except (subprocess.SubprocessError,KeyError,ValueError,ZeroDivisionError) as e:
            avisos.append({"arquivo":rel,"motivo":str(e)[:140]})
            continue
        opcoes.append((p,info,digest))
    salvar(pasta/"Candidatos.json",{"videos":[p.relative_to(trabalho).as_posix() for p,_,_ in opcoes],
                                    "extras":extras,"descartados":avisos})
    finais=[o for o in opcoes if o[0].name.casefold()=="final.mp4"]
    if len(finais)==1:opcoes=finais
    exigir(len(opcoes)==1,"Não foi possível identificar uma única entrega. Confira Candidatos.json.")
    video,info,digest=opcoes[0]
    ffmpeg=shutil.which("ffmpeg")
    exigir(ffmpeg,"FFmpeg não encontrado.")
    subprocess.run([ffmpeg,"-nostdin","-v","error","-xerror","-protocol_whitelist","file",
                    "-f","mov","-i",str(video),"-map","0:v:0","-map","0:a?","-f","null","-"],
                    check=True,timeout=600)
    destino=pasta/"Entrega"
    destino.mkdir(exist_ok=True)
    exigir(destino.resolve()==destino,'Destino de entrega inválido.')
    with tempfile.TemporaryDirectory(dir=destino) as tmp:
        copia=Path(tmp)/'Final.mp4'
        shutil.copyfile(video,copia)
        exigir(sha(copia)==digest,"A montagem mudou durante a cópia.")
        copia.replace(destino/'Final.mp4')
    pendencias=[]
    if pedido["legendas"] and not any(x["caminho"].lower().endswith(".srt") for x in extras):
        pendencias.append("Conferir legendas incorporadas. Nenhum SRT novo encontrado.")
    if not any(x["caminho"].lower().endswith(".dae.zip") for x in extras):
        pendencias.append("Nenhuma nova versão do DAE encontrada.")
    resultado=dict(info,arquivo="Entrega/Final.mp4",sha256=digest,extras=extras,
                   pendencias=pendencias,revisao="Conferir arte, roteiro, voz e legendas na interface.")
    salvar(destino/"Resultado.json",resultado)
    return resultado

