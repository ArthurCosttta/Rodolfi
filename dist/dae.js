const Dae=(()=>{
  const dialog=document.createElement('dialog')
  dialog.id='mapaDae'
  dialog.setAttribute('aria-label','Prompts por formato')
  document.body.append(dialog)
  let f,aba,rascunho,lendo=false,turno=0,indice=0
  const itens=()=>ativos().filter(v=>v.dae&&fmt(v.id))
  const headers={'X-Rodolfi':'local',...Gestao.cabecalho()}
  async function api(rota,x,opcoes){
    const r=await fetch('/api/dae/'+rota,opcoes||(x?{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(x)}:{headers}))
    const j=await r.json()
    if(!r.ok)throw Error(j.error)
    return j
  }
  async function recarregar(){
    if(requisicao)await requisicao
    await lerBiblioteca()
    if(falha)throw Error(falha)
  }
  async function importar(file,alvo){
    if(file.size>2**31)throw Error('Use até 2 GiB.')
    const r=await api(alvo?'extra':'importar',null,{body:file,method:'POST',headers:{...headers,'Content-Type':'application/zip','X-Arquivo':encodeURIComponent(file.name),...(alvo?{'X-Formato':alvo.id,'X-Assinatura':alvo.assinatura}:{})}})
    await recarregar()
    return r.id
  }
  const editar=(f,x)=>api('editar',{id:f.id,assinatura:f.assinatura,...x})
  const dividir=t=>t.split(/\r?\n[ \t]*---[ \t]*\r?\n/)
  function serie(q){
    const partes=dividir(q.texto)
    if(partes.length>10||partes.some(t=>!t.trim()))throw Error('Escreva de 1 a 10 pedidos. Separe cada um com --- em uma linha.')
    if(partes.some(t=>t.length>(q.literal?1400:12000)))throw Error('Cada pedido aceita até '+(q.literal?'1.400':'12.000')+' caracteres.')
    if(q.literal&&q.voz==='sem-voz')throw Error('Escolha a voz para a fala exata.')
    return partes.map(texto=>({texto,chave:crypto.randomUUID().replaceAll('-',''),direcao:''}))
  }
  async function anexar(q){
    const anexos=[]
    let total=0
    for(const [i,a] of q.anexos.entries()){
      const blob=a.key?await dbOp('get',a.key):await (await fetch(a.src)).blob()
      const tipo=blob?.type||a.type
      if(!blob?.size||!['image/png','image/jpeg','image/webp','video/mp4','audio/wav','audio/mpeg','text/plain','application/pdf'].includes(tipo))throw Error('Confira a referência '+a.name+'.')
      total+=blob.size
      if(total>18*1024*1024)throw Error('Use até 18 MB de anexos.')
      const dados=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(blob)})
      anexos.push({nome:a.name||a.src,tipo,dados,papel:q.papeis?.[i]})
    }
    return anexos
  }
  function status(msg,erro=false){
    if(!$('daeStatus'))return
    $('daeStatus').textContent=msg
    $('daeStatus').classList.toggle('problema',erro)
  }
  const sujo=()=>f&&f.rule!==rascunho
  const podeSair=()=>!lendo&&(!sujo()||confirm('Descartar alterações do prompt?'))
  dialog.oncancel=e=>{if(!podeSair())e.preventDefault()}
  async function operar(fn){
    if(lendo)return
    lendo=true;dialog.setAttribute('aria-busy','true')
    try{await fn()}catch(e){status(e.message,true)}
    finally{lendo=false;dialog.removeAttribute('aria-busy')}
  }
  function abrir(id){
    if(!Gestao.ativa)return
    if(sheet.open)sheet.close()
    const atual=id||Camadas.selecionados()[0]?.id
    selecionar(itens().find(v=>v.id===atual)||itens()[0])
    if(!dialog.open)dialog.showModal()
  }
  function selecionar(item,tab=0){
    f=item;rascunho=f?.rule;indice=0;desenhar(tab)
  }
  function desenhar(tab){
    const passo=++turno
    aba=tab
    const lista=itens(),q=f?Camadas.compor(f):null
    const partes=q?dividir(q.texto):[]
    const atual=sel.length===1&&sel[0]===f?.id
    const menu=lista.map(v=>'<button class="rotaDae '+(v.id===f?.id?'ligada':'')+'" data-escolha="'+esc(v.id)+'">'+(v.media?'<img alt="" src="/midia/'+v.digest+'/capa.webp">':I('layers'))+'<span>'+esc(v.name)+'<small>v'+esc(v.rev)+(sel.includes(v.id)?' · No estúdio':'')+'</small></span><b>→</b></button>').join('')
    dialog.innerHTML='<div class="daeTopo"><h2>Prompts por formato</h2><button class="icon" aria-label="Fechar prompts" data-act="fechar">'+I('x')+'</button></div>'+
      '<div class="daeGrade"><aside><strong>Seu pedido</strong><div class="daeResumo">'+esc(idea.value||'O que você escrever no estúdio aparece aqui.')+'</div><div class="daeDir">↓ &nbsp; Formato</div>'+menu+'<button class="plain" data-act="novo">'+I('plus')+'Adicionar DAE</button><button class="plain" data-act="pedir">'+I('copy')+'Pedir formato</button></aside>'+
      '<div class="daePainel">'+(f?'<div class="daeNome"><strong>'+esc(f.name)+'</strong><select aria-label="Versão" id="daeVersao">'+f.versoes.map(v=>'<option value="'+v.digest+'" '+(v.digest===f.digest?'selected':'')+'>v'+esc(v.rev)+(f.versoes.filter(t=>t.rev===v.rev).length>1?' · '+v.digest.slice(0,6):'')+'</option>').join('')+'</select>'+(atual?'':'<button class="secondary" data-act="usar">Usar no estúdio</button>')+'</div>'+
      '<div class="daeAbas">'+['Prompt do formato','Mensagem completa','Arquivos'].map((n,i)=>'<button class="'+((i===tab||i===2&&tab>2)?'ativa':'')+'" data-aba="'+i+'">'+n+'</button>').join('')+'</div><div id="daeConteudo"></div>':'<p>Adicione o primeiro pacote .dae.zip para editar seu prompt.</p>')+
      '<div class="daeFim"><span id="daeStatus" role="status"></span><div id="daeBotoes"></div></div></div></div>'
    if(!f)return
    const area=$('daeConteudo'),botoes=$('daeBotoes')
    $('daeVersao').onchange=e=>{
      const digest=e.target.value
      e.target.value=f.digest
      if(podeSair())alterar({acao:'ativar',digest},0,'Versão ativa para novos pedidos.')
    }
    if(tab===2){
      area.innerHTML='<div class="daeArqs"><strong>Pacote principal</strong><p>'+esc(f.arquivo)+' · '+f.quantidade+' arquivos</p>'+
        '<button class="secondary" data-aba="3">Ler Prompt-Mestre.md</button> <button class="plain" data-aba="4">Ver compilador original</button>'+
        '<strong>Pacotes complementares</strong>'+f.extras.map(e=>'<div class="daeExtra">'+esc(e.nome)+'<button class="plain" data-extra="'+e.digest+'">Remover</button></div>').join('')+
        '<button class="plain" data-act="extra">'+I('plus')+'Adicionar ZIP</button>'+
        '<strong>Contexto deste pedido</strong><p>'+esc([q.nomeVoz,q.personagem?.nome,q.ratio,q.seconds+' s',q.literal?'Fala exata':'Ideia livre',q.legendas?'Com legendas':'Sem legendas'].filter(Boolean).join(' · '))+'</p>'+
        q.anexos.map((a,i)=>'<small>'+esc(q.papeis[i].join(', ')+' · '+(a.name||a.src))+'</small>').join('')+'</div>'
      status('Os pacotes ficam na pasta de trabalho do agente.')
      return
    }
    const escolha=tab===1&&partes.length>1?'<select aria-label="Pedido" id="daePedido">'+partes.map((s,i)=>'<option '+(i===indice?'selected':'')+' value="'+i+'">Pedido '+(i+1)+' de '+partes.length+'</option>').join('')+'</select>':''
    const titulo=['Prompt.md · Segundo bloco da mensagem','Seu pedido + prompt salvo','','DAE/Prompt-Mestre.md · Dentro do ZIP','Compilador original · Apenas consulta'][tab]
    area.innerHTML='<div class="daeLegenda">'+titulo+escolha+'</div><textarea spellcheck="false" maxlength="100000" aria-label="'+titulo+'" id="daeTexto" '+(tab?'readonly':'')+'></textarea>'
    const campo=$('daeTexto')
    if(tab===0){
      campo.value=rascunho
      botoes.innerHTML='<button class="plain" data-act="restaurar">Restaurar</button><button class="primary" id="daeSalvar" data-act="salvar">Salvar prompt</button>'
      campo.oninput=()=>{
        rascunho=campo.value;$('daeSalvar').disabled=!sujo()||!rascunho.trim()
        status(sujo()?'Alterações pendentes.':'Salvo para os próximos pedidos.')
      }
      campo.oninput()
    }else if(tab===1){
      campo.value=MensagemDAE(partes[indice],f.rule)
      if($('daePedido'))$('daePedido').onchange=e=>{indice=Number(e.target.value);desenhar(1)}
      status('Conferir não inicia uma geração.')
      botoes.innerHTML='<button class="plain" data-act="copiar">Copiar</button><button class="primary" data-act="conferir">Conferir envio</button>'
    }else{
      botoes.innerHTML='<button class="plain" data-aba="2">Voltar aos arquivos</button>'
      status(tab===4?'O original pede apenas texto. O estúdio usa o prompt editável.':'Referência interna do formato.')
      api(f.digest+'/'+(tab===3?'mestre':'original')).then(r=>{if(turno===passo)campo.value=r.texto}).catch(e=>{if(turno===passo)status(e.message,true)})
    }
  }
  function alterar(x,tab,msg){
    operar(async()=>{
      status('Salvando…')
      await editar(f,x)
      await recarregar()
      selecionar(fmt(f.id),tab);status(msg)
    })
  }
  async function conferir(){
    const q=Camadas.compor(f),pedido=serie(q)[indice]
    status('Conferindo mensagem e arquivos…')
    const anexos=await anexar(q)
    const r=await api('conferir',{...q,...pedido,origem:undefined,anexos})
    if(r.mensagem!==$('daeTexto').value)throw Error('A prévia mudou. Confira o formato novamente.')
    status('Mensagem idêntica · '+r.arquivos+' arquivos no DAE · '+r.imagens.length+' imagens · '+r.contexto.extras.length+' ZIPs extras. Nada enviado ao agente.')
    const painel=document.createElement('details')
    painel.innerHTML='<summary>Ver contexto e arquivos conferidos</summary><pre></pre>'
    painel.querySelector('pre').textContent=JSON.stringify({...r.contexto,hashMensagem:r.hashEnvio,hashMestre:r.mestre},null,2)
    $('daeConteudo').querySelector('details')?.remove()
    $('daeConteudo').append(painel)
  }
  dialog.onclick=e=>{
    const b=e.target.closest('button')
    if(!b||lendo)return
    const {act,escolha,aba:tab,extra}=b.dataset
    if(act==='fechar'){if(podeSair())dialog.close();return}
    if(act==='salvar')return alterar({acao:'salvar',texto:rascunho},0,'Salvo para os próximos pedidos.')
    if(act==='restaurar'){if(confirm('Restaurar o prompt inicial desta versão?'))alterar({acao:'restaurar'},0,'Prompt inicial restaurado.');return}
    if(act==='conferir')return operar(conferir)
    if(act==='copiar')return operar(async()=>{await navigator.clipboard.writeText($('daeTexto').value);status('Mensagem copiada.')})
    if(sujo())return status('Salve o prompt antes de continuar.',true)
    if(act==='pedir'){dialog.close();requestFormat();return}
    if(escolha)return selecionar(fmt(escolha))
    if(tab!==undefined)return desenhar(+tab)
    if(act==='usar'){sel=[f.id];applyFormat(f.id);dialog.close();go(0);compose();idea.focus();return}
    if(extra)return alterar({acao:'removerExtra',digest:extra},2,'Pacote desvinculado.')
    if(act==='novo'||act==='extra'){
      const input=document.createElement('input'),alvo=act==='extra'?f:null
      input.type='file';input.accept='.zip'
      input.onchange=()=>operar(async()=>{
        if(!input.files[0])return
        status('Validando pacote…')
        const id=await importar(input.files[0],alvo)
        selecionar(fmt(id),alvo?2:0);status('Pacote instalado.')
      })
      input.click()
    }
  }
  return {abrir,editar,importar,anexar,serie}
})()
