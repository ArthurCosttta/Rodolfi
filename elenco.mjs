import {reservarPerfil} from './produzir.mjs'
import {base,dados,uuid,ler,salvar,exigir} from './agentes.mjs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,readdirSync,createReadStream,statSync,openSync,closeSync,renameSync,copyFileSync} from 'node:fs'
import {open} from 'node:fs/promises'
import {spawn} from 'node:child_process'
const root=join(dados,'elenco'),modelos=join(base,'elenco','modelos')
mkdirSync(root,{recursive:true})
const originais={bento:'Professor Bento',cora:'Cora',nori:'Nori',urso:'Urso Mago'}
const valido=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x)
const pasta=id=>{exigir(valido(id),'Pedido inválido');return join(root,id)}
const estado=id=>ler(join(pasta(id),'estado.json'))
const gravar=j=>salvar(join(pasta(j.id),'estado.json'),j)
const ids=()=>readdirSync(root).filter(id=>valido(id)&&existsSync(join(root,id,'estado.json')))
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
const ator=id=>{
 if(typeof id==='string'&&Object.hasOwn(originais,id))return join(modelos,id)
 const j=estado(id)
 exigir(j.fase==='pronto'&&j.op==='aprovar','Aprove a ficha.')
 return pasta(id)
}
const tarefas=[]
let ocupado=false
function proxima(){
 if(ocupado||!tarefas.length)return
 const liberar=reservarPerfil('elenco-local')
 if(!liberar){ocupado=true;setTimeout(()=>{ocupado=false;proxima()},1200);return}
 ocupado=true
 const j=tarefas.shift(),dir=pasta(j.id)
 j.fase='render';gravar(j)
 const fd=openSync(join(dir,'log.txt'),'a')
 const p=spawn(process.platform==='win32'?'python':'python3',['-I','-B','-X','utf8',join(base,'tools','elenco.py'),dir,...(j.ator?[ator(j.ator)]:[])],{cwd:dir,windowsHide:true,stdio:['ignore',fd,fd]})
 closeSync(fd)
 p.on('error',()=>{})
 p.once('close',code=>{
   try{
     exigir(code===0,'render')
     const r=ler(join(dir,'saida.json'))
     if(j.op==='ficha'){
       j.hash=r.hash;j.fase='aprovação'
     }else{j.fase='pronto';j.midia=r}
   }catch{j.fase='erro'}
   gravar(j);ocupado=false;liberar();proxima()
 })
}
function fila(j){j.fase='fila';gravar(j);tarefas.push(j);proxima();return {id:j.id}}
for(const id of ids()){
 const j=estado(id)
 if(j.fase==='fila')tarefas.push(j)
 if(j.fase==='render'){j.fase='erro';gravar(j)}
}
if(tarefas.length)setImmediate(proxima)
function criar(x){
 const op=x.op,id=uuid(),dir=pasta(id),j={op,id,criado:Date.now()}
 const usar=(a,b)=>{exigir(valido(a),'Envie um arquivo.');copyFileSync(join(root,a+'.bin'),join(dir,b))}
 const dados={op}
 exigir(['ficha','take','editar'].includes(op),'Ação inválida.')
 mkdirSync(dir)
 if(op==='editar'){
   exigir(['original','good','motion'].includes(x.estilo)&&Array.isArray(x.clips)&&x.clips.length>0&&x.clips.length<=20,'Escolha até 20 vídeos.')
   dados.estilo=j.estilo=x.estilo
   dados.clips=x.clips.map((c,i)=>{
     usar(c.upload,'clipe'+i)
     return {inicio:Number(c.inicio)||0,duracao:Number(c.duracao)||0,legenda:String(c.legenda||'').slice(0,100),foco:c.foco==null?null:Math.max(.3,Math.min(.7,Number(c.foco)))}
   })
 }else if(op==='take'){
   ator(x.ator);j.ator=x.ator
   if(x.audio)usar(x.audio,'audio')
   else{
     exigir(typeof x.texto==='string'&&x.texto.trim()&&x.texto.length<=1400&&/^(?:[FM][1-5]|vs-[\w-]{1,64}|rv-[a-f0-9]{32})$/.test(x.voz),'Selecione a voz ou envie áudio.')
     dados.texto=x.texto;dados.voz=x.voz
   }
   dados.gesto=['G01','G03','G05'].includes(x.gesto)?x.gesto:'G03'
 }else{
   exigir(['cora','nori','bento'].includes(x.ator),'Escolha um modelo.')
   j.ator=x.ator;j.nome=String(x.nome||'Novo personagem').slice(0,52)
   dados.descricao=String(x.descricao||'').slice(0,800)
   j.estilo=dados.estilo=['clay','cartoon','vinil','quadrinhos','pixel'].includes(x.estilo)?x.estilo:'clay'
   dados.ajuste=String(x.ajuste||'').slice(0,450)
   j.versao=1
   if(x.foto)usar(x.foto,'foto')
   if(x.anterior){
     const a=estado(x.anterior)
     exigir(a.fase==='aprovação'&&a.hash===x.hash,'Ficha já atualizada.')
     j.anterior=a.id;j.versao=a.versao+1
     if(a.ator===j.ator)dados.anterior=ler(join(pasta(a.id),'saida.json')).perfil
     if(!x.foto&&existsSync(join(pasta(a.id),'foto')))copyFileSync(join(pasta(a.id),'foto'),join(dir,'foto'))
     a.fase='substituída';gravar(a)
   }
   exigir(dados.descricao.trim()||existsSync(join(dir,'foto')),'Descreva ou envie uma imagem.')
 }
 salvar(join(dir,'pedido.json'),dados)
 return fila(j)
}
export async function acervo(req,res,address,name){
 const json=(code,obj)=>res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(obj))
 try{
   const rota=name.slice('/acervo/'.length)
   if(req.method==='GET'&&rota.includes('/')){
     const [id,n]=rota.split('/')
     exigir(['capa.png','exemplo.mp4','ficha.png','final.mp4','pacote.zip'].includes(n),'Mídia ausente')
     const dir=Object.hasOwn(originais,id)?ator(id):pasta(id)
     const file=join(dir,n),len=statSync(file).size
     const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
     const start=range?+range[1]:0,end=range?.[2]?Math.min(len-1,+range[2]):len-1
     if(start>end)return res.writeHead(416).end()
     res.writeHead(range?206:200,{'Content-Type':n.endsWith('.png')?'image/png':n.endsWith('.zip')?'application/zip':'video/mp4','Content-Length':end-start+1,'Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff',...(range?{'Content-Range':'bytes '+start+'-'+end+'/'+len}:{})})
     return createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
   }
   exigir(req.headers['x-rodolfi']==='local','Abra pelo Rodolfi.')
   if(req.method==='GET'){
     if(rota==='lista')return json(200,ids().map(estado).sort((a,b)=>b.criado-a.criado))
     return json(200,estado(rota))
   }
   exigir(req.method==='POST'&&req.headers.origin==='http://'+address,'Origem inválida.')
   let size=0
   if(rota==='upload'){
     const id=uuid(),f=await open(join(root,id+'.bin'),'wx')
     try{for await(const chunk of req){size+=chunk.length;exigir(size<=1024**3,'Até 1 GB.');await f.writeFile(chunk)}}finally{await f.close()}
     exigir(size>0,'Arquivo vazio.')
     return json(200,{id})
   }
   const parts=[]
   for await(const p of req){size+=p.length;exigir(size<64000,'Pedido longo.');parts.push(p)}
   const x=JSON.parse(Buffer.concat(parts))
   if(rota==='novo')return json(202,criar(x))
   const j=estado(x.id),dir=pasta(x.id)
   exigir(x.hash&&x.hash===j.hash&&x.versao===j.versao&&hash(join(dir,'ficha.png'))===j.hash,'Versão diferente.')
   if(j.op==='aprovar'&&rota==='aprovar')return json(200,j)
   exigir(j.fase==='aprovação','Esta ficha não está mais ativa.')
   if(rota==='cancelar'){j.fase='cancelada';gravar(j);return json(200,j)}
   exigir(rota==='aprovar'&&x.aprovar===true,'Confirme a aprovação.')
   salvar(join(dir,'aprovacao.json'),{hash:j.hash,versao:j.versao,data:Date.now(),nome:j.nome})
   const pedido=ler(join(dir,'pedido.json'))
   j.op='aprovar';salvar(join(dir,'pedido.json'),{...pedido,op:j.op})
   return json(202,fila(j))
 }catch(e){if(!res.headersSent)json(400,{error:'Confira os arquivos, a escolha e a versão atual.'})}
}
