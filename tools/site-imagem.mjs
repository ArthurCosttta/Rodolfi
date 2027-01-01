import {readFile,writeFile,mkdir,mkdtemp} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {createInterface} from 'node:readline/promises'
import {spawn} from 'node:child_process'
import {comando,selecionar} from '../agentes.mjs'
const args=process.argv.slice(2)
const mode=['--previa','--pesquisa'].includes(args[0])?args.shift():''
let pedido=args.join(' ').trim()
if(!pedido){
 if(process.stdin.isTTY){
  const ui=createInterface({input:process.stdin,output:process.stdout})
  try{pedido=await ui.question('Pedido > ')}finally{ui.close()}
 }else{
 process.stdin.setEncoding('utf8')
 for await(const chunk of process.stdin)pedido+=chunk
 }
 pedido=pedido.trim()
}
if(!pedido || pedido.length>12000)throw Error('Use um pedido de 1 a 12.000 caracteres.')
const mestre=(await readFile(new URL('../prompts/site-imagem.md',import.meta.url),'utf8')).trim()
const pesquisa=mode==='--pesquisa'
const base=pesquisa?mestre.split('06. Execução')[0]+'Faça somente a pesquisa ao vivo. Liste fontes abertas, nível de acesso, concorrentes e referências, depois a direção de arte específica. Sem gerar imagem.\n\nPEDIDO DO USUÁRIO':mestre
const prompt=base+'\n'+pedido
if(mode==='--previa'){console.log(prompt);process.exit(0)}
const root=fileURLToPath(new URL('../../FrieSite/pesquisas/',import.meta.url))
await mkdir(root,{recursive:true})
const dir=await mkdtemp(join(root,'site-'))
await writeFile(join(dir,'pedido.txt'),prompt)
console.log(dir)
const [exe,pre,env]=comando(selecionar('codex'))
const params=[...pre,'-a','never','exec','--ephemeral','--ignore-user-config','--ignore-rules','--skip-git-repo-check','--sandbox','read-only','--web-search','live','-c','features.shell_tool=false','-c','mcp_servers={}','-c','features.image_generation='+!pesquisa,'--json','-o','resultado.md','-']
const child=spawn(exe,params,{cwd:dir,env,windowsHide:true,timeout:600000,stdio:'pipe'})
let error='',buffer='',buscas=0,imagens=0
child.stderr.on('data',s=>error=(error+s).slice(-3000))
child.stdout.setEncoding('utf8')
child.stdout.on('data',s=>{
 buffer+=s
 const lines=buffer.split('\n');buffer=lines.pop()
 for(const line of lines){
  let e;try{e=JSON.parse(line)}catch{continue}
  if(e.type==='item.completed'&&e.item?.type==='web_search')console.log('Consulta',++buscas)
  if(e.type==='item.completed'&&/image_gen/.test(e.item?.type||''))console.log('Geração de imagem',++imagens)
  if(e.type==='error')error+=e.message||''
 }
})
child.stdin.on('error',()=>{})
child.stdin.end(prompt)
const code=await new Promise((ok,no)=>{child.on('error',no);child.on('close',ok)})
if(code!==0){console.error(/401|unauthorized/i.test(error)?'Verifique o login Codex da sessão do PC.':'Falha na execução. Confira o Codex e a conexão.');process.exit(1)}
console.log('Resposta:',join(dir,'resultado.md'))
if(!buscas)console.warn('Nenhum evento de pesquisa confirmado. Confira as fontes.')
if(!pesquisa&&!imagens)console.warn('Nenhum evento de imagem confirmado. Confira o resultado antes de iniciar a reconstrução.')
