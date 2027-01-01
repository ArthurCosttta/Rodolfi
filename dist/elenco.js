const Elenco=(()=>{
 const nomes={bento:'Professor Bento',cora:'Cora',nori:'Nori',urso:'Urso Mago'}
 const estilos={good:'Good Illustration',motion:'Motion Presenter',original:'Sem estilo'}
 const path=(id,n)=>'/acervo/'+id+'/'+n
 const op=(fn,t,css='secondary')=>'<button type="button" class="'+css+'" onclick="Elenco.'+fn+'">'+t+'</button>'
 const link=(url,t)=>'<a class="secondary" download href="'+url+'">'+t+'</a>'
 const arquivo=(id,t,accept,m='')=>'<label>'+t+'<input type="file" class="field" id="'+id+'" accept="'+accept+'" '+m+'></label>'
 const lista=()=>state.characters.filter(c=>c.ator)
 const mostrar=(titulo,body)=>pop(titulo,'<div class="elenco">'+body+'</div>')
 const msg=t=>{if($('elAviso'))$('elAviso').textContent=t;else toast(t)}
 const aviso='<small role="status" id="elAviso"></small>'
 let monitor,fichaAtiva,anterior,tarefas=[],clips=[],estilo='good',esperando=''
 async function api(n,obj){
   const r=await fetch('/acervo/'+n,{method:obj?'POST':'GET',headers:{'X-Rodolfi':'local','Content-Type':obj instanceof Blob?'application/octet-stream':'application/json'},body:obj instanceof Blob?obj:JSON.stringify(obj),cache:'no-store'})
   const j=await r.json()
   if(!r.ok)throw Error(j.error)
   return j
 }
 const upload=async f=>(await api('upload',f)).id
 function registrar(id,name){
   if(lista().some(c=>c.ator===id))return
   let key='el-'+(id==='bento'?'professor-bento':id)
   while(state.characters.some(c=>c.id===key))key+='-v'
   state.characters.push({id:key,ator:id,name,story:[],refs:[{type:'image/png',name:name+'.png',src:path(id,'capa.png')}]})
 }
 async function sync(){
   tarefas=await api('lista')
   const n=state.characters.length
   for(const [id,name] of Object.entries(nomes))registrar(id,name)
   for(const t of tarefas)if(t.op==='aprovar'&&t.fase==='pronto')registrar(t.id,t.nome)
   if(n!==state.characters.length)persist()
   if(tarefas.some(t=>['fila','render'].includes(t.fase))&&!monitor){
      monitor=setTimeout(async()=>{monitor=null;const qtd=state.videos.length;await sync().catch(()=>{});if(qtd!==state.videos.length&&tab===0)renderGrid()},4500)
   }
   const btn=$('editOnly'),pend=tarefas.filter(j=>['fila','render','aprovação'].includes(j.fase))
   if(btn&&!$('elPend'))btn.insertAdjacentHTML('afterend','<button class="plain" hidden id="elPend" onclick="people()"></button>')
   if($('elPend')){$('elPend').hidden=!pend.length;$('elPend').textContent=pend.length+' em andamento'}
   for(const t of tarefas.filter(t=>t.fase==='pronto'&&['take','editar'].includes(t.op)).reverse()){
      const id='local-'+t.id
      if(vid(id)||Acervo.excluido(id))continue
      let extra={}
      try{extra=await dbOp('get',id)||{}}catch{}
      if(vid(id))continue
      const title=extra.title||estilos[t.estilo]||lista().find(c=>c.ator===t.ator)?.name||'Take'
      const {sec,w,h}=t.midia
      state.videos.unshift({id,title,project:extra.project||'base',fmt:t.estilo?estilos[t.estilo]:'Mascote falante',fid:t.estilo?null:'mascote',clips:[{type:'video/mp4',name:title,src:path(t.id,'final.mp4'),length:sec,sec,start:0,caption:''}],ratio:w===h?'1:1':w<h?'9:16':'16:9',saved:false,prompt:'',plugins:[],refs:[],origens:extra.origens,estilo:t.estilo,ator:t.ator})
      persist()
   }
 }
 function inicio(){
   const pend= tarefas.filter(j=>['aprovação','render','fila'].includes(j.fase))
   return '<div class="elBtns">'+op('criar()','Criar personagem','primary')+op('take()','Gerar take')+op('manual()','Adicionar referência')+'</div>'+pend.map(j=>op("acompanhar('"+j.id+"')",j.fase==='aprovação'?'Revisar '+esc(j.nome):'Acompanhar produção')).join('')
 }
 function perfil(id){
   const c=state.characters.find(v=>v.id===id),a=c.ator
   mostrar(c.name,'<video controls playsinline src="'+path(a,nomes[a]?'exemplo.mp4':'final.mp4')+'"></video><div class="elBtns">'+op("usar('"+id+"')",'Usar personagem')+op("take('"+a+"')",'Gerar take','primary')+(nomes[a]?'':link(path(a,'pacote.zip'),'Baixar ZIP'))+'</div>')
 }
 function usar(id){charId=id;compose();sheet.close()}
 function criar(rev=false){
   if(!rev){fichaAtiva=null;anterior=null}
   mostrar(rev?'Pedir ajustes':'Criar personagem','<p>Variações dos modelos 3D disponíveis. Use um retrato frontal ou descreva cores, cabelo e acabamento. Outros tipos de corpo exigem um modelo próprio.</p>'+
     '<label>Modelo<select class="field" id="elBase"><option value="bento">Humano estilizado</option><option value="cora">Xícara</option><option value="nori">Polvo</option></select></label>'+
     '<label>Nome<input class="field" id="elNome" maxlength="52"></label><label>'+(rev?'O que deseja mudar?':'Descrição')+'<textarea class="field" id="elDesc" placeholder="Ex. Polvo lilás"></textarea></label>'+
     arquivo('elFoto','Imagem opcional','image/png,image/jpeg,image/webp')+
     '<label>Acabamento<select class="field" id="elMaterial">'+['clay','cartoon','vinil','pixel','quadrinhos'].map(k=>'<option>'+k+'</option>').join('')+'</select></label>'+aviso+op('propor(this)','Gerar ficha','primary'))
   if(rev){$('elBase').value=fichaAtiva.ator;$('elNome').value=fichaAtiva.nome;$('elMaterial').value=fichaAtiva.estilo||'clay'}
 }
 async function tentar(b,fn){
   b.disabled=true
   try{await fn()}catch(e){msg(e.message);b.disabled=false}
 }
 function propor(b){return tentar(b,async()=>{
   const s=$('elDesc').value.trim(),foto=$('elFoto').files[0],old=fichaAtiva
   if(!s&&!foto)throw Error('Descreva ou envie uma imagem.')
   if(/\b(gato|cachorro|dragão|cavalo|leão|pássaro|elefante|urso|lobo|coelho)\b/i.test(s))throw Error('Esse corpo ainda não tem um modelo de criação. Use um humano, uma xícara ou um polvo.')
   const ator=/polvo/i.test(s)?'nori':/caneca|xícara/i.test(s)?'cora':$('elBase').value
   const x={op:'ficha',nome:$('elNome').value.trim()||'Meu personagem',ator,descricao:s,estilo:$('elMaterial').value,anterior:old?.id,hash:old?.hash,ajuste:old?s:''}
   if(foto)x.foto=await upload(foto)
   await enviar(x)
 })}
 function ficha(j){
   fichaAtiva=j
   mostrar('Storyboard do personagem','<p>'+esc(j.nome)+' · Versão '+j.versao+' · '+esc(nomes[j.ator])+'</p><a target="_blank" href="'+path(j.id,'ficha.png')+'"><img src="'+path(j.id,'ficha.png')+'"></a>'+
    (j.anterior?'<a target="_blank" href="'+path(j.anterior,'ficha.png')+'">Ver versão anterior</a>':'')+
    '<b>Aprova esse personagem para criar o pacote completo?</b>'+aviso+'<div class="elBtns">'+op("decidir('aprovar',this)",'Aprovar e criar','primary')+op('criar(true)','Pedir ajustes')+op("decidir('cancelar',this)",'Cancelar','plain')+'</div>')
 }
 function decidir(acao,b){return tentar(b,async()=>{
   const {id,hash,versao}=fichaAtiva
   await api(acao,{id,hash,versao,aprovar:acao==='aprovar'})
   if(acao==='cancelar'){await sync();people();return}
   acompanhar(id)
 })}
 function take(a){
   mostrar('Gerar take','<label>Personagem<select class="field" id="elAtor">'+lista().map(c=>'<option value="'+c.ator+'">'+esc(c.name)+'</option>').join('')+'</select></label>'+
    '<label>Fala<textarea class="field" id="elFala" maxlength="1400" placeholder="Escreva o trecho ou envie o áudio abaixo.">'+esc(idea.value)+'</textarea></label>'+
    '<label>Voz do Estúdio'+Voz.select()+'</label>'+arquivo('elAudio','Áudio autorizado · substitui o texto','audio/*,video/mp4')+
    '<label>Atuação<select id="elGesto" class="field"><option value="G03">Apresentar</option><option value="G01">Discreta</option><option value="G05">Pessoal</option></select></label>'+aviso+op('falar(this)','Gerar take','primary'))
   $('elAtor').value=a||currentChar()?.ator||'bento'
 }
 function falar(b){return tentar(b,async()=>{
   const f=$('elAudio').files[0],texto=$('elFala').value.trim(),ator=$('elAtor').value
   if(!f&&(!texto||Voz.id()==='sem-voz'))throw Error('Escolha uma voz no Estúdio e escreva a fala ou envie um áudio.')
   await enviar({op:'take',ator,gesto:$('elGesto').value,texto:f?'':texto,voz:Voz.id(),audio:f?await upload(f):null},{title:lista().find(c=>c.ator===ator).name+' · '+(f?.name||texto.slice(0,46))})
 })}
 async function enviar(x,extra={}){
   const j=await api('novo',x)
   if(db)await dbOp('put','local-'+j.id,{...extra,project:project==='all'?'base':project})
   acompanhar(j.id)
 }
 async function acompanhar(id){
   esperando=id
   sync().catch(()=>{})
   mostrar('Produção local','<progress></progress><p id="elEspera">Preparando…</p><small>Você pode fechar e acompanhar em Personagens.</small>')
   const box=$('elEspera')
   try{
    while(true){
     const j=await api(id)
     const ativo=()=>sheet.open&&box.isConnected&&esperando===id
     if(!['render','fila'].includes(j.fase)){
       await sync();if(tab===0)renderGrid()
       if(!ativo())return
       if(j.fase==='aprovação')return ficha(j)
       if(j.fase==='erro'){box.textContent='Não foi possível concluir. Confira os arquivos e a duração.';box.previousElementSibling.remove();return}
       if(j.op==='aprovar')return perfil(lista().find(c=>c.ator===id).id)
       return resultado(id)
     }
     box.textContent=j.fase==='fila'?'Na fila':({ficha:'Criando dez vistas…',aprovar:'Preparando o personagem e o teste de 15 s…',take:'Sincronizando a atuação…',editar:'Editando seus vídeos…'})[j.op]
     await new Promise(r=>setTimeout(r,1600))
    }
   }catch{box.textContent='Atualize a página para retomar.'}
 }
 function resultado(id){
   const v=vid('local-'+id)
   mostrar(v.title,'<video id="elPlayer" controls playsinline src="'+path(id,'final.mp4')+'"></video><div class="elBtns">'+(v.origens?.length?op("comparar('"+id+"',this)",'Ver original'):'')+link(path(id,'final.mp4'),'Baixar MP4')+op("abrir('"+id+"')",'Abrir no editor','primary')+op("editar('local-"+id+"')",v.estilo?'Trocar estilo':'Aplicar estilo')+'</div>')
 }
 function comparar(id,b){
   const video=$('elPlayer'),orig=vid('local-'+id).origens
   if(b.dataset.antes){
     video.src=path(id,'final.mp4');b.textContent='Ver original';delete b.dataset.antes;return
   }
   let t=video.currentTime,i=0
   while(i<orig.length-1&&t>=orig[i].sec){t-=orig[i].sec;i++}
   video.src=source(orig[i]);video.currentTime=(orig[i].start||0)+t
   b.dataset.antes='1';b.textContent='Ver edição'
 }
 function abrir(id){sheet.close();openVideo('local-'+id)}
 let contaEd='',notaEd='',ratioEd='9:16'
 function editar(id){
   const v=id?vid(id):null
   clips=structuredClone(v?.origens||v?.clips||[])
   estilo=({motion:'dae-motion-presenter',good:'dae-good-illustration'})[v?.estilo]||v?.estilo||(fmt(sel[0])?.dae?sel[0]:'dae-motion-presenter');notaEd=''
   painel()
 }
 function painel(){
   const fontes=state.videos.filter(v=>v.clips.length&&v.clips.every(isvid))
   mostrar('Editar meus vídeos',arquivo('elVideos','Vídeos','video/*','multiple')+
    '<select class="field" id="elBiblioteca"><option value="">Adicionar da biblioteca…</option>'+fontes.map(v=>'<option value="'+esc(v.id)+'">'+esc(v.title)+'</option>').join('')+'</select>'+
    clips.map((c,i)=>'<div class="elClip"><video controls muted preload="metadata" src="'+esc(source(c))+'"></video><div><b>'+esc(c.name||'Clipe '+(i+1))+'</b><div class="elBtns">'+(i?op('mover('+i+')','↑','plain'):'')+op('tirar('+i+')','Remover','plain')+'</div><input class="field" aria-label="Legenda" placeholder="Legenda opcional" maxlength="90" value="'+esc(c.caption||'')+'" onchange="Elenco.legenda('+i+',this.value)"><label>Realce<select class="field" onchange="Elenco.foco('+i+',this.value)">'+[['','Automático'],['0.3','Início'],['0.5','Meio'],['0.7','Fim']].map(([n,s])=>'<option value="'+n+'" '+(c.foco===n?'selected':'')+'>'+s+'</option>').join('')+'</select></label></div></div>').join('')+
    '<label>Formato<select class="field" id="elFormato">'+ativos().filter(f=>f.dae&&fmt(f.id)).map(f=>'<option value="'+esc(f.id)+'">'+esc(f.name)+'</option>').join('')+'<option value="original">Sem estilo · local</option></select></label>'+
    '<div id="elConfig"><label>Codex<select class="field" id="elConta">'+(Producao.rotas()?.perfis||[]).filter(p=>p.agente==='codex').map(p=>'<option value="'+esc(p.id)+'">'+esc(p.nome)+'</option>').join('')+'</select></label><label>Proporção<select class="field" id="elRatio"><option>9:16</option><option>16:9</option><option>1:1</option></select></label><textarea id="elNota" class="field" placeholder="Instruções de edição (opcional)"></textarea><p>Preserva a fala original. Até 2 minutos.</p><button id="elTeste" class="plain">Verificar leitura · sem gerar vídeo</button></div>'+aviso+op('exportar(this)','Editar','primary'))
   const select=$('elFormato')
   select.value=estilo
   if(!select.value){select.selectedIndex=-1;msg('Escolha o formato.')}
   const change=()=>{estilo=select.value;$('elConfig').hidden=estilo==='original';msg('')}
   select.onchange=change;change()
   $('elConta').value=contaEd||'codex';if(!$('elConta').value)$('elConta').selectedIndex=0
   $('elConta').onchange=e=>{contaEd=e.target.value;msg('')}
   $('elRatio').value=ratioEd
   $('elRatio').onchange=e=>ratioEd=e.target.value
   $('elNota').value=notaEd
   $('elNota').oninput=e=>notaEd=e.target.value
   $('elTeste').onclick=e=>tentar(e.target,async()=>{
     const btn=e.target,f=fmt(estilo),id=$('elConta').value
     msg('Conferindo '+f.name+' com o Codex…')
     try{await Producao.editarDAE(f,[],id,'',true);if(btn.isConnected&&estilo===f.id&&$('elConta').value===id)msg('Leitura confirmada · '+f.name)}
     finally{btn.disabled=false}
   })
   $('elVideos').onchange=async e=>{for(const f of [...e.target.files]){const a=await asset(f);clips.push({...a,start:0,sec:a.length})}painel()}
   $('elBiblioteca').onchange=e=>{const v=vid(e.target.value);if(v){clips.push(...structuredClone(v.origens||v.clips));painel()}}
 }
 function exportar(b){return tentar(b,async()=>{
   if(!clips.length||clips.length>20||!clips.every(isvid))throw Error('Use de 1 a 20 clipes de vídeo.')
   const items=[],origens=structuredClone(clips),es=estilo,f=fmt(es),perfil=$('elConta').value,nota=notaEd,proporcao=ratioEd
   if(es!=='original'){
     if(!f?.dae)throw Error('Escolha um formato disponível.')
     if(!await Producao.atual())return
     const tempo=origens.reduce((t,c)=>t+c.sec,0)
     if(!(tempo>=3&&tempo<=120))throw Error('Selecione entre 3 e 120 segundos de vídeo.')
     if(!perfil)throw Error('Selecione uma conta Codex.')
   }
   for(const c of origens){
     msg('Preparando '+(items.length+1)+' de '+origens.length)
     const src=source(c)
     if(!src||new URL(src,location.href).origin!==location.origin)throw Error('Escolha uma mídia local.')
     const r=await fetch(src)
     if(!r.ok)throw Error('Mídia indisponível.')
     items.push({upload:await upload(await r.blob()),inicio:c.start,duracao:c.sec,foco:c.foco||null,legenda:c.caption})
   }
   if(es!=='original')return Producao.editarDAE(f,items,perfil,nota,false,proporcao)
   await enviar({op:'editar',clips:items,estilo:es},{origens,title:estilos[es]+' · '+(origens[0].name||'Edição')})
 })}
 async function enviarClipes(clipes,avisar){
   const itens=[]
   for(const [i,c] of clipes.entries()){
     avisar(i+1,clipes.length)
     const blob=c.key?await dbOp('get',c.key):null
     if(!blob?.size)throw Error('Reanexe o vídeo.')
     itens.push({upload:await upload(blob),inicio:0,duracao:c.length})
   }
   return itens
 }
 return {enviarClipes,comparar,doEditor:(v,dirty)=>{clips=structuredClone((!dirty&&v.origens)||v.clips);estilo=({motion:'dae-motion-presenter',good:'dae-good-illustration'})[v.estilo]||v.estilo||'dae-motion-presenter';notaEd='';painel()},inicio,sync,manual:makeChar,perfil,usar,criar,propor,decidir,take,falar,acompanhar,abrir,editar,exportar,
   foco:(i,t)=>clips[i].foco=t,estilo:s=>estilo=s,legenda:(i,t)=>clips[i].caption=t,tirar:i=>{clips.splice(i,1);painel()},mover:i=>{const c=clips.splice(i,1);clips.splice(i-1,0,c);painel()}}
})()
