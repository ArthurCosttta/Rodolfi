'use strict'
const $=id=>document.getElementById(id)
const pc=location.hostname==='127.0.0.1'
const params=new URLSearchParams(location.hash.slice(1))
const store=localStorage
const base='https://firestore.googleapis.com/v1/projects/rodolfi-studio-8f42b/databases/(default)/documents/agendas/'
let tab='posts',id='',brand='',key='',version='',items=[],editing,selected,loading=false
const msg='Confira a conexão e tente novamente.'
const storage=()=> 'rodolfi.agenda.'+id
const valid=k=>/^[a-f0-9]{64}$/.test(k)
const warning=text=>$('notice').textContent=text
function el(tag,text,action){
  const n=document.createElement(tag)
  n.textContent=text
  if(action)n.onclick=action
  return n
}
async function api(op,data={}){
  const r=await fetch('/api/agenda',{method:'POST',headers:{'X-Rodolfi':'local'},body:JSON.stringify({op,id,...data})})
  const v=await r.json()
  if(v.error)throw Error(v.error)
  return v
}
async function cloud(next){
  if(!valid(key))throw Error('Abra o QR da marca no PC.')
  const r=await fetch(base+key+(next?'?updateMask.fieldPaths=items&currentDocument.updateTime='+encodeURIComponent(version):''),next?{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:{items:{stringValue:JSON.stringify(next)}}})}:{cache:'no-store'})
  if(r.status===403)version=''
  if(!r.ok)throw Error(r.status===403?'Acesso encerrado. Gere um novo QR no PC.':next?'Não foi salvo. Atualize a lista antes de tentar novamente.':msg)
  const doc=await r.json()
  const data=JSON.parse(doc.fields.items.stringValue)
  if(!Array.isArray(data)||data.some(a=>!a||!['posts','ads'].includes(a.tab)||!['title','copy','date','id','net'].every(k=>typeof a[k]==='string')))throw Error('Confira os rascunhos no PC.')
  if(!pc&&!remote.active())brand=doc.fields.brand.stringValue
  version=doc.updateTime
  items=data
  if(pc){
    if(next||store.getItem(storage())!==JSON.stringify(items))await api('save',{items:JSON.stringify(items),key})
    store.setItem(storage(),JSON.stringify(items))
  }
}
async function busy(fn){
  if(loading)return
  loading=true
  warning('')
  document.querySelectorAll('button, #brand').forEach(n=>n.disabled=true)
  try{await fn()}catch(e){const message=e instanceof TypeError?msg:e.message
    if($('edit').open)$('error').textContent=message
    else{ $('qr').close();warning(message) }
  }finally{loading=false;document.querySelectorAll('button, #brand').forEach(n=>n.disabled=false)}
}
function uiIcon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  const use=document.createElementNS(svg.namespaceURI,'use')
  svg.setAttribute('class','ic')
  svg.setAttribute('aria-hidden','true')
  use.setAttribute('href','#i-'+name)
  svg.append(use);return svg
}
function render(){
  $('videoPanel').hidden=tab!=='videos'
  $('mobileConnection').hidden=!remote.active()
  $('verifyInstagram').hidden=!remote.active()
  $('rulesBtn').hidden=!remote.active()||tab!=='pages'
  $('device').hidden=pc
  $('device').lastChild.textContent=remote.active()?'PC conectado':key?(version?'Sincronizado':'Verificar acesso'):'Neste aparelho'
  $('notice').hidden=tab==='pages'&&!key
  document.title='Rodolfo · '+({pages:'Instagram',videos:'Vídeos',posts:'Cronograma',ads:'Anúncios'})[tab]

  const ads=tab==='ads'
  $('links').hidden=tab!=='pages'
  $('panel').hidden=tab==='pages'||tab==='videos'
  for(const name of ['posts','ads','pages','videos'])$(name).setAttribute('aria-pressed',name===tab)
  if(tab==='videos')return
  if(tab==='pages'){enterInstagram();return}
  if(pc&&!id){$('panel').hidden=true;return}
  $('kicker').textContent=brand||'Rascunhos'
  $('title').textContent=ads?'Anúncios':'Cronograma'
  $('newLabel').textContent=ads?'Anúncio':'Post'
  $('status').textContent=remote.active()?'Rascunhos neste aparelho · Brasília':'Horário de Brasília'
  $('sync').hidden=!key
  $('pair').hidden=$('review').hidden=!pc||!id
  $('review').textContent=(ads?'Anúncios':'Cronograma')+' na Central'
  const list=$('list')
  list.replaceChildren()
  for(const a of items.filter(a=>a.tab===tab).sort((a,b)=>a.date.localeCompare(b.date))){
    const card=el('article',''),actions=el('footer','')
    card.append(el('small',a.date.slice(0,10).split('-').reverse().join('/')+' · '+a.date.slice(11)+' · '+(ads?'Tráfego · R$ '+a.budget:a.net)),el('h2',a.title),el('p',a.copy))
    if(ads)card.append(el('small',a.url))
    actions.append(el('button','Editar',()=>edit(a)))
    if(pc&&id){
      const pick=review=>{selected={item:a,id,review};$('media').click()}
      actions.append(el('button','Revisar com MP4',()=>pick(true)),el('button','Baixar ZIP',()=>pick(false)))
    }
    actions.append(el('button','Excluir',()=>{if(confirm('Excluir este rascunho?'))busy(()=>save(items.filter(x=>x.id!==a.id)))}))
    actions.firstChild.prepend(uiIcon('pencil'))
    actions.lastChild.prepend(uiIcon('trash-2'))
    card.append(actions);list.append(card)
  }
  const emptyState=$('blank')
  emptyState.hidden=!!list.childElementCount
  $('blankPost').hidden=ads
  $('blankAd').hidden=!ads
  $('emptyTitle').textContent=ads?'Nenhum anúncio salvo':'Nenhum post planejado'
  $('emptyBody').textContent=ads?'Adicione um anúncio para definir o texto, o orçamento e o destino.':'Adicione um post para escolher a rede, a data e o horário.'
}
async function refresh(){
  if(key)await cloud()
  render()
}
function switchProject(){
  return busy(async()=>{
    const option=$('brand').selectedOptions[0]
    id=option.value;brand=option.textContent
    store.setItem('central.last',id)
    version='';key='';items=[];render()
    const backup=await api('read')
    key=backup.key||store.getItem(storage()+'.key')||''
    items=JSON.parse(store.getItem(storage())||backup.items||'[]')
    version=''
    render()
    await refresh()
  })
}
function edit(a){
  editing=a
  const ads=tab==='ads'
  $('heading').textContent=ads?'Anúncio de tráfego':'Publicação'
  $('name').value=a?.title||''
  $('copy').value=a?.copy||''
  $('when').value=a?.date||''
  $('network').hidden=ads
  $('net').value=a?.net||'Instagram'
  $('paid').hidden=!ads
  for(const k of ['url','budget']){
    $(k).disabled=!ads;$(k).required=ads;$(k).value=a?.[k]||''
  }
  $('error').textContent=''
  $('edit').showModal()
}
async function save(next){
  if(JSON.stringify(next).length>90000)throw Error('Remova rascunhos antigos para liberar espaço.')
  if(key){
    if(!version)throw Error('Atualize antes de salvar.')
    await cloud(next)
  }else{
    if(pc)await api('save',{items:JSON.stringify(next),key:''})
    store.setItem(storage(),JSON.stringify(next));items=next
  }
  $('edit').close();render()
}
$('form').onsubmit=e=>{
  e.preventDefault()
  const a={id:editing?.id||crypto.randomUUID(),tab,title:$('name').value.trim(),copy:$('copy').value.trim(),date:$('when').value,net:$('net').value,budget:$('budget').value,url:$('url').value}
  busy(()=>save([...items.filter(x=>x.id!==a.id),a]))
}
$('cancel').onclick=()=>$('edit').close()
$('new').onclick=()=>edit()
$('sync').onclick=()=>busy(refresh)
$('brand').onchange=switchProject
$('projects').onclick=()=>busy(()=>api('open',{tab:'projects'}))
$('review').onclick=()=>busy(()=>api('open',{tab}))
$('close').onclick=()=>$('qr').close()
async function showQR(){
  $('code').src='data:image/png;base64,'+(await api('qr',{key})).image
  $('code').hidden=false;$('share').hidden=true
}
$('pair').onclick=()=>busy(async()=>{
  $('code').hidden=true;$('share').hidden=false
  $('explain').textContent='Quem tiver o QR poderá ler e editar os rascunhos de '+brand+' por 7 dias a partir da criação. O nome da marca e os textos ficam no Firebase. Guarde o QR em privado.'
  $('qr').showModal()
  if(key&&version)await showQR()
})
$('share').onclick=()=>busy(async()=>{
  if(key&&!confirm('Criar outro acesso com a cópia local? O anterior deixa de sincronizar com este PC.'))return
  key=(await api('pair',{items:JSON.stringify(items)})).key
  store.setItem(storage()+'.key',key)
  version=''
  await refresh();await showQR()
})
$('media').onchange=()=>busy(async()=>{
  const file=$('media').files[0];$('media').value=''
  if(!file)return
  if(!/\.mp4$/i.test(file.name)||file.size>512*1024*1024)throw Error('Escolha um MP4 de até 512 MB.')
  const resp=await fetch('/api/agenda',{method:'POST',headers:{'X-Rodolfi':'local','X-Plan':encodeURIComponent(JSON.stringify(selected))},body:file})
  if(!resp.ok)throw Error(msg)
  if(!resp.headers.get('Content-Type').includes('application/zip')){
    const result=await resp.json()
    if(result.error)throw Error(result.error)
    if(!result.lot)throw Error(msg)
    try{await api('open',{lot:result.lot,id:selected.id})}
    catch{throw Error('Salvo na Central. Abra Pacotes para revisar.')}
    warning('Rascunho aberto na Central. Revise a conta e a mídia antes de confirmar.')
    return
  }
  const link=el('a','');link.href=URL.createObjectURL(await resp.blob());link.download=tab==='ads'?'anuncio.zip':'publicacao.zip';link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  warning('Na Central, escolha Novo e importe o ZIP para revisar. Nada foi enviado.')
})
for(const k of ['posts','ads','pages','videos'])$(k).onclick=()=>{tab=k;warning('');render();window.scrollTo(0,0)}
async function start(){
  tab=remote.linked?'videos':['ads','pages','posts','videos'].includes(params.get('tab'))?params.get('tab'):pc?'posts':'pages'
  if(pc){
    const data=await api('list')
    const list=$('brand')
    for(const pr of data.projects)list.add(new Option(pr.name,pr.id))
    if(!list.length)throw Error('Crie um projeto na Central.')
    if(data.projects.some(p=>p.id===store.getItem('central.last')))list.value=store.getItem('central.last')
    $('projects').hidden=list.hidden=false
    await switchProject()
  }else{
    if(valid(params.get('par'))){
      store.setItem('rodolfi.pair',params.get('par'));history.replaceState(null,'','/');tab='posts'
    }
    key=remote.linked?'':store.getItem('rodolfi.pair')||''
    items=key?[]:JSON.parse(store.getItem(storage())||'[]')
    render()
    if(key&&tab!=='videos'&&!remote.linked)await busy(refresh)
    else if(tab!=='pages'&&tab!=='videos')warning('Para sincronizar, abra Usar no celular no PC e leia o QR.')
  }
}
const enterInstagram=perfilInstagram()
const remote=remotePanel()
start().catch(()=>warning('Não foi possível abrir os projetos. Confira a Central no PC.'))
setInterval(()=>{if(key&&!loading&&!document.hidden&&!document.querySelector('dialog[open]')&&tab!=='pages')busy(refresh)},30000)

function perfilInstagram(){
  const fields=['igName','igTopic','igPublic','igAction','igHandle','igBio']
  const steps={igHome:'Instagram',igForm:'01 / Dados',igPreview:'02 / Perfil',igSetup:'03 / Conexão'}
  let path=[],photo='',handleIndex=0,bioIndex=0,noticeTimer,slot='',ready=false
  function message(text){
    clearTimeout(noticeTimer)
    $('igMsg').textContent=text
    noticeTimer=setTimeout(()=>$('igMsg').textContent='',4500)
  }
  const value=k=>$(k).value.trim()
  function screen(view,back=false){
    if(!back)path.push(view)
    for(const name of Object.keys(steps))$(name).hidden=view!==name
    $('igStage').hidden=view==='igHome'
    $('igBack').hidden=path.length<2
    $('igClear').hidden=!ready
    $('igStage').textContent=steps[view]
    $('igResume').hidden=!ready
    $('igMsg').textContent=''
    if(view==='igPreview'){
      $('igDisplay').textContent=value('igName')
      $('igPhoto').src=photo
      count()
    }
    $('igGuide').textContent=(ready&&value('igHandle')?value('igHandle')+' · ':'')+'Use uma conta profissional. Confira a marca e a Página antes de autorizar.'
    window.scrollTo(0,0)
  }
  function save(){
    if(!ready)return
    try{store.setItem(slot,JSON.stringify({...Object.fromEntries(fields.map(k=>[k,$(k).value])),photo}))}
    catch{message('Sem espaço no navegador. Baixe a foto e copie a bio antes de sair.')}
  }
  function enter(){
    const name='forma.instagram.'+(remote.brand()?.id||(pc?id:key||'local'))
    if(slot===name)return
    slot=name
    let d={}
    try{d=JSON.parse(store.getItem(slot)||'{}')}catch{}
    fields.forEach(k=>$(k).value=d[k]||'')
    $('igFile').value=''
    $('fileLabel').textContent='Escolher foto ou logo'
    ready=!!d.igName
    photo=d.photo||''
    $('igPhotoNote').textContent=ready?'A foto atual será mantida se você não escolher outra.':'Sem foto, usamos as iniciais do nome.'
    path=[]
    screen('igHome')
  }
  function initials(){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=1080
    const c=canvas.getContext('2d')
    const g=c.createLinearGradient(0,0,1080,1080)
    g.addColorStop(0,'#ffba87');g.addColorStop(1,'#ec544c')
    c.fillStyle=g;c.fillRect(0,0,1080,1080)
    c.fillStyle='#251319';c.font='bold 410px Arial';c.textAlign='center';c.textBaseline='middle'
    c.fillText(value('igName').split(/\s+/).slice(0,2).map(x=>Array.from(x)[0]).join('').toUpperCase(),540,570,860)
    return canvas.toDataURL()
  }
  function count(){$('igCount').textContent=$('igBio').value.length+'/150'}
  function handle(){
    const raw=value('igName').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'')||'perfil'
    const suffix=['','.br','_oficial','.dicas'][handleIndex++%4]
    $('igHandle').value='@'+raw.slice(0,30-suffix.length)+suffix
  }
  function bio(){
    const what=value('igTopic'),who=value('igPublic'),action=value('igAction')||'Fale comigo no Direct ↓'
    const line=[what+(who?' para '+who:''),'Descubra '+what+(who?'\nFeito para '+who:''),what+(who?'\nPara '+who:'')][bioIndex++%3]
    $('igBio').value=Array.from(line).slice(0,149-action.length).join('').slice(0,149-action.length).trim()+'\n'+action
    count()
  }
  $('igFile').onchange=()=>$('fileLabel').textContent=$('igFile').files[0]?.name||'Escolher foto ou logo'
  $('igBuild').onclick=async()=>{
    if(!value('igName')||!value('igTopic')){message('Preencha o nome e o que o perfil oferece.');return}
    const file=$('igFile').files[0]
    const current=slot
    $('igBuild').disabled=true
    try{
      if(file){
        if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error()
        const data=await new Promise((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=fail;reader.readAsDataURL(file)})
        const img=new Image();img.src=data;await img.decode()
        if(current!==slot)return
        photo=data
      }else if(!photo)photo=initials()
      if(!value('igHandle'))handle()
      if(!value('igBio'))bio()
      ready=true;screen('igPreview');save()
    }catch{message('Escolha uma foto PNG, JPG ou WebP de até 12 MB.')}
    finally{$('igBuild').disabled=false}
  }
  $('igDownload').onclick=()=>{
    const a=document.createElement('a')
    a.href=photo;a.download='perfil.'+photo.slice(11,photo.indexOf(';')).replace('jpeg','jpg')
    document.body.append(a);a.click();a.remove()
    message('Se a foto abrir em outra aba, toque e segure para salvá-la.')
  }
  async function copy(k){
    try{await navigator.clipboard.writeText(value(k));message(k==='igBio'?'Bio copiada.':'Usuário copiado.')}
    catch{$(k).focus();$(k).select();message('Use Copiar no texto selecionado.')}
  }
  $('igBioCopy').onclick=()=>copy('igBio')
  $('igUserCopy').onclick=()=>copy('igHandle')
  $('igNextName').onclick=()=>{handle();save()}
  $('igNextBio').onclick=()=>{bio();save()}
  $('igBio').oninput=()=>{count();save()}
  $('igHandle').oninput=save
  $('igCreate').onclick=()=>{if(!value('igName'))$('igName').value=remote.brand()?.name||brand||'';screen('igForm')}
  $('igResume').onclick=()=>screen('igPreview')
  $('igConnect').onclick=$('igExisting').onclick=()=>screen('igSetup')
  $('igBack').onclick=()=>{path.pop();screen(path.at(-1),true)}
  $('igClear').onclick=()=>{if(confirm('Apagar o rascunho de perfil deste navegador?')){store.removeItem(slot);slot='';enter()}}
  return enter
}

// Rodolfo — sinalização cifrada. A mídia trafega diretamente entre os aparelhos.
function rodolfoLink(pair,host,onReady,onState){
  const url='https://firestore.googleapis.com/v1/projects/rodolfi-studio-8f42b/databases/(default)/documents/agendas/'+pair.key
  const bytes=Uint8Array.from(pair.secret.match(/../g),v=>parseInt(v,16))
  const key=crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt'])
  let rtc,channel,stopped=false,seen='',pending=false,stamp=0
  const wait=ms=>new Promise(r=>setTimeout(r,ms))
  async function signal(data){
    let path=url,opts={cache:'no-store'}
    if(data){
      const iv=crypto.getRandomValues(new Uint8Array(12))
      const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key,new TextEncoder().encode(JSON.stringify(data)))
      const text=btoa(String.fromCharCode(...iv,...new Uint8Array(cipher)))
      path+='?updateMask.fieldPaths=items'
      opts={method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:{items:{stringValue:text}}})}
    }
    const res=await fetch(path,opts)
    if(res.status===403){close();onState('Pareamento expirado. Leia um novo QR.');return}
    if(!res.ok)throw Error()
    if(data)return
    const payload=(await res.json()).fields.items.stringValue
    if(payload==='{}')return
    const raw=Uint8Array.from(atob(payload),ch=>ch.charCodeAt(0))
    const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},await key,raw.slice(12))
    return JSON.parse(new TextDecoder().decode(clear))
  }
  function close(){stopped=true;rtc?.close()}
  function bind(ch){
    channel=ch;ch.binaryType='arraybuffer'
    ch.onopen=()=>{if(channel===ch&&!stopped){onState('Conectado');onReady(ch)}}
    ch.onclose=()=>{if(channel===ch&&!stopped)onState('Conexão interrompida. Reabra a página no celular.')}
  }
  async function negotiate(offer){
    rtc?.close()
    const conn=rtc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
    if(host){
      conn.ondatachannel=e=>bind(e.channel)
      await conn.setRemoteDescription(offer.desc)
    }else bind(conn.createDataChannel('rodolfo'))
    await conn.setLocalDescription(host?await conn.createAnswer():await conn.createOffer())
    for(let i=0;i<35&&conn.iceGatheringState!=='complete';i++)await wait(100)
    if(stopped)return
    await signal({desc:conn.localDescription,id:seen,at:Date.now()})
    stamp=Date.now()
  }
  async function loop(){
    try{
      if(!host){seen=crypto.randomUUID();await negotiate()}
      while(!stopped){
        if(pair.expires&&Date.now()>pair.expires*1000){close();onState('Sessão encerrada. Gere outro QR.');break}
        if(!host&&channel?.readyState==='open')return
        if(!host&&Date.now()-stamp>60000){close();onState('Sem conexão. Deixe o PC aberto, use o mesmo Wi-Fi e tente novamente.');break}
        try{
          const data=await signal()
          if(stopped)return
          if(host&&data?.desc.type==='offer'&&data.id!==seen&&Date.now()-data.at<90000){
            seen=data.id
            await negotiate(data)
          }else if(!host&&data?.desc.type==='answer'&&data.id===seen&&rtc.signalingState==='have-local-offer'){
            await rtc.setRemoteDescription(data.desc)
          }
        }catch{if(!stopped&&channel?.readyState!=='open')onState('Tentando reconectar…')}
        await wait(host&&channel?.readyState==='open'?12000:3000)
      }
    }catch{if(!stopped)onState('Falha de conexão. Tente novamente.')}
  }
  loop()
  return close
}
function remotePanel(){
  let channel,stop,catalog,selected,editingRule,chosenPost=[],serial=0,parts=[],downloadUrl,fetching=false,timeout
  const pending=new Map()
  const active=()=>channel?.readyState==='open'&&!!selected
  const status=text=>{
    clearTimeout(timeout)
    $('mobileStatus').textContent=text
    timeout=setTimeout(()=>$('mobileStatus').textContent='',6000)
  }
  function showError(e){
    if($('rulesPanel').open)$('ruleMsg').textContent=e.message
    else status(e.message)
  }
  function run(b,fn){
    b.onclick=async()=>{
      b.disabled=true
      try{await fn()}catch(e){showError(e)}finally{b.disabled=false}
    }
  }
  function ask(op,extra={}){
    if(channel?.readyState!=='open')return Promise.reject(Error('Conecte o PC pelo QR.'))
    const i=++serial
    return new Promise((resolve,reject)=>{
      const t=setTimeout(()=>{pending.delete(i);reject(Error('Sem confirmação. Confira o PC antes de repetir.'))},200000)
      pending.set(i,{resolve,reject,t})
      channel.send(JSON.stringify({...extra,i,op,brand:selected?.id}))
    })
  }
  function select(k,choices){
    $(k).replaceChildren(...choices.map(c=>new Option(c.name,c.id)))
  }
  function clearPlayer(){
    $('mobilePlayer').pause()
    $('mobilePlayer').removeAttribute('src')
    $('mobilePlayer').load()
    $('mobilePlayer').hidden=$('mobileDownload').hidden=true
    if(downloadUrl)URL.revokeObjectURL(downloadUrl)
  }
  function change(){
    selected=catalog.brands.find(b=>b.id===$('mobileBrand').value)
    if(!selected)return
    $('rulesPanel').close()
    clearPlayer()
    id=selected.id
    key=''
    version=''
    brand=selected.name
    items=JSON.parse(store.getItem(storage())||'[]')
    $('status').textContent='Rascunhos neste aparelho · Brasília'
    $('mobileJobs').replaceChildren()
    $('verified').textContent=''
    $('mobileScript').value=''
    $('accountNames').textContent=selected.accounts.map(a=>a.network+' · '+a.label).join('\n')||'Confira as contas da marca na Central.'
    $('mobileGenerate').disabled=!catalog.formats.length
    $('pcHint').textContent=catalog.formats.length?'Usa o agente e o modelo selecionados no PC.':'Importe um formato DAE no PC para começar.'
    $('rulesBtn').hidden=tab!=='pages'
    $('videoControls').hidden=false
    render()
    jobs().catch(showError)
  }
  async function jobs(){
    if(!active()||fetching)return
    fetching=true
    try{
      const before=selected,rows=await ask('jobs')
      if(before!==selected)return
      $('mobileJobs').replaceChildren()
      if(!rows.length)$('mobileJobs').append(el('p','Os vídeos desta marca aparecerão aqui.'))
      for(const j of rows){
        const card=el('article','')
        card.append(el('small',j.status),el('h2',j.name))
        if(j.ready){
          const play=el('button','Assistir')
          run(play,async()=>{
            $('mobileBrand').disabled=true
            parts=[]
            status('Recebendo o vídeo do PC…')
            try{
              await ask('file',{id:j.id})
              if(!parts.length)throw Error('Arquivo vazio.')
              clearPlayer()
              downloadUrl=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}))
              $('mobilePlayer').src=$('mobileDownload').href=downloadUrl
              $('mobilePlayer').hidden=$('mobileDownload').hidden=false
              $('mobilePlayer').scrollIntoView({block:'center'})
            }finally{parts=[];$('mobileBrand').disabled=false}
          })
          card.append(play)
        }
        $('mobileJobs').append(card)
      }
    }finally{fetching=false}
  }
  const rule=(action,extra={})=>ask('rule',{action,...extra})
  async function listRules(){
    $('editRule').hidden=true;$('rulesList').hidden=false
    $('ruleBrand').textContent=selected.name+' · Instagram'
    $('ruleMsg').textContent='Carregando regras…'
    const {rules}=await rule('list')
    $('ruleMsg').textContent=''
    const list=$('rulesList')
    list.replaceChildren()
    const add=el('button','Nova automação')
    add.className='accent'
    run(add,()=>editAutomation({}))
    list.append(add,el('p','O PC verifica novos comentários a cada dois minutos enquanto o Estúdio está aberto.'))
    for(const r of rules){
      const card=el('article','')
      card.append(el('small',r.active?'Ativa':'Pausada'),el('h2',r.words),el('p',r.title),el('p',r.dm||r.reply))
      if(r.history?.length)card.append(el('small',r.history.map(h=>[h.dm&&'Direct '+h.dm,h.reply&&'Resposta '+h.reply].filter(Boolean).join(' · ')).join(' / ')))
      const actions=el('footer','')
      for(const [action,label] of [['edit','Editar'],[r.active?'off':'on',r.active?'Pausar':'Ativar'],['delete','Excluir']]){
        const b=el('button',label)
        run(b,async()=>{
          if(action==='edit')return editAutomation(r)
          if(action==='on'&&!confirm('Ativar envios automáticos em '+selected.name+'?\n'+r.title+'\nGatilho: '+r.words+'\nResposta: '+(r.reply||'—')+'\nDirect: '+(r.dm||'—')))return
          if(action==='delete'&&!confirm('Excluir a regra '+r.words+'?'))return
          $('ruleMsg').textContent='Conferindo a regra…'
          await rule(action,{rule:r,approved:action==='on'})
          await listRules()
        })
        actions.append(b)
      }
      card.append(actions);list.append(card)
    }
  }
  async function editAutomation(r){
    const owner=selected
    $('ruleMsg').textContent='Buscando as publicações no Instagram…'
    const result=await rule('posts')
    if(selected!==owner||!$('rulesPanel').open)return
    chosenPost=result.posts
    editingRule=r
    $('rulesList').hidden=true;$('editRule').hidden=false
    select('igPost',[{id:'',name:'Escolha a publicação'},...chosenPost.map(p=>({id:p.id,name:p.label}))])
    $('igPost').value=r.post||''
    $('igPost').onchange()
    $('igCta').value=r.cta??'Comente GUIA para receber o material.'
    $('igTrigger').value=r.words??'GUIA'
    $('igReply').value=r.reply||''
    $('igDm').value=r.dm||''
    $('simulation').textContent=''
    $('ruleMsg').textContent=result.dm?'':'Verifique o acesso da conta no PC.'
  }
  $('igPost').onchange=()=>{
    const post=chosenPost.find(p=>p.id===$('igPost').value)
    $('igPostUrl').hidden=!post?.url
    if(post?.url)$('igPostUrl').href=post.url
  }
  run($('simulate'),async()=>{
    const v=await rule('preview',{words:$('igTrigger').value,text:$('trial').value})
    $('simulation').textContent=v.match?'Gatilho encontrado. Nenhuma mensagem enviada.':'Esse comentário não aciona a regra.'
  })
  run($('saveRule'),async()=>{
    const p=chosenPost.find(x=>x.id===$('igPost').value)
    if(!p)throw Error('Escolha a publicação.')
    await rule('save',{rule:{...editingRule,net:'Instagram',title:p.label,post:p.id,cta:$('igCta').value,words:$('igTrigger').value,reply:$('igReply').value,dm:$('igDm').value}})
    await listRules()
  })
  run($('leaveRule'),listRules)
  run($('rulesBtn'),async()=>{$('rulesPanel').showModal();await listRules()})
  $('endRules').onclick=()=>$('rulesPanel').close()
  run($('mobileGenerate'),async()=>{
    const text=$('mobileScript').value.trim()
    if(!text)throw Error('Escreva sua ideia ou roteiro.')
    if(!confirm('Gerar um vídeo de '+$('mobileSeconds').value+' s para '+selected.name+'? O pedido usa a conta do PC.'))return
    $('mobileBrand').disabled=true
    try{
      status('Enviando ao Estúdio…')
      await ask('generate',{text,format:$('mobileFormat').value,voice:$('mobileVoice').value,seconds:Number($('mobileSeconds').value),captions:$('mobileCaptions').checked,approved:true})
      status('Pedido recebido pelo PC.')
      if($('mobileScript').value.trim()===text)$('mobileScript').value=''
      await jobs()
    }finally{$('mobileBrand').disabled=false}
  })
  run($('getJobs'),jobs)
  $('mobileBrand').onchange=()=>{
    if(valuePending()&&!confirm('Trocar de marca e descartar o roteiro ainda não enviado?')){$('mobileBrand').value=selected.id;return}
    change()
  }
  function valuePending(){return !!$('mobileScript').value.trim()}
  run($('verifyInstagram'),async()=>{
    const old=selected
    $('verified').textContent='Verificando com a Meta…'
    try{
      const a=await ask('verify')
      if(old!==selected)return
      $('verified').textContent=a.label+' · '+(a.dm?'Conta vinculada. Permissões de resposta disponíveis.':'Confira as permissões.')
    }catch{if(old===selected)$('verified').textContent='Não consegui validar o Instagram desta Página. Confira o vínculo e as permissões na Meta.'}
  })
  $('unlink').onclick=()=>{sessionStorage.removeItem('rodolfo-device');stop?.();location.replace('/')}
  run($('refreshBrands'),async()=>{
    const prior=selected.id
    catalog=await ask('init')
    select('mobileBrand',catalog.brands)
    if(catalog.brands.some(b=>b.id===prior))$('mobileBrand').value=prior
    const draft=$('mobileScript').value
    change()
    if(selected?.id===prior)$('mobileScript').value=draft
    status('Marcas atualizadas.')
  })
  select('mobileSeconds',[6,10,15,20,30,60].map(n=>({id:n,name:n+' s'})))
  $('mobileSeconds').value='15'
  function connect(secret){
    stop?.()
    $('retry').hidden=true
    $('pcHint').textContent='Conectando ao PC…'
    stop=rodolfoLink({key:secret.slice(0,64),secret:secret.slice(64)},false,async ch=>{
      channel=ch
      ch.onmessage=e=>{
        if(typeof e.data!=='string'){parts.push(e.data);return}
        const d=JSON.parse(e.data),job=pending.get(d.i)
        if(!job)return
        pending.delete(d.i);clearTimeout(job.t)
        if(d.error)job.reject(Error(d.error));else job.resolve(d.value)
      }
      try{
        catalog=await ask('init')
        if(!catalog.brands.length)throw Error('Crie uma marca no PC.')
        select('mobileBrand',catalog.brands)
        if(catalog.selected)$('mobileBrand').value=catalog.selected
        select('mobileFormat',catalog.formats.map(f=>({...f,name:f.name+' · '+(f.ratio||'9:16')})))
        select('mobileVoice',catalog.voices)
        if(catalog.voices.some(v=>v.id===catalog.voice))$('mobileVoice').value=catalog.voice
        change();render()
      }catch(e){showError(e);$('retry').hidden=false}
    },t=>{
      if(t==='Conectado')return
      for(const job of pending.values()){clearTimeout(job.t);job.reject(Error('Sem confirmação. Confira o PC.'))}
      pending.clear();channel=null;selected=null
      $('device').lastChild.textContent='PC desconectado'
      $('mobileConnection').hidden=$('videoControls').hidden=$('rulesBtn').hidden=$('verifyInstagram').hidden=true
      $('rulesPanel').close();$('pcHint').textContent=t;$('retry').hidden=false
    })
  }
  const link=params.get('pc')||sessionStorage.getItem('rodolfo-device')
  if(!pc&&/^[a-f0-9]{128}$/.test(link)){
    sessionStorage.setItem('rodolfo-device',link)
    if(params.has('pc'))history.replaceState(null,'','/')
    tab='videos'
    $('retry').onclick=()=>connect(link)
    connect(link)
  }
  setInterval(()=>{if(tab==='videos'&&!document.hidden&&active())jobs().catch(showError)},12000)
  return {active,brand:()=>selected,linked:!!link}
}