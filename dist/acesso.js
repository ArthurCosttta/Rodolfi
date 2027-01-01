const Gestao=(()=>{
  const chave=location.hash.match(/^#gestao=([0-9a-f]{64})$/)?.[1]
  if(chave)history.replaceState(null,'',location.pathname)
  if(chave)document.documentElement.classList.add('gestao')
  return Object.freeze({ativa:!!chave,cabecalho:()=>chave?{'X-Gestao':chave}:{}})
})()

const Nuvem=(()=>{
 const remote=location.hostname==='rodolfi.web.app',pc='http://127.0.0.1:4187',enc=new TextEncoder(),dec=new TextDecoder()
 const hex=b=>Array.from(new Uint8Array(b),i=>i.toString(16).padStart(2,'0')).join('')
 const hash=b=>crypto.subtle.digest('SHA-256',b).then(hex)
 const wait=n=>new Promise(r=>setTimeout(r,n))
 let code,key,chan,ready,mode='Conectando…'
 const tasks=new Map()
 async function init(c){
  code=c
  key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',enc.encode('rodolfo-v1'+c)),'AES-GCM',false,['encrypt','decrypt'])
 }
 async function doc(name,data,rev){
  const url='https://firestore.googleapis.com/v1/projects/rodolfi-studio-8f42b/databases/(default)/documents/agendas/'+await hash(enc.encode(name+code))
  let options={cache:'no-store'},query=''
  const additionalData=enc.encode(name)
  if(data!==undefined){
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const zipped=await new Response(new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
   const bytes=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData},key,zipped))
   if(bytes.length>71100)throw Error('Espaço de sincronização cheio. O original continua no dispositivo.')
   const value=btoa(String.fromCharCode(...iv,...bytes))
   options={method:'PATCH',body:JSON.stringify({fields:{items:{stringValue:value}}}),headers:{'Content-Type':'application/json'}}
   query='?updateMask.fieldPaths=items'+(rev?'&currentDocument.updateTime='+encodeURIComponent(rev):'')
  }
  const res=await fetch(url+query,options)
  if(!res.ok)throw Error(res.status===403?'Acesso inválido ou vencido.':'Falha ao sincronizar')
  const j=await res.json(),str=j.fields.items.stringValue
  if(data!==undefined||str==='{}')return {data:data||{},rev:j.updateTime}
  const raw=Uint8Array.from(atob(str),ch=>ch.charCodeAt(0))
  const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12),additionalData},key,raw.slice(12))
  return {data:await new Response(new Blob([clear]).stream().pipeThrough(new DecompressionStream('gzip'))).json(),rev:j.updateTime}
 }
 async function send(ch,obj,buf){
  const bytes=new Uint8Array(buf||0)
  const work=async()=>{
   ch.send(JSON.stringify({...obj,size:bytes.length}))
   for(let i=0;i<bytes.length;i+=32768){
    while(ch.bufferedAmount>1048576&&ch.readyState==='open')await wait(12)
    ch.send(bytes.subarray(i,i+32768))
   }
  }
  return ch.chain=(ch.chain||Promise.resolve()).then(work,work)
 }
 function listen(ch,fn){
  ch.binaryType='arraybuffer'
  let q,parts,n
  ch.onmessage=e=>{
   if(typeof e.data==='string'){q=JSON.parse(e.data);parts=[];n=0}
   else{parts.push(e.data);n+=e.data.byteLength}
   if(n===q.size)fn(q,new Blob(parts))
  }
 }
 async function connect(offer){
  const rtc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})
  let id=offer?.id||crypto.randomUUID()
  if(offer){
   rtc.ondatachannel=e=>serve(e.channel)
   await rtc.setRemoteDescription(offer.desc)
  }else{
   const ch=rtc.createDataChannel('studio')
   listen(ch,(q,b)=>tasks.get(q.id)?.(new Response([204,304].includes(q.status)?null:b,q)))
   ch.onopen=()=>{chan=ch;status('PC conectado');ready?.()}
   ch.onclose=()=>{if(chan===ch){chan=null;status('PC desconectado · reconectar');rtc.close()}}
  }
  await rtc.setLocalDescription(offer?await rtc.createAnswer():await rtc.createOffer())
  for(let i=0;i<24&&rtc.iceGatheringState!=='complete';i++)await wait(100)
  await doc('relay',{id,desc:rtc.localDescription,at:Date.now()},offer?.rev)
  if(!offer){
   for(let i=0;i<18&&!chan;i++){
    await wait(1000)
    if(rtc.signalingState!=='have-local-offer')continue
    const {data}=await doc('relay')
    if(data.id===id&&data.desc?.type==='answer')await rtc.setRemoteDescription(data.desc)
   }
   if(!chan){rtc.close();status('PC offline · reconectar')}
  }
  return rtc
 }
 function status(s){mode=s;const el=document.getElementById('pcLink');if(el)el.textContent=s}
 function local(path,body){return fetch(pc+path,{method:body?'POST':'GET',headers:{'X-Motor':'studio'},signal:AbortSignal.timeout(5000),body})}

 let catalog={}
 async function enqueue(payload,cards){
  if(payload.modo!=='video'||!fmt(payload.fid)?.dae||payload.anexos?.length)throw Error('A fila offline aceita roteiros DAE sem anexos.')
  if(!confirm('PC offline. Enviar para a fila? O agente usará sua conta quando o motor voltar a ficar online.'))return
  const {data,rev}=await doc('queue')
  const jobs=(data.jobs||[]).filter(x=>x.phase!=='sent'||Date.now()-x.created<86400000)
  jobs.push({id:crypto.randomUUID(),created:Date.now(),phase:'waiting',payload,cards})
  await doc('queue',{jobs},rev)
  toast('Pedido salvo na fila. Aguardando o PC.')
  queueView()
 }
 async function queueView(){
  const {data}=await doc('queue')
  const jobs=data.jobs||[]
  let el=document.getElementById('cloudQueue')
  if(!el){
   el=document.createElement('div');el.id='cloudQueue'
   $('hero').append(el)
  }
  const items=[]
  for(const j of jobs){
   if(j.phase==='sent'){
    j.ids?.forEach((id,i)=>{
     if(!j.cards?.[i]||localStorage.getItem('rodolfi-ficha-'+id))return
     const c=j.cards[i];c.id='prod-'+id;c.clips[0].src='/resultado/'+id+'.mp4'
     localStorage.setItem('rodolfi-ficha-'+id,JSON.stringify(c));change()
    })
    continue
   }
   const label={waiting:'Na fila do PC',claimed:'Conferindo envio',rejected:'Recusado pelo PC',uncertain:'Confira antes de repetir'}[j.phase]
   const row=document.createElement('p')
   row.textContent=label+' · '+j.payload.texto.slice(0,52)+' '
   if(j.phase!=='claimed'){
    const button=document.createElement('button')
    button.textContent=j.phase==='waiting'?'Cancelar':'Remover'
    button.onclick=async()=>{
     const v=await doc('queue')
     v.data.jobs=v.data.jobs.filter(x=>x.id!==j.id||x.phase!==j.phase)
     await doc('queue',v.data,v.rev);queueView()
    }
    row.append(button)
   }
   items.push(row)
  }
  el.replaceChildren(...items)
 }

 async function call(q,b){
  if(!chan&&catalog[q.path]&&(q.method==='GET'||q.path==='/api/agenda'&&JSON.parse(dec.decode(b)).op==='list'))return Response.json(catalog[q.path])
 
  if(!chan||chan.readyState!=='open')return Response.json({error:'PC indisponível. Reconecte o motor.'},{status:503})
  const id=crypto.randomUUID()
  return new Promise((ok,no)=>{
   const timer=setTimeout(()=>no(Error('Tempo esgotado')),180000)
   tasks.set(id,r=>{clearTimeout(timer);ok(r)})
   send(chan,{...q,id},b).catch(no)
  }).finally(()=>tasks.delete(id))
 }
 function wire(){
  navigator.serviceWorker.addEventListener('message',async e=>{
   if(e.data?.type!=='relay'||!e.ports[0])return
   const {q,b}=e.data
   try{
    const r=await call(q,b),data=await r.arrayBuffer()
    e.ports[0].postMessage({status:r.status,headers:Object.fromEntries(r.headers),data},[data])
   }catch{e.ports[0].postMessage({status:502})}
  })
  navigator.serviceWorker.controller?.postMessage('active')
 }
 async function login(){
  if(!remote){
   if(location.origin!=='http://127.0.0.1:4173'){status('Estúdio local');return}
   const r=await local('/access')
   if(!r.ok)throw Error()
   await init(await r.text());status('Minha nuvem');return
  }
  await navigator.serviceWorker.register('/sw.js')
  await navigator.serviceWorker.ready
  if(!navigator.serviceWorker.controller){location.reload();return new Promise(()=>{})}
  const panel=document.createElement('dialog')
  panel.id='cloudLogin'
  panel.innerHTML='<form><h2>Entrar no Rodolfo</h2><p>No Estúdio do PC, abra Minha nuvem e copie a chave privada.</p><input type="password" required aria-label="Chave privada" autocomplete="current-password" placeholder="Chave privada"><button class="primary">Entrar</button><p role="status"></p></form>'
  document.body.append(panel)
  panel.oncancel=e=>e.preventDefault()
  panel.showModal()
  await new Promise(resolve=>{
   const input=panel.querySelector('input'),label=panel.querySelector('[role=status]')
   panel.querySelector('form').onsubmit=async e=>{
    e.preventDefault()
    try{
     const c=input.value.trim().toLowerCase()
     if(!/^[0-9a-f]{40}$/.test(c))throw Error()
     label.textContent='Verificando acesso…'
     await init(c);await doc('state')
     localStorage.setItem('rodolfo.session',c)
     label.textContent='Conectando ao motor do PC…'
     wire()
     await connect().catch(()=>status('PC offline · reconectar'))
     if(!chan)catalog=(await doc('catalog')).data
     panel.remove();resolve()
    }catch{label.textContent='Verifique a chave e a conexão.'}
   }
   input.value=localStorage.getItem('rodolfo.session')||''
   if(input.value)panel.querySelector('form').requestSubmit()
  })
 }

 const groups=['projects','videos','custom','characters','ocultos','lixeira']
 const index=()=>{
  const rows={}
  for(const g of groups)for(const obj of state[g]||[])rows[g+':'+obj.id]=obj
  for(const g of ['color','localPlugins'])if(state[g])rows['prefs:'+g]=state[g]
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i)
   if(/^rodolfi-ficha-[a-f0-9]{32}$/.test(k))rows['job:'+k]=localStorage.getItem(k)
  }
  return JSON.parse(JSON.stringify(rows))
 }
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 let busy=false,baseline,files={},timer
 async function sync(){
  if(busy||!code||!db||!baseline)return
  busy=true
  try{
   const {data,rev}=await doc('state')
   const rows=data.rows||{},snapshot=index()
   const deltas={},changes={}
   let dirty=false
   for(const k of new Set([...Object.keys(snapshot),...Object.keys(baseline),...Object.keys(rows)])){
    const value=snapshot[k],before=baseline[k]
    if(!same(value,before)||(!(k in rows)&&value!==undefined)){
     if(!same(rows[k],value??null)){
      if(rows[k]!=null&&!same(rows[k],before)&&before!==undefined&&!k.startsWith('job:')){
       await dbOp('put','conflict-'+crypto.randomUUID(),{k,old:rows[k],current:value})
      }
      rows[k]=value??null;dirty=true
     }
    }else if(!same(value,rows[k]??undefined))changes[k]=rows[k]
   }
   if(!remote||chan){
    const assets=new Map()
    JSON.stringify(snapshot,(k,v)=>{if(v?.key&&typeof v.key==='string'&&v.type)assets.set(v.key,v.type);return v})
    data.files??={}
    for(const [k,type] of assets){
     if(files[k])continue
     const file=await dbOp('get',k)
     if(!file&&!data.files[k])continue
     if(!file){
      const path='/files/'+data.files[k]
      const r=remote?await fetch(path):await local(path)
      if(!r.ok)continue
      const bytes=await r.arrayBuffer()
      if(await hash(bytes)!==data.files[k])continue
      const blob=new Blob([bytes],{type})
      await dbOp('put',k,blob);urls[k]=URL.createObjectURL(blob)
     }else if(!data.files[k]){
      const digest=await hash(await file.arrayBuffer()),path='/files/'+digest
      const r=remote?await fetch(path,{method:'POST',body:file}):await local(path,file)
      if(!r.ok)continue
      data.files[k]=digest;dirty=true
     }
     deltas[k]=true
    }
   }
   if(dirty)await doc('state',{...data,rows},rev)
   Object.assign(files,deltas)
   const current=index()
   let updated=false
   for(const [k,v] of Object.entries(changes)){
    if(!same(current[k],snapshot[k]))continue
    const g=k.split(':')[0],id=k.slice(g.length+1)
    if(g==='job'){if(v)localStorage.setItem(id,v)}
    else if(g==='prefs'){if(v!=null)state[id]=v}
    else if(groups.includes(g)){
     const list=state[g],i=list.findIndex(x=>String(x.id)===id)
     if(v==null){if(i>=0&&(g!=='projects'||id!=='base'&&!state.videos.some(x=>x.project===id)))list.splice(i,1)}
     else if(i>=0)list[i]=v
     else list.push(v)
    }
    updated=true
    if(v==null)delete snapshot[k];else snapshot[k]=v
   }
   baseline=snapshot
   await dbOp('put','cloud-baseline',snapshot)
   if(updated){
    await dbOp('put','state',state)
    if($('shelf')&&tab<3&&document.querySelector('#grid')&&$('nav').childElementCount)renderGrid()
   }
   if(!remote)status('Minha nuvem');else if(chan)status('PC conectado')
  }catch(e){status('Sincronização pendente');console.warn('Sincronização pendente',e.name)}
  finally{busy=false}
 }
 async function startSync(saved){
  if(!code||!db)return
  baseline=await dbOp('get','cloud-baseline')
  if(!baseline){
   if(saved)await dbOp('put','antes-da-nuvem-'+Date.now(),saved)
   baseline=index()
   if(saved&&!remote){
    const existing=(await doc('state')).data.rows||{}
    for(const k of Object.keys(baseline)){
     if(existing[k]&&!same(baseline[k],existing[k]))await dbOp('put','before-merge-'+crypto.randomUUID(),{k,copy:existing[k]})
     if(!/^(videos:v\d|characters:(pip|milo)|videos:pip-demo|projects:base)$/.test(k)||baseline[k]?.version||baseline[k]?.saved===true&&k.startsWith('videos:'))delete baseline[k]
    }
   }
  }
  await sync()
  setInterval(()=>{if(!document.hidden)sync()},18000)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
 }
 function change(){clearTimeout(timer);timer=setTimeout(sync,1100)}
 function open(){
  if(remote){
   pop('Minha nuvem','<p>'+mode+'</p><p>Deixe o motor ligado no PC para usar as mídias e os agentes.</p><button class="secondary" onclick="location.reload()">Reconectar</button> <button class="secondary" id="cloudExit">Sair</button>')
   $('cloudExit').onclick=()=>{localStorage.removeItem('rodolfo.session');location.reload()}
  }else{
   pop('Minha nuvem',code?'<p>Abra <a href="https://rodolfi.web.app/" target="_blank" rel="noopener">rodolfi.web.app</a> e entre com sua chave privada. Ela dá acesso aos projetos e às contas do PC. Guarde em segredo.</p><button id="copyAccess" class="secondary">Copiar chave</button>':'<p>Abra Iniciar.cmd no PC e atualize esta página.</p>')
   if(code)$('copyAccess').onclick=async()=>{await navigator.clipboard.writeText(code);$('copyAccess').textContent='Chave copiada'}
  }
 }
 async function boot(){
  try{await login()}catch{
   if(remote){document.body.textContent='Não foi possível abrir o Estúdio. Atualize no Chrome ou Safari.';throw Error()}
   status('Ligar nuvem')
  }
  if(window===parent&&(remote||location.port==='4173')){
   if(code){const queue=()=>queueView().catch(()=>{});queue();setInterval(()=>{if(!document.hidden)queue()},26000)}
   const btn=document.createElement('button');btn.id='pcLink';btn.textContent=mode;btn.onclick=open
   $('agentePadrao').after(btn)
  }
 }
 return {enqueue,pc,remote,boot,open,init,listen,send,doc,connect,sync,startSync,change,online:()=>!remote||!!chan}
})()
