// Cada perfil usa o login mantido pela própria CLI. Nenhum token passa pelo navegador.
import {spawn,execFile,execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,renameSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {homedir} from 'node:os'
import {randomUUID} from 'node:crypto'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
const run=promisify(execFile)
export const base=fileURLToPath(new URL('./',import.meta.url))
export const dados=join(base,'.rodolfi')
const pasta=join(process.env.LOCALAPPDATA||homedir(),'Rodolfi','contas')
const win=process.platform==='win32'
const codexJS=join(process.env.APPDATA||'', 'npm/node_modules/@openai/codex/bin/codex.js')
// O instalador do Windows registra o aplicativo sem necessariamente alterar o PATH.
function buscarDesktop(){
  if(!win)return null
  const conferir=dir=>{
    if(!/\\WindowsApps\\OpenAI\.Codex_[\w.]+\\app\\resources$/i.test(dir))return null
    const exe=join(dir,'codex.exe')
    return existsSync(exe)?exe:null
  }
  for(const dir of (process.env.PATH||'').split(';')){
    const exe=conferir(dir)
    if(exe)return exe
  }
  try{
    const ps=join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe')
    const raiz=execFileSync(ps,['-NoProfile','-NonInteractive','-Command','(Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1).InstallLocation'],{encoding:'utf8',windowsHide:true,timeout:7000,stdio:'pipe'}).trim()
    if(raiz)return conferir(join(raiz,'app','resources'))
  }catch{}
  return null
}
const desktop=buscarDesktop()
const agy=join(process.env.LOCALAPPDATA||'','agy/bin/agy.exe')
const claude=join(process.env.LOCALAPPDATA||'','Microsoft/WinGet/Links/claude.exe')
const arquivo=join(dados,'contas.json')
export const nomes={codex:'Codex',agy:'Antigravity',claude:'Claude Code'}
export const uuid=()=>randomUUID().replaceAll('-','')
export function salvar(path,obj){
  const tmp=path+'.'+uuid()+'.tmp'
  writeFileSync(tmp,JSON.stringify(obj,null,2),{flag:'wx',mode:0o600})
  renameSync(tmp,path)
}
export const ler=path=>JSON.parse(readFileSync(path,'utf8').replace(/^\uFEFF/,''))
export function exigir(ok,msg){if(!ok)throw Error(msg)}
mkdirSync(dados,{recursive:true})
export const config=existsSync(arquivo)?ler(arquivo):{
  limite:3,padrao:'codex',perfis:Object.keys(nomes).map(id=>({id,agente:id,nome:'Sessão do PC',ativo:true}))
}
const teste=new Map()
export const perfil=id=>config.perfis.find(p=>p.id===id)
export function selecionar(id){
  const p=perfil(id)
  exigir(p?.ativo&&(!p.extra||/^[a-f0-9]{32}$/.test(id)),'Selecione uma conexão ativa.')
  return p
}
export function comando(p){
  const env={...process.env}
  // Não herdar o contexto de uma execução do aplicativo que abriu o servidor.
  for(const k of Object.keys(env))if(/^(CODEX_(?!HOME$)|CLAUDECODE|CLAUDE_CODE_(SESSION|ENTRYPOINT)|ANTHROPIC_|OPENAI_|GEMINI_API_KEY|GOOGLE_API_KEY)/i.test(k))delete env[k]
  if(p.extra){
    const dir=join(pasta,p.id)
    mkdirSync(dir,{recursive:true})
    env[p.agente==='codex'?'CODEX_HOME':'CLAUDE_CONFIG_DIR']=dir
    delete env.CLAUDE_CODE_OAUTH_TOKEN
  }
  if(p.agente==='codex'){
    if(desktop)return [desktop,[],env]
    return win&&existsSync(codexJS)?[process.execPath,[codexJS],env]:[win?'codex.exe':'codex',[],env]
  }
  if(p.agente==='agy')return [win?(existsSync(agy)?agy:'agy.exe'):'agy',[],env]
  if(p.agente==='claude')return [win?(existsSync(claude)?claude:'claude.exe'):'claude',[],env]
  throw Error('Agente desconhecido.')
}
export function limpar(s){
  return String(s||'').replace(/\x1b\[[0-9;]*[a-z]/ig,'').replace(/https?:\/\/\S+/g,'[URL]')
    .replace(/(bearer|api[_-]?key|authorization|token|password|secret|cookie)(["' :\t=]+)[^\s,]+/ig,'$1 [oculto]')
    .replace(/(?:sk-|eyJ|ghp_|ya29\.)[\w.-]+|[\w_-]{48,}/g,'[oculto]').replace(/[\w.+-]+@[\w.-]+/g,'[conta]').trim().slice(-750)
}
export function recusado(s){
  if(!/model_not_found|model_not_in_accessible_catalog|model (is )?not supported|model.+not available for (your|this) account/i.test(s))return null
  return /['"]([a-z0-9][a-z0-9._-]{0,85})['"] model is not supported/i.exec(s)?.[1]||''
}
export function diagnostico(s){
  const modelo=recusado(s)
  if(modelo!==null)return 'Modelo'+(modelo?' '+modelo:'')+' indisponível para esta conta. Clique em Retomar e escolha outro modelo.'
  if(/(?:rmcp|mcp_client|initialize request)/i.test(s)&&/auth required/i.test(s)&&!/401|invalid.*token|expired.*token/i.test(s))return 'Uma integração MCP pediu autenticação. Confira os detalhes da execução.'

  if(/quota|rate.?limit|429|usage limit|insufficient.credit|balance|capacity/i.test(s))return 'Confira o saldo ou o limite de uso da conta.'
  if(/401|unauth|authentication|sign in|log.?in|not logged|invalid.*token|expired.*token|auth required/i.test(s))return 'Confira o login em Conexões.'
  if(/sandbox|permission|access denied|acesso negado|approval|not allowed|403/i.test(s))return 'Confira as permissões de execução e da pasta do pedido.'
  if(/out of memory|memória insuficiente|ENOMEM/i.test(s))return 'Memória insuficiente. Reduza o paralelismo em Conexões.'
  if(/ENOTFOUND|ECONN|timeout|timed out|network|fetch failed/i.test(s))return 'Confira a rede e a disponibilidade do serviço.'
  if(/ENOENT|not found|not recognized/i.test(s))return 'Confira os programas e arquivos disponíveis.'
  return ''
}
export async function verificarConta(p){
  const [file,prefix,env]=comando(p)
  const args={codex:['login','status'],claude:['auth','status','--json'],agy:['usage','--json']}[p.agente]
  let ok=false,info='Faça login pelo terminal.',cota=''
  try{
    const {stdout,stderr}=await run(file,[...prefix,...args],{env,cwd:base,windowsHide:true,timeout:25000,maxBuffer:1024*1024})
    if(p.agente==='codex'){
      ok=/logged in/i.test(stdout+stderr)&&!/not logged/i.test(stdout+stderr)
      if(ok)info=/ChatGPT/i.test(stdout+stderr)?'Login via ChatGPT':'Login ativo'
    }else{
      const r=JSON.parse(stdout)
      if(p.agente==='claude'){
        ok=r.loggedIn===true
        if(ok)info=String(r.email||r.authMethod||'Login ativo').slice(0,120)
      }else{
        ok=r.status==='SUCCESS'
        if(ok){
          info='Consulta de uso disponível'
          cota=String(r.response||'').split('\n').filter(v=>v.includes('%')).slice(0,4).map(v=>v.split('\t').slice(0,3).join(' · ')).join('\n')
        }
      }
    }
  }catch(e){
    if(e.code==='ENOENT')info='Ferramenta ausente no PC.'
    else if(e.killed)info='A consulta demorou demais. Tente novamente.'
    else if(!/loggedIn"\s*:\s*false/.test(e.stdout||''))info=diagnostico((e.stdout||'')+(e.stderr||''))||'Não foi possível confirmar a sessão. Teste o login.'
  }
  const r={ok,info,cota,quando:Date.now()}
  teste.set(p.id,r)
  return r
}
function preferencia(p){
  if(p.agente!=='codex')return
  const home=p.extra?join(pasta,p.id):process.env.CODEX_HOME||join(homedir(),'.codex')
  try{
    const topo=readFileSync(join(home,'config.toml'),'utf8').replace(/^\uFEFF/,'').split(/^\s*\[/m)[0]
    const modelo=/^\s*model\s*=\s*["']([a-z0-9][a-z0-9._-]{0,85})["']/im.exec(topo)?.[1]
    const forca=/^\s*model_reasoning_effort\s*=\s*["']([a-z]+)["']/m.exec(topo)?.[1]
    if(modelo)return {modelo,forca}
  }catch{}
}
export function contas(){
  return {...config,perfis:config.perfis.map(p=>({...p,preferencia:preferencia(p),servico:nomes[p.agente],teste:teste.get(p.id)}))}
}
async function abrirLogin(p){
  exigir(win,'Abra o login da ferramenta no terminal do sistema.')
  const [exe,prefix,env]=comando(p)
  const args={codex:['login'],claude:['auth','login'],agy:[]}[p.agente]
  // O usuário pediu a janela interativa. A linha não inclui campos livres nem o apelido.
  const quote=s=>"'"+s.replaceAll("'","''")+"'"
  const instr='& '+[exe,...prefix,...args].map(quote).join(' ')
  const ps=join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe')
  await run(ps,['-NoProfile','-NonInteractive','-Command',
    'Start-Process -FilePath $PSHOME\\powershell.exe -ArgumentList @(\'-NoProfile\',\'-NoExit\',\'-Command\','+quote(instr)+') -WindowStyle Normal'],
    {env,cwd:base,windowsHide:true,timeout:10000})
}
export async function alterar(x,ocupada){
  const p=perfil(x.id)
  const nome=()=>{exigir(typeof x.nome==='string'&&x.nome.trim()&&x.nome.length<=36,'Escolha um nome de até 36 caracteres.');return x.nome.trim()}
  switch(x.acao){
    case 'testar':await verificarConta(selecionar(x.id));return contas()
    case 'login':
      exigir(!ocupada(x.id),'Aguarde os pedidos dessa conta ou pause-os antes de reconectar.')
      await abrirLogin(selecionar(x.id));teste.delete(x.id);return contas()
    case 'adicionar':
      exigir(['codex','claude'].includes(x.agente),'O Antigravity usa a sessão do PC.')
      exigir(!config.perfis.some(a=>a.agente===x.agente&&a.nome===nome()),'Escolha outro apelido.')
      config.perfis.push({id:uuid(),agente:x.agente,nome:nome(),extra:true,ativo:true});break
    case 'nome':exigir(p,'Perfil ausente.');exigir(!config.perfis.some(a=>a!==p&&a.agente===p.agente&&a.nome===nome()),'Este nome já existe.');p.nome=nome();break
    case 'padrao':config.padrao=selecionar(x.id).id;break
    case 'alternar':
      exigir(p&&!ocupada(x.id),'Conexão ausente ou com trabalhos pendentes.')
      exigir(!p.ativo||config.perfis.some(a=>a!==p&&a.ativo),'Mantenha uma conexão ativa.')
      p.ativo=!p.ativo;teste.delete(p.id)
      if(!perfil(config.padrao).ativo)config.padrao=config.perfis.find(a=>a.ativo).id
      break
    case 'limite':exigir([1,2,3].includes(x.valor),'Limite inválido.');config.limite=x.valor;break
    default:throw Error('Ação inválida.')
  }
  salvar(arquivo,config)
  return contas()
}
// Consultar a mesma CLI e o mesmo perfil do envio. O catálogo do desktop pode ser diferente.
export async function modelos(p){
  if(p.agente==='claude')return ['sonnet','opus','haiku'].map(slug=>({slug,niveis:slug==='haiku'?[]:['low','medium','high',...(slug==='opus'?['xhigh','max']:[])],padrao:''}))
  if(p.agente==='agy'){
    const [file,prefix,env]=comando(p)
    const {stdout}=await run(file,[...prefix,'models'],{env,cwd:base,windowsHide:true,timeout:25000,maxBuffer:512*1024})
    const variantes=new Map()
    for(const linha of stdout.split('\n')){
      const id=linha.trim().split(/\s+/)[0]
      if(!/^[a-z0-9]+-[a-z0-9._-]+$/.test(id))continue
      const m=id.match(/^(.+)-(low|medium|high|xhigh|max|ultra)$/)
      const slug=m?m[1]:id
      if(!variantes.has(slug))variantes.set(slug,{slug,niveis:[],padrao:'',variantes:{}})
      const a=variantes.get(slug),nivel=m?.[2]||''
      a.variantes[nivel]=id
      if(nivel){a.niveis.push(nivel);if(!a.padrao||nivel==='medium')a.padrao=nivel}
    }
    return [...variantes.values()]
  }
  const [exe,prefix,env]=comando(p)
  let dados
  try{
    const {stdout}=await run(exe,[...prefix,'debug','models'],{env,cwd:base,windowsHide:true,timeout:20000,maxBuffer:12*1024*1024})
    dados=JSON.parse(stdout)
  }catch{
    throw Error('Falha ao consultar os modelos do Codex. Teste a conexão e reabra a revisão.')
  }
  const lista=(dados.models||[]).filter(m=>m.visibility==='list'&&/^[a-z0-9][a-z0-9._-]{0,85}$/i.test(m.slug))
    .sort((a,b)=>(a.priority??999)-(b.priority??999)).map(m=>({slug:m.slug,niveis:(m.supported_reasoning_levels||[]).map(n=>n.effort).filter(e=>/^[a-z]+$/.test(e)),padrao:m.default_reasoning_level||''}))
  exigir(lista.length,'O Codex não listou modelos para este perfil. Confira a conexão.')
  return lista
}
export function iniciar(p,dir,instrucao,leve,modelo,forca,imagens=[]){
  if(p.agente==='codex')exigir(typeof modelo==='string'&&/^[a-z0-9][a-z0-9._-]{0,85}$/i.test(modelo),'Escolha um modelo na revisão.')

  const [file,prefix,env]=comando(p)
  const args={
    codex:['-a','never','exec','--model',modelo,...(forca?['-c','model_reasoning_effort='+JSON.stringify(forca)]:[]),'--sandbox',leve?'read-only':'workspace-write','--ephemeral','--skip-git-repo-check','--json','-C',dir,...imagens.flatMap(f=>['--image',f]),'-'],
    claude:['-p',...(modelo?['--model',modelo]:[]),...(forca?['--effort',forca]:[]),'--verbose','--output-format','stream-json','--no-session-persistence','--permission-mode',leve?'plan':'acceptEdits',...(leve?['--tools','Read,Glob,Grep']:[])],
    agy:[...(modelo?['--model',modelo]:[]),'--mode',leve?'plan':'auto','--disable-slash-commands','--output-format','stream-json','-p',instrucao]
  }[p.agente]
  const child=spawn(file,[...prefix,...args],{cwd:dir,env,windowsHide:true,stdio:'pipe',detached:!win})
  child.stdin.on('error',()=>{})
  child.stdin.end(p.agente==='agy'?'':instrucao)
  return child
}

