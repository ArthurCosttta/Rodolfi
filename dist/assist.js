window.mountRodAssist=({trigger,closeRail,current,navigate,request})=>{
 const areas={
  dashboard:['dash','Dashboard'],prospeccao:['prospect','Prospecção'],email:['prospect','E-mail'],
  oportunidades:['15','Oportunidades'],criativos:['video','Criativos'],sites:['16','Sites e funis'],
  dominios:['16','Sites · domínio ainda manual'],cronograma:['5','Cronograma'],formatos:['1','Formatos'],
  salvos:['2','Salvos'],biblioteca:['8','Biblioteca'],anuncios:['6','Anúncios'],pixel:['6','Anúncios · Pixels'],
  produtos:['9','Produtos'],afiliados:['14','Afiliados'],automacoes:['auto','Automações'],
  conexoes:['connect','Conexões'],plugins:['plugins','Plugins']
 }
 const pane=document.createElement('aside')
 pane.id='ra';pane.hidden=true;pane.setAttribute('aria-label','Assistente do Rodolfi')
 pane.innerHTML='<div class="raHead"><div><strong>Rodolfi</strong><small></small></div><button type="button" aria-label="Recolher assistente">×</button></div><div class="raScroll" role="log"></div><output role="status"></output><form><textarea aria-label="Pedido ao Rodolfi" rows="2" maxlength="3500" placeholder="O que vamos fazer?"></textarea><div class="raLine"><small>Atalhos locais · Codex para planos</small><button type="submit">Enviar ↑</button></div></form>'
 document.body.append(pane)
 const q=s=>pane.querySelector(s),log=q('.raScroll'),status=q('output'),input=q('textarea'),form=q('form')
 const fold=()=>{pane.hidden=true;trigger.setAttribute('aria-expanded','false')}
 q('button').onclick=fold
 pane.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();fold()}}
 function el(tag,msg,cls='',parent=log){
  const n=document.createElement(tag);n.textContent=msg;n.className=cls;parent.append(n);return n
 }
 const say=(msg,mine=false)=>el('div',msg,'raMsg'+(mine?' raMine':''))
 function action(title,sub,fn){
  const b=el('button',title,'raTask');b.type='button';if(sub)el('small',sub,'',b)
  const id=current().id
  b.onclick=()=>{if(current().id===id)fn();else reset()}
 }
 let owner,rev=0,history=[]
 const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[.!?]+$/,'')
 function reset(){
  owner=current().id;history=[];rev++;log.replaceChildren();input.value='';status.textContent='';q('[type=submit]').disabled=false
  say('Abra uma área ou peça um plano. Ações externas ficam para revisão.')
  for(const t of ['Ir para Prospecção','Verificar e-mail','Organizar 30 vídeos'])action(t,'',()=>{input.value=t;form.requestSubmit()})
 }
 function sync(){
  if(owner!==current().id)reset()
  const c=current(),area=Object.values(areas).find(a=>a[0]===c.area)?.[1]
  q('.raHead small').textContent=c.name+' · '+(area|| (c.area==='0'?'Estúdio':'Projeto'))
 }
 trigger.onclick=e=>{e.stopPropagation();closeRail();if(!pane.hidden)return fold();pane.hidden=false;trigger.setAttribute('aria-expanded','true');sync();input.focus()}
 new MutationObserver(()=>{if(!pane.hidden)sync()}).observe(document.getElementById('rdRail'),{subtree:true,childList:true,attributes:true,attributeFilter:['class']})
 function open(area){
  const [key,name]=areas[area]
  status.textContent='Abrindo '+name+'…'
  navigate(key);sync()
  if(area==='email')document.getElementById('pcEmail')?.click()
  if(area==='cronograma'&&current().area===key)batch()
  const ok=current().area===key||key==='video'&&current().area==='0'
  status.textContent=ok?'Área aberta · '+name:'Confira a seleção de projeto ou a janela aberta.'
  if(area==='dominios')say('O publicador Cloudflare ainda não está integrado. Nenhum endereço reservado.')
  if(area==='afiliados')say('Use o convite do produtor. A aprovação depende da Kiwify e do produtor.')
  log.scrollTop=log.scrollHeight
 }
 function batch(){
  const box=el('div','','raBatch')
  el('strong','Prévia local · um vídeo por dia','',box)
  el('small','Selecione os vídeos na ordem desejada. Confira a lista antes de usar. Nenhum upload.','',box)
  const files=el('input','','',box);files.type='file';files.multiple=true;files.accept='video/*';files.setAttribute('aria-label','Selecionar vídeos')
  const date=el('input','','',box);date.type='datetime-local';date.setAttribute('aria-label','Primeira publicação em horário local')
  const count=el('small','Escolha a primeira data e hora.','',box),list=el('ol','','',box)
  const save=el('button','Baixar prévia CSV','',box);save.hidden=true
  function build(){
   list.replaceChildren();save.hidden=true
   const a=Array.from(files.files)
   if(!a.length||!date.value)return count.textContent='Selecione vídeos e a data inicial.'
   if(new Set(a.map(f=>[f.name,f.size,f.lastModified].join('|'))).size!==a.length)return count.textContent='Há arquivos repetidos. Revise a seleção.'
   const lines=['Ordem;Data local;Arquivo']
   a.forEach((f,i)=>{
    const d=new Date(date.value);d.setDate(d.getDate()+i)
    const stamp=d.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})
    el('li',stamp+' · '+f.name,'',list)
    lines.push([i+1,stamp,'"'+f.name.replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'].join(';'))
   })
   count.textContent=a.length+' vídeos · ordem de seleção · nada agendado';save.hidden=false
   save.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='previa-cronograma.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
   log.scrollTop=log.scrollHeight
  }
  files.onchange=date.onchange=build
 }
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}}
 form.onsubmit=async e=>{
  e.preventDefault()
  if(owner!==current().id)return reset()
  const message=input.value.trim(),btn=q('[type=submit]')
  if(!message||btn.disabled)return
  input.value='';say(message,true);log.scrollTop=log.scrollHeight
  if(clean(message)==='limpar conversa'){reset();return}
  if(/^(?:crie|cria|criar|faca|gere|gerar|monte) (?:um |uma )?(?:site|pagina|landing page|quiz)\b/.test(clean(message))){
   if(current().area!=='16')open('sites')
   const field=document.querySelector('.market [name=siteBrief]')
   if(!field||field.disabled){say('Selecione a marca e abra Criar site. O pedido ficou na caixa para você continuar.');input.value=message;return}
   if(field.value.trim()&&field.value!==message){say('Já há um pedido no editor. Revise-o antes de substituir.');input.value=message;return}
   field.value=message;field.dispatchEvent(new Event('input',{bubbles:true}))
   say('Pedido preenchido em Sites. Confira a marca e a conta do Codex antes de gerar.')
   action('Criar rascunho','Usar o Codex selecionado · sem publicar',async()=>{
    const send=document.querySelector('[data-mk=generateSite]')
    if(!field.isConnected||field.value!==message||!send||send.disabled){status.textContent='Revise o pedido no editor de Sites.';return}
    const target=field.closest('.siteStart'),progress=target.querySelector('[data-progress]')
    const token=++rev
    send.click()
    const begin=Date.now()
    const tick=()=>{
     if(token!==rev)return
     if(!field.isConnected){
      status.textContent=document.querySelector('.market .mkStage')?'Editor aberto · confira a prévia local':'Tela alterada · confira Meus sites'
      return
     }
     status.textContent=progress.textContent||'Confira o editor'
     if(field.disabled&&Date.now()-begin<360000)setTimeout(tick,350)
    }
    tick()
   })
   status.textContent='Aguardando revisão';log.scrollTop=log.scrollHeight;return
  }
  const key=clean(message).replace(/^(?:ir |va |vai |navegue |abra |abrir |abre |mostre |me leve )?(?:(?:para|pra|ate) )?(?:a area de )?(?:a |o |os |as )?/,'')
  const alias={'sites e funis':'sites',site:'sites',campanhas:'anuncios',agenda:'cronograma','e-mail':'email',pixels:'pixel','painel':'dashboard','videos':'criativos'}
  const area=alias[key]||key
  if(Object.hasOwn(areas,area))return open(area)
  if(/^organizar? (?:\d+ )?videos$/.test(key)||/^organize (?:\d+ )?videos$/.test(key)){batch();status.textContent='Prévia pronta para receber arquivos';log.scrollTop=log.scrollHeight;return}
  const token=++rev,active=()=>token===rev&&owner===current().id
  const mail=/^(verificar|conferir|checar) (?:o )?e-?mail$/.test(key)
  const start=Date.now(),tick=()=>{if(active())status.textContent=(mail?'Consultando configuração local':'Codex preparando plano')+' · '+Math.floor((Date.now()-start)/1000)+' s'}
  btn.disabled=true;tick();const timer=setInterval(tick,1000)
  try{
   if(mail){
    const r=await request({mode:'mailStatus',project:owner})
    if(!active())return
    if(typeof r.Gmail!=='boolean'||typeof r.Outlook!=='boolean')throw Error('Não foi possível conferir o servidor.')
    say(['Gmail','Outlook'].map(k=>k+(r[k]?' · configurado, login a confirmar':' · falta configurar')).join('\n')+'\nO login atual verifica apenas identidade.')
    action('Abrir configuração de e-mail','Prospecção',()=>open('email'));status.textContent='Configuração consultada'
   }else{
    const r=await request({action:'guide',brief:{rodAssist:true,profile:'codex',message,history,area:q('.raHead small').textContent.split(' · ').at(-1)}})
    if(!active())return
    if(!r.plan?.steps?.length||!r.plan.summary)throw Error('Sem plano. Confira a conexão Codex.')
    history=[...history,{pedido:message,resposta:r.plan.summary.slice(0,1500)}].slice(-3)
    const answer=say(r.plan.summary)
    for(const s of r.plan.steps.slice(0,6)){
     if(Object.hasOwn(areas,s.area))action(s.title,'Abrir '+areas[s.area][1]+' →',()=>open(s.area))
     else say(s.title)
    }
    requestAnimationFrame(()=>{if(active())log.scrollTop+=answer.getBoundingClientRect().top-log.getBoundingClientRect().top-12})
    status.textContent='Plano · '+(r.model||'Codex')+' · nenhuma ação externa'
   }
  }catch(err){if(active()){say(err.message);status.textContent='Não concluído';if(!input.value)input.value=message}}
  finally{clearInterval(timer);if(active()){btn.disabled=false;log.scrollTop=log.scrollHeight}}
 }
}
