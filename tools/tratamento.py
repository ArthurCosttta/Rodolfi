"""Tratamentos não destrutivos sobre a sequência original."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'elenco/visao'))
import cv2 as cv
import numpy as np
import json,math
from PIL import Image,ImageFont,ImageDraw
from pathlib import Path

def foco(src,ini,dur):
    cap=cv.VideoCapture(str(src))
    prev=None
    best=(0,.48,.5,.5)
    rostos=cv.CascadeClassifier(cv.data.haarcascades+'haarcascade_frontalface_default.xml')
    for r in np.linspace(.10,.75,12):
        cap.set(cv.CAP_PROP_POS_MSEC,1000*(ini+dur*r))
        ok,a=cap.read()
        if not ok:continue
        a=cv.resize(a,(216,288))
        g=cv.cvtColor(a,cv.COLOR_BGR2GRAY)
        if prev is not None:
            delta=cv.absdiff(g,prev)
            # Reduzir a influência dos cortes e de regiões sem textura.
            passagem=1+float(delta.mean())/12
            grad=cv.convertScaleAbs(cv.Laplacian(g,cv.CV_32F))
            delta=cv.addWeighted(delta,.68,grad,.32,0)
            delta[:18]=0;delta[-30:]=0
            for x,y,w,h in rostos.detectMultiScale(g,1.2,4):
                delta[max(y-8,0):y+h+8,max(0,x-8):x+w+8]=0
            _,v,_,(x,y)=cv.minMaxLoc(cv.blur(delta,(40,36)))
            v=v/passagem
            if v>best[0]:best=(v,float(r),float(np.clip(x/216,.22,.78)),float(np.clip(y/288,.22,.78)))
        prev=g
    cap.release()
    return best

def frases(p,ini,dur,ff):
    # O modelo precisa estar armazenado localmente. Nenhum download em uma edição.
    from faster_whisper import WhisperModel
    wav=p.with_suffix('.wav')
    ff('-protocol_whitelist','file','-ss',ini,'-t',dur,'-i',p,'-vn','-ar',16000,'-ac',1,wav)
    if not hasattr(frases,'motor'):
        frases.motor=WhisperModel('base',device='cpu',compute_type='int8',cpu_threads=3,local_files_only=True)
    segs,_=frases.motor.transcribe(str(wav),vad_filter=True,word_timestamps=True,beam_size=1,condition_on_previous_text=False)
    res=[]
    for seg in segs:
        if seg.no_speech_prob>.65 or seg.avg_logprob<-1:continue
        linha=''
        for word in seg.words or []:
            if not linha:a=word.start
            linha+=word.word
            if len(linha)>19 or word.end-a>=1.7 or linha.endswith(('.',',','!','?')):
                res.append([a,word.end,linha.strip()]);linha=''
        if linha:res.append([a,seg.end,linha.strip()])
    return res

def tempo(t):
    u=round(t*100)
    return f'{u//360000}:{u//6000%60:02}:{u//100%60:02}.{u%100:02}'

def letras(out,i,leg,w,h,margem):
    nome=f'frases{i}.ass'
    conteudo=f"""[Script Info]
ScriptType: v4.00+
PlayResX: {w}
PlayResY: {h}
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: F,Arial,{max(10,min(w*.058,h*.055))},&H00FFFFFF,&H00FFFFFF,&H001C1312,&H001C1312,-1,0,0,0,100,100,0,0,1,1,0,5,8,8,4,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    for a,b,t in leg:
        t=t.replace('{','').replace('}','').replace(chr(92),'').replace(chr(10),' ')
        conteudo+=f'Dialogue: 0,{tempo(a)},{tempo(b)},F,,0,0,0,,{{{chr(92)}pos({w//2},{margem//2})}}{t}'+chr(10)
    (out/nome).write_text(conteudo,encoding='utf8')
    return nome

def editar(out,x,ff,probe):
    fontes=[out/f'clipe{i}' for i in range(len(x['clips']))]
    dados=[probe(p) for p in fontes]
    W,H=dados[0]['w'],dados[0]['h']
    if min(W,H)<64 or max(W,H)>8192:raise ValueError('dimensão')
    w,h=W//2*2,H//2*2
    som=any(d['som'] for d in dados)
    args=[];filtros=[];seq=[];plano=[];tempo=0
    estilo=x['estilo']
    for i,(p,d,c) in enumerate(zip(fontes,dados,x['clips'])):
        ini=max(0,float(c.get('inicio',0)))
        dur=min(float(c.get('duracao') or d['sec']),d['sec']-ini)
        if not .1<=dur<=3600 or not d['w']:raise ValueError('intervalo')
        args+=['-protocol_whitelist','file','-ss',ini,'-t',dur,'-i',p]
        v,centro,fx,fy=foco(p,ini,dur) if estilo!='original' else (0,0,0,0)
        if c.get('foco') is not None:centro=float(c['foco'])
        centro=min(.7,max(.3,centro))
        a=max(.05*dur,centro*dur-min(1.6,dur*.22))
        b=min(.86*dur,centro*dur+min(2.5,dur*.25))
        plano.append(dict(inicio=tempo,duracao=dur,realce=[a,b],foco=[fx,fy],movimento=v))
        tempo+=dur
        filtros.append(f'[{i}:v]setpts=PTS-STARTPTS,scale={w}:{h}:force_original_aspect_ratio=decrease:force_divisible_by=2,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p,tpad=stop_mode=clone:stop_duration=0.05,trim=duration={dur}[base{i}]')
        texto=c.get('legenda','').strip()
        leg=[]
        if estilo=='motion' and d['som'] and not texto:
            try:
                leg=frases(p,ini,dur,ff)
            except (ImportError,OSError,RuntimeError,ValueError):
                plano[-1]['aviso']='Transcrição local indisponível'
            if leg and c.get('foco') is None:
                a=min(dur*.35,max(.1,leg[0][0]))
                b=min(dur*.86,leg[-1][1])
                leg=[[max(start,a),min(end,b),t] for start,end,t in leg if min(end,b)>max(start,a)]
                plano[-1].update(realce=[a,b],frases=leg)
        if estilo!='original' or texto:
            good=estilo=='good'
            # A área de apoio fica fora do quadro reduzido. Nenhum texto presumido.
            margem=int(h*(.255 if good else .205))//2*2
            vh=h-margem
            vw=int(w*vh/h)//2*2
            start=0 if estilo=='original' else a
            end=dur if estilo=='original' else b
            if estilo=='original':vh,vw=h,w
            filt=f'[base{i}]split=3[cheio{i}][mini{i}][rec{i}];[mini{i}]scale={vw}:{vh},pad={w}:{h}:(ow-iw)/2:oh-ih:color=0x101724[placa{i}];'
            if good or not (texto or leg):
                rw=max(2,int(w*(.38 if good else .76))//2*2)
                rh=max(2,int(rw*margem/w)//2*2)
                left=int(min(w-rw,max(0,w*fx-rw/2)))
                top=int(min(h-rh,max(0,h*fy-rh/2)))
                if estilo=='original':top=h//3
                filt+=f'[rec{i}]crop={rw}:{rh}:{left}:{top},scale={w}:{margem}[lupa{i}];[placa{i}][lupa{i}]overlay=0:0[p{i}];'
            else:filt+=f'[rec{i}]nullsink;[placa{i}]null[p{i}];'
            if good:
                filt+=f'[p{i}]drawgrid=w=54:h=54:t=1:c=0x70caff@0.12,drawbox=x=0:y={margem-6}:w=iw:h=6:color=0xffba48:t=fill,drawbox=x=0:y=0:w=8:h={margem}:color=0x39baff:t=fill[est{i}];'
            elif estilo=='original':filt+=f'[p{i}]null[est{i}];'
            else:filt+=f'[p{i}]drawbox=x=0:y={margem-6}:w=iw:h=6:color=0xff4966:t=fill[est{i}];'
            if estilo=='original':
                filt=f'[base{i}]null[m{i}];'
            else:filt+=f"[cheio{i}][est{i}]overlay=enable='between(t,{start},{end})'[m{i}];"
            if texto:
                font=ImageFont.truetype('arialbd.ttf',max(11,int(w*.052)))
                img=Image.new('RGBA',(w,h));draw=ImageDraw.Draw(img)
                lines=['']
                for word in texto.split():
                    if draw.textlength(lines[-1]+' '+word,font=font)>w*.9:lines.append('')
                    lines[-1]=(lines[-1]+' '+word).strip()
                if len(lines)>3 or any(draw.textlength(l,font=font)>w*.94 for l in lines):raise ValueError('legenda longa')
                txt='\n'.join(lines)
                cy=int(margem*.45) if estilo!='original' else int(h*.82)
                box=draw.multiline_textbbox((w//2,cy),txt,font=font,anchor='mm',align='center')
                draw.rectangle((box[0]-9,box[1]-6,box[2]+9,box[3]+6),(5,10,18,205))
                draw.multiline_text((w//2,cy),txt,'white',font=font,anchor='mm',align='center')
                img.save(out/f'leg{i}.png')
                filt+=f"movie=leg{i}.png[texto{i}];[m{i}][texto{i}]overlay=enable='between(t,{start},{end})'[v{i}]"
            elif leg:
                nome=letras(out,i,leg,w,h,margem)
                filt+=f'[m{i}]ass={nome}[v{i}]'
            else:filt+=f'[m{i}]null[v{i}]'
            filtros.append(filt)
        else:filtros.append(f'[base{i}]null[v{i}]')
        seq.append(f'[v{i}]')
        if som:
            src=f'[{i}:a]asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,apad' if d['som'] else 'anullsrc=r=48000:cl=stereo'
            filtros.append(f'{src},atrim=duration={dur}[a{i}]')
            seq.append(f'[a{i}]')
    filtros.append(''.join(seq)+f'concat=n={len(fontes)}:v=1:a={int(som)}[video]'+('[audio]' if som else ''))
    (out/'edicao.json').write_text(json.dumps({'planos':plano,'estilo':estilo},indent=2))
    ff(*args,'-filter_complex_threads',2,'-filter_complex',';'.join(filtros),'-map','[video]',*(['-map','[audio]','-c:a','aac','-b:a','192k'] if som else []),'-t',tempo,'-c:v','libx264','-threads',4,'-preset','veryfast','-crf',17,'-pix_fmt','yuv420p','-movflags','+faststart',out/'final.mp4')
    meta=probe(out/'final.mp4')
    if meta['som']!=som or abs(meta['sec']-tempo)>.06+len(dados)/30:raise ValueError('tempo')
