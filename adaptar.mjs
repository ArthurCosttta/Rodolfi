import {iniciar,selecionar,modelos} from './agentes.mjs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {mkdtemp,readFile,writeFile,rm,readdir} from 'node:fs/promises'
const run=promisify(execFile),busy=new Set()
const local=n=>fileURLToPath(new URL(n,import.meta.url))
export function parse(text){
 const assets=[],takes=[],offer=[]
 for(const line of text.split(/\r?\n/)){
  const [kind,name,role,prompt,video]=line.trim().replace(/^[-*# ]+/, '').split('|').map(x=>x.trim().replace(/^\*\*(.+)\*\*$/,'$1'))
  if(kind==='OFERTA'&&name)offer.push(name)
  if(['IMAGEM','MATERIAL','DIREÇÃO'].includes(kind)&&name&&role&&prompt)assets.push({kind,name,role,prompt})
  if(kind==='TAKE'&&name&&role&&prompt&&video)takes.push({time:name,refs:role.split(',').map(x=>x.trim()),speech:prompt,prompt:video})
 }
 const names=new Set(assets.map(a=>a.name))
 const fail=msg=>{throw Object.assign(Error(),{review:msg})}
 if(!text.trim())fail('O Codex terminou sem devolver um plano de revisão.')
 if(!offer.length||!assets.length||!takes.length)fail('O Codex devolveu um plano sem '+[!offer.length&&'oferta',!assets.length&&'materiais',!takes.length&&'takes'].filter(Boolean).join(', ')+'.')
 if(assets.length!==names.size)fail('O Codex repetiu o nome de um material. Solicite nomes únicos.')
 for(const t of takes)for(const ref of t.refs){
  if(!ref)fail('O Codex deixou um vínculo de take vazio.')
  if(!names.has(ref)){
   names.add(ref)
   assets.push({kind:'MATERIAL',name:ref,role:'Referência sem ficha. Confira antes de aprovar.',prompt:'Identifique e anexe a referência correta deste take.'})
  }
 }
 return {offer:offer.join('\n'),assets,takes}
}
async function analyze(data,video){
 const p=selecionar(data.profile)
 if(p.agente!=='codex'||!video.length)throw Error()
 const model=data.model||(await modelos(p))[0].slug
 const dir=await mkdtemp(join(tmpdir(),'rodolfi-ref-'))
 try{
  await writeFile(join(dir,'referencia.mp4'),video)
  const opts={cwd:dir,windowsHide:true,timeout:95000}
  const {stdout}=await run('ffprobe',['-v','error','-protocol_whitelist','file','-f','mov','-show_entries','format=duration','-of','csv=p=0','referencia.mp4'],opts)
  const duration=Number(stdout)
  if(!(duration>0&&duration<=600))throw Error()
  await run('ffmpeg',['-v','error','-protocol_whitelist','file','-f','mov','-i','referencia.mp4','-an','-vf','fps='+Math.max(1,Math.min(4,180/duration))+',scale=208:320:force_original_aspect_ratio=decrease,pad=208:320:(ow-iw)/2:(oh-ih)/2,tile=5x4','-frames:v','30','%03d.jpg'],opts)
  const images=(await readdir(dir)).filter(f=>f.endsWith('.jpg')).sort().map(f=>join(dir,f))
  if(!images.length)throw Error()
  const input=await readFile(local('./prompts/adaptar.md'),'utf8')+'\nPranchas com 5 colunas, leitura horizontal, '+Math.max(1,Math.min(4,180/duration))+' quadros/s. Duração '+duration+'s.\nMarca e oferta\n'+data.offer+'\nPedido\n'+data.request
  const child=iniciar(p,dir,input,true,model,'',images)
  const answer=await new Promise((resolve,reject)=>{
   let out=''
   const timer=setTimeout(()=>child.kill(),480000)
   child.stdout.setEncoding('utf8').on('data',s=>{out+=s;if(out.length>12000000)child.kill()})
   child.stderr.resume()
   child.on('error',reject).on('close',code=>{
    clearTimeout(timer)
    if(code!==0)return reject(Object.assign(Error(),{review:code===null?'A análise excedeu o limite de tempo ou de saída.':'O Codex interrompeu a análise. Confira a conta e o modelo selecionados.'}))
    let last=''
    for(const l of out.split('\n'))try{const e=JSON.parse(l);if(e.type==='item.completed'&&e.item?.type==='agent_message')last=e.item.text}catch{}
    resolve(last)
   })
  })
  return {...parse(answer),model,input}
 }finally{await rm(dir,{recursive:true,force:true})}
}
export async function adaptar(req,res,address){
 const send=data=>res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(data))
 if(req.method!=='POST'||req.headers.origin!=='http://'+address||req.headers['x-rodolfi']!=='pre')return res.writeHead(403).end()
 const op=req.url.split('/').at(-1)
 if(!['login','status','image','analyze'].includes(op))return res.writeHead(404).end()
 const group=op==='analyze'?'plan':'flow'
 if(busy.has(group))return send({error:'Já existe uma operação em andamento. Aguarde.'})
 busy.add(group)
 try{
  const chunks=[]
  let size=0
  for await(const c of req){size+=c.length;if(size>(group==='plan'?260000000:32000))throw Error();chunks.push(c)}
  const buf=Buffer.concat(chunks)
  if(group==='plan'){
   const i=buf.indexOf(10)
   if(i<1||i>64000)throw Error()
   return send(await analyze(JSON.parse(buf.subarray(0,i)),buf.subarray(i+1)))
  }
  const result=await new Promise((resolve,reject)=>{
   const child=execFile('python',['-B','-X','utf8',local('./tools/flow_rodolfi.py')],{windowsHide:true,maxBuffer:18000000,timeout:1250000},(err,s)=>err?reject(err):resolve(s))
   child.stdin.on('error',()=>{})
   child.stdin.end(JSON.stringify({op,prompt:buf.toString()}))
  })
  send(JSON.parse(result))
 }catch(e){send({error:e.review|| (group==='plan'?'Plano incompleto. Confira o Codex e use um MP4 de até 10 min e 250 MB.':'Falha no conector. Confira o Flow antes de tentar novamente.')})}
 finally{busy.delete(group)}
}
