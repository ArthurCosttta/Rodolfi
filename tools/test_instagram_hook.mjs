import worker from './instagram-hook.mjs'
import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
let saved=0
const env={VERIFY:'mock',APP_SECRET:'dummy',PROFILE:'123',DB:{prepare:()=>({bind:()=>({run:()=>{saved++}})})}}
const url='https://example.org/instagram'
const send=(id,field,key)=>{
 const body=JSON.stringify({object:'instagram',entry:[{id,changes:[{field}]}]})
 const sig=createHmac('sha256',key).update(body).digest('hex')
 return worker.fetch(new Request(url,{method:'POST',body,headers:{'X-Hub-Signature-256':'sha256='+sig}}),env)
}
assert.equal((await send('123','comments','wrong')).status,403)
await send('999','comments','dummy')
await send('123','messages','dummy')
assert.equal(saved,0)
assert.equal((await send('123','comments','dummy')).status,200)
assert.equal(saved,1)
console.log('OK · assinatura, perfil e evento')
