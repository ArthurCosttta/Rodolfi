// Só registra um sinal por conta. Os comentários continuam na Meta.
export default {async fetch(req,env){
 const u=new URL(req.url)
 const reply=(t,s=200)=>new Response(t,{status:s,headers:{'cache-control':'no-store','content-type':'text/plain'}})
 if(u.pathname==='/live'&&req.method==='GET'&&req.headers.get('authorization')==='Bearer '+env.READER&&env.LIVE){
  if(req.headers.get('upgrade')?.toLowerCase()!=='websocket')return reply('',426)
  return channel(env).fetch('https://internal/live',{headers:{Upgrade:'websocket'}})
 }
 if(u.pathname==='/signal'&&req.method==='GET'&&req.headers.get('authorization')==='Bearer '+env.READER){
  const result=await env.DB.prepare('SELECT signal FROM wake WHERE slot=1').first()
  return reply(result?.signal||'0')
 }
 if(u.pathname!=='/instagram')return reply('',404)
 if(req.method==='GET'){
  const get=k=>u.searchParams.get('hub.'+k)
  return get('mode')==='subscribe'&&get('verify_token')===env.VERIFY?reply(get('challenge')):reply('',403)
 }
 if(req.method!=='POST')return reply('',405)
 const sig=req.headers.get('x-hub-signature-256')||''
 if(!/^sha256=[a-f0-9]{64}$/i.test(sig)||Number(req.headers.get('content-length'))>1048576)return reply('',403)
 const raw=await req.arrayBuffer()
 if(raw.byteLength>1048576)return reply('',413)
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(env.APP_SECRET),{name:'HMAC',hash:'SHA-256'},false,['verify'])
 if(!await crypto.subtle.verify('HMAC',key,Uint8Array.from(sig.slice(7).match(/../g),x=>parseInt(x,16)),raw))return reply('',403)
 let payload
 try{payload=JSON.parse(new TextDecoder().decode(raw))}catch{return reply('',400)}
 if(payload?.object==='instagram'&&payload.entry?.some(e=>String(e.id)===env.PROFILE&&e.changes?.some(c=>c.field==='comments'))){
  const signal=crypto.randomUUID()
  await env.DB.prepare('INSERT OR REPLACE INTO wake(slot,signal) VALUES (1,?)').bind(signal).run()
  // O sinal persistido continua disponível mesmo se o canal cair.
  if(env.LIVE){
   try{await channel(env).fetch('https://internal/notify',{method:'POST',body:signal})}catch{}
  }
 }
 return reply('OK')
}}
function channel(env){return env.LIVE.get(env.LIVE.idFromName(env.PROFILE))}

// Durable Object por perfil. Nenhum texto, token ou identificador de comentário no socket.
export class CommentChannel {
 constructor(ctx){this.ctx=ctx}
 async fetch(req){
  const path=new URL(req.url).pathname
  if(path==='/live'&&req.headers.get('upgrade')?.toLowerCase()==='websocket'){
   const [client,server]=Object.values(new WebSocketPair())
   this.ctx.acceptWebSocket(server)
   return new Response(null,{status:101,webSocket:client})
  }
  if(path==='/notify'&&req.method==='POST'){
   const signal=await req.text()
   if(!/^[a-f0-9-]{36}$/.test(signal))return new Response(null,{status:400})
   for(const ws of this.ctx.getWebSockets()){
    try{ws.send(signal)}catch{}
   }
   return new Response(null,{status:204})
  }
  return new Response(null,{status:404})
 }
 webSocketMessage(ws){ws.close(1008,'read only')}
 webSocketClose(ws,code){try{ws.close(code)}catch{}}
 webSocketError(ws){try{ws.close(1011)}catch{}}
}
