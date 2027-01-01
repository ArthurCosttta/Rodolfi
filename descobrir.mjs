import {despachante,candidatos,rotear} from './fila-estudos.mjs'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {join} from 'node:path'
import {mkdirSync,existsSync,readFileSync,createReadStream,readdirSync,lstatSync,writeFileSync} from 'node:fs'
import {rm,open} from 'node:fs/promises'
import {base,dados,uuid,salvar,ler,selecionar,verificarConta,modelos,iniciar} from './agentes.mjs'
import {reservarPerfil} from './produzir.mjs'
import {catalogoDAE} from './dae.mjs'

const raiz=join(process.env.LOCALAPPDATA||dados,'Rodolfi','aprendizado')
const uploads=join(raiz,'uploads')
mkdirSync(uploads,{recursive:true})
const idOK=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s)
const pasta=id=>join(raiz,id)
const estado=id=>join(pasta(id),'estado.json')
const trabalho=id=>join(pasta(id),'Estudo')
class Aviso extends Error{}
function exigir(ok,msg){if(!ok)throw new Aviso(msg)}
const filas=new Map()
const ouvintes=new Set()
let timer
function notificar(){
  timer??=setTimeout(()=>{
    timer=null
    for(const r of ouvintes)if(!r.destroyed&&!r.writableNeedDrain)r.write('data: atualizar\n\n')
  },220)
}
let buscando=false,recebendo=false
const etapas={leitura:'Lendo as referências',regras:'Comparando padrões',construcao:'Construindo o formato',demonstracao:'Criando o exemplo de 15 s',revisao:'Revisando a edição'}
function mudar(j,fase,mensagem,extra={}){
  const agora=Date.now()
  if(j.fase!==fase||mensagem!==j.mensagem||extra.atual&&extra.atual!==j.atual){
    if(j.inicioEtapa&&['analise','criando','validando','fila'].includes(j.fase)){
      const tempos=j.tempos??={}
      tempos[j.mensagem]=(tempos[j.mensagem]||0)+agora-j.inicioEtapa
    }
    j.inicioEtapa=agora
  }
  if(fase==='fila')j.medicao={espera:0}
  if(j.fase==='fila'&&j.medicao)j.medicao.espera=agora-j.solicitado
  if(j.medicao&&['pronto','erro','selecao'].includes(fase)){
    const tempo=agora-j.solicitado-j.medicao.espera
    if(j.tarefa==='analisar')j.tempoLocal=tempo
    else if(j.tarefa==='aprender'&&j.enviado)j.tempoIA=tempo
  }
  Object.assign(j,{fase,mensagem,quando:agora},extra)
  notificar()
  salvar(estado(j.id),j)
}
function vivo(pid){
  if(!Number.isSafeInteger(pid)||pid<1)return false
  try{process.kill(pid,0);return true}catch{return false}
}
for(const f of readdirSync(raiz,{withFileTypes:true})){
  if(!f.isDirectory()||!idOK(f.name))continue
  try{
    const j=ler(estado(f.name))
    if(j.id!==f.name)continue
    if(j.fase==='fila'&&j.tarefa==='aprender')
      mudar(j,'pausado','Confirme a retomada após reiniciar o servidor.')
    if(['analise','criando','validando'].includes(j.fase)&&!vivo(j.pid))
      mudar(j,'erro','Processamento interrompido. Os arquivos foram preservados.')
    filas.set(j.id,j)
  }catch{}
}
function publico(j){
  const {id,fase,mensagem,quando,resumo,nome,digest,formato,atual,total}=j
  let etapa=mensagem,sinal
  if(fase==='criando'&&j.pid&&j.agenteAtivo){
    sinal=j.sinal
    try{
      const f=join(trabalho(id),'Etapa.json')
      const info=lstatSync(f)
      if(info.isFile()&&info.size<1024&&info.mtimeMs>=quando){
        sinal=Math.max(sinal||0,Math.floor(info.mtimeMs))
        const k=ler(f).etapa
        if(Object.hasOwn(etapas,k)&&(!j.producao||!['leitura','regras'].includes(k)))etapa=etapas[k]
      }
    }catch{}
  }
  return {id,fase,mensagem:etapa,quando,resumo,nome,digest,formato,atual,total,sinal,
    tempoLocal:j.tempoLocal,tempoIA:j.tempoIA,inicioEtapa:j.inicioEtapa,tempos:j.tempos,ordem:j.numero,trecho:j.trecho,amostras:j.amostras,
    posicao:fase==='fila'?candidatos(filas).indexOf(j)+1:undefined,tarefa:j.tarefa,
    rota:j.plano,retomavel:fase==='erro'&&j.tarefa==='analisar'&&!!j.entradas,
    modelo:j.modelo,forca:j.forca,
    producao:fase==='criando'?j.producao:undefined,
    recuperavel:fase==='erro'&&!!j.enviado&&(!j.duasEtapas||j.producao)&&!vivo(j.pid)}
}
function ponte(op,args={},j=null,ms=120000){
  return new Promise((ok,erro)=>{
    const py=spawn(process.platform==='win32'?'python':'python3',
      ['-I','-B','-X','utf8','tools/descobrir.py',...(j?[trabalho(j.id)]:[])],
      {cwd:base,stdio:'pipe',windowsHide:true,timeout:ms})
    let resultado,aviso,log=''
    if(j){j.pid=py.pid;salvar(estado(j.id),j)}
    py.stderr.setEncoding('utf8').on('data',s=>log=(log+s).slice(-2000))
    py.stdin.on('error',()=>{})
    py.on('error',erro)
    createInterface({input:py.stdout}).on('line',line=>{
      try{
        const info=JSON.parse(line)
        if(info.etapa&&j){
          if(info.amostra)j.amostras=[...(j.amostras||[]),info.amostra].slice(-8)
          mudar(j,'analise',info.etapa,{atual:info.atual,total:info.total,trecho:info.trecho})
        }
        if(info.aviso)aviso=info.aviso
        if(info.resultado)resultado=info.resultado
      }catch{}
    })
    py.on('close',code=>{
      if(j)delete j.pid
      if(aviso)return erro(new Aviso(aviso))
      if(code||!resultado){
        if(j&&log)writeFileSync(join(pasta(j.id),'falha.log'),log,{mode:0o600})
        return erro(new Aviso(code===null?'A operação demorou demais. Tente com menos vídeos.':
          op==='buscar'?'A pesquisa não respondeu. Confira a fonte.':
          op==='conferir_estudo'?'A análise ficou incompleta. A criação foi interrompida.':
          op==='instalar'?'O formato não passou na conferência. Os arquivos foram preservados.':
          'Não foi possível analisar. Confira os vídeos e as ferramentas locais.'))
      }
      ok(resultado)
    })
    py.stdin.end(JSON.stringify({op,...args}))
  })
}
async function analisar(j,itens){
  const r=await ponte('analisar',{itens},j,3600000)
  delete j.entradas
  mudar(j,'selecao','Referências analisadas',r)
}
async function validar(j){
  mudar(j,'validando','Conferindo a capa e os 15 segundos')
  const r=await serializar(()=>ponte('instalar',{novo:!!j.duasEtapas},j,300000))
  exigir(catalogoDAE().formats.some(f=>f.id===r.formato&&f.digest===r.digest),'O formato não está disponível na biblioteca.')
  mudar(j,'pronto','Adicionado a Formatos',r)
}
async function aprender(j,x,p){
  try{
    exigir((await verificarConta(p)).ok,'Confira seu login em Conexões.')
    const lista=await modelos(p)
    j.plano=rotear(lista,x)
    exigir(j.plano,'Revise os modelos e níveis disponíveis na conta.')
    await ponte('preparar',{},j)
    const dir=trabalho(j.id)
    const analise=readFileSync(join(dir,'Prompt-2.md'),'utf8')
    const criacao=readFileSync(join(base,'modelos/Kit-DAE/Prompt-3-Criar-DAE.md'),'utf8')
    const pranchas=j.resumo.slice(0,j.total>1?j.total-1:1).slice(0,3)
      .map((_,i)=>join(dir,'Referencias',String(i+1).padStart(2,'0'),'quadros.jpg'))
    exigir(pranchas.length&&pranchas.every(f=>lstatSync(f,{throwIfNoEntry:false})?.isFile()),'Confira as pranchas das referências.')
    const executarEtapa=async (texto,producao)=>{
      const {modelo,forca}=producao?j.plano.criacao:j.plano.leitura
      const child=iniciar(p,dir,texto,false,modelo,forca,producao?[]:pranchas)
      mudar(j,'criando',producao?etapas.construcao:etapas.leitura,{
        duasEtapas:true,enviado:true,producao,modelo,forca,pid:child.pid,agenteAtivo:true
      })
      // Guardar só o horário da atividade. Descartar mensagens e comandos.
      const atividade=()=>{j.sinal=Date.now()}
      child.stdout.on('data',atividade)
      child.stderr.resume()
      let code
      try{
        code=await new Promise((ok,erro)=>{
          child.once('error',erro)
          child.once('close',ok)
          // Um processo auxiliar pode manter os pipes abertos depois da saída do Codex.
          child.once('exit',rc=>{
            const limite=setTimeout(()=>{
              child.stdout.destroy()
              child.stderr.destroy()
              ok(rc)
            },1800)
            child.once('close',()=>clearTimeout(limite))
          })
        })
      }finally{
        child.stdout.off('data',atividade)
        delete j.sinal
        delete j.pid
        delete j.agenteAtivo
      }
      exigir(code===0,producao?'O Codex interrompeu a criação. Confira o modelo e a conexão.':
        'O Codex interrompeu a análise. A produção não foi iniciada.')
    }
    await executarEtapa(analise,false)
    mudar(j,'criando','Conferindo as evidências')
    exigir(!existsSync(join(dir,'DAE')),'A análise criou materiais de produção antes da hora. O segundo envio foi suspenso.')
    await ponte('conferir_estudo',{},j,300000)
    await executarEtapa(criacao,true)
    await validar(j)
  }catch(e){
    if(!j.enviado){mudar(j,'selecao',e instanceof Aviso?e.message:'Confira o Codex em Conexões.');return}
    throw e
  }
}
let publicacao=Promise.resolve()
function serializar(fn){
  const item=publicacao.then(fn)
  publicacao=item.catch(()=>{})
  return item
}
async function executar(j){
  try{
    if(j.tarefa==='analisar'){
      mudar(j,'analise','Preparando vídeos')
      await analisar(j,j.entradas)
    }else if(j.tarefa==='aprender'){
      mudar(j,'criando','Verificando o Codex')
      const perfil=selecionar(j.rota.perfil)
      exigir(perfil.agente==='codex','Confira a conexão com o Codex.')
      await aprender(j,j.rota,perfil)
    }else await validar(j)
  }catch(e){mudar(j,'erro',e instanceof Aviso?e.message:'O processamento parou. Os arquivos foram preservados.')}
}
const fila=despachante(filas,reservarPerfil,executar)
let ordem=Math.max(Date.now(),...[...filas.values()].map(j=>j.ordem||0))
let numero=Math.max(0,...[...filas.values()].map(j=>j.numero||0))
function agendar(j,tarefa){
  j.solicitado=Date.now()
  mudar(j,'fila',tarefa==='aprender'?'Aguardando a conta':'Aguardando processamento',{tarefa,ordem:++ordem})
  setImmediate(fila.rodar)
}
setInterval(()=>{if(candidatos(filas).length)fila.rodar()},2000).unref()
async function receber(req){
  const n=Number(req.headers['content-length'])
  exigir(n>0&&n<=250*1024**2,'Use até 250 MB por vídeo.')
  const id=uuid(),path=join(uploads,id)
  const arq=await open(path,'wx',0o600)
  let total=0
  try{
    for await(const data of req){
      total+=data.length
      exigir(total<=n,'Arquivo grande demais.')
      await arq.writeFile(data)
    }
    exigir(total===n,'Envio interrompido.')
  }catch(e){await arq.close();await rm(path,{force:true});throw e}
  await arq.close()
  return {arquivo:id}
}
async function limpar(){
  for(const f of readdirSync(uploads))if(idOK(f)&&![...filas.values()].some(j=>j.entradas?.some(a=>a.arquivo===f))&&Date.now()-lstatSync(join(uploads,f)).mtimeMs>86400000)
    await rm(join(uploads,f),{force:true})
}
limpar().catch(()=>{})
setInterval(()=>limpar().catch(()=>{}),3600000).unref()
export async function descobrir(req,res,address,name){
  const send=(code,obj)=>res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(JSON.stringify(obj))
  const op=name.slice('/api/descobrir/'.length)
  try{
    if(req.headers['x-rodolfi']!=='local'||req.headers.origin&&req.headers.origin!=='http://'+address)return send(403,{error:'Abra o Estúdio local.'})
    if(req.method==='GET'&&op==='eventos'){
      res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store'})
      res.write(': conectado\n\n')
      ouvintes.add(res)
      const pulso=setInterval(()=>res.write(': pulso\n\n'),15000)
      res.on('close',()=>{clearInterval(pulso);ouvintes.delete(res)})
      return
    }
    if(req.method==='GET'&&op==='lista'){
      const itens=[...filas.values()].sort((a,b)=>(b.numero||0)-(a.numero||0)||b.quando-a.quando)
      for(const j of itens)if(!fila.ativos.has(j.id)&&['analise','criando','validando'].includes(j.fase)&&!vivo(j.pid))
        mudar(j,'erro','A execução anterior foi interrompida. Os arquivos foram preservados.')
      return send(200,{itens:itens.map(publico),ativo:fila.ativos.size})
    }
    const frame=/^foto\/([a-f0-9]{32})\/(\d\d-\d{3})$/.exec(op)
    if(frame&&req.method==='GET'&&filas.get(frame[1])?.amostras?.some(a=>a.id===frame[2])){
      const f=join(pasta(frame[1]),frame[2]+'.jpg')
      if(!lstatSync(f,{throwIfNoEntry:false})?.isFile())return send(404,{})
      res.writeHead(200,{'Content-Type':'image/jpeg','Cache-Control':'private, max-age=600','X-Content-Type-Options':'nosniff'})
      return createReadStream(f).on('error',()=>res.destroy()).pipe(res)
    }
    const foto=/^foto\/([a-f0-9]{32})\/(0[1-9]|10)$/.exec(op)
    if(foto&&req.method==='GET'&&filas.get(foto[1])?.resumo?.[Number(foto[2])-1]){
      const p=join(pasta(foto[1]),foto[2]+'.jpg')
      if(!lstatSync(p,{throwIfNoEntry:false})?.isFile())return send(404,{})
      res.writeHead(200,{'Content-Type':'image/jpeg','Cache-Control':'private, max-age=1800','X-Content-Type-Options':'nosniff'})
      return createReadStream(p).on('error',()=>res.destroy()).pipe(res)
    }
    if(req.method!=='POST'||req.headers.origin!=='http://'+address)return send(403,{error:'Use o Estúdio local.'})
    if(op==='arquivo'){
      exigir(!recebendo,'Aguarde o envio anterior.')
      recebendo=true
      try{return send(201,await receber(req))}finally{recebendo=false}
    }
    let buf=[],bytes=0
    for await(const chunk of req){buf.push(chunk);bytes+=chunk.length;exigir(bytes<=64000,'Reduza o número de referências.')}
    const x=JSON.parse(Buffer.concat(buf).toString('utf8'))
    if(op==='buscar'){
      exigir(typeof x.q==='string'&&x.q.trim()&&x.q.length<=12000&&['local','ig','tt','yt','fb'].includes(x.rede),'Confira a busca.')
      exigir(!buscando,'Já há uma busca em andamento.')
      buscando=true
      try{return send(200,await ponte('buscar',{q:x.q,rede:x.rede,radar:x.radar===true}))}finally{buscando=false}
    }
    if(op==='analisar'){

      exigir(Array.isArray(x.itens)&&x.itens.length>=1&&x.itens.length<=10,'Escolha de 1 a 10 referências.')
      const itens=x.itens.map(a=>{
        if(idOK(a.arquivo)&&lstatSync(join(uploads,a.arquivo),{throwIfNoEntry:false})?.isFile())return {arquivo:a.arquivo}
        exigir(typeof a.url==='string'&&a.url.length<=2048,'Confira as referências.')
        return {url:a.url,views:Number.isSafeInteger(a.views)&&a.views>=0?a.views:null,
                arredondado:a.arredondado===true}
      })
      exigir(new Set(itens.map(a=>a.url||a.arquivo)).size===itens.length,'Remova referências duplicadas.')
      const pendentes=new Set([...filas.values()].flatMap(j=>(j.entradas||[]).map(e=>e.arquivo).filter(Boolean)))
      exigir(!itens.some(a=>a.arquivo&&pendentes.has(a.arquivo)),'Arquivo já reservado para outro estudo.')
      const grupos=x.separar?itens.map(a=>[a]):[itens]
      const novos=grupos.map(entradas=>{
        const j={id:uuid(),total:entradas.length,numero:++numero,entradas}
        mkdirSync(trabalho(j.id),{recursive:true})
        filas.set(j.id,j)
        agendar(j,'analisar')
        return publico(j)
      })
      return send(202,{...novos[0],ids:novos.map(j=>j.id)})
    }
    const j=filas.get(x.id)
    exigir(j&&idOK(j.id),'Análise não encontrada.')
    exigir(!fila.ativos.has(j.id)&&!vivo(j.pid),'Aguarde a etapa atual.')
    if(op==='pausar'&&j.fase==='fila'){
      mudar(j,'pausado','Pausado na fila')
      return send(200,publico(j))
    }
    if(op==='retomar'&&(j.fase==='pausado'||j.fase==='erro'&&j.tarefa==='analisar'&&j.entradas)){
      agendar(j,j.tarefa)
      return send(202,publico(j))
    }
    if(op==='remover'){
      exigir(j.fase!=='fila','Pause o item primeiro.')
      const anterior=j.fase
      exigir(anterior!=='removendo','Remoção em andamento.')
      j.fase='removendo'
      try{
        await rm(pasta(j.id),{recursive:true,force:true})
        for(const a of j.entradas||[])if(idOK(a.arquivo))await rm(join(uploads,a.arquivo),{force:true}).catch(()=>{})
      }catch(e){j.fase=anterior;throw e}
      filas.delete(j.id);notificar()
      return send(200,{ok:true})
    }

    if(op==='aprender'){
      exigir(j.fase==='selecao'&&!j.enviado,'As referências já foram enviadas.')
      const p=selecionar(x.perfil)
      exigir(p.agente==='codex','Escolha um perfil do Codex em Conexões.')
      const {perfil,modelo,forca,modo,leitor,nivel}=x
      exigir([modelo,forca,modo,leitor,nivel].every(s=>s==null||typeof s==='string'&&s.length<100),'Escolha inválida.')
      j.rota={perfil,modelo,forca,modo,leitor,nivel}
      agendar(j,'aprender')
    }else if(op==='conferir'){
      exigir(j.fase==='erro'&&j.enviado&&(!j.duasEtapas||j.producao),'Nenhum formato para conferir.')
      agendar(j,'conferir')
    }else return send(404,{error:'Ação indisponível.'})
    return send(202,publico(j))
  }catch(e){return send(400,{error:e instanceof Aviso?e.message:'Confira a seleção e tente novamente.'})}
}
