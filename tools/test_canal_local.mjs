import {makeListener} from './canal-local.mjs'
import {makeClock} from './relogio-local.mjs'
import {PassThrough} from 'node:stream'
import {EventEmitter} from 'node:events'
import assert from 'node:assert/strict'
let starts=0
const calls=[],child=Object.assign(new EventEmitter(),{stdin:new PassThrough(),stdout:new PassThrough(),stderr:new PassThrough()})
const clock=makeClock(async q=>{calls.push(q);return {active:true}})
const live=makeListener(clock,()=>{starts++;return child},new Set())
live.start();live.start()
assert.equal(starts,1)
const emit=(pid,state)=>child.stdout.write(JSON.stringify({pid,state})+'\n')
emit('inactive','wake')
assert.equal(calls.length,0)
await clock.poll('demo')
emit('demo','live')
emit('demo','wake')
await new Promise(setImmediate)
assert.equal(calls.length,2)
assert.equal(calls[1].signal,true)
assert.equal(live.status('demo').state,'live')
assert.equal(live.status('other').events.length,0)
child.emit('close')
assert.equal(live.status('demo').state,'offline')
console.log('Canal offline OK: uma conexão, isolamento, aviso e desconexão')
