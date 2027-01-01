// O texto de criação vem de um único conjunto de escolhas, inclusive na revisão e na cópia.
const Camadas=(()=>{
  const exemplo='Uma viúva tem apenas um punhado de farinha. Ela divide o último pão com um viajante faminto. Quando volta ao pote, ainda há farinha. Conte a surpresa pela reação dela e pelo som do grão caindo. Referência bíblica em 1 Reis 17.'
  const chave='rodolfi-copias-v1'
  const rotulos={'9:16':'Vertical para celular. Deixe o rosto e a ação principal livres das bordas e dos controles da tela.','1:1':'Quadrado. Concentre o gesto e o ponto de contato no centro da composição.','16:9':'Horizontal. Distribua a ação na largura, preservando o eixo dos olhares e o espaço de movimento.'}
  const colecao=()=>{try{return JSON.parse(localStorage.getItem(chave)||'[]')}catch{return []}}
  const normal=t=>t.replace(/\r\n/g,'\n').trim()
  const limpar=t=>String(t||'').replace(/\s+/g,' ').trim()
  const nome=a=>limpar(a.name||a.path||'Referência')
  const videos=()=>refs.filter(isvid)
  const editando=()=>videos().length>0&&$('sourceUse').value==='edit'
  function modoVideo(){
    const clipes=videos(),ed=editando(),dur=clipes.reduce((t,c)=>t+(c.length||0),0)
    $('sourceMode').hidden=!clipes.length
    if(!clipes.length)$('sourceUse').value='edit'
    $('composer').classList.toggle('isClip',ed)
    $('originalAudio').hidden=$('editProfile').hidden=!ed
    for(const el of [$('character'),document.querySelector('#composer [data-voz]'),$('agentePadrao')])if(el)el.hidden=ed
    if(ed){
      const perfis=(Producao.rotas()?.perfis||[]).filter(p=>p.agente==='codex')
      const conta=$('editProfile'),anterior=conta.value
      const html=perfis.map(p=>'<option value="'+esc(p.id)+'">Codex · '+esc(p.nome)+'</option>').join('')
      if(conta.innerHTML!==html){conta.innerHTML=html;conta.value=perfis.some(p=>p.id===anterior)?anterior:perfis.find(p=>p.id==='codex')?.id||perfis[0]?.id||''}
      $('spec').innerHTML=telaIcone(ratio)+'<span>'+ratio+' · '+(dur?Math.ceil(dur)+' s':'Original')+'</span>'
      $('tipoRoteiro').hidden=$('exemploDae').hidden=$('verPrompt').hidden=document.querySelector('.camada').hidden=true
      $('linhaLegendas').hidden=false
      idea.placeholder='Como quer editar? Deixe em branco para aplicar o formato.'
      if(!$('generate').disabled)$('generate').innerHTML=I('cut')+(sel.length===1&&fmt(sel[0])?.dae?'Editar vídeo':'Escolher formato')
    }else if(!sel.length){
      $('tipoRoteiro').hidden=$('exemploDae').hidden=$('verPrompt').hidden=document.querySelector('.camada').hidden=$('linhaLegendas').hidden=true
      $('generate').innerHTML=I('play')+'Escolher formato'
    }
  }
  function selecionados(){
    if(sel.length)return sel.map(fmt).filter(Boolean)
    return []
  }
  function compor(f,especial){
    const c=especial?especial.pessoa:currentChar()
    const origem=especial?[]:refs.slice()
    const fontes=[...origem,...(c?.refs||[]),...(c?.story||[])]
    const anexos=Array.from(new Map(fontes.filter(a=>a.key||/^\/acervo\/[a-z0-9]+\/capa\.png$/.test(a.src)||/^(pip-\d{3}|[abc]\d)\.webp$/.test(a.src)).map(a=>[a.key||a.src,a])).values())
    return {dae:f.dae,assinatura:f.assinatura,nomeVoz:Voz.rotulo(Voz.id()),legendas:$("usarLegendas").checked,personagem:c?{id:c.id,nome:c.name}:null,edicao:especial?[]:pl.map(i=>plug[i]?.slice(1)),papeis:anexos.map(a=>[origem.includes(a)&&"referência",c?.refs?.includes(a)&&"personagem",c?.story?.includes(a)&&"cena "+(c.story.indexOf(a)+1)].filter(Boolean)),literal:!especial&&f.dae&&$("tipoRoteiro").value==="fala",texto:especial?.texto||(f.dae?idea.value:idea.value.trim()),fid:f.id,digest:f.digest||null,formato:f.name,ratio:especial?.proporcao||ratio,seconds:especial?.duracao||seconds,voz:Voz.id(),pessoa:c?.id||null,plugins:especial?[]:pl.slice(),origem,anexos,extra:especial?.direcao||manual[f.id]?.extra||''}
  }
  function blocos(q){
    const f=fmt(q.fid), p=f?.production,s=p?.skill
    const c=state.characters?.find(x=>x.id===q.pessoa)
    const partes=[]
    const add=(nome,txt)=>{if(txt?.trim())partes.push('['+nome+']\n'+txt.trim())}
    add('Ideia',q.texto||'Siga a ideia das referências anexadas.')
    if(q.literal)add('Fala exata','O texto da ideia é o roteiro falado. Preserve todas as palavras e a ordem.')
    const nomeFormato=q.formato+(f?.rev?' · v'+f.rev:'')
    if(s){
      add('Formato','/'+q.fid.slice(3)+' · '+nomeFormato+'. '+p.descricao+' Use o motor '+p.motor+'. Preserve a identidade visual em todas as cenas.')
      add('Arquivos obrigatórios','Abra o pacote '+nomeFormato+' no Rodolfi. Na pasta do pedido, consulte pedido.json, formato.json, regras-do-formato.md e Memoria.json. Leia producao/INICIAR.md e examine producao/Piloto.mp4 inteiro. Em producao/, leia '+s.documentos.join(', ')+'. Consulte as etapas '+p.etapas.map(e=>e.arquivo).join(', ')+'. Inspecione e use o núcleo '+s.nucleo.join(', ')+'. Se faltar recurso, desenvolva uma extensão local ou indique o bloqueio antes de prosseguir.')
      add('Revisão','Gere a prancha e confira o registro do motor. Respeite o modo de aprovação do pedido. Na entrega final use pelo menos '+s.ladoMenor+' px no lado menor. '+s.criterios.join(' '))
    }else{
      const regra=(f?.rule||'').replace(/\{\{(tema|duracao|proporcao)\}\}/g,(_,k)=>({tema:q.texto,duracao:q.seconds,proporcao:q.ratio})[k])
      add('Formato',nomeFormato+'. '+regra+(p?'\nUse '+p.motor+'. Consulte '+p.etapas.map(e=>'producao/'+e.arquivo).join(', ')+'.':''))
    }
    if(c)add('Personagem',c.name+'. Mantenha a aparência e as proporções entre os planos. '+(c.refs.length?'Referências de aparência — '+c.refs.map(nome).join(', ')+'. ':'')+(c.story.length?'Ordem visual — '+c.story.map(nome).join(' → ')+'.':''))
    add('Voz',q.voz==='sem-voz'?'Sem voz gravada. Deixe a ação compreensível pela imagem e pelas legendas.':
      'Use '+Voz.rotulo(q.voz)+' ('+q.voz+') do Voice Studio em português brasileiro. Se houver diálogo, atribua cada fala ao personagem em cena e sincronize boca, pausa e reação. Não leia as indicações de cena. Entregue a locução e as legendas para montagem de voz pelo Rodolfi.')
    add('Proporção',q.ratio+' · '+rotulos[q.ratio])
    add('Duração',q.seconds+' segundos exatos, a 30 fps ('+q.seconds*30+' quadros). '+(q.seconds<=9?'Concentre a ação em um único acontecimento.':q.seconds<=15?'Reserve tempo para a preparação, a ação e a reação final.':'Distribua o tempo entre os planos e deixe o último acontecimento legível.'))
    if(q.anexos.length)add('Anexos',q.anexos.map((a,i)=>'Referência '+(i+1)+' — '+nome(a)).join('\n')+'\nUse os arquivos anexados como referências. O texto copiado não inclui as mídias.')
    for(const i of q.plugins)if(plug[i]&&!(i===1&&q.voz==='sem-voz'))add('Edição · '+plug[i][1],plug[i][2])
    add('Instruções adicionais',q.extra)
    return partes
  }
  function montar(q){if(!Gestao.ativa)return q.texto;if(q.dae)return MensagemDAE(q.texto,fmt(q.fid).rule);return blocos(q).join('\n\n')}
  function ficha(q){
    return {literal:q.literal,fid:q.fid,fmt:q.formato,ratio:q.ratio,seconds:q.seconds,voz:q.voz,charId:q.pessoa,plugins:q.plugins,refs:q.origem,idea:q.texto,extra:q.extra,digest:q.digest,prompt:montar(q)}
  }
  function lembrar(v){
    if(!v?.prompt||!v.fid)return
    const {fid,fmt,ratio,seconds,voz,charId,plugins,refs,idea,extra,digest,prompt}=v
    try{
      const registro={literal:v.literal,fid,fmt,ratio,seconds:seconds||Math.round(dur(v)),voz,charId,plugins,refs,idea,extra,digest,prompt}
      localStorage.setItem(chave,JSON.stringify([registro,...colecao().filter(a=>a.prompt!==prompt)].slice(0,12)))
    }catch{}
  }
  function copiar(v){lembrar(v);return copyText(v.prompt)}
  function copiarAtual(){
    if(selecionados().length!==1||$('textoCamadas').value!==montar(compor(selecionados()[0])))return copyText($('textoCamadas').value)
    copiar(ficha(compor(selecionados()[0])))
  }
  function aplicar(v){
    const f=fmt(v.fid)
    if(!f)return toast('Reative o formato deste pedido antes de reutilizar.')
    if(v.digest&&v.digest!==f.digest&&!confirm('O formato mudou. Reutilizar a ideia com a versão atual?'))return
    if(ed.open&&dirty)return toast('Guarde as alterações antes de reutilizar.')
    if(ed.open){stop();ed.close()}
    if(sheet.open)sheet.close()
    charId=state.characters?.some(c=>c.id===v.charId)?v.charId:null
    const mudancas=[]
    if(v.charId&&!charId)mudancas.push('personagem')
    sel=[v.fid];pl=(v.plugins||[]).filter(i=>plug[i])
    refs=(v.refs||[]).filter(a=>!a.key||urls[a.key])
    if(refs.length!==(v.refs||[]).length)mudancas.push('referências')
    ratio=v.ratio;seconds=v.seconds||Math.round(dur(v));qty=1
    if(v.voz){Voz.escolher(v.voz);if(Voz.id()!==v.voz)mudancas.push('voz')}
    $('tipoRoteiro').value=v.literal?'fala':'ideia'
    idea.value=v.idea||v.title||''
    manual[v.fid]={extra:v.extra||''}
    go(0);resize();idea.focus()
    toast(mudancas.length?'Confira os itens indisponíveis — '+mudancas.join(', '):'Pedido carregado para editar')
  }
  function atualizar(){
    if(!$('textoCamadas')||!state.characters)return
    if(!formats().length){$('textoCamadas').value='';$('contarCamadas').textContent='sem formato';$('generate').textContent='Adicionar formato';return}
    const pedidos=selecionados().map(f=>compor(f))
    const rapido=pedidos.length===1&&!!pedidos[0].dae
    $('linhaLegendas').hidden=!rapido;$('verPrompt').hidden=rapido;$('exemploDae').hidden=!rapido||pedidos[0].fid!=='dae-aula-biblica-ilustrada';document.querySelector('.camada').hidden=rapido
    $('tipoRoteiro').hidden=!rapido
    const n=idea.value.trim().split(/\r?\n[ \t]*---[ \t]*\r?\n/).length
    $('generate').innerHTML=I('play')+(!rapido?'Revisar pedido':n>1?'Gerar '+n+' vídeos':'Gerar vídeo')
    idea.placeholder=rapido&&$('tipoRoteiro').value==='fala'?'Cole aqui as falas do vídeo…':'Descreva seu vídeo ou arraste referências…'
    modoVideo()
    if(!Gestao.ativa||editando()||!pedidos.length){$('textoCamadas').value='';$('avisoMedida').hidden=true;return}
    const t=pedidos.flatMap(q=>rapido&&n>1?q.texto.split(/\r?\n[ \t]*---[ \t]*\r?\n/).map(texto=>montar({...q,texto:texto.trim()})):[montar(q)]).join('\n\n────────\n\n')
    $('textoCamadas').value=t
    $('contarCamadas').textContent=rapido&&n>1?n+' roteiros':pedidos.length===1?blocos(pedidos[0]).length+' blocos':pedidos.length+' prompts'
    const alerta=pedidos.find(q=>fmt(q.fid)?.production?.skill&&fmt(q.fid).ratio!==q.ratio)
    $('avisoMedida').hidden=!alerta
    if(alerta)$('avisoMedida').textContent=alerta.formato+' exige '+fmt(alerta.fid).ratio+'. Ajustar proporção'
  }
  function ajustar(){
    const f=selecionados().find(f=>f.production?.skill&&f.ratio!==ratio)
    if(f){ratio=f.ratio;compose()}
  }
  function entrada(){
    const m=idea.value.match(/^\s*\/([a-z][a-z0-9-]{1,47})\s+/i)
    const f=m&&ativos().find(x=>x.id==='rf-'+m[1].toLowerCase()&&x.production?.skill)
    if(f){
      idea.value=idea.value.slice(m[0].length)
      sel=[f.id];ratio=f.ratio;compose()
    }
    resize();atualizar()
  }
  function revisar(){
    if(!Gestao.ativa)return
    if(selecionados()[0]?.dae)return Dae.abrir()
    const fs=selecionados()
    pop('Prompt completo','<p>As escolhas atualizam o texto. Edite a ideia no estúdio ou acrescente uma orientação abaixo.</p>'+fs.map((f,i)=>
      '<div class="summary"><div class="line"><strong>'+esc(f.name)+'</strong><button class="plain" data-copiar="'+i+'">'+I('copy')+'Copiar</button></div><textarea readonly class="field" rows="8" id="pr'+i+'"></textarea>'+
      '<label>Instruções adicionais<textarea class="field" id="mais'+i+'" rows="2" maxlength="4000">'+esc(manual[f.id]?.extra||'')+'</textarea></label></div>').join('')+
      foot('Aplicar','Camadas.salvar();sheet.close()'))
    fs.forEach((f,i)=>{
      const q=compor(f),box=$('pr'+i),input=$('mais'+i)
      input.oninput=()=>{q.extra=input.value;box.value=montar(q)}
      input.oninput()
      box.oncopy=()=>lembrar(ficha(q))
      sheet.querySelector('[data-copiar="'+i+'"]').onclick=()=>copiar(ficha(q))
    })
  }
  function salvar(){
    selecionados().forEach((f,i)=>{manual[f.id]={extra:$('mais'+i).value.trim()}})
    atualizar()
  }
  idea.addEventListener('paste',e=>{
    const txt=normal(e.clipboardData?.getData('text/plain')||'')
    if(!txt||!Gestao.ativa)return
    const v=colecao().find(x=>normal(x.prompt)===txt)||state.videos.find(x=>x.prompt&&normal(x.prompt)===txt)
    if(!v)return
    e.preventDefault()
    if(idea.value.trim()&&idea.selectionEnd-idea.selectionStart!==idea.value.length&&!confirm('Carregar a ideia e as escolhas deste prompt no lugar do rascunho?'))return
    aplicar(v)
  })
  $('textoCamadas').oncopy=()=>{if(selecionados().length===1)lembrar(ficha(compor(selecionados()[0])))}
  return {editando,videos,exemplo,compor,montar,lembrar,ficha,copiar,copiarAtual,aplicar,atualizar,ajustar,entrada,revisar,salvar,selecionados}
})()

