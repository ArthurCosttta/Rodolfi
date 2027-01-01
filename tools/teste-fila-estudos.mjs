import {despachante,rotear} from '../fila-estudos.mjs'
import assert from 'node:assert/strict'
import {setImmediate as ciclo} from 'node:timers/promises'
const lista=['a','b'].map(slug=>({slug,niveis:['medium','high'],padrao:'high'}))
const op={modelo:'a',forca:'high',leitor:'b'}
assert.equal(rotear(lista,op).leitura.modelo,'a')
assert.deepEqual(rotear(lista,{...op,modo:'auto'}),{leitura:{modelo:'b',forca:'medium'},criacao:{modelo:'a',forca:'high'}})
assert.equal(rotear(lista,{...op,modo:'manual',nivel:'ultra'}),null)
assert.equal(rotear(lista,{...op,modo:'auto',leitor:'removido'}),null)
const tarefas=new Map(),perfis=new Set(),fins=[],ordem=[]
for(const [id,perfil] of ['','a','b','a','',''].entries()){
  tarefas.set(id,{id,ordem:id,fase:id===4?'pausado':'fila',tarefa:perfil?'aprender':'analisar',rota:{perfil}})
}
const fila=despachante(tarefas,p=>{
  if(perfis.has(p))return null
  perfis.add(p)
  return ()=>perfis.delete(p)
},async j=>{
  j.fase='rodando'
  ordem.push(j.id)
  await new Promise(ok=>{fins[j.id]=ok})
  j.fase='pronto'
})
fila.rodar()
fila.rodar()
assert.deepEqual(ordem,[0,1,2])
fins[0]();fins[1]()
await ciclo();await ciclo()
assert.deepEqual(ordem,[0,1,2,3,5])
for(const n of [2,3,5])fins[n]()
await ciclo()
assert.equal(fila.ativos.size,0)
assert.equal(perfis.size,0)
console.log('OK fila, pausa, concorrência, perfis e roteamento')
