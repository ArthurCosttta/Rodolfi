import '../dist/lote.js'
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
const {compilar,item,pedido}=globalThis.RodolfiLote
const raiz=fileURLToPath(new URL('../',import.meta.url))
const [id,indice,acao]=process.argv.slice(2)
async function gerar(){
  if(!/^\d{14}-[0-9a-f]{8}$/.test(id||'')||!indice||acao&&acao!=='--preparar')
    throw Error('Use node tools/lote.mjs ID NUMERO [--preparar].')
  const n=Number(indice)
  const pasta=join(raiz,'lotes',id)
  const lote=compilar(JSON.parse(await readFile(join(pasta,'lote.json'),'utf8')))
  const {perfil,r,p,roteiro}=item(lote,n)
  const fonte=join(pasta,'roteiros',r+'.txt')
  const texto=await readFile(fonte,'utf8').catch(e=>{if(e.code==='ENOENT')return null;throw e})
  if(lote.modo==='ideia'){
    if(!texto?.trim()&&acao)throw Error('Aprove e salve roteiros/'+r+'.txt antes de preparar as variações.')
    if(texto?.trim()){roteiro.texto=texto;lote.modo='texto'}
  }else if(roteiro.texto!==texto)throw Error('O texto aprovado mudou. Confira a versão do lote antes de prosseguir.')
  const msg=pedido(lote,n)
  if(!acao)return console.log(msg)
  const destino=join(pasta,'itens',r+'-'+p)
  await mkdir(join(pasta,'itens'),{recursive:true})
  if(perfil.digest){
    const py=spawnSync(process.platform==='win32'?'python':'python3',['-I','-X','utf8','tools/formato.py','--sync'],{cwd:raiz,encoding:'utf8'})
    if(py.status!==0)throw Error(py.stderr||'Confira a instalação do Python.')
    const catalogo=JSON.parse(await readFile(join(raiz,'biblioteca/cache/catalogo.json'),'utf8'))
    if(catalogo.paused.includes(perfil.fid)||!catalogo.formats.some(f=>f.id===perfil.fid&&f.digest===perfil.digest&&!!f.production===perfil.motor))
      throw Error('Versão indisponível ou alterada. Confira o pacote antes de preparar.')
  }
  try{await mkdir(destino)}
  catch(e){if(e.code==='EEXIST')throw Error('Esta pasta já existe. Revise o item preservado.');throw e}
  await writeFile(join(destino,'PEDIDO.md'),msg+'\n',{flag:'wx'})
  await copyFile(fonte,join(destino,'Roteiro.txt'))
  await writeFile(join(destino,'perfil.json'),JSON.stringify(perfil,null,2))
  if(perfil.motor&&perfil.digest){
    const py=spawnSync(process.platform==='win32'?'python':'python3',['-I','-X','utf8','tools/formato.py','--recursos',id,r+'-'+p],{cwd:raiz,encoding:'utf8'})
    if(py.status!==0)throw Error(py.stderr||'Pedido salvo. Confira os materiais do pacote.')
  }
  console.log(destino)
}
gerar().catch(e=>{console.error(e.message);process.exitCode=1})

