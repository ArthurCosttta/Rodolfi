const Producao=(()=>{
  let pendente=null
  function preencher(){
    const f=fmt('dae-aula-biblica-ilustrada')
    if(!f)return
    if((idea.value.trim()||refs.length||charId||pl.length)&&!confirm('Trocar o texto e os controles do estúdio pelo exemplo de 15 segundos?'))return
    $('tipoRoteiro').value='ideia';idea.value=Camadas.exemplo;sel=[f.id];seconds=15;ratio='9:16';qty=1;pl=[];refs=[];charId=null
    resize();compose();idea.focus()
  }
  function revisar(especial=null){
    if(!especial&&sel[0]==='mascote')return Elenco.take()
    if(dinamico&&!cfg)return toast('Aguarde a conexão com o servidor.')
    if(!dinamico)return toast('Abra Iniciar.cmd para usar os agentes.')
    if(!especial&&!idea.value.trim()){idea.focus();return toast('Cole ou escreva um prompt antes de gerar.')}
    if(!especial&&(sel.length>1||qty>1))return toast('Selecione um formato por vez ou use Variações para montar o lote.')
    let texto=especial?.texto||idea.value.trim()
    const comando=!especial&&texto.match(/^\/([a-z][a-z0-9-]{1,47})(?:\s+|$)/i)
    const skill=comando&&ativos().find(f=>f.id==='rf-'+comando[1].toLowerCase()&&f.production?.skill)
    if(comando&&!skill)return toast('Comando indisponível. Confira as Skills em Formatos.')
    if(skill){
      texto=texto.slice(comando[0].length).trim()
      if(!texto)return toast('Escreva o tema depois do comando.')
      sel=[skill.id];ratio=skill.ratio;compose()
    }
    const nomes=texto.toLowerCase()
    const auto=formats().find(f=>f.rev&&nomes.includes(f.name.toLowerCase()))
    const f=skill|| (especial?fmt(especial.fid):sel.length?fmt(sel[0]):auto||automatic())
    if(!f)return toast('Selecione um formato disponível.')
    if(especial?.digest&&especial.digest!==f.digest)return toast('Este pacote mudou. Revise o perfil antes de gerar.')
    if(texto.length>12000)return toast('Reduza o texto para até 12.000 caracteres.')
    if((especial?.duracao||seconds)>120)return toast('Para gerar aqui, selecione até 120 segundos.')
    const c=especial?especial.pessoa:currentChar()
    const fontes=[...(especial?[]:refs),...(c?.refs||[]),...(c?.story||[])]
    const anexos=Array.from(new Map(fontes.filter(a=>a.key||/^\/acervo\/[a-z0-9]+\/capa\.png$/.test(a.src)||/^(pip-\d{3}|[abc]\d)\.webp$/.test(a.src)).map(a=>[a.key||a.src,a])).values())
    const direcao=especial?.direcao||[manual[f.id]?.extra||'',c?'Personagem escolhido — '+c.name+'.':'',
      f.rev?'Siga a técnica visual do pacote, adaptando a história ao novo tema.':'Direção visual — '+f.rule,
      ...pl.map(i=>plug[i][2])].filter(Boolean).join('\n')
    pendente={chave:crypto.randomUUID().replaceAll('-',''),pessoa:c?.id||null,origem:especial?[]:refs,plugins:especial?[]:pl,texto,direcao,formato:f.name,fid:f.id,digest:f.digest||null,seconds:especial?.duracao||seconds,ratio:especial?.proporcao||ratio,voz:Voz.id(),anexos}
    if(f.dae)pendente={...Camadas.compor(f,especial),chave:pendente.chave,direcao:'',automatico:true}
    const q=pendente
    pop('Revisar pedido','<p>'+esc(f.name)+' · '+q.seconds+' s · '+q.ratio+' · '+esc(Voz.rotulo(q.voz))+'</p>'+
      '<textarea id="criativo" class="field" aria-label="Prompt do vídeo" rows="6" maxlength="12000">'+esc(q.texto)+'</textarea>'+
      (f.production?.skill?'<div id="avisoSkill" class="avisoSkill"><b>/'+esc(f.id.slice(3))+' · v'+f.rev+'</b><br>Primeiro você recebe a prancha. Aprove para enviar a etapa de vídeo e revise o resultado antes de concluir.</div>':'')+
      rota(cfg.padrao)+foot('Enviar','Producao.enviar(this)','<button class="plain" onclick="sheet.close()">Voltar</button>'))
    mudou()
    if(f.dae){$('rotaModo').value='video';$('rotaModo').disabled=true}
    if(!especial)$('criativo').oninput=e=>{idea.value=e.target.value;resize()}
  }
  async function atual(){
    if(location.origin!=='http://127.0.0.1:4173')return true
    const r=await fetch('/api/estudio',{cache:'no-store'})
    if(r.headers.get('X-Rodolfi-Anexos')==='1')return true
    pop('Atualize o servidor','<p>O servidor aberto ainda usa a edição antiga. Seu pedido não foi enviado.</p><a class="primary" href="http://127.0.0.1:4183/" target="_blank" rel="noopener">Abrir estúdio atualizado</a>')
    return false
  }
  async function editarDAE(f,clipes,perfil,nota,teste=false,ratioEdicao='9:16',configEd={}){
    if(!await atual())return
    const p=achar(perfil)
    if(!p?.ativo||p.agente!=='codex')throw Error('Escolha um perfil Codex.')
    const login=await request('/contas',{acao:'testar',id:perfil})
    if(!login.perfis.find(v=>v.id===perfil)?.teste?.ok)throw Error('Confira o login do perfil selecionado em Conexões.')
    const mem=preferencia(p),{catalogo}=await request('/modelos/'+perfil)
    const op=catalogo.find(v=>v.slug===mem.modelo)||(!mem.modelo&&catalogo[0])
    if(!op)throw Error('Escolha um modelo disponível para essa conta.')
    const texto=teste?'Conferir apenas o acesso ao formato.':(nota?nota+'\n\n':'')+'Edite a gravação no formato escolhido. Preserve a fala e o áudio originais. Não escreva outro roteiro nem gere narração. Use a etapa edicao.'
    const q={chave:crypto.randomUUID().replaceAll('-',''),texto,formato:f.name,fid:f.id,digest:f.digest,assinatura:f.assinatura,modo:teste?'texto':'video',diagnostico:teste,confirmar:true,automatico:true,perfil,modelo:op.slug,forca:teste&&op.niveis.includes('low')?'low':op.niveis.includes(mem.forca)?mem.forca:op.padrao,voz:'sem-voz',nomeVoz:'Original',ratio:ratioEdicao,seconds:teste?10:Math.ceil(clipes.reduce((a,b)=>a+b.duracao,0)),legendas:!teste&&(configEd.legendas??true),anexos:configEd.anexos||[],direcao:'',extra:teste?'':'Edição da gravação. Mantenha as palavras e a ordem do áudio original. Não invente roteiro nem locução. Comece com análise dos trechos e marque a etapa edicao.',clipes:teste?undefined:clipes}
    const j=await request('',q)
    if(!teste){
      try{localStorage.setItem('rodolfi-edicao-'+j.id,'1')}catch{}
      if(sheet.open)sheet.close()
      go(0);await sincronizar();toast('Edição enviada · '+f.name);return j
    }
    for(let i=0;i<180;i++){
      await new Promise(ok=>setTimeout(ok,2000))
      const r=await request('/'+j.id)
      if(r.confirmado)return true
      if(['erro','cancelado','pausado'].includes(r.estado))throw Error('Leitura não confirmada. Confira conta e formato.')
    }
    throw Error('A conferência ainda não terminou.')
  }
  async function gerar(b){
    if(enviando)return
    const fs=Camadas.selecionados(),f=fs[0]
    if(!fs.length)return pick()
    if(Camadas.editando()){
      if(fs.length!==1||!f.dae){toast('Escolha um formato de edição da biblioteca.');return pick()}
      const clipes=Camadas.videos(),dur=clipes.reduce((t,c)=>t+c.length,0)
      if(!clipes.every(c=>/\.(mp4|mov|m4v)$/i.test(c.name)||c.type==='video/mp4'))return toast('Envie um vídeo MP4 ou MOV.')
      if(!(dur>=3&&dur<=120)||clipes.length>20)return toast('Use até 20 vídeos com duração total de 3 a 120 segundos.')
      const perfil=$('editProfile').value,nota=idea.value,formato=ratio,anexos=refs.filter(a=>!isvid(a)),legendas=$('usarLegendas').checked
      if(!perfil)return toast('Escolha a conta Codex para editar.')
      enviando=b.disabled=true
      b.textContent='Preparando…'
      try{
        if(!await atual())return
        const imagens=await Dae.anexar({anexos,papeis:anexos.map(()=>['referência'])})
        const itens=await Elenco.enviarClipes(clipes,(i,n)=>b.textContent='Enviando '+i+'/'+n)
        b.textContent='Confirmando…'
        const j=await editarDAE(f,itens,perfil,nota.trim(),false,formato,{legendas,anexos:imagens})
        if(j){refs=refs.filter(a=>!clipes.includes(a)&&!anexos.includes(a));if(idea.value===nota){idea.value='';resize()}}
      }catch(e){toast(e.message||'Não foi possível enviar. Confira a edição.')}
      finally{enviando=b.disabled=false;compose()}
      return
    }
    if(f?.id==='mascote')return Elenco.take()

    if(fs.length!==1||!f.dae||qty!==1)return revisar()
    if(!cfg)return toast('Aguarde a conexão com o servidor.')
    const base=Camadas.compor(f)
    let serie
    try{serie=Dae.serie(base)}catch(e){idea.focus();return toast(e.message)}
    if(serie.length>1&&!confirm('Enviar '+serie.length+' vídeos de '+seconds+' segundos para a fila?'))return
    const q={...base,...serie[0],automatico:true}
    if(serie.length>1)q.serie=serie
    return enviar(b,q,serie)
  }
  async function enviar(b,rapido,serie){
    if(!(rapido||pendente)||enviando)return
    const q=rapido||pendente
    if(!rapido)q.texto=$('criativo').value
    if(!q.texto)return toast('Escreva o pedido do vídeo.')
    if($('avisoSkill')&&q.ratio!==fmt(q.fid)?.ratio)return toast('Este formato exige '+fmt(q.fid)?.ratio+'. Ajuste a proporção antes de enviar.')
    enviando=true;b.disabled=true
    const perfil=rapido?cfg.padrao:$('rotaConta').value,modo=rapido?'video':$('rotaModo').value
    let modelo=$('rotaModelo')?.value,forca=$('rotaForca')?.value
    if($('rotaModelo')){$('rotaModelo').disabled=true;$('rotaForca').disabled=true}
    if(!rapido)$('rotaConta').disabled=$('rotaModo').disabled=true
    if(!rapido&&modo==='video'){sheet.close();go(0)}
    if(q.dae&&Nuvem.online()){
      try{
        if(!await atual()){b.disabled=enviando=false;return}
        if(achar(perfil)?.agente==='codex'){
          const login=await request('/contas',{acao:'testar',id:perfil})
          if(!login.perfis.find(v=>v.id===perfil)?.teste?.ok){
            b.disabled=enviando=false
            await conexoes()
            toast('O perfil selecionado está desconectado. Escolha uma conta padrão e envie de novo.')
            return
          }
        }
      }catch{b.disabled=enviando=false;return toast('Não foi possível verificar a conta. Pedido preservado.')}
    }
    const chaves=modo==='video'?reservar(q,serie):[]
    try{
      if(rapido){
        const {modelos,catalogo}=await request('/modelos/'+perfil)
        const p=achar(perfil),mem=preferencia(p)
        if(p.agente==='codex'&&mem.modelo&&!modelos.includes(mem.modelo)){
          selecionarModelo('O modelo escolhido está indisponível nesta conta. Nenhum pedido foi enviado.')
          return
        }
        modelo=modelos.includes(mem.modelo)?mem.modelo:p.agente==='codex'?modelos[0]:''
        const op=catalogo?.find(a=>a.slug===modelo)
        if(p.agente==='codex'&&(!op||mem.forca&&!op.niveis.includes(mem.forca))){
          selecionarModelo('Confira o modelo e a intensidade. Nenhum pedido foi enviado.')
          return
        }
        forca=op?.niveis?.includes(mem.forca)?mem.forca:!q.diagnostico&&op?.niveis?.includes('medium')?'medium':op?.padrao||''
      }
      const anexos=await Dae.anexar(q)

      if(modo!=='video'&&(!sheet.open||!b.isConnected))return
      const {pessoa,origem,plugins,projetoMovel,...pedido}=q
      const payload={...pedido,anexos,perfil,modo,modelo,forca,confirmar:true}
      if(!Nuvem.online()){
        if(anexos.length||!fmt(q.fid)?.dae||modo!=='video')return toast('Ligue o PC para enviar anexos e outros tipos de produção.')
        return await Nuvem.enqueue(payload,(serie||[q]).map(x=>cartao({id:'aguarda'},{...q,...x})))
      }
      const j=await request('',payload)
      if(modo==='video'&&!q.diagnostico)(j.itens||[j]).forEach((v,i)=>{try{localStorage.setItem('rodolfi-ficha-'+v.id,JSON.stringify(cartao(v,{...q,...serie?.[i],direcao:''})))}catch{}})
      Nuvem.change();if(chaves.length){
        const aceitos=j.itens||[j]
        retirar(chaves)
        const ids=new Set(aceitos.map(a=>a.id))
        lista=[...aceitos,...lista.filter(a=>!ids.has(a.id))]
        cartoes()
      }
      if(j.pendencia){
        if(rapido){idea.value=serie.slice(j.itens.length).map(a=>a.texto).join('\n---\n');resize()}
        toast(j.itens.length+' enviados. '+j.pendencia)
      }
      else if(rapido&&!q.projetoMovel&&idea.value.trim().split(/\r?\n[ \t]*---[ \t]*\r?\n/).map(a=>a.trim()).join('\n---\n')===serie.map(a=>a.texto.trim()).join('\n---\n')){idea.value='';resize()}
      if(q===pendente)pendente=null
      if(modo==='video')cartoes()
      await sincronizar()
      return j
    }catch(e){
      if(!rapido&&!idea.value.trim()){idea.value=q.texto;resize()}
      toast('Envio não confirmado. Confira seus vídeos e a conexão antes de tentar novamente.')
      sincronizar()
    }finally{retirar(chaves);cartoes();if(b.isConnected&&$('rotaModelo')){$('rotaModelo').disabled=false;$('rotaForca').disabled=$('rotaForca').options.length<2};if(b.isConnected&&$('rotaConta'))$('rotaConta').disabled=$('rotaModo').disabled=false;b.disabled=false;enviando=false}
  }
  let cfg=null,lista=[],consultando=false,expandida=false,enviando=false,offline=false
  const rotulo=p=>p.servico+' · '+p.nome
  const achar=id=>cfg?.perfis.find(p=>p.id===id)
  const chaveModelo=p=>p.agente==='codex'?'rodolfi-codex-modelo-v2-'+p.id:'rodolfi-modelo-'+p.id
  function preferencia(p){
    try{
      const salvos=JSON.parse(localStorage.getItem(chaveModelo(p)))
      if(salvos?.modelo)return salvos
    }catch{}
    return p.preferencia||{}
  }
  function mostrarModelo(){
    const p=achar(cfg.padrao),escolha=preferencia(p)
    const label=p.agente==='codex'&&escolha.modelo?escolha.modelo.replace(/^gpt-/i,'GPT-').replace(/-astra$/i,' Astra'):p.servico
    $('agentePadrao').innerHTML=I('link')+esc(label)+I('down')
    $('agentePadrao').title=[rotulo(p),nomeModelo(escolha)].filter(Boolean).join(' · ')
  }
  function selecionarModelo(mensagem=''){
    if(!cfg)return toast('Aguarde a conexão com o servidor.')
    const p=achar(cfg.padrao)
    pop('Modelo e intensidade','<p>'+esc(rotulo(p))+'</p>'+(mensagem?'<p>'+esc(mensagem)+'</p>':'')+
      '<div id="listaModelos"></div>'+foot('Aplicar','Producao.aplicarModelo()',botoes('conexoes()','Conexões')))
    catalogo(p)
  }
  function guardarModelo(p){
    const modelo=$('rotaModelo').value,forca=$('rotaForca').value
    if(!modelo&&p.agente==='codex')return false
    try{localStorage.setItem(chaveModelo(p),JSON.stringify({modelo,forca}))}
    catch{toast('Não foi possível salvar a escolha neste navegador.');return false}
    mostrarModelo()
    return true
  }
  function aplicarModelo(){
    const p=achar(cfg.padrao)
    if(!$('rotaModelo')||$('listaModelos').dataset.perfil!==p.id)return
    if(guardarModelo(p))sheet.close()
  }
  const estados={prancha:'Revisar prancha',revisao:'Revisar vídeo',narrando:'Finalizando voz',fila:'Na fila',checando:'Verificando login',gerando:'Em produção',verificando:'Conferindo MP4',parando:'Interrompendo',pausado:'Pausado',cancelado:'Cancelado',erro:'Precisa de atenção',pronto:'Concluído'}
  const curso=j=>j.local||j.ocupado||['fila','gerando','checando','narrando','parando','verificando'].includes(j.fase)
  const botoes=(fn,label,cl='plain')=>'<button class="'+cl+'" onclick="Producao.'+fn+'">'+label+'</button>'
  const arg=s=>"'"+s+"'"
  const botAcao=(cmd,id,label,cl)=>botoes("acao("+arg(cmd)+","+arg(id)+",this)",label,cl)
  const tempo=s=>{const t=Math.max(0,Math.floor(s/1000));return Math.floor(t/60)+'min '+String(t%60).padStart(2,'0')+'s'}
  const hora=t=>new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
  function opcoes(id){
    return cfg.perfis.filter(p=>p.ativo).map(p=>'<option value="'+p.id+'" '+(p.id===id?'selected':'')+'>'+esc(rotulo(p))+(lista.some(j=>curso(j)&&j.perfil===p.id)?' · ocupado':'')+'</option>').join('')
  }
  async function request(url='',body){
    const r=await fetch('/api/producao'+url,{method:body?'POST':'GET',headers:{'Content-Type':'application/json','X-Rodolfi':'local'},body:body?JSON.stringify(body):undefined,cache:'no-store'})
    const result=await r.json()
    if(!r.ok)throw Error(result.error||'Confira a conexão.')
    for(const j of result.itens||[result]){
      if(!j.id||!j.painel||!(j.editar||localStorage.getItem('rodolfi-edicao-'+j.id)))continue
      j.editar=true
      const m=j.painel
      if(/roteiro|narraç/i.test(m.ultima||''))m.ultima='Analisando a gravação'
      m.passos=m.passos.map(([k,v])=>k==='Roteiro'?['Gravação',true]:k==='Imagens'?['Edição',v]:[k,v])
      m.feitos=m.passos.filter(s=>s[1]).length
      if(m.porcentagem)m.porcentagem=Math.round(100*m.feitos/m.passos.length)
    }
    return result
  }
  async function carregar(body){
    cfg=await request('/contas',body)
    if(Camadas.editando())Camadas.atualizar()
    mostrarModelo()
  }
  function hudConta(p){
    const t=p.teste
    const carga=lista.find(j=>j.perfil===p.id&&curso(j))
    const status=!p.ativo?'Desativado aqui':carga?estados[carga.fase]:t?t.info:'Login a verificar'
    const act=(a,label,cl='plain')=>botoes("conta("+arg(a)+","+arg(p.id)+",this)",label,cl)
    return '<section class="pfRow"><div class="pfHead"><div><strong>'+esc(p.servico)+'</strong> <span>'+esc(p.nome)+'</span></div>'+
      (cfg.padrao===p.id?'<small class="selo">Padrão</small>':p.ativo?act('padrao','Usar como padrão'):'')+'</div>'+
      '<small class="sit '+(p.ativo&&t?(t.ok?'ok':'alerta'):'')+'">'+esc(status)+(t?' · '+hora(t.quando):'')+'</small>'+

      '<div class="pfAcoes">'+(p.ativo?act('testar','Testar','secondary')+act('login',t?.ok?'Reconectar':'Entrar'):'')+
      act('nome','Renomear')+act('alternar',p.ativo?'Desativar':'Reativar')+'</div></section>'
  }
  function desenharContas(){
    pop('Conexões','<div id="contasUI"><p>Escolha o padrão. Você também pode trocar de perfil na revisão de cada pedido.</p>'+
      '<div class="flowConnect"><strong>Google Flow</strong><button onclick="PreRodolfo.flow(this,&quot;login&quot;)">Conectar</button><button onclick="PreRodolfo.flow(this,&quot;status&quot;)">Verificar</button><small role="status">Flow Local · no PC</small></div><div class="pfLista">'+cfg.perfis.map(hudConta).join('')+'</div>'+
      '<div class="pfHead"><label for="limiteFila">Trabalhos simultâneos</label><select id="limiteFila" class="field" onchange="Producao.conta(\'limite\',\'\',this)">'+[1,2,3].map(n=>'<option '+(n===cfg.limite?'selected':'')+'>'+n+'</option>').join('')+'</select></div>'+
      '<p class="pfNote">Um trabalho por perfil. Desativar suspende o uso no Rodolfi e mantém o login do PC.</p>'+
      '<div class="foot"><button class="plain" onclick="openPlugins()">Plugins locais</button>'+botoes('adicionar()','+ Adicionar conta','primary')+'</div></div>')
  }
  async function conexoes(){
    if(!dinamico)return toast('Use Iniciar.cmd para abrir as conexões.')
    try{await carregar();desenharContas()}catch(e){toast(e.message)}
  }
  function adicionar(){
    pop('Adicionar conta','<p>Crie um perfil com login independente. O Antigravity usa a sessão única do PC.</p>'+
      '<label>Agente<select id="novoServico" class="field"><option value="codex">Codex</option><option value="claude">Claude Code</option></select></label>'+
      '<label>Apelido<input id="novaConta" maxlength="36" placeholder="Ex. Trabalho" class="field"></label>'+
      foot('Criar perfil',"Producao.conta('adicionar','',this)",botoes('conexoes()','Voltar')))
  }
  async function conta(acao,id,b){
    const x={acao,id}
    if(acao==='nome'){x.nome=prompt('Apelido desta conexão',achar(id).nome);if(!x.nome)return}
    if(acao==='adicionar'){x.nome=$('novaConta').value.trim();x.agente=$('novoServico').value}
    if(acao==='limite')x.valor=+b.value
    if(acao==='login'&&!confirm('Abrir o terminal de login de '+rotulo(achar(id))+'? Conclua a autenticação e clique em Testar. Nenhum pedido será enviado.'))return
    const antes=b.innerHTML
    b.disabled=true
    if(acao==='testar')b.textContent='Consultando…'
    try{
      await carregar(x)
      if(!sheet.open||!b.isConnected)return
      const scroll=sheet.scrollTop
      desenharContas()
      sheet.scrollTop=acao==='adicionar'?sheet.scrollHeight:scroll
      if(acao==='adicionar')toast('Perfil criado. Clique em Entrar para autenticar.')
      if(acao==='login')toast('Conclua o login no terminal e clique em Testar.')
      sincronizar()
    }catch(e){toast(e.message);if(acao==='limite')b.value=cfg.limite}
    finally{if(b.isConnected){b.disabled=false;if(acao==='testar')b.innerHTML=antes}}
  }
  function rota(id,modo='video',fixo=false,anterior=null){
    return '<div class="rota"><label>Agente e conta<select class="field" id="rotaConta" onchange="Producao.mudou()">'+opcoes(id)+'</select></label>'+
      '<label>Produção<select class="field" id="rotaModo" '+(fixo?'disabled':'')+' onchange="Producao.mudou()"><option value="video" '+(modo==='video'?'selected':'')+'>Vídeo completo</option><option hidden value="texto" '+(modo==='texto'?'selected':'')+'>Só texto</option></select></label></div><div id="listaModelos" data-nivel="'+esc(anterior?.forca||'')+'" data-ultimo="'+esc(anterior?.perfil||'')+'" data-recusado="'+esc(anterior?.recusado||'')+'" data-anterior="'+esc(anterior?.modelo||'')+'"></div><p id="avisoEnvio"></p>'
  }
  async function catalogo(p){
    const box=$('listaModelos'),btn=$('sheet').querySelector('.foot .primary')
    if(box.dataset.perfil===p.id)return
    box.dataset.perfil=p.id
    box.replaceChildren()
    btn.disabled=false
    const codex=p.agente==='codex'
    btn.disabled=true
    const aviso=document.createElement('p')
    aviso.textContent='Consultando modelos · '+p.servico+'…'
    box.append(aviso)
    try{
      const {modelos,catalogo}=await request('/modelos/'+p.id)
      if(!aviso.isConnected)return
      const mesma=box.dataset.ultimo===p.id
      const falhou=mesma?box.dataset.recusado:''
      const mem=preferencia(p)
      const salvo=mem.modelo||(mesma&&box.dataset.anterior)
      const falta=codex&&salvo&&!modelos.includes(salvo)
      const padrao=modelos.includes(salvo)?salvo:codex&&!falta?modelos[0]:''
      box.innerHTML='<div class="rota"><label>Modelo · '+esc(p.servico)+'<select class="field" id="rotaModelo">'+(codex?'':'<option value="">Padrão da conta</option>')+modelos.map(m=>'<option '+(m===padrao?'selected ':'')+(m===falhou?'disabled ':'')+'value="'+esc(m)+'">'+esc(m)+(m===falhou?' · recusado':'')+'</option>').join('')+'</select></label><label>Intensidade<select class="field" id="rotaForca"></select></label></div>'
      const modelo=$('rotaModelo'),forca=$('rotaForca')
      if(falta){
        const aviso=new Option(salvo+' · indisponível','','',true)
        aviso.disabled=true;modelo.prepend(aviso);modelo.value=''
      }
      const guardar=()=>{if($('rotaConta'))guardarModelo(p)}
      function escolher(){
        const op=catalogo.find(a=>a.slug===modelo.value)
        const lista=op?.niveis||[]
        const nivel=op&&op.slug===mem.modelo&&lista.includes(mem.forca)?mem.forca:mesma&&op?.slug===box.dataset.anterior&&lista.includes(box.dataset.nivel)?box.dataset.nivel:op?.padrao
        forca.innerHTML=(!op?.padrao?'<option value="">Padrão</option>':'')+lista.map(n=>'<option value="'+esc(n)+'" '+(n===nivel?'selected':'')+'>'+esc(niveis[n]||n)+' · '+esc(n)+'</option>').join('')
        forca.disabled=!lista.length
        btn.disabled=codex&&!modelo.value
      }
      escolher()
      modelo.onchange=()=>{escolher();guardar()}
      forca.onchange=guardar
    }catch(e){
      if(!aviso.isConnected)return
      aviso.textContent='Confira a conexão com o perfil escolhido.'
      const tentar=document.createElement('button')
      tentar.className='plain';tentar.textContent='Consultar novamente'
      tentar.onclick=()=>{box.dataset.perfil='';catalogo(p)}
      box.append(tentar)
    }
  }
  function mudou(){
    const id=$('rotaConta').value,p=achar(id),texto=$('rotaModo').value==='texto'
    catalogo(p)
    const ocupado=lista.some(j=>curso(j)&&j.perfil===id)
    const livre=cfg.perfis.find(a=>a.ativo&&a.id!==id&&a.teste?.ok&&!lista.some(j=>j.perfil===a.id&&curso(j)))
    $('avisoEnvio').textContent=(p.teste?.ok===false?'Confira o login em Conexões. ':'')+
      (ocupado?'Este perfil tem pedidos pendentes. O envio entrará na fila. ':'')+
      (texto?'Pede uma resposta escrita, sem render ou voz. ':'O agente poderá executar ferramentas neste PC. ')+
      'O pedido e os arquivos desta produção poderão ser lidos pelo agente escolhido. Consome uso da conta.'
    if(ocupado&&livre){
      const sugerir=document.createElement('button')
      sugerir.className='plain'
      sugerir.textContent='Usar perfil livre · '+rotulo(livre)
      sugerir.onclick=()=>{$('rotaConta').value=livre.id;mudou()}
      $('avisoEnvio').append(sugerir)
    }
    const aviso=$('avisoSkill')
    if(aviso){
      aviso.hidden=texto
      $('rotaModo').options[0].textContent='Prancha e vídeo'
    }
    $('sheet').querySelector('.foot .primary').textContent=(aviso&&!texto?'Pedir prancha ao ':'Enviar ao ')+p.servico
  }
  const niveis={minimal:'Mínima',low:'Baixa',medium:'Média',high:'Alta',xhigh:'Muito alta',max:'Máxima',ultra:'Ultra',persistent:'Persistente'}
  function nomeModelo(j){return [j.modelo,niveis[j.forca]||j.forca].filter(Boolean).join(' · ')}
  const aguardando='rodolfi-envio-v1'
  let locais=[]
  try{locais=JSON.parse(sessionStorage.getItem(aguardando)||'[]').filter(j=>j.local&&/^[a-f0-9]{32}$/.test(j.chave)&&Date.now()-j.criado<120000)}catch{}
  function guardar(){try{sessionStorage.setItem(aguardando,JSON.stringify(locais))}catch{}}
  function retirar(chaves){
    if(!chaves.length)return
    locais=locais.filter(j=>!chaves.includes(j.chave));guardar()
  }
  function reservar(q,serie){
    const novos=(serie||[q]).map(({chave,texto})=>({local:true,modo:'video',chave,id:'envio-'+chave,fase:'enviando',criado:Date.now(),
      project:q.projetoMovel||(project==='all'?'base':project),formato:q.formato,ratio:q.ratio,seconds:q.seconds,titulo:texto.slice(0,75)}))
    locais=[...novos,...locais];guardar()
    if(tab===0){
      if(query){query='';searching=false;shelf()}
      cartoes()
      $('grid').querySelector('[data-job]')?.scrollIntoView({block:'nearest'})
    }
    return novos.map(v=>v.chave)
  }
  function situacao(j){
    if(j.local)return 'Enviando pedido'
    if(j.fase==='gerando')return j.painel?.ultima||'Preparando o vídeo'
    if(j.fase==='checando')return 'Preparando o pedido'
    if(j.fase==='narrando')return 'Gravando a narração'
    if(j.fase==='erro')return 'Não foi possível concluir'
    if(j.fase==='verificando')return 'Conferindo o vídeo'
    return estados[j.fase]||'Em produção'
  }
  const chaveTela=j=>j.painel?.principal?.url||j.painel?.capa?.url||''
  function projetoDaFicha(j){
    try{return JSON.parse(localStorage.getItem('rodolfi-ficha-'+j.id))?.project||'base'}catch{return 'base'}
  }
  const entradaTela=Date.now()
  const daSessao=j=>curso(j)||j.criado>=entradaTela
  function cartoes(){
    if(tab!==0)return
    const grid=$('grid')
    const itens=[...locais,...lista].filter(j=>!Acervo.excluido('prod-'+j.id)&&j.modo==='video'&&j.fase!=='pronto'&&j.fase!=='cancelado'&&
      (project==='all'||project===(j.project||projetoDaFicha(j)))&&(!query||(j.titulo+' '+j.formato).toLowerCase().includes(query.toLowerCase())))
    for(const el of grid.querySelectorAll('[data-job]'))if(!itens.some(j=>el.dataset.job===j.id))el.remove()
    const vazio=grid.querySelector('.empty')
    if(vazio)vazio.hidden=!!itens.length
    for(const [pos,j] of itens.entries()){
      const m=j.painel
      let el=grid.querySelector('[data-job="'+j.id+'"]')
      if(!el){
        el=document.createElement('article')
        el.className='card tarefa'
        el.tabIndex=0;el.setAttribute('role','button')
        el.dataset.job=j.id
        el.onclick=()=>j.local?toast('Preparando seu pedido…'):detalhe(j.id)
        el.innerHTML='<span class="cover"></span><span class="runtime"></span><div class="middle">'+I('play')+'</div><div class="info"><b></b><small></small><div class="passosBar"></div></div>'
      }
      if(!curso(j)&&!el.querySelector('.apagarCard'))el.insertAdjacentHTML('beforeend',Acervo.icone('prod-'+j.id,false))
      if(curso(j))el.querySelector('.apagarCard')?.remove()
      if(el.dataset.capa!==chaveTela(j)){
        el.dataset.capa=chaveTela(j)
        const cover=el.querySelector('.cover')
        if(m?.capa&&!m?.principal){
          const img=new Image();img.alt='Prévia da cena';img.onload=()=>{if(el.dataset.capa===m.capa.url)cover.replaceChildren(img)};img.onerror=()=>{if(el.dataset.capa===m.capa.url)delete el.dataset.capa};img.src=m.capa.url
        }else cover.innerHTML=m?.principal?'<video muted playsinline preload="metadata" src="'+m.principal.url+'#t=1"></video>':m?.capa?'<img alt="" src="'+m.capa.url+'">':'<span class="ondaJob"></span>'
      }
      el.classList.toggle('fazendo',curso(j))
      el.classList.toggle('semPrevia',!chaveTela(j))
      const pct=m?.porcentagem??0
      const andando=curso(j)
      const duracao=j.inicio&&andando?' · '+tempo(Date.now()-j.inicio):''
      el.querySelector('.runtime').textContent=andando?pct+'%'+duracao:estados[j.fase]
      el.querySelector('b').textContent=situacao(j)
      el.querySelector('small').textContent=j.titulo||j.formato
      el.title=j.formato+' · '+j.seconds+' s · '+j.ratio+' · '+situacao(j)
      el.setAttribute('aria-label',el.title+' · '+pct+'% das etapas')
      const bar=el.querySelector('.passosBar')
      bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','Etapas concluídas');bar.setAttribute('aria-valuenow',pct)
      bar.style.setProperty('--feito',pct+'%')
      el.classList.toggle('falhou',j.fase==='erro')
      if(daSessao(j)){
        if(grid.children[pos]!==el)grid.insertBefore(el,grid.children[pos]||null)
      }else if(!el.isConnected||el.dataset.nova==='1')grid.append(el)
      el.dataset.nova=daSessao(j)?'1':'0'
    }
  }
  let abertoJob=null
  function statusPainel(j){
    const m=j.painel
    if(!m)return '<p>'+esc(situacao(j))+'</p>'
    const ultimo=Math.max(m.atual||0,j.alterado||0)
    const parado=j.ocupado&&Date.now()-ultimo>75000
    return '<div class="barraJob"><b>'+esc(situacao(j))+'</b><small>'+m.porcentagem+'% · '+m.feitos+' de '+m.passos.length+' etapas</small></div>'+
      '<div class="etapasJob">'+m.passos.map(([nome,ok])=>'<span class="'+(ok?'feito':'')+'">'+nome+'</span>').join('')+'</div>'+
      '<small>'+(j.inicio?tempo(Math.max(0,(j.ocupado?Date.now():j.alterado)-j.inicio))+' · ':'')+(parado?'Sem nova atividade há '+tempo(Date.now()-ultimo):'Última atualização '+hora(ultimo))+'</small>'+
      (j.fase!=='gerando'&&j.fase!=='fila'&&j.fase!=='checando'&&j.fase!=='pronto'&&m.ultima?'<p>'+esc(m.ultima)+'</p>':'')+
      (m.podeNarrar&&!curso(j)&&!j.orfao?'<div class="destaqueVoz"><span>'+esc(Voz.rotulo(j.voz))+' · prévia sem áudio</span>'+botoes('revisarVoz('+arg(j.id)+')','Finalizar voz','primary')+'</div>':'')
  }
  function player(m){
    if(!m)return ''
    const tipo=m.tipo.split('/')[0]
    return '<div class="quadroJob">'+(tipo==='image'?'<img src="'+m.url+'" alt="'+esc(m.nome)+'">':'<'+tipo+' controls playsinline preload="metadata" src="'+m.url+'"></'+tipo+'>')+'</div>'+
      '<div class="barraJob"><small>'+esc(m.nome)+'</small><a href="'+m.url+'" download="'+esc(m.nome+(m.tipo.startsWith('video/')?'.mp4':m.tipo.startsWith('audio/')?'.wav':'.'+m.tipo.split('/')[1]))+'">Baixar</a></div>'
  }
  function galeria(j){
    const m=j.painel
    if(!m)return ''
    return ['image','video','audio'].map(tipo=>{
      const grupo=m.lista.filter(a=>a.tipo.startsWith(tipo+'/'))
      if(!grupo.length)return ''
      return '<h4>'+({image:'Imagens',video:'Vídeos e takes',audio:'Áudio'})[tipo]+' · '+grupo.length+'</h4><div class="miniJob">'+grupo.map(a=>
        '<button type="button" title="'+esc(a.nome)+'" data-midia="'+a.chave+'" onclick="Producao.verMidia(this)">'+
        (tipo==='image'?'<img loading="lazy" src="'+a.url+'" alt="">':tipo==='video'?'<video muted playsinline preload="metadata" src="'+a.url+'#t=0.2"></video>':I('sound'))+
        '<span class="cut">'+esc(a.nome.split('/').pop())+'</span></button>').join('')+'</div>'
    }).join('')
  }
  function verMidia(b){
    const m=abertoJob?.painel?.lista.find(a=>a.chave===b.dataset.midia)
    if(!m)return
    $('playerJob').innerHTML=player(m)
    $('playerJob').dataset.chave=m.chave
    $('playerJob').scrollIntoView({block:'nearest'})
  }
  async function revisarVoz(id){
    try{
      const j=await request('/'+id),m=j.painel
      if(!m?.podeNarrar||curso(j))return toast('A prévia mudou. Confira os detalhes.')
      pop('Finalizar voz','<p>'+esc(Voz.rotulo(j.voz))+' · '+j.seconds+' s · Voice Studio local</p><pre class="briefFila">'+esc(m.locucao)+'</pre>'+
        '<p>Gera a narração no PC e salva um novo MP4 com áudio. Mantém a prévia original e dispensa novo envio ao agente.</p>'+
        foot('Gerar voz e finalizar','Producao.finalizarVoz(this)',botoes('detalhe('+arg(id)+')','Voltar')))
      abertoJob=j
    }catch(e){toast(e.message)}
  }
  async function finalizarVoz(b){
    const j=abertoJob
    b.disabled=true
    try{
      await request('/voz',{id:j.id,voz:j.voz,texto:j.painel.locucao,confirmar:true})
      sheet.close();await sincronizar();await detalhe(j.id)
    }catch(e){toast(e.message)}finally{b.disabled=false}
  }
  async function acompanharPainel(){
    if(!sheet.open||!$('estadoJob')||!abertoJob)return
    const anterior=abertoJob
    if(!curso(anterior))return
    const alvo=$('estadoJob')
    const j=await request('/'+anterior.id)
    if(!alvo.isConnected||!sheet.open||abertoJob!==anterior)return
    if(anterior.fase!==j.fase&&(!curso(j)||j.fase==='pronto')){await detalhe(j.id);return}
    const m=j.painel
    if(!m)return
    if(curso(anterior)&&!curso(j)){await detalhe(j.id);return}
    abertoJob=j
    alvo.innerHTML=statusPainel(j)
    if(!anterior.painel||anterior.painel.atual!==m.atual||m.lista.length!==anterior.painel.lista.length)$('galeriaJob').innerHTML=galeria(j)
    if(!$('playerJob').dataset.chave&&chaveTela(anterior)!==chaveTela(j))$('playerJob').innerHTML=player(m.principal||m.capa)
  }


  function desenharFila(){
    $('resultado').hidden=true
    cartoes()
  }
  let repetir=false
  async function sincronizar(){
    if(consultando){repetir=true;return}
    consultando=true
    try{
      const r=await request()
      const antes=JSON.stringify(lista)
      const aceitos=new Set(r.itens.map(j=>j.chave))
      const vencidos=locais.filter(j=>!enviando&&Date.now()-j.criado>120000&&!aceitos.has(j.chave))
      retirar([...aceitos,...vencidos.map(j=>j.chave)])
      if(vencidos.length)toast('Um envio não foi confirmado. Confira seus vídeos antes de reenviar.')
      lista=r.itens.filter(j=>!Acervo.excluido("prod-"+j.id))
      if(offline||antes!==JSON.stringify(lista)||r.executando||vencidos.length)desenharFila()
      if(antes!==JSON.stringify(lista))window.dispatchEvent(new Event('rd-production'))
      offline=false
      if(sheet.open&&$('estadoJob'))acompanharPainel().catch(()=>{})
      for(const j of lista){
        if(j.fase!=='pronto'||j.modo!=='video'||vid('prod-'+j.id))continue
        let item
        try{item=JSON.parse(localStorage.getItem('rodolfi-ficha-'+j.id)||'null')}catch{}
        if(!item){
          const d=await request('/'+j.id)
          item=cartao(j,{texto:d.texto,direcao:d.direcao,literal:d.literal,formato:j.formato,fid:j.fid,ratio:j.ratio,seconds:j.seconds,voz:j.voz,origem:[],plugins:[]})
        }
        if(!vid(item.id)){
          state.videos.unshift(item);persist();window.dispatchEvent(new Event('rd-production'))
          if(tab!==3)renderGrid()
        }
      }
    }catch(e){offline=true;$('resultado').hidden=false;$('resultado').textContent='Reconectando… Os vídeos aparecerão aqui.'}
    finally{consultando=false;if(repetir){repetir=false;queueMicrotask(sincronizar)}}
  }
  async function acao(cmd,id,b){
    if(cmd==='cancelar'&&!confirm('Cancelar este pedido? Os arquivos serão mantidos.'))return
    b.disabled=true
    try{await request('/'+cmd,{id});await sincronizar()}catch(e){toast(e.message)}finally{b.disabled=false}
  }
  function painelSkill(j){
    if(!j.skill||!['prancha','revisao'].includes(j.fase))return ''
    return '<div class="acoesSkill">'+botoes("continuar("+arg(j.id)+",'refazer')",'Pedir ajustes')+
      (j.fase==='prancha'?botoes("continuar("+arg(j.id)+",'aprovar')",'Aprovar cenas','primary'):botoes('aprovarVideo('+arg(j.id)+',this)','Aprovar vídeo','primary'))+'</div>'
  }
  async function aprovarVideo(id,b){
    b.disabled=true
    try{
      await request('/aprovar',{id,entrega:abertoJob.skill.entrega,confirmar:true})
      await sincronizar();await detalhe(id)
    }catch(e){toast(e.message)}finally{b.disabled=false}
  }
  async function lembrar(id,b){
    b.disabled=true
    try{
      await request('/memoria',{id,nota:$('notaSkill').value,global:$('globalSkill').checked,componente:$('incluirComponente')?.checked?abertoJob.componente?.versao:null,confirmar:true})
      toast('Aprendizado salvo para os próximos pedidos.')
    }catch(e){toast(e.message)}finally{b.disabled=false}
  }
  function revisaoCenas(j){
    const r=j.revisao
    if(!r||j.fase!=='pronto')return ''
    const tempoCena=s=>Number(s.toFixed(2)).toLocaleString('pt-BR')+' s'
    const avisos=r.alertas.map(a=>'<li>'+(a.tipo==='preto'?'Tela escura':'Imagem parada')+' · '+tempoCena(a.inicio)+' a '+tempoCena(a.fim)+'</li>').join('')
    const opcoes=r.fins.map((fim,i)=>'<option value="'+(i+1)+'">Cena '+(i+1)+' · '+tempoCena((r.fins[i-1]||0)/30)+' a '+tempoCena(fim/30)+'</option>').join('')
    return '<details><summary>Revisão técnica'+(avisos?' · '+r.alertas.length+' para conferir':'')+'</summary>'+
      (avisos?'<ul>'+avisos+'</ul><small>Confira se esses trechos foram intencionais.</small>':'<small>Sem alertas de tela escura ou imagem parada.</small>')+
      (j.dae&&r.cenas?'<p>'+r.reutilizadas+' de '+r.cenas+' cenas reaproveitadas na montagem final.</p>'+
      '<label>Cena<select class="field" id="cenaAjuste" onchange="Producao.verCena()">'+opcoes+'</select></label>'+
      '<label>Ajuste<textarea class="field" id="textoAjuste" maxlength="1200" rows="2" placeholder="Ex. Corrija o movimento do braço."></textarea></label>'+
      '<small>Cria outra versão usando a mesma conta. O original fica salvo.</small><div class="foot">'+botoes('corrigirCena(this)','Corrigir cena','primary')+'</div>':'')+'</details>'
  }
  function verCena(){
    const video=$('playerJob')?.querySelector('video')
    const i=Number($('cenaAjuste').value)-1
    if(video){video.pause();video.currentTime=(abertoJob.revisao.fins[i-1]||0)/30}
  }
  async function corrigirCena(b){
    const nota=$('textoAjuste').value.trim()
    if(!nota)return toast('Descreva o ajuste da cena.')
    b.disabled=true
    try{
      const nova=await request('/corrigir',{id:abertoJob.id,cena:Number($('cenaAjuste').value),nota,confirmar:true})
      sheet.close()
      await sincronizar()
      await detalhe(nova.id)
    }catch(e){toast(e.message)}finally{b.disabled=false}
  }
  async function detalhe(id){
    try{
      const j=await request('/'+id)
      abertoJob=j
      const pronto=j.fase==='pronto'&&j.modo==='video'
      const midia=j.painel?.principal||j.painel?.capa
      const acaoFila=(cmd,txt)=>botAcao(cmd,j.id,txt)
      pop(j.editar?'Sua edição':'Seu vídeo','<div class="jobView"><p>'+esc(j.formato)+' · '+j.seconds+' s · '+esc(j.ratio)+' · '+esc(j.editar?'Áudio original':Voz.rotulo(j.voz))+'</p>'+
        '<div id="estadoJob">'+statusPainel(j)+'</div>'+painelSkill(j)+'<div id="playerJob">'+player(midia)+'</div>'+
        revisaoCenas(j)+'<div id="galeriaJob">'+galeria(j)+'</div>'+
        (j.aviso?'<p>'+esc(j.aviso)+'</p>':'')+
        '<details><summary>Seu pedido</summary><pre>'+esc(j.texto)+'</pre></details>'+
        '<div class="foot">'+(j.fase==='fila'?acaoFila('priorizar','Priorizar'):'')+
        (curso(j)?j.fase==='parando'?'':acaoFila('cancelar','Cancelar')+acaoFila('pausar','Pausar'):
          ['erro','cancelado','pausado'].includes(j.fase)&&!j.orfao?botoes('continuar('+arg(id)+')',j.fase==='erro'?'Tentar novamente':'Retomar','primary'):'')+'</div></div>')
    }catch(e){toast(e.message)}
  }
  async function continuar(id,decisao=''){
    try{
      const j=await request('/'+id)
      await carregar()
      const etapa=j.fase==='pronto'&&j.modo==='texto'
      const titulo=decisao==='aprovar'?'Produzir vídeo aprovado':decisao==='refazer'?'Revisar a prancha':etapa?'Próxima etapa':'Retomar produção'
      pop(titulo,'<p>'+(decisao==='aprovar'?'Ao enviar, o agente renderiza o vídeo com a prancha aprovada.':decisao==='refazer'?'Descreva os ajustes. Uma nova prancha será submetida à sua aprovação.':'O agente recebe o histórico e os arquivos deste pedido.')+'</p>'+
        (j.skill&&j.skill.etapa==='video'&&!decisao?'<label><input id="voltarProva" type="checkbox"> Refazer a prancha antes de renderizar</label>':'')+
        '<p>'+esc(j.formato+' · '+j.seconds+' s · '+j.ratio+' · '+Voz.rotulo(j.voz))+'</p><pre class="briefFila">'+esc(j.texto)+'</pre><label>Orientação adicional (opcional)<textarea class="field" id="notaJob" rows="2" maxlength="3000"></textarea></label>'+
        rota(achar(j.perfil)?.ativo?j.perfil:cfg.padrao,j.modo,!etapa,j)+foot('Enviar',"Producao.reenviar('"+id+"',this,"+etapa+")",botoes('detalhe('+arg(id)+')','Voltar')))
      $('notaJob').dataset.decisao=decisao
      $('notaJob').dataset.prova=j.skill?.prova||''
      mudou()
    }catch(e){toast(e.message)}
  }
  async function reenviar(id,b,etapa){
    b.disabled=true
    try{
      await request('/retomar',{id,etapa,decisao:$('voltarProva')?.checked?'refazer':$('notaJob').dataset.decisao,prova:$('notaJob').dataset.prova,forca:$('rotaForca')?.value,modelo:$('rotaModelo')?.value,modo:$('rotaModo').value,perfil:$('rotaConta').value,nota:$('notaJob').value,confirmar:true})
      sheet.close();go(0);await sincronizar()
    }catch(e){toast(e.message)}finally{b.disabled=false}
  }
  function cartao(j,q){
    return {id:'prod-'+j.id,title:q.texto.slice(0,75),fmt:q.formato,fid:q.fid,project:q.projetoMovel||(project==='all'?'base':project),
      clips:[{type:'video/mp4',src:'/resultado/'+j.id+'.mp4',name:'video.mp4',sec:q.seconds,length:q.seconds,start:0,caption:''}],
      ratio:q.ratio,seconds:q.seconds,literal:q.literal,digest:q.digest,extra:q.extra,saved:false,prompt:q.texto,idea:q.texto,plugins:[...q.plugins],charId:q.pessoa||null,refs:[...q.origem],voz:q.voz}
  }
  sheet.addEventListener('close',()=>{if(!sheet.open){abertoJob=null;sheet.querySelectorAll('.jobView video,.jobView audio').forEach(a=>a.pause())}})
  async function retomar(){
    if(!dinamico)return
    try{await carregar();window.dispatchEvent(new Event('rodolfi-ready'));if(new URLSearchParams(location.search).get('abrir')==='flow'&&!sheet.open){desenharContas();document.querySelector('.flowConnect button')?.focus();history.replaceState(null,'',location.pathname+location.hash)}}catch(e){toast('Reabra o servidor pelo Iniciar.cmd.')}
    await sincronizar()
    setInterval(()=>{if(!document.hidden)sincronizar()},Nuvem.remote?6000:1800)
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)sincronizar()})
  }
  function perfisAprender(){
    if(!cfg)return null
    return {padrao:cfg.padrao,perfis:cfg.perfis.filter(p=>p.ativo&&p.agente==='codex')
      .map(p=>({id:p.id,nome:p.nome,...preferencia(p)}))}
  }
  async function celular(m,x){
    if(!cfg||enviando)throw Error('Aguarde a conexão do PC ou o envio anterior.')
    const f=fmt(x.format)
    if(!f?.dae||!Voz.catalogo().some(v=>v.id===x.voice)||![6,10,15,20,30,60].includes(x.seconds))throw Error('Confira o formato, a voz e a duração.')
    const q=Camadas.compor(f,{texto:x.text.trim(),proporcao:f.ratio||'9:16',duracao:x.seconds})
    Object.assign(q,{projetoMovel:m.local,voz:x.voice,nomeVoz:Voz.rotulo(x.voice),legendas:!!x.captions,automatico:true,extra:''})
    const serie=Dae.serie(q)
    if(serie.length!==1)throw Error('Envie um roteiro por vez.')
    const job=await enviar(document.createElement('button'),{...q,...serie[0]},serie)
    if(!job?.id)throw Error('Envio não confirmado. Confira a conta e o modelo no PC antes de repetir.')
    return {id:job.id}
  }
  function filaMovel(m){
    const result=new Map()
    for(const j of lista)if(j.modo==='video'&&projetoDaFicha(j)===m.local&&!Acervo.excluido('prod-'+j.id))result.set(j.id,{id:j.id,name:j.titulo||j.formato,status:j.fase==='pronto'?'Pronto':situacao(j),ready:j.fase==='pronto'})
    for(const v of state.videos)if(v.project===m.local&&disponivel(v))result.set(v.id.replace(/^prod-/,''),{id:v.id.replace(/^prod-/,''),name:v.title,status:'Pronto',ready:true})
    return [...result.values()].slice(0,40)
  }
  const rotas=()=>cfg&&({padrao:cfg.padrao,perfis:cfg.perfis.filter(p=>p.ativo&&['codex','agy'].includes(p.agente)).map(p=>({id:p.id,nome:p.nome,agente:p.agente,...preferencia(p)}))})
  function pendencias(){
    const seen=new Map()
    for(const j of [...locais,...lista])if(j.modo==='video'&&!['pronto','cancelado'].includes(j.fase)&&!Acervo.excluido('prod-'+j.id))seen.set(j.chave||j.id,{project:j.project||projetoDaFicha(j),title:j.titulo||j.formato,status:situacao(j)})
    return [...seen.values()]
  }
  return {atual,editarDAE,pendencias,rotas,trocarRota:id=>carregar({acao:'padrao',id}),celular,filaMovel,corrigirCena,verCena,perfisAprender,modelosAprender:id=>request('/modelos/'+id),selecionarModelo,aplicarModelo,gerar,sincronizar,aprovarVideo,lembrar,cartoes,verMidia,revisarVoz,finalizarVoz,preencher,revisar,enviar,retomar,conexoes,adicionar,conta,mudou,acao,detalhe,continuar,reenviar}
})()


