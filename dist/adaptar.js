window.PreRodolfo=(()=>{
 const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 async function call(op,body=''){
  const r=await fetch('/api/pre/'+op,{method:'POST',headers:{'X-Rodolfi':'pre'},body})
  if(!r.ok)throw Error('Abra o Rodolfi atualizado pelo Iniciar.cmd no PC.')
  const data=await r.json()
  if(data.error)throw Error(data.error)
  return data
 }
 async function flow(btn,op){
  const panel=btn.closest('.flowConnect'),info=panel.querySelector('small')
  panel.querySelectorAll('button').forEach(b=>b.disabled=true)
  info.textContent=op==='login'?'Conclua o login no Chrome…':'Verificando sessão…'
  try{
   const r=await call(op)
   info.textContent='Sessão confirmada'+(r.credits==null?'':' · '+r.credits+' créditos')+' · geração ainda não verificada'
   panel.querySelector('button').textContent='Reconectar'
  }catch(e){info.textContent=e.message}
  finally{panel.querySelectorAll('button').forEach(b=>b.disabled=false)}
 }
 let pending=false
 async function open({id,brand,profile,file,text}){
  if(pending)return
  const key='pre-2-'+id
  let plan=await dbOp('get',key),busy=false
  const d=document.createElement('dialog')
  d.className='prePanel'
  document.body.append(d)
  d.onclose=()=>d.remove()
  d.oncancel=e=>{if(busy)e.preventDefault()}
  const q=s=>d.querySelector(s)
  const note=s=>q('output').textContent=s
  const field=(label,v,k)=>'<label>'+label+'<textarea maxlength="5500" data-field="'+k+'">'+esc(v)+'</textarea></label>'
  const defaults=/^frie$/i.test(brand)?'Frie · https://frie-br.web.app/\nO quiz considera objetivos, preferências e disponibilidade para treinos em casa. Há exercícios com cadeira, como marcha sentada e inclinação. Use demonstrações reais e convide a pessoa a fazer o quiz. Não prometa resultados.':''
  const form=()=>'<label>Referência · MP4<input type="file" accept="video/mp4" id="preVideo">'+esc(file?.name||'')+'</label>'+field('Pedido',text||'Adapte este anúncio para minha marca em PT-BR, mantendo a estrutura.','request')+field('Sobre a oferta',defaults,'offer')+'<small>Codex recebe o texto e pranchas de imagens amostradas. Inclua a transcrição no pedido para conferir falas. Nenhum vídeo será gerado.</small><button data-act="analyze" class="primary">Analisar com Codex</button>'
  function card(a,i){
   const visual=a.kind!=='DIREÇÃO'
   const takes=plan.takes.flatMap((t,j)=>t.refs.includes(a.name)?[j+1]:[])
   return '<article data-i="'+i+'">'+(a.image?'<img alt="Prévia" src="'+esc(a.image)+'">':'')+'<small>'+esc(a.kind)+' · '+(takes.length?'Takes '+takes.join(', '):'Geral')+'</small><h3>'+esc(a.name)+'</h3><p>'+esc(a.role)+'</p><details><summary>Ver e editar prompt</summary>'+field('Instrução',a.prompt,'prompt')+(a.used?'<p>Último envio ao Flow</p><pre>'+esc(a.used)+'</pre>':'')+'</details><div>'+(a.kind==='IMAGEM'?'<button data-act="image">'+(a.image?'Gerar novamente':'Gerar no Flow')+'</button>':'')+(visual?'<label class="preUpload">Substituir<input hidden type="file" accept="image/png,image/jpeg,image/webp" data-upload></label>':'')+'<button data-act="approve" '+(visual&&!a.image?'disabled':'')+' aria-pressed="'+!!a.ok+'">'+(a.ok?'✓ Aprovado':'Aprovar')+'</button></div></article>'
  }
  const portable='<label class="preUpload">Abrir revisão<input type="file" hidden accept=".rodolfi" id="preImport"></label>'
  function draw(){
   const ready=plan?.assets.every(a=>a.ok)
   const count=plan?.assets.filter(a=>a.ok).length
   d.innerHTML='<header><b>'+esc(brand)+' · Adaptar anúncio</b><button data-act="close" aria-label="Fechar">×</button></header><output role="status"></output><section>'+(plan?'<small>Codex · '+esc(plan.model)+' · '+esc(plan.file)+'</small><h2>O que entendi da oferta</h2><p>'+esc(plan.offer)+'</p><details><summary>Prompt enviado ao Codex</summary><pre>'+esc(plan.input)+'</pre></details><h2>Assets e prompts necessários</h2><p>'+count+' de '+plan.assets.length+' aprovados</p><div class="preGrid">'+plan.assets.map(card).join('')+'</div><button data-act="all">Aprovar disponíveis</button><h2>'+plan.takes.length+(plan.takes.length===1?' take':' takes')+'</h2>'+plan.takes.map((t,j)=>'<details><summary>'+esc((t.ok?'✓ ':'')+(j+1)+' · '+t.time+' · '+t.speech)+'</summary><p>'+esc(t.refs.join(' · '))+'</p>'+field('Prompt de vídeo',t.prompt,'take-'+j)+'<button data-act="take" data-t="'+j+'" '+(!ready?'disabled':'')+'>'+(t.ok?'✓ Aprovado':'Aprovar take')+'</button></details>').join('')+'<p>'+(ready?plan.takes.every(t=>t.ok)?'Plano aprovado. Nenhum vídeo enviado.':'Confira os prompts de vídeo.':'Aprove os materiais para liberar a revisão dos takes.')+'</p><button data-act="new">Outra referência</button><button data-act="download">Salvar revisão</button>':form())+portable+'</section>'
  }
  let serial=Promise.resolve()
  function save(){
   const snapshot=structuredClone(plan)
   serial=serial.then(()=>dbOp('put',key,snapshot)).catch(()=>{if(d.open)note('Não foi possível salvar. Confira o espaço local.')})
   return serial
  }
  function invalidate(a){
   a.ok=false
   for(const t of plan.takes)if(t.refs.includes(a.name))t.ok=false
  }
  d.onchange=async e=>{
   const el=e.target,i=el.closest('article')?.dataset.i,a=plan?.assets[i],k=el.dataset.field
   if(k==='prompt'||k?.startsWith('take-')){
    const i=k==='prompt'?Array.from(d.querySelectorAll('article')).indexOf(el.closest('article')):-1
    const pos=d.scrollTop
    // Refresh dependent approvals after the edit without intercepting the next click.
    if(i>=0)q('.preGrid').previousElementSibling.textContent=plan.assets.filter(x=>x.ok).length+' de '+plan.assets.length+' aprovados'
    d.querySelectorAll('section>details:not(:first-of-type)').forEach((row,j)=>{
     const t=plan.takes[j]
     if(t&&!t.ok){row.querySelector('summary').textContent=(j+1)+' · '+t.time+' · '+t.speech;row.querySelector('button').textContent='Aprovar take'}
    })
    q('section>p:last-of-type').textContent=i>=0?'Aprove os materiais para liberar a revisão dos takes.':'Confira os prompts de vídeo.'
    d.scrollTop=pos
    return
   }
   if(el.id==='preImport'){
    try{
     const f=el.files[0]
     if(!f||f.size>150000000)throw Error()
     const doc=JSON.parse(await f.text()),r=doc.plan
     const strings=(x,keys)=>keys.every(k=>typeof x[k]==='string')
     if(doc.version!==1||doc.brand.toLowerCase()!==brand.toLowerCase()||!strings(r,['model','file','offer','input'])||
      !Array.isArray(r.assets)||!r.assets.length||!Array.isArray(r.takes)||!r.takes.length)throw Error()
     for(const a of r.assets){
      if(!strings(a,['kind','name','role','prompt'])||!['IMAGEM','MATERIAL','DIREÇÃO'].includes(a.kind)||a.image&&!/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(a.image))throw Error()
      a.ok=false
     }
     for(const t of r.takes){
      if(!strings(t,['time','speech','prompt'])||!Array.isArray(t.refs)||t.refs.some(n=>!r.assets.some(a=>a.name===n)))throw Error()
      t.ok=false
     }
     if(await dbOp('get',key)&&!confirm('Substituir o rascunho desta marca? Salve uma cópia antes de continuar.'))return
     plan=r;draw();await save()
    }catch{note('Confira se a revisão pertence a esta marca e se está completa.')}
    return
   }
   if(el.id==='preVideo'){file=el.files[0];return}
   if(el.hasAttribute('data-upload')){
    const f=el.files[0]
    if(!f||!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>12000000)return note('Use uma imagem PNG, JPEG ou WebP de até 12 MB.')
    const reader=new FileReader()
    reader.onload=()=>{invalidate(a);a.image=reader.result;a.used='';save();draw()}
    reader.readAsDataURL(f)
   }
  }
  d.oninput=e=>{
   const el=e.target,k=el.dataset.field
   if(k==='prompt'){
    const a=plan.assets[el.closest('article').dataset.i]
    a.prompt=el.value;invalidate(a);if(a.kind==='IMAGEM')a.image=''
    if(!a.image)el.closest('article').querySelector('img')?.remove()
    const b=el.closest('article').querySelector('[data-act=approve]')
    b.disabled=a.kind!=='DIREÇÃO'&&!a.image;b.textContent='Aprovar';b.setAttribute('aria-pressed','false')
    d.querySelectorAll('[data-act=take]').forEach(b=>b.disabled=true)
    note('Prompt alterado. Revise o material e os takes vinculados.');save()
   }else if(k?.startsWith('take-')){
    const t=plan.takes[+k.slice(5)]
    t.prompt=el.value;t.ok=false;el.nextElementSibling.textContent='Aprovar take';save()
   }
  }
  d.onclick=async e=>{
   const b=e.target.closest('[data-act]'),op=b?.dataset.act
   if(!op||busy)return
   if(op==='download'){
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,brand,plan})],{type:'application/octet-stream'}))
    link.download='Revisao-'+brand+'.rodolfi';link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);return
   }
   if(op==='close')return d.close()
   if(op==='new'){plan=null;draw();return}
   const a=plan?.assets[b.closest('article')?.dataset.i]
   busy=pending=true
   q('section').inert=true
   try{
    if(op==='analyze'){
     if(!file||!file.size||file.size>250000000)return note('Escolha um MP4 de até 250 MB.')
     if(!profile)return note('Escolha uma conta Codex no Pedido guiado e reabra esta janela.')
     const request=q('[data-field=request]').value,offer=brand+'\n'+q('[data-field=offer]').value
     if(!confirm('Enviar pranchas do vídeo e textos ao Codex? O novo plano substituirá o rascunho desta marca após a análise.'))return
     note('Extraindo quadros e analisando com o Codex…')
     plan=await call('analyze',new Blob([JSON.stringify({...profile,request,offer})+'\n',file]))
     plan.file=file.name
    }
    if(op==='image'){
     if(!a.prompt.trim()||!confirm('Gerar uma imagem no Flow com Nano 2 em 9:16? Esta ação pode consumir créditos.'))return
     note('Gerando '+a.name+' no Flow…')
     const r=await call('image',a.prompt)
     invalidate(a);a.image=r.image;a.used=a.prompt
    }
    if(op==='approve'){if(!a.prompt.trim()||(!a.image&&a.kind!=='DIREÇÃO'))return;invalidateIfApproved(a)}
    if(op==='all')for(const asset of plan.assets)if(asset.prompt.trim()&&(asset.image||asset.kind==='DIREÇÃO'))asset.ok=true
    if(op==='take'&&plan.assets.every(x=>x.ok)){const t=plan.takes[+b.dataset.t];t.ok=!t.ok&&!!t.prompt.trim()}
    draw();await save()
   }catch(err){note(err.message)}
   finally{busy=pending=false;q('section').inert=false}
  }
  function invalidateIfApproved(a){if(a.ok)invalidate(a);else a.ok=true}
  draw();d.showModal()
 }
 return {flow,open}
})()
