;(()=>{
 if(location.search!=='?piloto=15'){
  if(location.hostname==='127.0.0.1'){
   const tools=document.querySelector('header .bar .tools')
   const link=document.createElement('a')
   link.href='/?piloto=15';link.textContent='Piloto 15 s';link.style='color:#ff977f;font-size:13px;white-space:nowrap'
   if(tools&&innerWidth>1000)tools.prepend(link)
  }
  return
 }
 const host=document.createElement('div')
 document.body.append(host)
 for(const el of document.body.children)if(el!==host)el.inert=true
 host.style='position:fixed;inset:0;z-index:2147483647;background:#141516;overflow:auto;color-scheme:dark'
 const root=host.attachShadow({mode:'open'})
 root.innerHTML=`
 <style>
 *{box-sizing:border-box} [hidden]{display:none!important}
 :host{font:16px/1.5 "Segoe UI",sans-serif;color:#f7f5ef;text-align:left}
 nav,footer,.row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
 nav{padding:20px 5%;border-bottom:1px solid #313234}nav strong{letter-spacing:-1px;font-size:22px} strong i{color:#ff795f}
 a,small,label,p{color:#b8b9bc;font-size:14px}a:hover{color:white}
 main{margin:clamp(24px,9vh,120px) auto;padding:0 24px;max-width:980px;display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:44px;align-items:center}
 h1{font-size:clamp(32px,4vw,48px);letter-spacing:-1.7px;line-height:1.07;margin:10px 0 24px}
 .box{border:1px solid #414346;background:#202123;border-radius:22px;padding:18px}
 textarea{display:block;resize:vertical;width:100%;min-height:146px;background:transparent;line-height:1.45;font-family:inherit;font-size:18px;color:white;border:0;padding:6px}
 button,select{font:inherit;font-weight:500;font-size:14px;color:inherit;border:1px solid #47484a;border-radius:12px;padding:10px;background:#292a2d;max-width:100%;cursor:pointer}
 select{display:block;width:100%;margin:6px 0 10px;color:#fff}
 label{flex:1 1 145px;min-width:0}
 button{border-radius:24px;padding:12px 21px}button:hover{filter:brightness(1.12)}button:disabled{opacity:.55;cursor:default}
 #send{background:#ff8068;border:0;color:#22100e;font-weight:700}
 figure{margin:0;background:#242527;border-radius:23px;overflow:hidden;position:relative;aspect-ratio:9/16}
 img,video{width:100%;height:100%;object-fit:contain;display:block}
 figcaption{position:absolute;top:12px;left:12px;background:#141516dc;color:white;border-radius:12px;font-size:13px;padding:5px 10px;pointer-events:none}
 details{margin:8px 0 16px;font-size:14px;color:#bbb}summary{cursor:pointer}
 #notice{color:#ffbba1;min-height:22px}ol{list-style:none;margin:0;padding:0}li{padding:10px 4px;border-top:1px solid #38393b;display:flex;justify-content:space-between}li b{color:#99dab3}
 @media(prefers-reduced-motion:no-preference){#queue:not([hidden]),figure{animation:enter .35s ease-out}@keyframes enter{from{opacity:0;transform:translateY(14px)}}}
 @media(max-width:740px){main{grid-template-columns:1fr;margin:24px auto;gap:18px;padding:0 16px}label{flex-basis:100%}figure{width:65%;margin:auto}.box{padding:14px}textarea{min-height:110px}}
 </style>
 <nav><strong><i>◩</i> Rodolfi</strong><a href="/">Voltar ao estúdio</a></nav>
 <main><section><small id="meta">Piloto · 15 s · 9:16 · Legendas</small>
 <h1 id="title">Qual história vamos contar?</h1>
 <form id="form"><div class="box">
 <textarea required maxlength="12000" id="idea" aria-label="Pedido" placeholder="Descreva a história ou cole a fala do vídeo…"></textarea>
 <div class="row"><label>Formato<select id="format"></select></label><label>Voz<select id="voice"></select></label></div>
 <details><summary id="summary">Codex · Ajustes</summary>
 <div class="row"><label>Modelo<select id="model"></select></label><label>Intensidade<select id="level"></select></label></div>
 <label>Texto<select id="mode"><option value="idea">Ideia livre</option><option value="literal">Fala exata</option></select></label>
 </details>
 <footer><small>1 vídeo · 15 segundos</small><button id="send" disabled>Gerar vídeo →</button></footer>
 </div></form>
 <div id="queue" hidden><p id="state" role="status"></p><ol id="steps"></ol>
 <footer><a href="/">Ver meus vídeos</a><button id="again" hidden>Novo vídeo</button></footer></div>
 <p id="notice" role="status">Conferindo formato, voz e modelo…</p>
 <button id="refresh" hidden>Verificar fila</button></section>
 <figure><img id="image" alt="" hidden><video id="video" controls playsinline hidden></video><figcaption id="caption">Capa do formato</figcaption></figure></main>`
 const $=id=>root.getElementById(id),msg=t=>$('notice').textContent=t
 const key='rodolfi.piloto15.v1', draft=key+'.rascunho'
 let formats,models,profile,timer,busy=false
 async function api(path,body){
  const r=await fetch('/api/'+path,{method:body?'POST':'GET',headers:{'X-Rodolfi':'local','Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(body?120000:20000)})
  if(!r.ok)throw Object.assign(Error(),{status:r.status})
  if(path==='estudio'){if(r.headers.get('X-Rodolfi-Anexos')!=='1'||await r.text()!=='Rodolfi-estudio-v3')throw Error();return true}return r.json()
 }
 const options=(id,pairs,pref)=>{const e=$(id);e.replaceChildren(...pairs.map(([v,n])=>new Option(n,v)));if(pairs.some(([v])=>v===pref))e.value=pref}
 const selected=()=>formats.find(f=>f.id===$('format').value)
 function cover(){
  const src=selected()?.assets.find(a=>a.role==='cover')?.src
  $('image').hidden=!src;if(src)$('image').src=src
 }
 function levels(){
  const m=models.find(m=>m.slug===$('model').value)
  options('level',m.niveis.map(v=>[v,({low:'Baixa',medium:'Média',high:'Alta',xhigh:'Muito alta',max:'Máxima'})[v]||v]),profile.preferencia?.forca||m.padrao)
  $('summary').textContent='Codex · '+m.slug+' · Ajustes'
 }
 async function init(){
  if(localStorage.getItem(key))return track()
  try{
   const [f,v,c,s]=await Promise.all(['formatos','vozes','producao/contas','estudio'].map(p=>api(p)))
   formats=f.formats.filter(f=>f.dae&&f.assinatura&&f.digest&&f.assets?.length)
   profile=c.perfis.find(p=>p.ativo&&p.id==='codex'&&p.agente==='codex')
   const aula='dae-aula-biblica-ilustrada'
   if(!formats.some(f=>f.id===aula)||!profile||!v.perfis.length)throw Error()
   options('format',formats.map(f=>[f.id,f.name]),aula)
   options('voice',v.perfis.map(a=>[a.id,a.nome]),v.perfis.find(a=>/^Elias/i.test(a.nome))?.id)
   cover();$('format').onchange=cover
   $('idea').value=sessionStorage.getItem(draft)||''
   $('idea').oninput=()=>sessionStorage.setItem(draft,$('idea').value)
   models=(await api('producao/modelos/'+profile.id)).catalogo.filter(m=>m.niveis?.length)
   options('model',models.map(m=>[m.slug,m.slug]),profile.preferencia?.modelo)
   levels();$('model').onchange=levels
   const fields=['format','voice','model','level','mode']
   const saved=JSON.parse(sessionStorage.getItem(draft+'.opcoes')||'{}')
   for(const k of fields){
    if(saved[k]&&Array.from($(k).options).some(o=>o.value===saved[k]))$(k).value=saved[k]
    if(k==='model')levels()
   }
   cover()
   $('form').addEventListener('change',()=>sessionStorage.setItem(draft+'.opcoes',JSON.stringify(Object.fromEntries(fields.map(k=>[k,$(k).value])))))
   $('send').disabled=false;msg('')
  }catch{msg('Não foi possível carregar o estúdio. Confira as conexões e atualize a página.')}
 }
 function packet(){
  const f=selected(),texto=$('idea').value.trim(),literal=$('mode').value==='literal',nomeVoz=$('voice').selectedOptions[0].text
  const fala=literal?'Preserve a fala literal gravada pelo servidor.':'Escreva uma locução natural e concisa para 15 segundos. Salve apenas a fala em Locucao.txt e aguarde Voz/Pronta.json antes de fechar os cortes.'
  const direction=__DIRECAO__.replaceAll('{{formato}}',()=>f.name).replaceAll('{{rev}}',()=>f.rev).replaceAll('{{voz}}',()=>nomeVoz).replaceAll('{{fala}}',fala)
  const doc=(nome,t)=>({nome,tipo:'text/plain',papel:'referencia',dados:btoa(String.fromCharCode(...new TextEncoder().encode(t)))})
  return {chave:crypto.randomUUID().replaceAll('-',''),texto,literal,modo:'video',confirmar:true,automatico:true,legendas:true,ratio:'9:16',seconds:15,formato:f.name,fid:f.id,digest:f.digest,assinatura:f.assinatura,perfil:profile.id,modelo:$('model').value,forca:$('level').value,voz:$('voice').value,nomeVoz,direcao:direction,extra:'Leia as fichas Video-001.md e Direcao-001.md exibidas pelo leitor. Aplique a direção ao pedido usando o DAE selecionado. '+fala,anexos:[doc('Video-001.md','# Episódio 001 · '+(literal?'Fala exata':'Ideia livre')+'\n\n'+texto),doc('Direcao-001.md',direction)]}
 }
 function waiting(){
  $('form').hidden=true;$('queue').hidden=true;$('refresh').hidden=false
  $('title').textContent='Verificando envio';msg('Buscando a confirmação do estúdio…')
 }
 $('form').onsubmit=async e=>{
  e.preventDefault()
  if(busy||$('send').disabled)return
  if(localStorage.getItem(key))return track()
  if(!$('idea').value.trim()||($('mode').value==='literal'&&$('idea').value.trim().length>1400))return msg('Confira o texto. A fala exata aceita até 1.400 caracteres.')
  const q=packet();$('form').inert=true
  busy=true;$('send').disabled=true;msg('Conferindo o acesso ao Codex…')
  try{
   const c=await api('producao/contas',{acao:'testar',id:q.perfil})
   if(!c.perfis.some(p=>p.id===q.perfil&&p.teste?.ok))throw Error()
   if(localStorage.getItem(key))return track()
   localStorage.setItem(key,q.chave)
   $('form').hidden=true;$('title').textContent='Preparando o envio';msg('Conferindo o pacote e os dois documentos…')
   const j=await api('producao',q)
   if(j.chave!==q.chave)throw Error()
   track()
  }catch(err){
   if(localStorage.getItem(key)===q.chave&&[400,403,422].includes(err.status))localStorage.removeItem(key)
   if(localStorage.getItem(key))return track()
   $('form').hidden=false;$('send').disabled=false;$('title').textContent='Revise o pedido'
   msg('Envio não confirmado. Confira o modelo, o formato e a conexão no estúdio.')
  }finally{busy=false;$('form').inert=false}
 }
 async function track(){
  clearTimeout(timer)
  const id=localStorage.getItem(key)
  if(!id)return
  if($('queue').hidden)waiting();$('refresh').disabled=true
  try{
   const item=(await api('producao')).itens.find(j=>j.chave===id)
   if(!item){msg('Ainda sem confirmação. Confira Meus vídeos antes de tentar novamente.');$('again').hidden=false;$('queue').hidden=false;timer=setTimeout(track,6000);return}
   const j=await api('producao/'+item.id)
   if(localStorage.getItem(key)!==id)return
   sessionStorage.removeItem(draft)
   const p=j.painel||{},done=j.fase==='pronto',stop=done||['cancelado','pausado','erro','revisao'].includes(j.fase)
   $('meta').textContent=j.formato+' · '+j.seconds+' s · '+j.ratio
   $('title').textContent=({fila:'Na fila',checando:'Conferindo acesso',pronto:'Vídeo pronto',erro:'Precisa de atenção',pausado:'Pausado',cancelado:'Cancelado',revisao:'Aguardando revisão'})[j.fase]||'Em produção'
   $('form').hidden=true;$('queue').hidden=false;$('refresh').hidden=done;$('again').hidden=!stop
   $('state').textContent=(p.ultima||'Pedido recebido')+' · '+(p.porcentagem??0)+'%'
   $('steps').replaceChildren(...(p.passos||[]).map(([n,ok])=>{const li=document.createElement('li'),b=document.createElement('b');li.textContent=n;b.textContent=ok?'✓':'—';li.append(b);return li}))
   msg(done?'':stop?'Abra Meus vídeos para ver as opções deste pedido.':'Atualizado às '+new Date().toLocaleTimeString('pt-BR'))
   const src=done?'/resultado/'+j.id+'.mp4':p.principal?.url
   $('video').hidden=!src;$('image').hidden=!!src||!p.capa?.url
   if(src&&$('video').getAttribute('src')!==src)$('video').src=src
   if(!src&&p.capa?.url)$('image').src=p.capa.url
   $('caption').textContent=done?'Vídeo final':src?'Prévia':p.capa?'Última imagem':'Aguardando imagens'
   if(!stop)timer=setTimeout(track,3500)
  }catch{msg('Sem resposta do estúdio. Vou consultar a fila novamente.');timer=setTimeout(track,7000)}finally{$('refresh').disabled=false}
 }
 $('again').onclick=()=>{clearTimeout(timer);localStorage.removeItem(key);location.reload()}
 $('refresh').onclick=track
 init()
})()

