import {freemem} from 'node:os'
import {spawn,execFile} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'
const py=name=>['-B','-X','utf8',fileURLToPath(new URL('./tools/'+name+'.py',import.meta.url))]
let checking=false
let status={stage:'Pronto',n:0}
export async function mailLab(mode){
 if(['pilotSend','pilotStatus'].includes(mode)){
  const {stdout}=await promisify(execFile)('python',[...py('mail_pilot'),mode],{windowsHide:true,timeout:180000})
  return {receipts:JSON.parse(stdout)}
 }
 if(['connect','verify','tls'].includes(mode)){
  if(checking)return {message:'Já existe uma verificação em andamento.'}
  checking=true
  try{
   const {stdout}=await promisify(execFile)('python',[...py('smtp2go_check'),mode],{windowsHide:true,timeout:180000})
   return JSON.parse(stdout)
  }catch{return {message:'Verificação indisponível neste PC.'}}
  finally{checking=false}
 }
 if(mode==='preview'){
  const {stdout}=await promisify(execFile)('python',py('mail_templates'),{windowsHide:true})
  let pilot=[]
  try{pilot=JSON.parse(await readFile(join(process.env.LOCALAPPDATA,'Rodolfi','MailLab','piloto-01.json'),'utf8'))}catch{}
  return {templates:JSON.parse(stdout),pilot,status}
 }
 if(mode==='start'&&!status.running){
  if(freemem()<768*1048576)return {stage:'Pouca RAM · libere pelo menos 768 MB e tente novamente',n:0}
  let since=performance.now(),base=0
  status={running:true,stage:'Preparando',n:0}
  const cp=spawn('python',py('mail_lab'),{windowsHide:true,stdio:['ignore','pipe','pipe']})
  let out='',buf=''
  cp.stdout.on('data',x=>out+=x)
  cp.stderr.on('data',x=>{
   buf+=x
   const rows=buf.split('\n');buf=rows.pop()
   for(const row of rows)try{const {stage,n,rss}=JSON.parse(row);if(stage){
    const now=performance.now()
    if(stage!==status.stage){since=now;base=n}
    const rate=Math.round((n-base)*1000/Math.max(1,now-since))
    Object.assign(status,{stage,n,rate,rss,peak:Math.max(status.peak||0,rss||0),free:Math.floor(freemem()/1048576)})
   }}catch{}
  })
  const fail=()=>status={stage:'Falha no teste local',n:0}
  cp.on('error',fail)
  cp.on('close',code=>{
   try{const result=JSON.parse(out);if(code||result.verified!==10000)return fail()
    status={stage:'Concluído',n:10000,peak:status.peak,result}
   }catch{fail()}
  })
 }
 return status
}
