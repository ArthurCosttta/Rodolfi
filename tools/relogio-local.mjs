import {performance} from 'node:perf_hooks'

// Um relógio por projeto ativo no servidor local. Nenhuma regra é ativada aqui.
export function makeClock(run, now=()=>performance.now(), schedule=setTimeout, cancel=clearTimeout, wall=Date.now){
  const projects=new Map(), period=10000
  function record(s,label){
    s.events.unshift({at:wall()/1000,label})
    s.events.length=Math.min(s.events.length,24)
  }
  function arm(id,s){
    s.timer=schedule(()=>{
      if(projects.get(id)!==s)return
      const late=now()-s.next
      if(late>=1000)record(s,'Relógio do PC atrasou '+(late/1000).toFixed(1)+' s')
      s.next+=period*(1+Math.max(0,Math.floor(late/period)))
      arm(id,s)
      if(s.busy){record(s,'Ciclo pulado · consulta anterior em andamento');return}
      start(id,s,false).catch(()=>{})
    },Math.max(1,Math.ceil(s.next-now())))
    s.timer?.unref?.()
  }
  function start(id,s,signal){
    s.busy=true
    const t=now()
    s.pending=Promise.resolve().then(()=>run({op:'automation',action:'poll',id,signal})).then(result=>{
      if(result?.error||typeof result?.active!=='boolean')throw Error()
      if(!result.active){
        cancel(s.timer);projects.delete(id)
      }else s.active=true
      return result
    }).catch(()=>{
      record(s,'Falha no ciclo local · confira a conexão')
      if(!s.active){cancel(s.timer);projects.delete(id)}
      return {error:'Falha ao consultar as automações.'}
    }).finally(()=>{
      s.duration=Math.round(now()-t)
      s.busy=false
    })
    return s.pending
  }
  function poll(id,signal=false){
    if(typeof id!=='string'||!id||id.length>120)throw Error()
    let s=projects.get(id)
    if(!s){
      s={busy:false,active:false,events:[],next:now()+period}
      projects.set(id,s)
      arm(id,s)
      return start(id,s,signal)
    }
    if(s.busy){
      // Um sinal recebido durante a leitura pode ser posterior à consulta da Meta.
      if(signal&&!s.queued){
        s.queued=s.pending.then(()=>{
          s.queued=null
          if(projects.get(id)===s)return poll(id,true)
          return {active:false}
        })
      }
      return signal?s.queued:s.pending
    }
    if(signal)return start(id,s,true)
    return Promise.resolve({active:s.active,scheduled:true})
  }
  function status(id){
    const s=projects.get(id)
    return s?{running:true,busy:s.busy,duration:s.duration,events:s.events}:{running:false}
  }
  return {poll,status}
}
