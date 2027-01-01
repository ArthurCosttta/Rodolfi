// Retorna somente limites, nunca identificadores da conta ou credenciais.
import {selecionar,comando,verificarConta} from '../agentes.mjs'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
async function codex(p){
 const [exe,args,env]=comando(p)
 const child=spawn(exe,[...args,'app-server'],{env,stdio:['pipe','pipe','ignore'],windowsHide:true,timeout:20000})
 const lines=createInterface({input:child.stdout})
 child.stdin.on('error',()=>{})
 const send=(id,method,params)=>child.stdin.write(JSON.stringify({id,method,params})+'\n')
 try{
  const result=await new Promise((resolve,reject)=>{
   child.once('error',reject);child.once('exit',()=>reject(Error()))
   lines.on('line',line=>{
    let r
    try{r=JSON.parse(line)}catch{return}
    if(r.id===1){
     if(r.error)return reject(Error())
     send(undefined,'initialized')
     send(2,'account/rateLimits/read')
    }
    if(r.id===2)resolve(r.result||{})
   })
   send(1,'initialize',{clientInfo:{name:'rodolfi',title:'Rodolfi',version:'1.0'}})
  })
  const limits=result.rateLimitsByLimitId?.codex||result.rateLimits
  return [limits?.primary,limits?.secondary].filter(v=>v&&Number.isFinite(v.usedPercent)).map(v=>({
   label:v.windowDurationMins===10080?'Semana':v.windowDurationMins===300?'5 horas':v.windowDurationMins?Number(v.windowDurationMins)+' min':'Limite',
   remaining:Math.max(0,Math.min(100,100-v.usedPercent)),reset:Number(v.resetsAt)||null
  }))
 }finally{lines.close();child.stdin.end()}
}
try{
 const p=selecionar(process.argv[2])
 let windows=[]
 if(p.agente==='codex')windows=await codex(p)
 if(p.agente==='agy'){
  const r=await verificarConta(p)
  for(const line of r.cota.split('\n')){
   const m=line.replaceAll('·',' ').match(/(Gemini Models|Claude and GPT models)\s+(Weekly|Five Hour) Limit Remaining\s*[·:\s]*(\d+)%/i)
   if(m)windows.push({label:(m[1].startsWith('Gemini')?'Gemini':'Claude/GPT')+' · '+(m[2]==='Weekly'?'Semana':'5 horas'),remaining:Math.min(100,Number(m[3]))})
  }
 }
 if(!windows.length)throw Error()
 console.log(JSON.stringify({windows,at:Date.now()}))
}catch{console.log(JSON.stringify({error:'Uso indisponível. Confira o login deste perfil em Conexões.'}))}