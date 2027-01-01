import {createInterface} from 'node:readline'

// Um leitor local para todas as abas, inclusive quando o navegador está suspenso.
export function makeListener(clock,spawnReader,children,wall=Date.now){
  let reader, retry, owner, state='offline'
  const events=[]
  function record(label){
    events.unshift({at:wall()/1000,label})
    if(events.length>16)events.pop()
  }
  function accept(line){
    let msg
    try{msg=JSON.parse(line)}catch{return}
    if(!msg||typeof msg.pid!=='string'||!['wake','live','retry','fallback'].includes(msg.state))return
    if(owner!==msg.pid){events.length=0;owner=msg.pid;state='offline'}
    if(msg.state==='wake'){
      if(!clock.status(owner).running)return
      record('Aviso do Instagram recebido')
      clock.poll(owner,true).catch(()=>record('Falha ao processar aviso'))
      return
    }
    if(state!==msg.state){
      state=msg.state
      record({live:'Webhook conectado',retry:'Reconectando o Webhook',fallback:'Leitura de avisos a cada 4 s'}[state])
    }
  }
  function start(){
    if(reader||retry)return
    const child=reader=spawnReader()
    children.add(child)
    child.stderr.resume()
    child.stdin.on('error',()=>{})
    const lines=createInterface({input:child.stdout})
    lines.on('line',accept)
    function stop(){
      if(reader!==child)return
      lines.close()
      children.delete(child);reader=null;state='offline'
      retry=setTimeout(()=>{retry=null;start()},60000)
      retry.unref()
    }
    child.once('error',stop);child.once('close',stop)
  }
  return {start,status:id=>owner===id?{state,events}:{state:'offline',events:[]}}
}
