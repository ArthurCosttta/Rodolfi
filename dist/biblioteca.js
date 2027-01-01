// Catálogo privado servido por Iniciar.cmd. No modo arquivo permanece o catálogo estático.
let pacotes=null, falha='', etiqueta='', requisicao=null
const dinamico=Nuvem.remote||location.protocol==='http:' && location.hostname==='127.0.0.1'
const ativos=()=>pacotes?pacotes.formats.filter(f=>!pacotes.paused.includes(f.id)):globalThis.rodolfiCatalogo||[]
const pacoteAtivo=id=>pacotes?.formats.find(f=>f.id===id)

let importando=false
function adicionarFormato(){
  if(!dinamico)return importFolder()
  if(importando)return toast('Importação em andamento.')
  const escolher=document.createElement('input')
  escolher.type='file'
  escolher.accept='.zip,application/zip'
  escolher.multiple=true
  escolher.onchange=()=>importarFormatos([...escolher.files])
  escolher.click()
}

async function importarFormatos(arquivos){
  if(importando||!arquivos.length)return
  importando=true
  const total=arquivos.length,resultados=[]
  const b=$('btnImportar')
  if(b)b.disabled=true
  try{
    pop('Adicionando formatos','<p id="andamentoZip"></p><progress style="width:100%" id="progressoZip" value="0" max="'+total+'"></progress>')
    for(const arquivo of arquivos){
      const linha=$('andamentoZip')
      if(linha)linha.textContent=(resultados.length+1)+' de '+total+' · '+arquivo.name
      let item={arquivo:arquivo.name}
      if(!arquivo.size||arquivo.size>2**31)item.erro='Use um ZIP de até 2 GiB.'
      else try{
        const r=await fetch('/api/importar',{method:'POST',headers:{'Content-Type':'application/zip','X-Rodolfi':'local','X-Arquivo':encodeURIComponent(arquivo.name)},body:arquivo})
        const j=await r.json()
        if(r.ok&&j.ok)Object.assign(item,j)
        else item.erro=j.erro||'Não foi possível instalar. Confira o pacote.'
      }catch{item.erro='Falha de conexão. Confira a biblioteca antes de reenviar.'}
      resultados.push(item)
      if($('progressoZip'))$('progressoZip').value=resultados.length
    }
    if(requisicao)await requisicao
    await lerBiblioteca()
    const ok=resultados.filter(x=>x.ok).length
    const itens=resultados.map(x=>{
      const f=x.id&&pacoteAtivo(x.id)
      let status=x.erro||'Instalado',acao=''
      if(x.id){
        if(!f||falha)status='Recebido · Atualize a página para conferir'
        else if(f.digest!==x.digest)status='Outra versão está ativa'
        else{
          const tem=role=>f.assets.some(a=>a.role===role)
          status=[x.igual?'Já cadastrado':'Adicionado',tem('cover')?'Capa':'Sem capa',tem('preview')?'Vídeo':'Sem vídeo'].join(' · ')
          if(f.estrutura)acao='<button class="plain" style="display:block;margin-top:6px" data-estrutura="'+esc(f.estrutura.id)+'">Ver roteiro em Variações</button>'
          else status+=f.roteiroInvalido?' · Roteiro inválido':' · Sem estrutura de roteiro'
        }
      }
      return '<div style="padding:12px 0;border-top:1px solid #8884;overflow-wrap:anywhere"><strong>'+esc(x.nome||x.arquivo)+'</strong><br><small>'+esc(status)+'</small>'+acao+'</div>'
    }).join('')
    pop(ok+' de '+total+' '+(total===1?'ZIP aceito':'ZIPs aceitos'),itens+foot('Concluir','sheet.close()'))
    sheet.querySelectorAll('[data-estrutura]').forEach(el=>el.onclick=()=>Variacoes.verEstrutura(el.dataset.estrutura))
    return resultados
  }finally{
    importando=false
    if(b)b.disabled=false
  }
}

async function lerBiblioteca(inicial=false){
  if(!dinamico)return
  if(requisicao)return requisicao
  requisicao=(async()=>{
    try{
      const r=await fetch('/api/formatos',{cache:'no-store',headers:{...Gestao.cabecalho(),...(etiqueta?{'If-None-Match':etiqueta}:{})}})
      if(r.status===304){falha='';return}
      const novo=await r.json()
      if(!r.ok)throw Error(novo.error)
      // Um servidor já aberto pode anunciar prévia para um DAE que só tem capa.
      await Promise.all(novo.formats.filter(f=>f.dae).map(async f=>{
        const video=f.assets.find(a=>a.role==='preview')
        if(!video||video.length!==20)return
        const r=await fetch(video.src,{method:'HEAD'}).catch(()=>null)
        if(r?.status===404)f.assets=f.assets.filter(a=>a!==video)
      }))
      const anterior=pacotes
      pacotes=novo
      etiqueta=r.headers.get('etag')
      falha=''
      if(inicial)return
      const mudou=id=>pacoteAtivo(id)?.digest!==anterior?.formats.find(f=>f.id===id)?.digest ||
          novo.paused.includes(id)!==!!anterior?.paused.includes(id)
      sel=sel.filter(id=>!!fmt(id))
      draft=draft.filter(id=>!!fmt(id))
      for(const id of sel.filter(mudou)){delete manual[id];if(sel.length===1&&!fmt(id)?.dae)applyFormat(id)}
      compose()
      if(tab===1)renderGrid()
      if(tab===3)Variacoes.atualizar()
      const contador=$('totalPacotes')
      if(contador)contador.textContent=novo.errors.length?'Revisar '+novo.errors.length:'Pacotes'
      const aberto=sheet.querySelector('[data-pacote]')?.dataset.pacote
      if(sheet.open && aberto && mudou(aberto)){
        sheet.close()
        toast('O pacote mudou. Abra a nova versão em Formatos.')
      }else if(sheet.open && $('gerenciador'))gerenciar()
      else if(sheet.open && $('pr0') && anterior?.formats.some(f=>mudou(f.id))){sheet.close();toast('O catálogo mudou. Confira os formatos e o pedido novamente.')}
      else if(sheet.open && sheet.querySelector('.samples'))pick(false)
      else if(tab===1)toast(novo.errors.length?'Confira os avisos em Pacotes.':'Biblioteca atualizada')
    }catch(e){falha=e.message||'Abra o projeto por Iniciar.cmd.'}
  })()
  try{await requisicao}finally{requisicao=null}
}

async function iniciarBiblioteca(){
  await Promise.all([Voz.iniciar(),dinamico?lerBiblioteca(true):null])
  await start()
  if(typeof Elenco==='undefined'||!dinamico){$('editOnly').hidden=true}
  else await Elenco.sync().then(()=>{if(tab===0)renderGrid()}).catch(()=>toast("Elenco local indisponível."))
  compose()
  if(dinamico && window.parent===window){
    if(Gestao.ativa)Dae.abrir()
    setInterval(()=>{if(!document.hidden)lerBiblioteca()},Nuvem.remote?12000:2000)
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)lerBiblioteca()})
    if(falha)toast('Não foi possível atualizar os formatos.')
  }
}
function botaoPacotes(){
  return '<button class="plain packsBtn" onclick="gerenciar()" aria-label="Gerenciar pacotes">'+I('layers')+
    '<span id="totalPacotes">'+(pacotes?.errors.length?'Revisar '+pacotes.errors.length:'Pacotes')+'</span></button>'
}
function gerenciar(){
  const blocos=(pacotes?.formats||[]).map(f=>{
    const pausado=pacotes.paused.includes(f.id)
    const outras=f.versions.length>1?' · versões '+f.versions.join(', '):''
    return '<div class="packRow"><div><strong>'+esc(f.name)+' · v'+f.rev+'</strong><small>'+esc(f.package)+
      ' · '+(pausado?'oculto':'ativo')+outras+'</small></div><button class="secondary" onclick="pausarPacote(this,\''+f.id+'\','+!pausado+')">'+
      (pausado?'Reativar':'Ocultar')+'</button></div>'
  }).join('')
  const avisos=(pacotes?.errors||[]).map(e=>'<p class="packError"><strong>'+esc(e.package)+'</strong> · '+esc(e.message)+'</p>').join('')
  const dica=dinamico?(falha?'Sincronização indisponível. '+falha:'Use Prompts para escolher a versão de um DAE. Ocultar retira o formato da galeria.'):'Abra Iniciar.cmd para sincronizar os ZIPs e preparar episódios.'
  pop('Pacotes do projeto','<div id="gerenciador"><p>'+esc(dica)+'</p>'+avisos+blocos+
    '<p>Ocultar preserva o pacote e os projetos. As pastas importadas apenas no navegador ficam separadas.</p></div>'+
    row('copy','Pedir formato a outro chat','Copie o padrão de entrega.','requestFormat()')+
    foot('Concluir','sheet.close()','<button class="plain" onclick="importFolder()">Importar pasta local</button>'))
}
async function postar(f,body){
  if(f.dae)return Dae.editar(f,body)
  const r=await fetch('/api/pacote',{method:'POST',headers:{'Content-Type':'application/json','X-Rodolfi':'local'},
    body:JSON.stringify({...body,id:f.id.slice(3),digest:f.digest})})
  const j=await r.json()
  if(!r.ok)throw Error(j.error)
  return j
}
async function pausarPacote(b,id,pausado){
  b.disabled=true
  try{
    await postar(pacoteAtivo(id),{acao:'pausar',pausado})
    if(requisicao)await requisicao
    await lerBiblioteca()
    if($('gerenciador')&&sheet.open)gerenciar()
  }catch(e){toast(e.message)}
  finally{b.disabled=false}
}

function painelProducao(f){
  if(!f.production)return ''
  const p=f.production
  return '<section class="workflow" data-pacote="'+f.id+'"><div class="line"><strong>Produção · v'+f.rev+
    '</strong><span>'+f.seconds+' s · '+f.ratio+' · '+p.fps+' fps</span></div><p>'+esc(p.descricao)+'</p>'+
    (p.skill?'<p class="avisoSkill"><b>/'+esc(f.id.slice(3))+'</b> · Aprovação da prancha e do vídeo<br>Entrega em '+esc(f.ratio)+' · mínimo de '+p.skill.ladoMenor+' px no lado menor</p>':'')+
    '<ol>'+p.etapas.map(e=>'<li><b>'+esc(e.nome)+'</b><small>'+esc(e.saida)+'</small></li>').join('')+'</ol>'+
    '<details><summary>'+f.count+' arquivos de produção</summary><p>'+esc(p.motor)+'</p>'+
    p.recursos.map(g=>'<p>'+esc(g.nome)+' · '+g.arquivos.length+'</p>').join('')+
    '<p>'+esc(p.limites)+'</p></details>'+
    '<button class="primary" onclick="novoEpisodio(\''+f.id+'\')">'+I('plus')+'Novo episódio</button></section>'
}
function novoEpisodio(id){
  const f=fmt(id)
  if(!f?.production)return toast('Pacote indisponível.')
  const p=f.production
  pop('Novo episódio · '+f.name,'<div data-pacote="'+id+'"><p>'+esc(p.motor)+' · '+f.ratio+' · '+f.seconds+' s · '+p.fps+' fps</p>'+
    '<label>Entrada<select class="field" id="entrada">'+p.entradas.map(t=>'<option value="'+t+'">'+(t==='tema'?'Tema livre':'Gancho aprovado')+'</option>').join('')+'</select></label>'+
    '<label>Tema ou primeira frase<textarea maxlength="4000" id="assunto" class="field" rows="4" placeholder="Escreva a ideia ou o gancho exato">'+esc(idea.value)+'</textarea></label>'+
    '<label>Narração'+Voz.select()+'</label><p>Cria uma pasta independente com os prompts e os arquivos de produção. Esta etapa não executa scripts nem renderiza o vídeo.</p></div>'+
    foot('Preparar episódio',"montarEpisodio(this,'"+id+"')",'<button class="plain" onclick="watch(\''+id+'\',0)">Voltar</button>'))
  $('assunto').focus()
}
async function montarEpisodio(b,id){
  const tema=$('assunto').value.trim()
  if(!tema)return $('assunto').focus()
  b.disabled=true
  try{
    const resultado=await postar(fmt(id),{acao:'preparar',tema,modo:$('entrada').value,voz:Voz.id()})
    const recado='Abra '+resultado.pasta+'/PEDIDO.md no projeto Rodolfi. Leia o pedido e os arquivos das etapas como referências de produção. Confira os fontes antes de executar qualquer código. Produza o episódio nessa pasta, sem alterar o piloto.'
    pop('Episódio preparado','<p>O projeto foi criado em</p><div class="packPath">'+esc(resultado.pasta)+'</div>'+
      '<p>Com a pasta Rodolfi aberta no Codex, envie este pedido.</p><textarea readonly rows="5" class="field" id="novoPedido">'+esc(recado)+'</textarea>'+
      foot('Copiar para o Codex',"copyText($('novoPedido').value)",'<button class="plain" onclick="sheet.close()">Fechar</button>'))
  }catch(e){toast(e.message)}
  finally{b.disabled=false}
}
