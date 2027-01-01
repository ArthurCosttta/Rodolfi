// Apenas Request e Response em memória. Sem rede, arquivo de acesso ou serviço externo.
import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import worker,{CommentChannel} from './instagram-hook.mjs'
const base='https://offline.invalid', callback=base+'/instagram'
const signals=[]
const env={PROFILE:'demo',VERIFY:'simulated',READER:'simulated-reader',APP_SECRET:'dummy-test-only',
  DB:{prepare(){return {bind(s){return {async run(){signals.push(s)}}},async first(){return {signal:signals.at(-1)}}}}}}
const call=(url,options)=>worker.fetch(new Request(url,options),env)
const challenge=callback+'?hub.mode=subscribe&hub.challenge=123&hub.verify_token='
assert.equal((await call(challenge+'wrong')).status,403)
assert.equal(await (await call(challenge+env.VERIFY)).text(),'123')
async function event(id,field,valid=true){
 const body=JSON.stringify({object:'instagram',entry:[{id,changes:[{field}]}]})
 const sig=createHmac('sha256',valid?env.APP_SECRET:'wrong').update(body).digest('hex')
 return call(callback,{method:'POST',headers:{'x-hub-signature-256':'sha256='+sig},body})
}
assert.equal((await event('demo','comments',false)).status,403)
await event('other','comments')
await event('demo','messages')
assert.equal(signals.length,0)
assert.equal((await event('demo','comments')).status,200)
assert.equal(signals.length,1)
assert.equal((await call(base+'/signal')).status,404)
assert.equal(await (await call(base+'/signal',{headers:{authorization:'Bearer '+env.READER}})).text(),signals[0])
console.log('Webhook offline OK: desafio, assinatura, perfil, filtro e sinal protegido')


const delivered=[]
const channel=new CommentChannel({getWebSockets:()=>[{send(){throw Error()}},{send:x=>delivered.push(x)}]})
env.LIVE={idFromName:n=>n,get:id=>({fetch:(url,init)=>{assert.equal(id,'demo');return channel.fetch(new Request(url,init))}})}
assert.equal((await call(base+'/live',{headers:{Upgrade:'websocket'}})).status,404)
assert.equal((await call(base+'/live',{headers:{authorization:'Bearer '+env.READER}})).status,426)
await event('demo','comments',false)
await event('other','comments')
assert.deepEqual(delivered,[])
await event('demo','comments')
assert.deepEqual(delivered,[signals.at(-1)])
assert.match(delivered[0],/^[a-f0-9-]{36}$/)
console.log('OK: sinal assinado no canal correto, sem texto, cliente quebrado isolado')
