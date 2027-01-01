import {mailLab} from './mail-lab.mjs'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {createServer} from 'node:http'
import {createReadStream,createWriteStream} from 'node:fs'
import {mkdtemp,rm} from 'node:fs/promises'
import {pipeline} from 'node:stream/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

import {makeClock} from './tools/relogio-local.mjs'
import {makeListener} from './tools/canal-local.mjs'
const clock=makeClock(run)
const children=new Set()
const live=makeListener(clock,()=>spawn('python',['-B','-X','utf8',fileURLToPath(new URL('./tools/instagram_live.py',import.meta.url))],{windowsHide:true}),children)
process.on('exit',()=>{for(const child of children)child.kill()})
function run(payload){
  return new Promise((resolve,reject)=>{
    const child=spawn('python',['-B','-X','utf8',fileURLToPath(new URL('./tools/agenda.py',import.meta.url))],{windowsHide:true})
    children.add(child)
    const timer=setTimeout(()=>{child.kill();reject(Error())},payload.op==="automation"?180000:55000)
    let data=''
    child.stderr.resume()
    child.stdin.on('error',()=>{})
    child.on('error',reject)
    child.on('exit',()=>{clearTimeout(timer);children.delete(child);if(payload.op==='studio')studios.delete(payload.origin.slice(7));if(!data.trim())reject(Error())})
    child.stdout.on('data',chunk=>{
      data+=chunk
      if(data.includes('\n')){
        clearTimeout(timer)
        try{resolve(JSON.parse(data))}catch{reject(Error())}
      }
    })
    child.stdin.end(JSON.stringify(payload)+'\n')
  })
}
const studios=new Map()
function studio(address){
  if(!studios.has(address)){
    const pending=run({op:'studio',origin:'http://'+address})
    studios.set(address,pending)
    pending.catch(()=>studios.delete(address))
  }
  return studios.get(address)
}
export async function agenda(req,res,address){
  res.setHeader('Cache-Control','no-store')
  if(req.method!=='POST'||req.headers.origin!=='http://'+address||req.headers['x-rodolfi']!=='local')return res.writeHead(403).end()
  const json=data=>res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(data))
  let tmp
  try{
    const size=Number(req.headers['content-length'])
    if(!Number.isSafeInteger(size)||size<1)throw Error()
    if(req.headers['x-plan']){
      if(size>512*1024*1024)throw Error()
      const {item,id,review}=JSON.parse(decodeURIComponent(req.headers['x-plan']))
      tmp=await mkdtemp(join(tmpdir(),'rodolfi-plan-'))
      const file=join(tmp,'video.mp4'),out=join(tmp,'pacote.zip')
      await pipeline(req,createWriteStream(file))
      const result=await run({op:'zip',id,item,file,out,review})
      if(result.error)return json(result)
      if(result.lot)return json(result)
      res.writeHead(200,{'Content-Type':'application/zip'})
      return await pipeline(createReadStream(out),res)
    }
    if(size>160000)throw Error()
    const parts=[]
    for await(const part of req)parts.push(part)
    const request=JSON.parse(Buffer.concat(parts))
    if(request.op==='mailLab')return json(await mailLab(request.mode))
    const {op,id,key,tab,items,lot}=request
    if(op==='automation'&&request.action==='poll'){
      const result=await clock.poll(id,request.signal===true)
      if(result.active)live.start()
      return json(result)
    }
    if(op==='automation'&&request.action==='instagramSignal')return json({managed:true,connected:false})
    if(op==='automation'&&request.action==='treinoLive'){
      const data=await run(request)
      return json(data.error?data:{...data,clock:clock.status(id),channel:live.status(id)})
    }
    if(op==='automation')return json(await run(request))
    if(op==='studio')return json(await studio(address))
    if(!['list','pair','qr','open','read','save'].includes(op))throw Error()
    json(await run({op,id,key,tab,items,lot}))
  }catch{if(!res.headersSent)json({error:'Não foi possível concluir. Confira a Central e a conexão no PC.'})}
  finally{if(tmp)await rm(tmp,{recursive:true,force:true})}
}
// Ponte temporária para quem já está com o Estúdio aberto durante a atualização.
if(process.argv.includes('--agenda-local')){
  createServer((req,res)=>{
    if(req.headers.host!=='127.0.0.1:4185')return res.writeHead(403).end()
    if(req.url==='/api/agenda'){
      if(req.headers.origin==='http://127.0.0.1:4173'){
        res.setHeader('Access-Control-Allow-Origin',req.headers.origin)
        res.setHeader('Access-Control-Allow-Headers','X-Rodolfi, Content-Type')
        if(req.method==='OPTIONS')return res.writeHead(204).end()
        return agenda(req,res,'127.0.0.1:4173')
      }
      return agenda(req,res,req.headers.host)
    }
    if(!['/agenda.html','/agenda.css','/agenda.js'].includes(req.url))return res.writeHead(404).end()
    res.writeHead(200,{'Referrer-Policy':'no-referrer','X-Frame-Options':'SAMEORIGIN','Content-Type':({'html':'text/html','css':'text/css','js':'text/javascript'})[req.url.split('.')[1]]+'; charset=utf-8'})
    createReadStream(new URL('./dist'+req.url,import.meta.url)).pipe(res)
  }).listen(4185,'127.0.0.1')
}
