const Voz=(()=>{
  let opcoes=[],atual='sem-voz',ultima='',requisicao=0
  const amostras=new Map()
  const perfis=new Map(),frase='Será que uma folha de papel consegue segurar uma moeda?'
  const rotulo=id=>perfis.get(id)||(id==='sem-voz'?'Sem voz':'Voz '+id)
  const nome=()=>rotulo(atual)
  function exibir(){
    for(const el of document.querySelectorAll('[data-voz]')){el.title=nome();el.innerHTML=I('sound')+'<span class="cut">'+esc(nome().split(' — ')[0])+'</span>'}
  }
  function escolher(id){
    atual=opcoes.includes(id)?id:'sem-voz'
    try{localStorage.setItem('rodolfi-voz',atual)}catch{}
    exibir();Camadas.atualizar()
    if($('falaTeste'))ajustar()
    if(tab===3)Variacoes.atualizar()
  }
  async function iniciar(){
    if(dinamico)try{
      const r=await fetch('/api/vozes')
      const a=await r.json()
      opcoes=a.vozes.filter(x=>/^[MF][1-5]$/.test(x))
      for(const p of a.perfis||[])if(/^(vs-|rv-)[a-zA-Z0-9_-]+$/.test(p.id)){
        perfis.set(p.id,p.nome);opcoes.push(p.id)
      }
      let saved
      try{saved=localStorage.getItem('rodolfi-voz')}catch{}
      atual=saved==='sem-voz'||opcoes.includes(saved)?saved:perfis.has('vs-63616f1e')?'vs-63616f1e':a.padrao
    }catch{opcoes=[];atual='sem-voz'}
    exibir()
    document.querySelectorAll("[data-voz]").forEach(el=>el.disabled=false)
  }
  function select(){
    const option=id=>'<option value="'+id+'" '+(id===atual?'selected':'')+'>'+esc(rotulo(id))+'</option>'
    return '<select aria-label="Voz da narração" class="field" onchange="Voz.escolher(this.value)" id="listaVoz">'+
      (perfis.size?'<optgroup label="Minhas vozes">'+[...perfis.keys()].map(option).join('')+'</optgroup>':'')+
      '<optgroup label="Voice Studio">'+opcoes.filter(x=>!perfis.has(x)).map(option).join('')+'</optgroup>'+option('sem-voz')+'</select>'
  }
  function limpar(){
    requisicao++
    $('vozPlayer')?.querySelector('audio')?.pause()
    if(ultima)URL.revokeObjectURL(ultima)
    ultima=''
    $('vozPlayer')?.replaceChildren()
  }
  function ajustar(){
    limpar()
    if(!$('falaTeste'))return
    const pessoal=perfis.has(atual)
    $('falaTeste').value=pessoal?'':frase
    $('falaTeste').placeholder='Deixe vazio para ouvir a gravação ou escreva uma frase para sintetizar.'
    $('falaTeste').disabled=atual==='sem-voz'
    $('avisoVoz').textContent=pessoal?'Ouça a gravação original ou teste outra frase com o OmniVoice local.':'A voz escolhida fica salva neste navegador.'
    mudar()
  }
  function mudar(){
    limpar()
    const escrito=$('falaTeste').value.trim(), pessoal=perfis.has(atual)
    $('ouvirVoz').disabled=atual==='sem-voz'||(!pessoal&&!escrito)
    $('ouvirVoz').innerHTML=I('play')+((pessoal?!escrito:escrito===frase)?'Ouvir voz':'Gerar e ouvir')
  }
  function painel(){
    limpar()
    pop('Narração','<div class="vozTopo">'+select()+'<button class="secondary" onclick="Voz.clonar()">'+I('plus')+'Clonar voz</button></div>'+
      '<p id="avisoVoz"></p><textarea class="field" id="falaTeste" rows="2" maxlength="1400" aria-label="Texto para ouvir"></textarea>'+
      '<div id="vozPlayer" role="status"></div><div class="foot"><button class="plain" onclick="sheet.close()">Fechar</button>'+
      '<button id="ouvirVoz" class="primary" onclick="Voz.gerar()"></button></div>')
    $('falaTeste').oninput=mudar
    ajustar()
  }
  function clonar(){
    limpar()
    pop('Clonar voz','<p>Escolha uma gravação limpa de uma pessoa falando por 3 a 30 segundos. O perfil fica neste PC, no Rodolfi.</p>'+
      '<form id="clonarForm"><label>Nome da voz<input class="field" required id="clNome" maxlength="48" placeholder="Ex. Minha narração"></label>'+
      '<label>Gravação · até 12 MB<input class="field" id="clAudio" type="file" accept="audio/*" required></label>'+
      '<label>O que foi dito na gravação<textarea rows="3" class="field" id="clTexto" maxlength="800" required placeholder="Transcreva a fala exatamente como foi gravada."></textarea></label>'+
      '<label class="autVoz"><input type="checkbox" id="clOk" required> A voz é minha ou tenho permissão para cloná-la.</label>'+
      '<p role="status" id="clMsg"></p><div class="foot"><button type="button" class="plain" onclick="Voz.painel()">Voltar</button><button class="primary" type="submit">Criar voz</button></div></form>')
    $('clonarForm').onsubmit=async e=>{
      e.preventDefault()
      const form=e.target,btn=form.querySelector('[type=submit]'),aviso=$('clMsg'),file=$('clAudio').files[0]
      if(!file||file.size>12*1024*1024){aviso.textContent='Escolha até 12 MB de áudio.';return}
      const dados={tipo:'registrar',nome:$('clNome').value.trim(),texto:$('clTexto').value.trim(),autorizo:$('clOk').checked}
      btn.disabled=true;aviso.textContent='Preparando referência…'
      try{
        dados.audio=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.onerror=no;f.readAsDataURL(file)})
        if(!form.isConnected||!sheet.open)return
        const r=await fetch('/api/narrar',{method:'POST',headers:{'X-Rodolfi':'local','Content-Type':'application/json'},body:JSON.stringify(dados)})
        const a=await r.json()
        if(!r.ok)throw Error(a.error)
        perfis.set(a.id,a.nome);opcoes.push(a.id)
        if(!form.isConnected||!sheet.open)return
        escolher(a.id);painel();$('falaTeste').value=frase;mudar()
        $('avisoVoz').textContent='Perfil salvo. Use Gerar e ouvir para testar a nova fala.'
      }catch(e){aviso.textContent='Não foi possível adicionar a voz. Confira o áudio e a transcrição.'}
      finally{btn.disabled=false}
    }
  }
  function tocar(box,voz){
    const media=document.createElement('audio')
    media.src=ultima;media.preload='auto'
    box.innerHTML='<div class="audioMini"><button class="round" aria-label="Reproduzir">'+I('play')+'</button><div><strong class="cut">'+esc(rotulo(voz))+'</strong><input type="range" value="0" min="0" max="1" step=".01" aria-label="Posição do áudio"><small>0:00</small></div><a aria-label="Salvar áudio" title="Salvar áudio">'+I('down')+'</a></div>'
    box.append(media)
    const bot=box.querySelector('button'),barra=box.querySelector('input'),label=box.querySelector('small'),salvar=box.querySelector('a')
    salvar.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>'
    salvar.href=ultima;salvar.download='Amostra-'+voz+'.wav'
    const tempo=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
    function atualizar(){
      if(!Number.isFinite(media.duration))return
      barra.max=media.duration;barra.value=media.currentTime
      barra.style.setProperty('--played',100*media.currentTime/media.duration+'%')
      label.textContent=tempo(media.currentTime)+' / '+tempo(media.duration)
    }
    function status(){
      bot.innerHTML=I(media.paused?'play':'pause')
      bot.setAttribute('aria-label',media.paused?'Reproduzir':'Pausar')
    }
    media.onloadedmetadata=media.ontimeupdate=atualizar
    media.onplay=media.onpause=media.onended=status
    barra.oninput=()=>{media.currentTime=+barra.value;atualizar()}
    const play=()=>media.play().catch(()=>{if(media.isConnected)status()})
    bot.onclick=()=>media.paused?play():media.pause()
    media.onerror=()=>{if(media.isConnected)box.textContent='Não foi possível reproduzir o áudio.'}
    play()
  }

  async function gerar(){
    if(atual==='sem-voz')return
    limpar()
    const token=requisicao,box=$('vozPlayer'),btn=$('ouvirVoz'),voz=atual
    const texto=$('falaTeste').value.trim()
    const referencia=perfis.has(voz)&&!texto
    if(!texto&&!referencia)return
    const pronta=referencia||(!perfis.has(voz)&&texto===frase)
    btn.disabled=true
    box.textContent=pronta?'Abrindo amostra…':'Gerando a voz no PC…'
    try{
      let blob=pronta&&amostras.get(voz)
      if(!blob){
        const r=await fetch('/api/narrar',{method:'POST',headers:{'X-Rodolfi':'local','Content-Type':'application/json'},
          body:JSON.stringify({tipo:referencia?'referencia':'amostra',voz,texto})})
        if(!r.ok)throw Error((await r.json()).error)
        blob=await r.blob()
        if(pronta)amostras.set(voz,blob)
      }
      if(token!==requisicao||!sheet.open||!box.isConnected)return
      ultima=URL.createObjectURL(blob)
      tocar(box,voz)
    }catch(e){if(token===requisicao)box.textContent='Não foi possível ouvir a voz. Confira o perfil selecionado.'}
    finally{if(token===requisicao)btn.disabled=false}
  }
  function orientacao(id=atual){
    return id==='sem-voz'?'Entregue sem narração gravada.':'Narração aprovada para este pedido pelo Voice Studio local, voz '+id+' em português. Essa escolha substitui a preferência de áudio do exemplo. Finalize o roteiro e use python tools/voz.py --voz '+id+' --texto Locucao.txt --saida Narracao.wav na raiz do Rodolfi, ajustando os caminhos ao episódio. Confira tempo e sincronia.'
  }
  sheet.addEventListener('close',limpar)
  return {catalogo:()=>[...new Set([...opcoes,"sem-voz"])].map(id=>({id,name:rotulo(id)})),iniciar,painel,rotulo,clonar,gerar,escolher,select,orientacao,id:()=>atual}
})()
if(new URLSearchParams(location.search).has('site'))Mercado.live()
else Nuvem.boot().then(async()=>{
 if(location.port==='4173'&&typeof Elenco==='undefined'){
  const link=document.createElement('link');link.rel='stylesheet';link.href='http://127.0.0.1:4188/elenco.css';document.head.append(link)
  await new Promise(ok=>{const s=document.createElement('script');s.src='http://127.0.0.1:4188/elenco.js';s.onload=s.onerror=ok;document.body.append(s)})
  const orig=window.fetch
  window.fetch=(u,o)=>orig(typeof u==='string'&&u.startsWith('/acervo/')?'http://127.0.0.1:4188'+u:u,o)
 }
 await iniciarBiblioteca()
}).then(Producao.retomar)
