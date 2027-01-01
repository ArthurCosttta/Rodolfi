const Descobrir=(()=>{
  const area=$('descobrir'),headers={'X-Rodolfi':'local'}
  const fontes=new Map(),escolhas=new Set()
  const fotos=new Map()
  let ranking=[]
  let ocupado=false,versao='',ativo='',ciclo=0,pendente=false
  const numero=new Intl.NumberFormat('pt-BR',{notation:'compact',maximumFractionDigits:1})
  async function api(op,x){
    const r=await fetch('/api/descobrir/'+op,x?{method:'POST',headers:{...headers,'Content-Type':x instanceof File?'application/octet-stream':'application/json'},body:x instanceof File?x:JSON.stringify(x)}:{headers,cache:'no-store',signal:AbortSignal.timeout(12000)})
    if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Reabra o Estúdio e tente novamente.')
    const j=await r.json()
    if(!r.ok)throw Error(j.error||'Tente novamente.')
    return j
  }
  const aviso=t=>{$('dAviso').textContent=t}
  const chave='rodolfi-aprender-codex-'
  let opcoes=[],perfis=[],catalogoId=0,assinatura='',configurado=false
  const lerEscolha=k=>{try{return JSON.parse(localStorage.getItem(chave+k))}catch{return null}}
  function gravarEscolha(k,dado){
    try{localStorage.setItem(chave+k,JSON.stringify(dado))}
    catch{aviso('A escolha vale só para esta sessão.')}
  }
  function escolha(){
    const perfil=$('dConta').value,modelo=$('dModelo').value,forca=$('dNivel').value
    const op=opcoes.find(a=>a.slug===modelo)
    if(!configurado||!perfil||!op||(forca&&!op.niveis.includes(forca)))return null
    const modo=$('dModo').value
    const leitor=modo==='fixo'?'':$('dLeitor').value
    if(modo!=='fixo'&&!leitor)return null
    return {perfil,modelo,forca,modo,leitor,nivel:$('dLeituraNivel').value}
  }
  function modeloVisivel(m){
    return m.replace(/^gpt-/i,'GPT-').replace(/-([a-z]+)$/i,(_,s)=>' '+s[0].toUpperCase()+s.slice(1))
  }
  const nivelVisivel=n=>({minimal:'Mínimo',low:'Baixo',medium:'Médio',high:'Alto',xhigh:'Muito alto',max:'Máximo',ultra:'Ultra',persistent:'Persistente'})[n]||n
  function aplicarNivel(nivel){
    const op=opcoes.find(a=>a.slug===$('dModelo').value)
    const campo=$('dNivel')
    campo.replaceChildren()
    if(!op||!op.padrao||!op.niveis.length)campo.add(new Option(op?'Padrão':'—',''))
    for(const n of op?.niveis||[])campo.add(new Option(nivelVisivel(n),n))
    if(op)campo.value=op.niveis.includes(nivel)?nivel:op.niveis.includes(op.padrao)?op.padrao:''
    campo.disabled=!op?.niveis.length
    configurado=!!op
    $('dConfigAviso').textContent=op?'':'Escolha um modelo disponível nesta conta.'
    botoes()
  }
  function configurarLeitura(mem){
    const m=$('dModo'),l=$('dLeitor'),n=$('dLeituraNivel')
    if(mem){
      m.value=mem.modo||'fixo'
      l.replaceChildren(...opcoes.map(o=>new Option(modeloVisivel(o.slug),o.slug)))
      l.value=mem.leitor||$('dModelo').value
      if(!l.value)m.value='fixo'
    }
    $('dLeitura').hidden=m.value==='fixo'
    $('dEsforco').hidden=m.value!=='manual'
    const op=opcoes.find(o=>o.slug===l.value)
    const nivel=mem?.nivel||n.value
    n.replaceChildren(new Option('Padrão',''),...(op?.niveis||[]).map(v=>new Option(nivelVisivel(v),v)))
    n.value=op?.niveis.includes(nivel)?nivel:''
    $('dUso').textContent=m.value==='fixo'?'Mesmo modelo nas duas etapas.':m.value==='auto'?'Análise em nível médio quando disponível. Criação com a seleção acima.':'A seleção acima vale para a criação.'
  }
  function salvarEscolha(){
    const v=escolha()
    if(v){
      gravarEscolha('conta',v.perfil)
      gravarEscolha(v.perfil,v)
    }
    botoes()
  }
  async function modelos(){
    const id=$('dConta').value,modelo=$('dModelo'),nivel=$('dNivel'),n=++catalogoId
    const perfil=perfis.find(p=>p.id===id)
    opcoes=[];configurado=false
    modelo.disabled=nivel.disabled=true
    modelo.replaceChildren(new Option(perfil?'Consultando…':'—',''))
    nivel.replaceChildren(new Option('—',''))
    $('dConfigAviso').textContent=perfil?'':'Ative uma conta do Codex em Conexões.'
    $('dRecarregar').hidden=true
    botoes()
    if(!perfil)return
    const memoria=lerEscolha(id)||perfil
    try{
      const {catalogo}=await Producao.modelosAprender(id)
      if(n!==catalogoId)return
      if(!catalogo?.length)throw Error()
      opcoes=catalogo
      modelo.replaceChildren(...opcoes.map(o=>new Option(modeloVisivel(o.slug),o.slug)))
      if(memoria.modelo&&!opcoes.some(o=>o.slug===memoria.modelo)){
        const opcao=new Option('Escolher modelo','')
        opcao.disabled=true;modelo.prepend(opcao);modelo.value=''
      }else modelo.value=memoria.modelo||opcoes[0].slug
      modelo.disabled=false
      configurarLeitura(memoria)
      aplicarNivel(memoria.forca)
    }catch{
      if(n!==catalogoId)return
      modelo.replaceChildren(new Option('Indisponível',''))
      $('dConfigAviso').textContent='Confira a conta em Conexões.'
      $('dRecarregar').hidden=false
      botoes()
    }
  }
  function contas(){
    const cfg=Producao.perfisAprender()
    if(!cfg||assinatura===JSON.stringify(cfg))return
    assinatura=JSON.stringify(cfg)
    perfis=cfg.perfis
    const c=$('dConta'),alvo=c.value||lerEscolha('conta')||cfg.padrao
    c.replaceChildren(...perfis.map(p=>new Option(p.nome,p.id)))
    if(!perfis.length)c.add(new Option('Conectar Codex',''))
    c.disabled=!perfis.length
    if(perfis.some(p=>p.id===alvo))c.value=alvo
    else if(perfis.some(p=>p.id===cfg.padrao))c.value=cfg.padrao
    modelos()
  }
  function botoes(){
    const q=$('dTexto').value.trim(),link=/^https:\/\//i.test(q),perfil=/^@|^https:\/\/(?:www\.)?instagram\.com\/[\w.]+\/?(?:reels\/?)?(?:\?.*)?$|^https:\/\/(?:www\.)?youtube\.com\/(?:@|channel\/|user\/|c\/)/i.test(q)
    $('dRede').hidden=perfil||link
    $('dPerfil').hidden=!perfil||/youtube\.com/i.test(q)
    $('dPerfil').disabled=ocupado
    $('dTop').hidden=!ranking.length
    $('dTop').disabled=ocupado
    $('dTop').textContent=ranking.length===1?'Mais visto':ranking.length+' mais vistos'
    $('dBuscar').innerHTML=I(link||perfil?'link':'search')+(perfil?'Listar vídeos':link?'Analisar':'Buscar')
    $('dBuscar').disabled=ocupado||!q
    $('dAdd').disabled=ocupado
    $('dTexto').readOnly=ocupado
    $('dRede').disabled=ocupado
    $('dAnalisar').disabled=ocupado||!escolhas.size
    $('dAnalisar').textContent='Analisar'+(escolhas.size?' ('+escolhas.size+')':'')
    $('dSelecao').hidden=!fontes.size
    $('dGrupo').hidden=escolhas.size<2
    $('dDestino').hidden=!ativo
    for(const b of area.querySelectorAll('[data-op="aprender"]'))b.disabled=ocupado||!escolha()
  }
  function listar(){
    $('dItens').innerHTML=[...fontes].map(([id,v])=>`<div class="drLinha">
      <label><input type="checkbox" value="${id}" ${escolhas.has(id)?'checked':''}>
      <span><strong>${esc(v.titulo)}</strong><small>${esc(v.rede)}${v.views!=null?' · '+(v.arredondado?'≈ ':'')+numero.format(v.views)+' visualizações':''}${v.local?' · Acervo':''}</small></span></label>
      ${v.url?'<a href="'+esc(v.url)+'" target="_blank" rel="noopener noreferrer" aria-label="Ver referência">↗</a>':''}</div>`).join('')
    botoes()
  }
  function incluir(item,selecionar){
    const k=[...fontes].find(([,v])=>v.url&&v.url===item.url||v.file&&v.titulo===item.titulo&&v.file.size===item.file.size)?.[0]||uid()
    fontes.set(k,item)
    if(selecionar&&escolhas.size<10)escolhas.add(k)
    return k
  }
  function arquivos(lista){
    for(const f of lista){
      if(!/\.(mp4|mov|m4v)$/i.test(f.name)||!f.size||f.size>250*1024**2){aviso('Use MP4 ou MOV de até 250 MB por vídeo.');continue}
      incluir({titulo:f.name,rede:'Neste PC',file:f},true)
    }
    listar()
  }
  async function buscar(){
    const q=$('dTexto').value.trim()
    if(!q)return
    const direto=$('dBuscar').textContent==='Analisar'
    aviso(direto?'Conferindo links…':'Buscando referências…')
    const {itens,aviso:msg,perfil}=await api('buscar',{q,rede:$('dRede').value,radar:$('dPerfil').value==='chrome'})
    ranking=[]
    for(const k of fontes.keys())if(!escolhas.has(k))fontes.delete(k)
    if(!itens.length){listar();return aviso(msg||'Nenhum vídeo encontrado. Tente outra fonte ou cole um link.')}
    const vazio=!escolhas.size
    for(const v of itens){
      const k=incluir(v,direto&&itens.length<=10)
      if(perfil&&v.views!=null&&ranking.length<5)ranking.push(k)
    }
    $('dTexto').value=''
    listar()
    aviso(msg||'')
    if(direto&&vazio&&itens.length===1)await analisar()
  }
  async function analisar(){
    const itens=[]
    for(const id of escolhas){
      const v=fontes.get(id)
      if(v.file){
        aviso('Enviando vídeo '+(itens.length+1)+' de '+escolhas.size+'…')
        itens.push(await api('arquivo',v.file))
      }else itens.push({url:v.url,views:v.views,arredondado:v.arredondado})
    }
    await api('analisar',{itens,separar:$('dSeparar').checked})
    ranking=[];fontes.clear();escolhas.clear();listar();aviso('')
    await atualizar()
  }
  function acompanhar(j){
    const usado=j.modelo?j:lerEscolha('enviado-'+j.id)
    const detalhe=usado?.modelo?[modeloVisivel(usado.modelo),nivelVisivel(usado.forca)].filter(Boolean).join(' · '):''
    const segunda=j.producao??['Construindo o formato','Criando o exemplo de 15 s','Revisando a edição'].includes(j.mensagem)
    const passo=j.fase==='validando'?'Conferência final':j.fase==='analise'?'Preparação':
      segunda?'2 de 2 · Criação':'1 de 2 · Análise'
    const proxima=j.fase==='validando'?'A seguir, cadastro em Formatos.':j.fase==='analise'?'A seguir, escolha se quer aprender o formato.':
      segunda?'A seguir, conferir a demonstração de 15 s.':'O exemplo de 15 s começa após a análise.'
    return `<div class="drAndamento">
      <div class="drTempo" aria-live="off"><span>${passo}</span><time data-inicio="${Number(j.inicioEtapa||j.quando)}"></time></div>
      <div class="drTrilhas" aria-hidden="true">
        <div class="drTrilha ${j.fase==='criando'&&segunda?'drCompleta':''}"><i></i></div>
        ${j.fase==='criando'?'<div class="drTrilha">'+(segunda?'<i></i>':'')+'</div>':''}
      </div>
      ${detalhe?'<small class="drUsado">'+esc(detalhe)+'</small>':''}
      <small class="drDetalhe" aria-live="off">${j.sinal?`<span data-sinal="${Number(j.sinal)}"></span>`:''}${proxima}</small>
    </div>`
  }
  function relogios(){
    const agora=Date.now()
    for(const t of area.querySelectorAll('[data-inicio]')){
      const n=Math.max(0,Math.floor((agora-Number(t.dataset.inicio))/1000))
      t.textContent=Math.floor(n/60)+'min '+String(n%60).padStart(2,'0')+'s nesta etapa'
    }
    for(const t of area.querySelectorAll('[data-sinal]')){
      const n=Math.max(0,Math.floor((agora-Number(t.dataset.sinal))/1000))
      t.textContent=(n<60?'Atividade há '+n+' s':Math.floor(n/60)+' min sem nova atividade registrada')+' · '
    }
  }
  function conexao(falhou){
    const alerta=$('dConexao')
    if(!alerta)return
    alerta.hidden=!falhou
    area.classList.toggle('drSemConexao',falhou)
  }
  function tela(j){
    const pronto=j.fase==='pronto',erro=j.fase==='erro',decidir=j.fase==='selecao'
    const espera=['fila','pausado'].includes(j.fase)
    const acompanhando=!pronto&&!erro&&!decidir&&!espera
    const etapas=Object.entries(j.tempos||{})
    const tempo=ms=>Math.floor(ms/60000)+'min '+String(Math.floor(ms/1000)%60).padStart(2,'0')+'s'
    const execucao=etapas.filter(([k])=>!k.startsWith('Aguardando')).reduce((a,[k,v])=>a+v,0)
    const totalMs=(j.tempoLocal||0)+(j.tempoIA||0)
    const meta=pronto&&j.tempoIA?'<small>Tempo ativo · '+tempo(totalMs)+' · '+(totalMs<=300000?'dentro da meta de 5 min':'acima da meta de 5 min')+'</small>':''
    const tempos=etapas.length?'<details class="drMedidas"><summary>'+tempo(execucao)+' em etapas concluídas</summary>'+etapas.map(([k,v])=>'<small>'+esc(k)+' · '+tempo(v)+'</small>').join('')+'</details>':''
    const frames=(j.amostras||[]).map(a=>'<figure><img alt="Quadro do trecho '+a.n+'" data-foto="'+j.id+'/'+a.id+'"><figcaption>'+a.video+' · '+a.n+'</figcaption></figure>').join('')
    const faixa=frames&&!pronto?'<div class="drFrames">'+frames+'</div>':''
    const marcador=j.ordem&&!pronto?'#'+j.ordem+' · ':''
    const trecho=j.trecho&&j.fase==='analise'?' · '+j.trecho.atual+'/'+j.trecho.total+' trechos':''
    const uso=j.rota&&j.fase!=='analise'?'<small>Análise · '+esc(modeloVisivel(j.rota.leitura.modelo))+' '+esc(nivelVisivel(j.rota.leitura.forca))+' · Criação · '+esc(modeloVisivel(j.rota.criacao.modelo))+' '+esc(nivelVisivel(j.rota.criacao.forca))+'</small>':''
    const pausa=j.fase==='fila'?'<button class="secondary" data-op="pausar">Pausar</button>':j.fase==='pausado'||j.retomavel?'<button class="secondary" data-op="retomar">Retomar</button>':''
    const pos=j.posicao?' · posição '+j.posicao:''
    const progresso=j.fase==='analise'&&j.atual?' · '+j.atual+' de '+j.total:''
    const previa=pronto?'/midia/'+j.digest+'/':''
    const destaque=acompanhando&&j.resumo?.length===1&&j.fase!=='analise'
    const r=j.resumo?.[0]
    if(destaque)return `<article class="drEstudo drAtivo" data-id="${j.id}">
      <img data-foto="${j.id}/01" alt="Referência">
      <div class="drAtivoTexto">
        <h3>${marcador}${esc(j.mensagem)}</h3>
        <small>${r.tempo.toLocaleString('pt-BR')} s · ${r.planos} ${r.planos===1?'trecho':'trechos'} · ${esc(r.voz)}</small>
        ${acompanhar(j)}${faixa}${tempos}${uso}
      </div>
    </article>`
    return `<article class="drEstudo" data-id="${j.id}">
      <div class="drBarra">
        <h3>${marcador}${esc(pronto?j.nome:j.mensagem)}${progresso}${trecho}${pos}</h3>${pausa}
        ${acompanhando||j.fase==='fila'?'':'<button data-op="remover" class="icon" title="Remover análise" aria-label="Remover análise">'+I('x')+'</button>'}
      </div>
      ${acompanhando?acompanhar(j):''}${faixa}${tempos}${uso}
      ${pronto?`<p>Em Formatos · Demonstração de 15 s</p>${meta}<video src="${previa}preview.mp4" poster="${previa}capa.webp" controls playsinline preload="metadata"></video>
        <div class="drBarra"><a download="Demonstracao.mp4" href="${previa}preview.mp4">Baixar vídeo</a><button class="primary" data-op="usar">Usar formato</button></div>`:
        (j.resumo||[]).map((r,i)=>`<div class="drResumo"><img data-foto="${j.id}/${String(i+1).padStart(2,'0')}" alt=""><span>Vídeo ${i+1} · ${r.tempo.toLocaleString('pt-BR')} s<small>${r.planos} ${r.planos===1?'trecho':'trechos'} · ${esc(r.voz)}</small></span></div>`).join('')}
      ${decidir?`<div class="drBarra"><span class="drConta">2 etapas no Codex · Exemplo de 15 s</span>
        <button class="primary" data-op="aprender" disabled>Aprender formato</button></div>`:''}
      ${j.recuperavel?'<button class="secondary" data-op="conferir">Conferir entrega sem gerar de novo</button>':''}
    </article>`
  }
  let estudos=[]
  async function atualizar(){
    const n=++ciclo
    let r
    try{r=await api('lista')}catch(e){if(ciclo===n)conexao(true);throw e}
    if(ciclo!==n)return
    conexao(false)
    ativo=r.ativo;estudos=r.itens
    contas()
    const v=JSON.stringify(r,(k,val)=>k==='sinal'&&val?true:val)
    for(const j of estudos)if(j.sinal){
      const sinal=$('dEstudos').querySelector('[data-id="'+j.id+'"] [data-sinal]')
      if(sinal)sinal.dataset.sinal=j.sinal
    }
    if(v===versao)return
    versao=v
    botoes()
    const box=$('dEstudos')
    const anteriores=new Map([...box.children].map(el=>[el.dataset.id,el]))
    for(const j of estudos){
      const html=tela(j)
      const old=anteriores.get(j.id)
      anteriores.delete(j.id)
      if(old?.html===html)continue
      const tmp=document.createElement('template')
      tmp.innerHTML=html
      const el=tmp.content.firstElementChild
      el.html=html
      if(old?.querySelector('details[open]')&&el.querySelector('details'))el.querySelector('details').open=true
      if(old)old.replaceWith(el)
      else box.append(el)
    }
    for(const el of anteriores.values())el.remove()
    estudos.forEach((j,i)=>{
      const el=box.querySelector('[data-id="'+j.id+'"]')
      if(box.children[i]!==el)box.insertBefore(el,box.children[i]||null)
    })
    botoes()
    relogios()
    const presentes=new Set()
    for(const img of box.querySelectorAll('img[data-foto]')){
      const key=img.dataset.foto
      presentes.add(key)
      if(!fotos.has(key))fotos.set(key,fetch('/api/descobrir/foto/'+key,{headers}).then(r=>r.ok?r.blob():null).then(b=>b?URL.createObjectURL(b):'').catch(()=>''))
      fotos.get(key).then(url=>{if(url&&img.isConnected&&!img.src)img.src=url})
    }
    for(const [key,valor] of fotos)if(!presentes.has(key)){valor.then(url=>URL.revokeObjectURL(url));fotos.delete(key)}
  }
  async function acao(b){
    const id=b.closest('article').dataset.id,op=b.dataset.op
    if(op==='usar'){
      await lerBiblioteca()
      const j=estudos.find(a=>a.id===id)
      if(!j||fmt(j.formato)?.digest!==j.digest)return aviso('Este formato não está mais ativo.')
      sel=[j.formato];applyFormat(j.formato);seconds=15;go(0);idea.focus();return
    }
    if(op==='remover'&&!confirm('Remover a análise e os arquivos de trabalho? O formato publicado e seus vídeos serão mantidos.'))return
    const p=escolha()
    if(op==='aprender'&&!p)return aviso('Confira o modelo e o nível antes de enviar.')
    await api(op,{id,...(op==='aprender'?p:{})})
    if(op==='aprender')gravarEscolha('enviado-'+id,{modelo:p.modelo,forca:p.forca})
    if(op==='remover')try{localStorage.removeItem(chave+'enviado-'+id)}catch{}
    await atualizar()
  }
  async function executar(fn){
    if(ocupado)return
    ocupado=true;botoes();aviso('')
    try{await fn()}catch(e){aviso(e instanceof TypeError?'Confira a conexão com o Estúdio.':e.message)}
    finally{ocupado=false;botoes()}
  }
  async function eventos(){
    try{
      const r=await fetch('/api/descobrir/eventos',{headers,cache:'no-store'})
      if(!r.ok||!r.body)return
      const fluxo=r.body.getReader()
      while(!(await fluxo.read()).done){
        if(tab===4&&!document.hidden&&!pendente&&!ocupado){
          pendente=true
          try{await atualizar()}finally{pendente=false}
        }
      }
    }catch{}finally{setTimeout(eventos,5000)}
  }
  function abrir(){
    if(!area.childElementCount){
      area.innerHTML=`<h1>Aprender um formato</h1>
        <form id="dBusca">
          <textarea id="dTexto" aria-label="Links, perfil ou tema" placeholder="Cole um link, digite @perfil ou busque um tema…" rows="2" maxlength="12000"></textarea>
          <div class="drBarra"><button type="button" id="dAdd" class="plain">${I('plus')} Vídeos</button>
          <input type="file" id="dFiles" accept=".mp4,.m4v,.mov" multiple hidden>
          <select hidden id="dPerfil" aria-label="Leitura do perfil do Instagram" title="Chrome usa o perfil isolado do Radar">
            <option value="chrome">Chrome do Radar</option><option value="vdown">VDOWN</option>
          </select>
          <select id="dRede" aria-label="Fonte da pesquisa">
            <option value="local">Central</option><option value="ig">Instagram</option>
            <option value="yt">YouTube</option><option value="tt">TikTok</option><option value="fb">Facebook</option>
          </select><button class="primary" id="dBuscar"></button></div>
        </form>
        <section class="drOpcoes" aria-label="Configuração do Codex">
          <div class="drOpcoesTopo"><b>Codex</b><span id="dDestino" hidden>Para o próximo pedido</span></div>
          <div class="drCampos">
            <label>Conta<span>${I('link')}<select id="dConta" disabled><option value="">Conectando…</option></select>${I('down')}</span></label>
            <label>Modelo<span>${I('layers')}<select id="dModelo" disabled><option value="">Consultando…</option></select>${I('down')}</span></label>
            <label>Nível de raciocínio<span>${I('tune')}<select id="dNivel" disabled><option value="">—</option></select>${I('down')}</span></label>
          </div>
          <details class="drRota"><summary>Roteamento por etapa</summary>
            <div class="drCampos">
              <label>Modo<span><select id="dModo"><option value="fixo">Mesmo modelo</option><option value="auto">Automático</option><option value="manual">Personalizado</option></select></span></label>
              <label id="dLeitura" hidden>Análise<span><select id="dLeitor"></select></span></label>
              <label id="dEsforco" hidden>Nível da análise<span><select id="dLeituraNivel"></select></span></label>
            </div><small id="dUso"></small>
          </details>
          <p id="dConfigAviso"  role="status"></p><button id="dRecarregar" class="plain" hidden>Consultar de novo</button>
        </section>
        <p id="dAviso" role="status"></p>
        <div id="dSelecao" hidden><div class="drBarra"><h3>Escolha até 10 vídeos</h3><button hidden class="plain" id="dTop"></button><button class="plain" id="dLimpar">Limpar</button></div>
        <label id="dGrupo" hidden><input type="checkbox" id="dSeparar"> Criar um estudo separado por vídeo</label>
        <div id="dItens"></div><button class="primary" id="dAnalisar">Analisar</button></div>
        <p id="dConexao" role="alert" hidden>Sem comunicação com o PC. Tentando reconectar. Não reenvie o pedido.</p>
        <div id="dEstudos" aria-live="polite"></div>`
      $('dConta').onchange=()=>{gravarEscolha('conta',$('dConta').value);modelos()}
      $('dModelo').onchange=()=>{aplicarNivel($('dNivel').value);salvarEscolha()}
      $('dNivel').onchange=salvarEscolha
      $('dModo').onchange=$('dLeitor').onchange=()=>{configurarLeitura();salvarEscolha()}
      $('dLeituraNivel').onchange=salvarEscolha
      eventos()
      $('dRecarregar').onclick=modelos
      $('dBusca').onsubmit=e=>{e.preventDefault();executar(buscar)}
      $('dTexto').oninput=botoes
      $('dTexto').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('dBuscar').click()}}
      $('dBusca').ondragover=e=>e.preventDefault()
      $('dBusca').ondrop=e=>{if(e.dataTransfer.files.length){e.preventDefault();if(!ocupado)arquivos(e.dataTransfer.files)}}
      $('dAdd').onclick=()=>$('dFiles').click()
      $('dFiles').onchange=e=>{arquivos(e.target.files);e.target.value=''}
      $('dTop').onclick=()=>{
        if(ocupado)return
        const novos=ranking.filter(k=>!escolhas.has(k))
        if(novos.length+escolhas.size>10)return aviso('Desmarque alguns vídeos para manter até 10 referências.')
        for(const k of novos)escolhas.add(k)
        listar()
      }
      $('dLimpar').onclick=()=>{if(!ocupado){ranking=[];fontes.clear();escolhas.clear();aviso('');listar()}}
      $('dItens').onchange=e=>{
        if(ocupado||e.target.checked&&escolhas.size>=10){e.target.checked=!e.target.checked;return}
        escolhas[e.target.checked?'add':'delete'](e.target.value);botoes()
      }
      $('dAnalisar').onclick=()=>executar(analisar)
      $('dEstudos').onclick=e=>{const b=e.target.closest('button[data-op]');if(b)executar(()=>acao(b))}
      setInterval(()=>{if(!document.hidden&&tab===4)relogios()},1000)
      setInterval(async()=>{
        if(document.hidden||tab!==4||ocupado||pendente)return
        pendente=true
        try{await atualizar()}catch{}finally{pendente=false}
      },2500)
    }
    contas()
    botoes()
    atualizar().catch(()=>conexao(true))
  }
  return {abrir}
})()
