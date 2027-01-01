import assert from 'node:assert/strict'
import {makeClock} from './relogio-local.mjs'
let t=0, hold, active=true, fail=false
const jobs=new Map(), calls=[]
function set(fn,ms){jobs.set(fn,t+ms);return fn}
const clock=makeClock(async q=>{
  calls.push([q.id,t,q.signal])
  if(hold)await hold
  if(fail)throw Error()
  return {active}
},()=>t,set,k=>jobs.delete(k),()=>t)
async function advance(ms){
  t+=ms
  for(const [fn,at] of [...jobs])if(at<=t){jobs.delete(fn);fn()}
  await new Promise(setImmediate)
}
await Promise.all([clock.poll('a'),clock.poll('a')])
// Aba suspensa por 60 segundos, sem qualquer chamada do navegador
for(let i=0;i<6;i++)await advance(10000)
assert.deepEqual(calls.map(x=>x[1]),[0,10000,20000,30000,40000,50000,60000])
assert.equal((await clock.poll('a')).scheduled,true)
let release
hold=new Promise(done=>release=done)
await advance(10000)
await advance(10000)
assert.equal(calls.length,8)
assert.match(clock.status('a').events[0].label,/pulado/)
const a=clock.poll('a',true),b=clock.poll('a',true)
hold=null;release();await Promise.all([a,b])
assert.equal(calls.length,9)
assert.equal(calls.at(-1)[2],true)
await advance(25600)
assert.equal(calls.length,10)
assert.match(clock.status('a').events[0].label,/atrasou/)
fail=true
await advance(4400)
assert.match(clock.status('a').events[0].label,/Falha/)
fail=false;active=false
await advance(10000)
assert.equal(clock.status('a').running,false)
assert.equal(jobs.size,0)
console.log('OK: 60 s sem aba, concorrência, ciclo lento, webhook, atraso, falha e pausa')
