import {pacote,fontes} from './anexos.mjs'
import {admin} from './acesso.mjs'
import './dist/mensagem.js'
import './dist/lote.js'
import {base,uuid,ler,salvar,exigir} from './agentes.mjs'
import {join,dirname} from 'node:path'
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync,existsSync,readFileSync,readdirSync,writeFileSync,renameSync,createReadStream,lstatSync,realpathSync} from 'node:fs'
import {mkdir,open,unlink,copyFile,writeFile} from 'node:fs/promises'
const lib=join(base,'daes'), index=join(lib,'indice.json')
mkdirSync(lib,{recursive:true})
const estado=()=>existsSync(index)?ler(index):{}
const hash=b=>createHash('sha256').update(b).digest('hex')
const valido=h=>/^[a-f0-9]{64}$/.test(h)
const texto=p=>readFileSync(p,'utf8').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
function executar(a){
  return new Promise((ok,erro)=>{
    const p=spawn(process.platform==='win32'?'python':'python3',['-I','-X','utf8','tools/dae/integrar.py'],{cwd:base,windowsHide:true,stdio:'pipe'})
    let out='',err=''
    p.stdout.setEncoding('utf8').on('data',s=>out+=s)
    p.stderr.setEncoding('utf8').on('data',s=>err=(err+s).slice(-800))
    p.on('error',erro)
    p.on('close',code=>{
      if(code!==0)return erro(Error(err.trim()||'Confira o pacote e o Python local.'))
      try{ok(JSON.parse(out))}catch(e){erro(e)}
    })
    p.stdin.on('error',()=>{})
    p.stdin.end(JSON.stringify(a))
  })
}
export function catalogoDAE(){
  const cfg=estado(),grupos=new Map(),formats=[],paused=[],errors=[]
  for(const d of readdirSync(lib,{withFileTypes:true})){
    if(!d.isDirectory()||!valido(d.name))continue
    try{
      const f=ler(join(lib,d.name,'formato.json'))
      exigir(f.digest===d.name&&/^dae-[a-z0-9-]+$/.test(f.id)&&/^[^\\/:]+\.dae\.zip$/i.test(f.arquivo),'Registro inválido.')
      exigir(existsSync(join(lib,d.name,f.arquivo))&&existsSync(join(lib,d.name,'Prompt.md')),'Falta o ZIP ou o prompt.')
      if(!grupos.has(f.id))grupos.set(f.id,[])
      grupos.get(f.id).push(f)
    }catch(e){errors.push({package:d.name.slice(0,8),message:e.message})}
  }
  for(const [id,lista] of grupos){
    const item=cfg[id]||{}
    lista.sort((a,b)=>b.rev.localeCompare(a.rev,'pt',{numeric:true}))
    const f=lista.find(v=>v.digest===item.ativa)||lista[0]
    if(item.pausado)paused.push(id)
    const h=f.digest,pasta=join(lib,h),rule=texto(join(pasta,'Prompt.md')),extras=item.extras||[]
    const assinatura=hash(JSON.stringify([h,rule,extras]))
    const arquivos=[['cover','capa.webp','image/webp'],['preview','preview.mp4','video/mp4']]
    const assets=arquivos.filter(([,n])=>f.media&&existsSync(join(pasta,n))).map(([role,name,type])=>({role,name,type,src:'/midia/'+h+'/'+name,length:f.tempoPrevia||20}))
    formats.push({...f,dae:true,rule,extras,assinatura,assets,seconds:f.segundos||20,ratio:f.proporcao||'9:16',package:f.arquivo,versions:lista.map(v=>v.rev),versoes:lista.map(({rev,digest,arquivo})=>({rev,digest,arquivo}))})
  }
  return {formats,paused,errors}
}
function formato(id,sig,ativo=false){
  const c=catalogoDAE(),f=c.formats.find(f=>f.id===id)
  exigir(f&&(!ativo||!c.paused.includes(id)),'Formato indisponível.')
  exigir(sig===f.assinatura,'O formato mudou. Reabra o editor para conferir a nova versão.')
  return f
}
function mudar(f,patch){
  const cfg=estado()
  cfg[f.id]={...cfg[f.id],...patch}
  salvar(index,cfg)
}
function editar(x){
  const f=formato(x.id,x.assinatura),dir=join(lib,f.digest)
  switch(x.acao){
    case 'pausar':mudar(f,{pausado:!!x.pausado});break
    case 'ativar':
      exigir(f.versoes.some(v=>v.digest===x.digest),'Versão ausente.')
      mudar(f,{ativa:x.digest,pausado:false});break
    case 'removerExtra':mudar(f,{extras:f.extras.filter(e=>e.digest!==x.digest)});break
    case 'restaurar':
    case 'salvar':{
      const p=join(dir,'Prompt.md'),orig=join(dir,'Inicial.md')
      if(!existsSync(orig))writeFileSync(orig,f.rule,{flag:'wx'})
      const s=x.acao==='salvar'?x.texto:texto(orig)
      exigir(typeof s==='string'&&s.trim()&&s.length<=100000&&!s.includes('\0'),'Use de 1 a 100.000 caracteres.')
      mkdirSync(join(dir,'historico'),{recursive:true})
      writeFileSync(join(dir,'historico',Date.now()+'-'+uuid()+'.md'),f.rule,{flag:'wx'})
      const tmp=p+'.'+uuid()
      writeFileSync(tmp,s.replace(/\r\n?/g,'\n'),{flag:'wx'})
      renameSync(tmp,p);break
    }
    default:throw Error('Ação inválida.')
  }
  return {id:f.id}
}
// O digest identifica um ZIP imutável, inclusive os instalados antes do catálogo de roteiros.
const estruturas=new Map()
export async function ligarRoteiros(formats){
  const ids=formats.map(f=>f.digest).filter(h=>!estruturas.has(h))
  if(ids.length){
    const dados=await executar({op:'roteiros',ids})
    for(const h of ids){
      try{
        const item=dados[h]
        estruturas.set(h,item===null?null:RodolfiLote.estrutura(item))
      }catch{estruturas.set(h,false)}
    }
  }
  for(const f of formats){
    const m=estruturas.get(f.digest)
    if(m)f.estrutura={...m,id:'dae-'+hash(f.id+'\n'+m.id).slice(0,24)}
    else if(m===false)f.roteiroInvalido=true
  }
}
export async function importarFormato(origem,arquivo){
  if(!/^[^\\/:*?"<>|\x00-\x1f]{1,114}\.zip$/i.test(arquivo))return {erro:'Use um nome de arquivo ZIP curto.'}
  try{
    const anteriores=catalogoDAE().formats
    const f=await executar({op:'detectar',origem,arquivo})
    if(f.legado)return null
    const anterior=anteriores.find(x=>x.id===f.id)
    mudar(f,{ativa:f.digest,pausado:false})
    return {ok:true,id:f.id,digest:f.digest,nome:f.name,igual:anterior?.digest===f.digest}
  }catch(e){
    const erro=/Versão já instalada/.test(e.message)?'Mesmo nome e versão com conteúdo diferente. Mude o nome ou a versão.':
      /Falta o manifesto/.test(e.message)?'Falta Manifesto.json ou formato.json.':
      /Prompt-Mestre/.test(e.message)?'Confira Prompt-Mestre.md.':
      /capa|previa|prévia|demonstração/i.test(e.message)?'Confira a capa e o vídeo de exemplo.':'Confira o ZIP, o manifesto e os arquivos obrigatórios.'
    return {erro}
  }
}
async function importar(req,extra){
  const nome=decodeURIComponent(req.headers['x-arquivo']||''),temp=join(lib,uuid()+'.dae.zip')
  exigir(/^[^\\/:*?"<>|\x00-\x1f]{1,118}\.zip$/i.test(nome)&&+req.headers['content-length']<=2**31,'Use um ZIP de até 2 GiB.')
  const arq=await open(temp,'wx')
  try{
    let size=0
    try{for await(const b of req){size+=b.length;exigir(size<=2**31,'ZIP muito grande.');await arq.writeFile(b)}}finally{await arq.close()}
    if(extra){
      const {digest}=await executar({op:'extra',path:temp})
      await mkdir(join(lib,'extras'),{recursive:true})
      const path=join(lib,'extras',digest+'.zip')
      if(!existsSync(path))await copyFile(temp,path)
      const f=formato(req.headers['x-formato'],req.headers['x-assinatura'])
      const extras=f.extras.filter(e=>e.digest!==digest)
      exigir(extras.length<10,'Limite de dez pacotes complementares.')
      mudar(f,{extras:[...extras,{digest,nome}]})
      return {id:f.id}
    }
    const f=await executar({op:'instalar',origem:temp,arquivo:nome})
    mudar(f,{ativa:f.digest,pausado:false})
    return {id:f.id}
  }finally{await unlink(temp).catch(()=>{})}
}
async function verificarExtra(e,destino){
  exigir(valido(e.digest),'ZIP complementar inválido.')
  const src=join(lib,'extras',e.digest+'.zip')
  if(destino)await copyFile(src,destino)
  const h=createHash('sha256')
  for await(const b of createReadStream(destino||src))h.update(b)
  exigir(h.digest('hex')===e.digest,'ZIP complementar alterado.')
}
const tipos={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','video/mp4':'mp4','audio/wav':'wav','audio/mpeg':'mp3','text/plain':'txt','application/pdf':'pdf'}
async function montar(x,dir){
  const f=formato(x.fid,x.assinatura,true)
  exigir(x.digest===f.digest&&f.rule.trim()&&f.rule.length<=100000,'Confira a versão e o prompt do formato.')
  exigir(typeof x.texto==='string'&&x.texto.trim()&&x.texto.length<=(x.literal?1400:12000),'Confira o tamanho do pedido.')
  exigir(!x.literal||x.voz!=='sem-voz','Escolha uma voz para a fala exata.')
  exigir(Array.isArray(x.anexos)&&x.anexos.length<=12,'Use até 12 referências.')
  let mensagem=MensagemDAE(x.texto,f.rule),anexos=[],bytes=[],imagens=[]
  let soma=0
  for(const a of x.anexos){
    exigir(Object.hasOwn(tipos,a.tipo)&&typeof a.dados==='string','Referência inválida.')
    const b=Buffer.from(a.dados,'base64')
    soma+=b.length
    exigir(b.length&&soma<=18*1024*1024,'Confira as referências. Limite de 18 MB.')
    const caminho='Referencias/'+(anexos.length+1)+'.'+tipos[a.tipo]
    anexos.push({nome:String(a.nome||'').slice(0,180),tipo:a.tipo,papel:a.papel,caminho,sha256:hash(b)})
    bytes.push(b)
    if(a.tipo.startsWith('image/'))imagens.push(caminho)
  }
  const extras=f.extras.map((e,i)=>({...e,caminho:'Extras/'+(i+1)+'.zip'}))
  const contexto={pedido:x.texto,montagem:'Leia Montagem.md antes de planejar. Use a timeline, monte com montar_local.py e revise os takes nesta sessão.',formato:f.name,versao:f.rev,arquivo:f.arquivo,sha256:f.digest,prompt:'DAE/Prompt-Mestre.md',modo:x.literal?'fala exata':'ideia livre',duracao:x.seconds,proporcao:x.ratio,voz:x.voz,nomeVoz:x.nomeVoz,idioma:'pt-BR',legendas:x.legendas!==false,personagem:x.personagem||null,edicao:x.edicao,orientacao:x.extra,anexos,extras}
  const local=dir&&join(dir,'Trabalho')
  if(dir){await mkdir(dirname(dir),{recursive:true});await mkdir(dir)}
  const info=await executar({op:'preparar',digest:f.digest,id:dir?x.id:uuid(),conferencia:!dir})
  if(dir){
    for(const nome of ['Voz','Referencias','Extras','Entrega','Previas'])await mkdir(join(local,nome))
    for(const [i,a] of anexos.entries())await writeFile(join(local,a.caminho),bytes[i],{flag:'wx'})
    if(x.clipes){
      const {itens,som,tempo}=await fontes(local,x.clipes)
      exigir(Math.ceil(tempo)===x.seconds&&x.voz==='sem-voz'&&!x.literal,'Confira a duração e o som original.')
      Object.assign(contexto,{clipes:itens,modo:'edição real',audioOriginal:som,nomeVoz:'Áudio original'})
    }
    salvar(join(local,'Contexto.json'),contexto)
    for(const e of extras)await verificarExtra(e,join(local,e.caminho))
    const prova=await pacote(local,f,contexto,x.diagnostico)
    if(x.clipes){
      mensagem=MensagemDAE(x.texto,'EDITE o vídeo original. Não crie roteiro, avatar ou narração. Preserve a fala, a pessoa e a sequência dos clipes. Leia Contexto.json e Montagem.md. Use a demonstração e o motor do formato para orientar gráficos, cortes e composição. Use a etapa edicao, nunca roteiro. Adapte os trechos ao tempo real e complete o último segundo com a última imagem se necessário. Não misture o áudio de origem nos takes. O servidor o restaura. Valide a montagem e entregue Entrega/Final.mp4 e, se solicitado, Entrega/Legendas.srt.')
    }
    mensagem=prova.msg||mensagem+prova.extra
    imagens.push(...prova.imagens)
    info.selo=prova.selo
    info.editar=!!x.clipes
    info.audioOriginal=!!contexto.audioOriginal
    salvar(join(dir,'pedido.json'),{...contexto,entrada:x.texto,id:x.fid,dae:true,chave:x.chave,imagens,hashEnvio:hash(mensagem)})
    await writeFile(join(dir,'PEDIDO.md'),mensagem,{flag:'wx'})
    if(x.literal)await writeFile(join(local,'Locucao.txt'),x.texto,{flag:'wx'})
  }
  if(!dir)for(const e of extras)await verificarExtra(e)
  return {mensagem,contexto,imagens,hashEnvio:hash(mensagem),...info}
}
export async function prepararDae(j,x,dir){
  const r=await montar({...x,id:j.id},dir)
  Object.assign(j,{selo:r.selo,editar:r.editar,audioOriginal:r.audioOriginal,formato:r.contexto.formato,hashEnvio:r.hashEnvio,imagens:r.imagens,legendas:r.contexto.legendas,direcao:r.mensagem})
}
export function entregaDae(j,dir,briefing){
  exigir(j.hashEnvio===hash(briefing),'O texto do envio mudou depois da confirmação.')
  const local=join(dir,'Trabalho')
  exigir(realpathSync(local)===local,'Pasta inválida.')
  if(j.nota||j.correcao){
    const ctx=ler(join(dir,'pedido.json'))
    salvar(join(local,'Contexto.json'),{...ctx,retomada:j.nota,...(j.correcao?{correcao:'Corrija somente a cena '+j.correcao.cena+' na ordem de Timeline.json, contando a partir de 1. '+j.correcao.nota+' Preserve a timeline, a voz e os demais MP4 byte a byte. Use Montagem.md e monte de novo.'}:{})})
  }
  return local
}
let filaVoz=Promise.resolve()
export function sintetizar(j,dir,ctx){
  const tarefa=filaVoz.then(async()=>{
    if(ctx.parar||existsSync(join(dir,'voz.json')))return
    const path=join(dir,'Trabalho','Locucao.txt')
    exigir(realpathSync(path)===path&&lstatSync(path).isFile()&&lstatSync(path).size<12000,'Locução inválida.')
    const fala=j.literal?j.texto:texto(path)
    await writeFile(join(dir,'Locucao.txt'),fala)
    await executar({op:'voz',id:j.id,voz:j.voz,texto:fala,segundos:j.seconds})
  })
  filaVoz=tarefa.catch(()=>{})
  return tarefa
}
export function vigiarVoz(j,dir,ctx,avisar){
  if(!j.dae||j.literal||j.voz==='sem-voz'||existsSync(join(dir,'voz.json')))return
  const path=join(dir,'Trabalho','Locucao.txt'),out=join(dir,'Trabalho','Voz','Erro.json')
  let anterior,tarefa,falha
  if(existsSync(out)&&realpathSync(out)===out)unlink(out).catch(()=>{})
  const timer=setInterval(()=>{
    if(ctx.parar||tarefa)return
    const st=lstatSync(path,{throwIfNoEntry:false})
    if(!st?.isFile()||!st.size)return
    if(st.mtimeMs!==anterior){anterior=st.mtimeMs;return}
    j.gravando=true
    avisar('Voice Studio está gravando a locução.')
    tarefa=sintetizar(j,dir,ctx).then(()=>{j.gravando=false;if(!ctx.parar)avisar('Locução pronta. Aguardando montagem e sincronização.')}).catch(e=>{
      j.gravando=false;falha=e
      try{if(realpathSync(dirname(out))===dirname(out))salvar(out,{erro:e.message})}catch{}
    })
  },800)
  return async()=>{clearInterval(timer);await tarefa;if(falha)throw falha}
}
export function copiarVersao(origem,id,cena){
  return executar({op:'corrigir',origem,id,cena})
}
export async function revisarMidia(j){
  return executar({op:'revisar',id:j.id,dae:!!j.dae,segundos:j.seconds,voz:j.voz!=='sem-voz'||!!j.audioOriginal,finalVoz:!!j.finalVoz,legendas:!!j.legendas})
}
export async function finalizarDae(j){
  const r=await executar({op:'finalizar',id:j.id,pedido:{editar:j.editar,voz:j.voz,proporcao:j.ratio,duracao:j.seconds,legendas:j.legendas}})
  j.finalVoz=r.voz
}
export async function apiDae(req,res,address,path){
  const json=(n,o)=>res.writeHead(n,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(JSON.stringify(o))
  try{
    exigir(req.headers['x-rodolfi']==='local','Abra pelo servidor local.')
    if(!admin(req)&&path!=='/api/dae/editar')return json(403,{error:'Área restrita.'})
    if(req.method==='GET'){
      const m=/^\/api\/dae\/([a-f0-9]{64})\/(mestre|original)$/.exec(path)
      exigir(m,'Arquivo inválido.')
      return json(200,{texto:texto(m[2]==='mestre'?join(lib,m[1],'Mestre.md'):join(base,'prompts','Compilador-Universal.md'))})
    }
    exigir(req.method==='POST'&&req.headers.origin==='http://'+address,'Origem inválida.')
    if(['/api/dae/importar','/api/dae/extra'].includes(path))return json(200,await importar(req,path.endsWith('/extra')))
    let size=0,b=[]
    for await(const p of req){size+=p.length;exigir(size<=27*1024*1024,'Envio muito grande.');b.push(p)}
    const x=JSON.parse(Buffer.concat(b).toString('utf8'))
    if(!admin(req)&&x.acao!=='pausar')return json(403,{error:'Área restrita.'})
    if(path==='/api/dae/conferir')return json(200,await montar(x))
    if(path==='/api/dae/editar')return json(200,editar(x))
    return json(404,{error:'Operação inválida.'})
  }catch(e){return json(400,{error:e.message})}
}
