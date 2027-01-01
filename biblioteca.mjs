import {admin} from './acesso.mjs'
import { catalogoDAE, ligarRoteiros, importarFormato } from './dae.mjs'
import { salvarLote } from './lotes.mjs'
// O servidor só chama o instalador local com argumentos fixos. Os ZIPs nunca são executados.
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {readFile, readdir, stat, mkdtemp, rm, rmdir, open} from 'node:fs/promises'
import {join} from 'node:path'

const base = new URL('./',import.meta.url)
const pasta = new URL('formatos/',base)
const indice = new URL('biblioteca/cache/catalogo.json',base)
const pausas = new URL('biblioteca/pausados.json',base)
let fila = Promise.resolve(), chave, valor, etag, checked = 0

function python(data,upload) {
  return new Promise((resolve,reject)=>{
    const prog=process.platform==='win32'?'python':'python3'
    const p=spawn(prog,['-I','-X','utf8','tools/formato.py',upload || (data?'--api':'--sync')],
      {cwd:fileURLToPath(base),windowsHide:true,stdio:['pipe','pipe','pipe']})
    let saida='',erro=''
    p.stdout.setEncoding('utf8')
    p.stderr.setEncoding('utf8')
    p.stdout.on('data',x=>saida+=x)
    p.stderr.on('data',x=>erro+=x)
    p.on('error',()=>reject(Error('Confira se o Python 3 está instalado.')))
    p.on('close',code=>code===0?resolve(saida):reject(Error(erro.trim().slice(-380)||'Falha de sincronização.')))
    p.stdin.on('error',()=>{})
    p.stdin.end(data?JSON.stringify(data):'')
  })
}
async function marca(path){
  const s=await stat(path,{bigint:true}).catch(()=>null)
  return s?[s.size,s.mtimeNs,s.ctimeNs,s.ino].join('-'):''
}
async function atualizar(force=false) {
  if(!force && valor && Date.now()-checked<600)return
  const items=await readdir(pasta,{withFileTypes:true}).catch(e=>{if(e.code==='ENOENT')return [];throw e})
  const arquivos=items.filter(e=>e.isFile()&&/^[^.].*\.zip$/i.test(e.name)).map(e=>e.name).sort()
  const stamp=JSON.stringify([await marca(pausas),...(await Promise.all(arquivos.map(async n=>[n,await marca(new URL(encodeURIComponent(n),pasta))])))])
  if(force||chave!==stamp){
    await python()
    const {formats,errors,paused,files}=JSON.parse(await readFile(indice,'utf8'))
    for(const f of formats)f.versions=files.filter(v=>v.id===f.id).map(v=>v.rev).sort((a,b)=>b-a)
    valor=JSON.stringify({formats,errors,paused})
    etag='"'+createHash('sha256').update(valor).digest('hex')+'"'
    chave=stamp
  }
  checked=Date.now()
}
export async function api(req,res,endereco,path) {
  const json=(code,v)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(v))}
  try{
    if(req.method==='GET'&&path==='/api/formatos'){
      fila=fila.catch(()=>{}).then(()=>atualizar())
      await fila
      const atual=JSON.parse(valor),dae=catalogoDAE()
      await ligarRoteiros(dae.formats).catch(()=>{for(const f of dae.formats)f.roteiroInvalido=true})
      for(const k of ['formats','paused','errors'])atual[k]=[...dae[k],...atual[k]]
      if(!admin(req)){
        atual.formats=atual.formats.map(({id,name,rev,digest,dae,estrutura,roteiroInvalido,seconds,ratio,assets,assinatura,production})=>({
          id,name,rev,digest,dae,estrutura,roteiroInvalido,seconds,ratio,assinatura,rule:'',assets:assets.map(({src,type,role,length})=>({src,type,role,length,name:'Prévia'})),
          production:production?{etapas:production.etapas.map(()=>({})),skill:production.skill?{ladoMenor:production.skill.ladoMenor}:undefined}:undefined
        }))
        atual.errors=[]
      }
      const corpo=JSON.stringify(atual)
      etag='"'+createHash('sha256').update(corpo).digest('hex')+'"'
      const headers={'Vary':'X-Gestao','ETag':etag,'Cache-Control':'private, no-store','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff'}
      if(req.headers['if-none-match']===etag)return res.writeHead(304,headers).end()
      return res.writeHead(200,headers).end(corpo)
    }
    if(req.method!=='POST'||!['/api/pacote','/api/importar','/api/lote'].includes(path))return json(404,{error:'Ação indisponível.'})
    const upload=path==='/api/importar'
    if(req.headers.origin!=='http://'+endereco||req.headers['x-rodolfi']!=='local'||req.headers['content-type']!==(upload?'application/zip':'application/json'))
      return json(403,{error:'Abra o aplicativo no servidor local.'})
    if(upload){
      const size=Number(req.headers['content-length'])
      if(!Number.isSafeInteger(size)||size<=0||size>2**31)return json(413,{error:'Use um pacote ativo de até 2 GiB. Guarde o histórico separado.'})
      const dir=await mkdtemp(join(fileURLToPath(base),'.importacao-'))
      try{
        const source=join(dir,'pacote.zip')
        const file=await open(source,'wx')
        let n=0
        try{
          for await(const chunk of req){
            n+=chunk.length
            if(n>size)throw Error('Tamanho diferente do declarado.')
            await file.writeFile(chunk)
          }
          if(n!==size)throw Error('ZIP incompleto.')
        }finally{await file.close()}
        fila=fila.catch(()=>{}).then(async()=>{
          if(req.headers['x-arquivo']){
            const instalado=await importarFormato(source,decodeURIComponent(req.headers['x-arquivo']))
            if(instalado)return instalado
          }
          await python(null,source)
          await atualizar(true)
        })
        const resultado=await fila
        return json(resultado?.erro?400:200,resultado||{ok:true})
      }finally{
        await rm(join(dir,'pacote.zip'),{force:true})
        await rmdir(dir)
      }
    }
    let tamanho=0,bytes=[]
    for await(const parte of req){
      tamanho+=parte.length
      if(tamanho>(path==='/api/lote'?4*1024*1024:20480))return json(413,{error:'Pedido muito longo.'})
      bytes.push(parte)
    }
    const dados=JSON.parse(Buffer.concat(bytes).toString('utf8'))
    if(path==='/api/lote')return json(200,await salvarLote(dados))
    if(!dados||!['pausar','preparar'].includes(dados.acao)||typeof dados.id!=='string'||!/^[a-z][a-z0-9-]{1,47}$/.test(dados.id))
      return json(400,{error:'Confira o formato.'})
    fila=fila.catch(()=>{}).then(async()=>{
      const resultado=await python(dados)
      chave=null
      await atualizar(true)
      return JSON.parse(resultado)
    })
    return json(200,await fila)
  }catch(e){json(400,{error:e.message})}
}
