window.openMailLab=async function(){
 if(document.querySelector('#mailLab'))return
 const dialog=document.createElement('dialog')
 dialog.id='mailLab'
 dialog.innerHTML=`<style>
 #mailLab{background:#171819;color:#f9f9f9;border:1px solid #393a3c;border-radius:20px;width:min(1100px,96vw);max-width:96vw;padding:0;max-height:94dvh;overflow:auto;font:15px/1.45 "Segoe UI",sans-serif}
 #mailLab::backdrop{background:#000a}
 #mailLab *{box-sizing:border-box}
 #mailLab .mlTop{display:flex;align-items:center;justify-content:space-between;padding:17px 23px;border-bottom:1px solid #343536}
 #mailLab h2{font:600 22px "Segoe UI";margin:0}
 #mailLab small{color:#bec4c5;font-size:13px;display:block}
 #mailLab .mlBody{display:grid;grid-template-columns:330px minmax(0,1fr)}
 #mailLab .mlSide{min-width:0;padding:18px}
 #mailLab button{background:transparent;display:block;text-align:left;color:inherit;border:0;padding:11px;border-radius:11px;cursor:pointer;font:inherit}
 #mailLab .mlNav{display:block;position:static;background:none}
 #mailLab .mlNav button{width:100%;margin-bottom:3px}
 #mailLab button:hover,#mailLab button[aria-pressed=true]{background:#303536}
 #mailLab button[aria-pressed=true]{box-shadow:inset 3px 0 #8be7c8}
 #mailLab #mlRun{width:100%;background:#acf1d8;text-align:center;color:#112922;font-weight:650;margin:14px 0 8px}
 #mlRun:disabled{opacity:.6}
 #mailLab .mlBox{border-top:1px solid #393a3c;padding-top:14px;margin-top:16px}
 #mailLab progress{width:100%;accent-color:#8be7c8;height:9px;margin:12px 0}
 #mailLab .mlPaper{background:#f3f2ef;color:#27272a;min-width:0}
 #mailLab .mlSubject{padding:18px 6%;background:white;overflow-wrap:anywhere}
 #mailLab .mlSubject b{font-size:19px;display:block;margin-bottom:6px}
 #mailLab .mlSubject div{font-size:14px;color:#545459}
 #mailLab iframe{width:100%;height:710px;border:none;display:block;background:#f3f2ef}
 #mailLab #mlStatus{white-space:pre-line}
 @media(max-width:740px){#mailLab .mlBody{display:block}#mailLab .mlNav{display:flex;overflow:auto}#mailLab .mlNav button{min-width:145px}#mailLab .mlTop{padding:12px}}
 </style><div class="mlTop"><h2>E-mail Studio</h2><small>Privado · Neste PC</small><button aria-label="Fechar laboratório">✕</button></div>
 <div class="mlBody"><div class="mlSide"><small>PILOTO　 /　 5 RASCUNHOS</small><div class="mlNav"></div>
 <section class="mlBox"><strong>SMTP2GO · Piloto de 5</strong>
 <small>arthur@companygen.store</small>
 <div style="display:flex;flex-wrap:wrap"><button data-smtp="connect">Conectar</button><button data-smtp="verify">Testar login</button><button data-smtp="tls">Testar TLS</button></div>
 <small id="mlSmtp" role="status">Envio real limitado aos cinco rascunhos aprovados.</small>
 <button id="mlSend" disabled style="background:#fff;color:#111;margin:10px 0">Enviar piloto real</button><small role="status" id="mlLog"></small></section>
 <section class="mlBox"><strong>Teste de carga</strong><small>4 filas · Apenas endereços fictícios</small>
 <button id="mlRun" disabled>Medir velocidade · 10.000 locais</button><progress value="0" max="10000"></progress>
 <div role="status" id="mlStatus">Carregando…</div></section>
 <section class="mlBox"><small>O teste de carga usa apenas endereços fictícios, sem entrega pela internet.</small></section></div>
 <div class="mlPaper"><div class="mlSubject"><b></b><div>De　Arthur · arthur@companygen.store</div><div id="mlTo"></div></div><iframe sandbox title="Prévia da mensagem"></iframe></div></div>`
 document.body.append(dialog);dialog.showModal()
 const q=s=>dialog.querySelector(s),run=q('#mlRun'),msg=q('#mlStatus')
 let timer
 dialog.onclose=()=>{clearTimeout(timer);dialog.remove()}
 q('button').onclick=()=>dialog.close()
 const request=async mode=>{
  const r=await fetch('/api/agenda',{method:'POST',headers:{'Content-Type':'application/json','X-Rodolfi':'local'},body:JSON.stringify({op:'mailLab',mode})})
  if(!r.ok)throw Error()
  return r.json()
 }
 const checks=dialog.querySelectorAll('[data-smtp]')
 for(const button of checks)button.onclick=async()=>{
  checks.forEach(b=>b.disabled=true)
  const info=q('#mlSmtp')
  info.textContent=button.dataset.smtp==='connect'?'Continue na janela segura do Rodolfi.':'Verificando conexão…'
  try{info.textContent=(await request(button.dataset.smtp)).message||'Reinicie o Rodolfi para atualizar.'}
  catch{info.textContent='Falha na verificação.'}
  finally{checks.forEach(b=>b.disabled=false)}
 }
 function update(s){
  if(!dialog.open)return
  run.disabled=!!s.running
  const result=s.result
  q('progress').value=s.n
  msg.textContent=s.stage+' · '+s.n.toLocaleString('pt-BR')+' / 10.000'
  run.textContent=s.running?(s.rate?s.rate.toLocaleString('pt-BR')+' msg/s · '+s.stage:s.stage):'Medir velocidade · 10.000 locais'
  if(s.running&&s.rss)msg.textContent+='\nRAM do motor · '+s.rss.toLocaleString('pt-BR')+' MiB'
  if(s.peak)msg.textContent+='\nPico observado · '+s.peak.toLocaleString('pt-BR')+' MiB'
  if(s.running&&s.free)msg.textContent+='\n'+s.free+' MiB livres no PC'
  if(result)msg.textContent+='\n'+result.overall_per_second+' msg/s com auditoria · '+result.smtp_per_second+' msg/s só SMTP local'
  if(result)msg.textContent+='\n'+result.elapsed_generation_and_delivery.toFixed(2)+' s até o recebimento local\n'+result.elapsed_with_audit.toFixed(2)+' s com auditoria\n'+result.codes[451]+' falhas recuperadas · 0 duplicadas\n'+result.phases[1].reconciled+' recibos recuperados na retomada'
  if(s.running)timer=setTimeout(()=>request('status').then(update).catch(failed),300)
 }
 function failed(){msg.textContent='Serviço local indisponível. Reabra o laboratório para consultar o estado.'}
 try{
  const {templates,pilot,status}=await request('preview')
  templates.forEach((item,i)=>{
   const b=document.createElement('button'),sub=document.createElement('small')
   b.textContent='0'+(i+1)+'　'+item.name;sub.textContent=item.subject;b.append(sub)
   b.onclick=()=>{
    for(const a of q('.mlNav').children)a.setAttribute('aria-pressed',String(a===b))
    q('.mlSubject b').textContent=item.subject
    q('#mlTo').textContent='Para　'+(pilot[i]||'Sem destinatário')+' · Prévia'
    q('iframe').srcdoc=item.html
   }
   q('.mlNav').append(b)
  })
  q('.mlNav button').click()
  update(status)
  const send=q('#mlSend'),log=q('#mlLog')
  async function receipts(mode){
   send.disabled=true
   log.textContent=mode==='pilotSend'?'Enviando pelo SMTP2GO…':'Consultando histórico…'
   try{
    const {receipts:rows}=await request(mode)
    if(rows.length!==5)throw Error()
    const pending=rows.filter(r=>r.state==='Pendente').length
    rows.forEach((r,i)=>{
     const b=q('.mlNav').children[i]
     b.title=pilot[i]+' · '+(r.folder||r.state)
     if(r.folder){
      const label=document.createElement('small')
      label.style.color=r.folder==='Entrada'?'#acf1d8':r.folder==='Spam'?'#ffa77a':'#eee'
      label.textContent=r.folder+' · '+pilot[i]
      b.append(label)
     }
    })
    log.textContent=rows.every(r=>r.folder)?'Conferência manual · '+rows.filter(r=>r.folder==='Entrada').length+' na entrada · '+rows.filter(r=>r.folder==='Spam').length+' em spam':rows.map((r,i)=>(i+1)+' '+r.state).join(' · ')
    send.disabled=!pending
    send.textContent=pending?'Enviar '+pending+' pendentes':'Piloto encerrado'
    if(!pending&&!rows.every(r=>r.folder))log.textContent+=' · Aceito indica recebimento pelo SMTP.'
   }catch{log.textContent='Histórico indisponível. Reabra para conferir antes de prosseguir.'}
  }
  send.onclick=()=>{if(confirm('Enviar somente os pendentes deste piloto real por arthur@companygen.store?\n'+pilot.join('\n')))receipts('pilotSend')}
  receipts('pilotStatus')
  run.onclick=()=>{run.disabled=true;request('start').then(update).catch(failed)}
 }catch{failed()}
}
