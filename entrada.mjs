import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const pasta=fileURLToPath(new URL('./',import.meta.url))
export function observarEntrada(){
  const p=spawn(process.platform==='win32'?'python':'python3',['-I','-X','utf8','tools/dae/entrada.py','--seguir'],{
    cwd:pasta,windowsHide:true,stdio:['pipe','ignore','inherit']
  })
  p.stdin.on('error',()=>{})
  p.on('error',()=>console.error('Entrada-DAE indisponível. Verifique o Python local.'))
  return p
}
// Permite ligar o observador a um estúdio que já estava aberto sem interromper uma produção.
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const pid=Number(process.argv[2])
  if(!Number.isSafeInteger(pid)||pid<1)throw Error('Indique a sessão do servidor local.')
  process.kill(pid,0)
  const filho=observarEntrada()
  const relogio=setInterval(()=>{
    try{process.kill(pid,0)}catch{filho.stdin.end();clearInterval(relogio)}
  },2000)
  filho.once('close',()=>clearInterval(relogio))
}
