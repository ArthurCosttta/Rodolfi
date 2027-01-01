const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7)
const paths={link:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',face:'M20 21a8 6 0 0 0-16 0M17 8A5 5 0 1 1 7 8a5 5 0 1 1 10 0',photo:'M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2ZM3 16l5-5 4 4 3-3 6 6M17 7a1 1 0 1 1-2 0 1 1 0 1 1 2 0',home:'M3 8h18v11q0 2-2 2H5q-2 0-2-2V8Zm0 0L2 4l18-3 1 4ZM7 4l3 3m3-4 3 3M10 12l5 2.5-5 2.5Z',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M4 6h16M4 12h16M4 18h16',save:'M5 5q0-2 2-2h10q2 0 2 2v16l-7-5-7 5Z',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.3 2.7Q12 12.4 12 14m0 3h.01',plus:'M5 12h14M12 5v14',x:'M6 6l12 12M6 18 18 6',mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0Zm-4 6a7 7 0 0 0 14 0m-7 7v4',layers:'m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5',plugin:'M3 4h6a2.5 2.5 0 1 1 5 0h5v6a2.5 2.5 0 1 1 0 5v5h-6a2.5 2.5 0 1 0-5 0H3v-6a2.5 2.5 0 1 0 0-5Z',down:'M5 9l7 7 7-7',check:'M4 12l5 5L20 6',play:'M6 4Q6 2 8 3l13 8q1.5 1 0 2L8 21q-2 1-2-1Z',pause:'M6 4h4v16H6zM15 4h4v16h-4z',search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',folder:'M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z',upload:'M4 15v4q0 2 2 2h12q2 0 2-2v-4M12 16V3m-5 5 5-5 5 5',tune:'M3 7h9m4 0h5M3 17h4m4 0h10M16 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',doc:'M5 2h10l4 4v16H5ZM9 10h6m-6 4h6m-6 4h4',cut:'M8 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M7 8l14 13M7 16 21 3',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-7-11v7m4-7v7',copy:'M8 8h13v13H8ZM4 16H3V3h13v1',undo:'M4 11h10a6 6 0 0 1 0 12M4 11l5-5M4 11l5 5',text:'M4 7V4h16v3M12 4v16m-4 0h8',film:'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m-4 6h4M17 9h4m-4 6h4',sound:'M3 9h4l5-5v16l-5-5H3Zm13 0a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12',mute:'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m-6 0 6-6',edit:'m4 15 12-12 5 5-12 12-6 1Zm10-10 5 5',send:'M22 2 2 10l8 4 4 8ZM10 14 22 2'}
const I=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'"><path d="'+paths[k]+'"/></svg>'
const btn=(i,fn,name,cl='icon')=>'<button class="'+cl+'" title="'+name+'" aria-label="'+name+'" onclick="'+fn+'">'+I(i)+'</button>'
const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
const sheet=$('sheet'),ed=$('editor'),idea=$('idea')
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=I(e.dataset.i))
let timer
function toast(t){if(!Gestao.ativa&&/(?:[A-Za-z]:[\\/]|\.zip\b|\.py\b|\.json\b|\b(?:EPERM|ENOENT|EACCES|Traceback|WinError|TypeError|Bearer)\b|https?:\/\/|sk-[a-zA-Z0-9_-]{12}|[\\/]Users[\\/])/i.test(t))t='Não foi possível concluir. Confira as opções e tente novamente.';let a=$('toast');(sheet.open?sheet:ed.open?ed:document.body).append(a);a.textContent=t;a.className='show';clearTimeout(timer);timer=setTimeout(()=>a.className='',3100)}
function clearToast(){document.body.append($('toast'))}
function pop(title,content){clearToast();clearTimeout(autoNext);sheet.querySelectorAll('video').forEach(m=>m.pause());sheet.innerHTML='<div class="pad"><div class="line"><h2 class="cut">'+esc(title)+'</h2>'+btn('x','sheet.close()','Fechar')+'</div>'+content+'</div>';if(!sheet.open)sheet.showModal();sheet.scrollTop=0}
for(let d of [sheet,ed]){d.onclose=()=>{clearTimeout(autoNext);clearToast();if(!d.open)d.querySelectorAll('video').forEach(m=>m.pause())};d.onclick=e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}}
function row(i,title,sub,fn,checked){return '<button class="row" onclick="'+fn+'">'+I(i)+'<span><strong class="cut">'+esc(title)+'</strong><small>'+esc(sub)+'</small></span>'+(checked==null?'':'<div class="check '+(checked?'active':'')+'">'+(checked?I('check'):'')+'</div>')+'</button>'}
const foot=(title,fn,left='')=>'<div class="foot">'+left+'<button class="primary" onclick="'+fn+'">'+title+'</button></div>'
const plug=[['text','Legendas','Insira legendas curtas em português e destaque uma palavra por take.'],['mic','Voz brasileira','Narre em português brasileiro, com pausas naturais entre as frases.'],['cut','Cortes rápidos','Corte na ação e alterne planos abertos e fechados.'],['film','B-roll 3D','Intercale planos de detalhe em 3D com a demonstração principal.']]
const titles=['Entre montanhas','Laranja em movimento','Na crista da onda','No ritmo do Milo','Estrada para Amalfi','Essência natural','Depois da meia-noite','Camadas de pistache']
const data=[['Cinemático','Abra com um retrato expressivo. Mostre um detalhe em macro e revele o cenário num plano geral.'],['Produto em foco','Apresente o produto em suspensão, aproxime a câmera da textura e mostre o produto em uso.'],['Esporte & ação','Comece com uma vista aérea, acompanhe a preparação e corte para o ponto de vista do atleta.'],['Personagem 3D','Apresente o personagem, mostre o objeto que provoca a reação e termine com uma expressão de corpo inteiro.'],['Viagem','Mostre o veículo, um detalhe do painel e depois a estrada por cima.'],['Beleza','Mostre a embalagem, destaque a textura e revele os ingredientes.'],['Videoclipe','Apresente o artista, corte para as mãos e revele a plateia.'],['Gastronomia','Abra no prato pronto, revele o preparo e termine com um close do recheio.']]
const defaultFormats=data.map(([name,rule],i)=>({id:'f'+i,name,rule,assets:['a'+i+'.webp',...(i<4?['b'+i+'.webp','b'+(i+4)+'.webp']:['c'+(i-4)+'.webp','c'+i+'.webp'])].map((src,n)=>({src,name:['abertura','detalhe','revelação'][n]+'.webp',type:'image/webp'}))}))
function createClips(assets,dur){return assets.map((a,i)=>({...a,sec:Math.min(a.length||Infinity,dur/assets.length),start:0,caption:''}))}
const dur=v=>v.clips.reduce((s,c)=>s+c.sec,0)
let db,urls={},savedState,tab=0,query='',list=false,searching=false,project='all',sel=[],pl=[],refs=[],ratio='9:16',seconds=15,qty=1,manual={},jobs={},pendingFormat
let state={projects:[{id:'base',name:'Estúdio criativo'}],custom:[],videos:defaultFormats.map((f,i)=>({id:'v'+i,title:titles[i],fmt:f.name,fid:f.id,project:'base',clips:createClips(f.assets,[15,12,18,9,15,12,21,12][i]),ratio:'9:16',saved:i===1||i===4,prompt:titles[i]+'. '+f.rule,plugins:[],refs:[]}))}
function dbOp(op,key,val){return new Promise((ok,no)=>{let tx=db.transaction('data',op==='get'?'readonly':'readwrite'),st=tx.objectStore('data'),r=op==='get'?st.get(key):st.put(val,key);tx.oncomplete=()=>ok(r.result);tx.onabort=()=>no(tx.error);tx.onerror=()=>no(tx.error)})}
function persist(){Nuvem.change();if(db)dbOp('put','state',state).catch(()=>toast('Sem espaço para salvar neste navegador.'));else toast('Alterações disponíveis somente nesta sessão.')}
async function start(){if(window.parent!==window&&location.hash.startsWith('#quadro-'))return board(Number(location.hash.split('-')[1]));try{db=await new Promise((ok,no)=>{let r=indexedDB.open('forma-studio-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>ok(r.result);r.onerror=no});const saved=await dbOp('get','state');state=saved||state;prep();try{await Nuvem.startSync(saved)}catch{toast('Nuvem indisponível. Usando os dados deste navegador.')}let keys=new Set([...state.characters.flatMap(c=>[...(c.refs||[]),...(c.story||[])]),...state.custom.flatMap(f=>f.assets),...state.videos.flatMap(v=>[...v.clips,...(v.refs||[]),...(v.origens||[])])].map(a=>a.key).filter(Boolean));await Promise.all([...keys].map(async k=>{let f=await dbOp('get',k);if(f)urls[k]=URL.createObjectURL(f)}))}catch{toast('Armazenamento local indisponível. Sessão temporária.')}prep()
const preferred=sessionStorage.getItem('rd.project')||localStorage.getItem('forma.project')
if(state.projects.some(p=>p.id===preferred))project=preferred
window.RodUI?.init()
const initial=dinamico?destino():0
if(initial<5)go(initial,{restore:true})
else go(0,{restore:true})
if(dinamico)try{await carregarMarcas();if(window===parent)Automacoes.iniciar()}catch{}
if(window.RodUI?.restore())return
if(initial>=5&&destino()===initial)go(initial)
else if(dinamico&&db&&tab===0&&window===parent&&!Gestao.ativa&&!idea.value.trim())await PedidoGuiado.begin()
}
const formats=()=>libraryFormats().filter(f=>!state.ocultos?.some(o=>o.id===f.id)),fmt=id=>formats().find(f=>f.id===id),vid=id=>state.videos.find(v=>v.id===id),source=a=>a?.src||urls[a?.key],isvid=a=>a?.type.startsWith('video/'),visual=a=>a?.type.match(/^(image|video)\//)
function cover(a){if(a?.poster)return '<span class="cover"><img alt="" src="'+a.poster+'"></span>';return '<span class="cover">'+(source(a)?isvid(a)?'<video playsinline muted preload="metadata" src="'+source(a)+'#t=0.05"></video>':'<img loading="lazy" decoding="async" src="'+source(a)+'" alt="">':I('folder'))+'</span>'}
function shelf(){let name=state.projects.find(p=>p.id===project)?.name
$('shelf').innerHTML='<h2 class="cut">'+(tab===1?'Formatos':tab===2?'Salvos':'Meus vídeos')+'</h2><div class="sp"></div>'+(searching?'<div class="search">'+I('search')+'<input id="search" aria-label="Buscar" placeholder="Buscar..." value="'+esc(query)+'" oninput="query=this.value;renderGrid()">'+btn('x','searching=false;query=String();shelf()','Limpar')+'</div>':Acervo.botao()+btn('search','searching=true;shelf()','Buscar')+(tab===1?(!Gestao.ativa?'':'<button class="plain" onclick="Dae.abrir()">Prompts</button>'+botaoPacotes())+'<button class="primary" id="btnImportar" onclick="escolherOrigemFormato()">'+I('plus')+(dinamico?'Adicionar formato':'Importar pasta')+'</button>':'<button class="filter" aria-label="Projetos" onclick="projects()">'+I('folder')+'<span class="cut">'+esc(name||'Todos os projetos')+'</span>'+I('down')+'</button>')+(tab!==1&&dinamico?'<button class="plain" onclick="Automacoes.abrir()">Automações</button><button class="plain" onclick="alternarLote()">'+(modoLote?'Cancelar':'Selecionar')+'</button>':'')+'<div class="seg">'+['grid','list'].map((i,n)=>btn(i,'list='+!!n+';shelf()',n?'Lista':'Grade','icon '+(list===!!n?'active':''))).join('')+'</div>');renderGrid();if(searching)$('search').focus()}
function fcard(f,picker){let active=picker&&draft.includes(f.id),ex=examples(f.id),a=formatCover(f)||ex[0]?.clips[0]||f.assets.find(visual);return `<article role="button" tabindex="0" class="card ${active?'chosen':''}" onclick="watch('${f.id}',${picker?1:0})">${cover(a)}${picker?"":Acervo.icone(f.id,true)}<div class="info"><b>${esc(f.name)}</b><small>${f.production?f.production.etapas.length+" etapas · "+f.seconds+" s":ex.length?ex.length+' '+(ex.length===1?'prévia':'prévias'):'Ver formato'}</small></div>${picker?btn(active?'check':'plus',"event.stopPropagation();choose('"+f.id+"')",active?'Desmarcar':'Adicionar formato','bookmark'):'<span class="bookmark">'+I('play')+'</span>'}<span class="middle">${I('play')}</span></article>`}
function renderGrid(){let arr=(tab===1?formats():state.videos.filter(v=>(tab!==2||v.saved)&&(project==='all'||v.project===project))).filter(v=>(v.name||v.title+' '+v.fmt).toLowerCase().includes(query.toLowerCase()));$('grid').className=list?'list':''
$('grid').innerHTML=arr.map((v,i)=>tab===1?fcard(v,false):'<article role="button" tabindex="0" class="card '+(escolhidos.has(v.id)?'chosen ':'')+(jobs[v.id]?'pending':'')+'" style="animation-delay:'+Math.min(i*28,180)+'ms" onclick="escolherVideo(\''+v.id+'\')">'+cover(v.clips[0])+Acervo.icone(v.id,false)+'<span class="runtime">'+I('play')+clock(Math.round(dur(v)))+'</span>'+btn('save',"event.stopPropagation();bookmark('"+v.id+"')",v.saved?'Remover dos salvos':'Salvar','bookmark '+(v.saved?'saved':''))+'<div class="info"><b>'+esc(v.title)+'</b><small id="meta'+v.id+'">'+esc(v.fmt)+(v.version?' · V'+v.version:'')+'</small></div><div class="middle" id="job'+v.id+'">'+(jobs[v.id]?'Montando prévia':I('play'))+'</div></article>').join('')||'<div class="empty"><h3>'+(query?'Nenhum resultado':tab===2?'Salve os vídeos que quiser rever.':'Seu primeiro vídeo começa com uma ideia.')+'</h3><p>'+(query?'Tente outro nome.':'Cada vídeo aparece aqui com seus takes e seu prompt.')+'</p><button class="secondary" onclick="go(0)">Ir para o estúdio</button></div>';barraLote();Producao.cartoes()}
document.addEventListener('keydown',e=>{if(e.target.matches('article')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}})
function bookmark(id){let v=vid(id);v.saved=!v.saved;persist();renderGrid();toast(v.saved?'Adicionado a Salvos':'Removido de Salvos')}
function projects(){pop('Projetos',row('grid','Todos os projetos',state.videos.length+' vídeos',"selectProject('all')",project==='all')+state.projects.map(p=>row('folder',p.name,state.videos.filter(v=>v.project===p.id).length+' vídeos',"selectProject('"+p.id+"')",project===p.id)).join('')+foot('Novo projeto','newProject()'))}
function selectProject(id){project=id;localStorage.setItem('forma.project',id);sheet.close();go(tab===2?2:0)}
function newProject(){pop('Novo projeto','<input class="field" id="pname" maxlength="55" placeholder="Nome do projeto">'+foot('Criar projeto','makeProject()'));$('pname').focus()}
function makeProject(){let name=$('pname').value.trim();if(!name)return $('pname').focus();let id=uid();state.projects.unshift({name,id});persist();tab=0;selectProject(id);idea.focus()}
function compose(){
let c=currentChar()
$('tray').innerHTML=sel.map((id,i)=>fmt(id)?.dae||c&&id==='f3'?'':tile(formatCover(fmt(id))||fmt(id).assets.find(visual),fmt(id).name,"sel.splice("+i+",1);compose()","watch('"+id+"',2)",'layers')).join('')+(c?tile(c.refs[0],c.name,'charId=null;compose()',"inspectChar('"+c.id+"')",'face')+c.story.map((a,i)=>tile(a,'Cena '+(i+1),null,"inspectChar('"+c.id+"')",'film')).join(''):'')+refs.map((a,i)=>tile(a,a.name,'refs.splice('+i+',1);compose()','seeRef('+i+')','photo')).join('')+'<button class="addref" onclick="$(&quot;photos&quot;).click()" aria-label="Adicionar imagens ou vídeos">'+I('photo')+'<small>+</small></button>'
$('character').innerHTML=I('face')+'<span class="cut">'+esc(c?c.name:'Personagem')+'</span>'
$('character').classList.toggle('active',!!c)
$('formats').innerHTML=I('layers')+(sel.length===1?'<span class="cut">'+esc(fmt(sel[0]).name)+'</span>':sel.length?sel.length+' formatos':'Formato')+I('down')
$('plugins').innerHTML=I('plugin')+'Plugins'+(pl.length?' · '+pl.length:'')+I('down')
$('formats').title=sel.map(id=>fmt(id)?.name).join(', ');$('formats').classList.toggle('active',!!sel.length);$('plugins').classList.toggle('active',!!pl.length)
$('spec').innerHTML=telaIcone(ratio)+'<span>'+ratio+' · '+seconds+'s'+(qty>1?' · ×'+qty:'')+'</span>'
let n=Math.max(sel.length,1)*qty;$('generate').innerHTML=I('send')+'Gerar vídeo'
$('promptbar').innerHTML=''
Camadas.atualizar()

}
function addMenu(){pop('Adicionar',row('copy','Criar variações','Reutilize a ideia ou o texto em outros perfis.','sheet.close();Variacoes.doEstudio()')+row('photo','Fotos e vídeos','Anexe várias referências de uma vez.',"sheet.close();$('photos').click()")+row('face','Personagem e storyboard','Guarde a aparência e as cenas do personagem.','people()')+row('layers','Escolher formatos','Assista aos vídeos antes de escolher.','pick()')+row('upload','Outros arquivos','Roteiros, documentos e áudios.',"sheet.close();$('files').click()")+row('plugin','Plugins e conexões','Combine recursos ou prepare um novo plugin.','openPlugins()'))}
let draft=[]
function pick(reset=true){if(reset)draft=[...sel];pop('Escolher formatos','<p>Toque na capa para assistir ou use + para escolher.</p><div class="samples">'+formats().map(f=>fcard(f,true)).join('')+'</div>'+foot(draft.length?'Usar '+draft.length+(draft.length===1?' formato':' formatos'):'Automático','if(draft.length===1&&sel[0]!==draft[0])applyFormat(draft[0]);sel=[...draft];compose();sheet.close()', Gestao.ativa?'<button class="plain" onclick="importFolder()">'+I('folder')+'Importar pasta</button>':''))}
function toggle(arr,x){if(arr.includes(x))arr.splice(arr.indexOf(x),1);else arr.push(x)}
function choose(id){let y=sheet.scrollTop;if(id==='mascote'||fmt(id)?.dae)draft=draft.includes(id)?[]:[id];else{draft=draft.filter(k=>!fmt(k)?.dae&&k!=="mascote");toggle(draft,id)}pick(false);sheet.scrollTop=y}
function openPlugins(reset=true){if(reset)draft=[...pl];pop('Plugins','<p>Adicione recursos à criação ou configure um plugin local.</p>'+plug.map(([ic,n,r],i)=>row(ic,n,r,'toggle(draft,'+i+');openPlugins(false)',draft.includes(i))).join('')+foot('Aplicar','pl=[...draft];compose();sheet.close()',`<button class="plain" onclick="connections()">${I('link')}Conexões</button><button class="plain" onclick="newPlugin()">+ Plugin</button>`))}
let opts
function telaIcone(v){
  const [w,h]={'9:16':[12,20],'1:1':[17,17],'16:9':[21,13]}[v]||[17,17]
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><rect x="'+((24-w)/2)+'" y="'+((24-h)/2)+'" width="'+w+'" height="'+h+'" rx="2.4"/>'+(v==='9:16'?'<path d="M10 19h4"/>':v==='16:9'?'<path d="M8 21h8"/>':'')+'</svg>'
}
function settings(reset=true){
 if(reset)opts=[ratio,seconds,1]
 const telas=['9:16','1:1','16:9'].map((v,i)=>'<button class="telaOpcao" aria-pressed="'+(v===opts[0])+'" onclick="opts[0]=this.value;settings(false)" value="'+v+'">'+telaIcone(v)+'<b>'+['Celular','Quadrado','Horizontal'][i]+'</b><small>'+v+'</small></button>').join('')
 const tempos=[6,9,15,20,30,60].map(v=>'<button class="chip '+(opts[1]===v?'active':'')+'" onclick="opts[1]='+v+';settings(false)">'+v+' s</button>').join('')
 pop('Configurar vídeo','<label>Proporção</label><div class="telasVideo">'+telas+'</div>'+(Camadas.editando()?'':'<label>Duração</label><div class="opts">'+tempos+'</div>')+foot('Aplicar','[ratio,seconds,qty]=opts;compose();sheet.close()'))
}
function importFolder(){sheet.close();$('folder').click()}
async function asset(file){let key=uid(),a={key,name:file.name,type:file.type,path:file.webkitRelativePath||file.name};if(!a.type&&/\.mp4$/i.test(a.name))a.type='video/mp4';urls[key]=URL.createObjectURL(file)
if(isvid(a))await new Promise(ok=>{let m=document.createElement('video');m.preload='metadata';m.onloadedmetadata=()=>{if(isFinite(m.duration)&&m.duration>0)a.length=m.duration;ok()};m.onerror=ok;m.src=urls[key];setTimeout(ok,2400)})
if(db)await dbOp('put',key,file);return a}
async function upload(files,asFolder=false){if(!files.length)return;toast('Lendo arquivos locais…')
if(asFolder){
 const manifestos=files.filter(f=>f.name==='formato.json')
 if(manifestos.length>1)return toast('Selecione apenas uma pasta de formato por vez.')
 if(manifestos.length===1){
   try{await importPackage(files,manifestos[0])}catch(e){toast(e.message || 'Confira o pacote de formato.')}
   return
 }
}
try{let assets=[];for(let f of files)assets.push(await asset(f))
if(asFolder){let name=files[0].webkitRelativePath?.split('/')[0]||'Novo formato',ruleFile=files.find(f=>/^(prompt|instructions|instruções|instrucoes|skill)\.(txt|md)$/i.test(f.name)),rule=ruleFile?(await ruleFile.slice(0,16000).text()).trim():'Use os arquivos desta pasta como referência de estilo, sequência e ritmo.'
assets.sort((a,b)=>Number(/^(preview|capa|previa|prévia)\./i.test(b.name))-Number(/^(preview|capa|previa|prévia)\./i.test(a.name)))
pendingFormat={name,id:uid(),rule,assets};details()}else{refs.push(...assets);compose();toast(assets.length+' arquivo(s) adicionado(s)')}}catch{toast('Não foi possível guardar os arquivos. Confira o espaço local.')}}
for(let k of ['folder','files','photos'])$(k).onchange=e=>{let files=Array.from(e.target.files);e.target.value='';upload(files,k==='folder')}
$('composer').ondragover=e=>{e.preventDefault();$('composer').classList.add('drag')};$('composer').ondragleave=()=>$('composer').classList.remove('drag')
$('composer').ondrop=e=>{e.preventDefault();$('composer').classList.remove('drag');let entry=e.dataTransfer.items[0]?.webkitGetAsEntry?.();if(entry?.isDirectory)return pop('Importar formato','<p>Selecione a pasta para ler os arquivos e a prévia.</p>'+foot('Selecionar pasta','importFolder()'));upload(Array.from(e.dataTransfer.files))}
function preview(a){return '<div class="sample">'+(isvid(a)?'<video playsinline controls muted src="'+source(a)+'"></video>':a?cover(a):'Pasta sem imagem ou vídeo')+'</div>'}
function details(id){if(id)return watch(id,0);let f=id?fmt(id):pendingFormat,canEdit=!id||state.custom.includes(f),media=f.assets.find(visual)
pop(id?f.name:'Importar formato',preview(media)+(canEdit?'<label>Nome do formato<input class="field" maxlength="60" id="fname" value="'+esc(f.name)+'"></label>':'')+'<details><summary>Instruções avançadas</summary><label>Instruções do formato<textarea id="rule" class="field" rows="4" '+(canEdit?'':'readonly')+'>'+esc(f.rule)+'</textarea></label></details><details><summary>'+f.assets.length+' arquivos vinculados</summary><div class="files">'+f.assets.map(a=>esc(a.path||a.name)).join('<br>')+'</div></details>'+foot(id?'Usar formato':'Salvar e usar',"useFormat('"+(id||'')+"')"))}
function useFormat(id){PedidoGuiado.editor();let f=id?fmt(id):pendingFormat;if($('fname')){f.name=$('fname').value.trim()||f.name;f.rule=$('rule').value.trim()||f.rule;if(!id)state.custom.unshift(f);persist()}if(!sel.includes(f.id))sel.push(f.id);sheet.close();go(0);idea.focus()}
function automatic(){if(charId)return fmt('f3');let s=idea.value.toLowerCase();return fmt('f'+(/tênis|produto|sapato/.test(s)?1:/surf|esporte/.test(s)?2:/3d|personagem|infantil/.test(s)?3:/carro|viagem/.test(s)?4:/beleza|pele/.test(s)?5:/música|dj/.test(s)?6:/comida|pão|receita/.test(s)?7:0))}
const chosen=()=>Camadas.selecionados()
function promptFor(f){return Camadas.montar(Camadas.compor(f))}
function review(){Camadas.revisar()}
async function copyText(t){try{await navigator.clipboard.writeText(t);toast('Prompt copiado')}catch{let a=document.createElement('textarea');a.value=t;(sheet.open?sheet:ed).append(a);a.select();document.execCommand('copy');a.remove();toast('Prompt selecionado para cópia')}}
let rec
function dictate(){if(rec)return rec.stop();let API=window.SpeechRecognition||window.webkitSpeechRecognition;if(!API)return toast('Use o microfone do teclado para ditar.');rec=new API();rec.lang='pt-BR';rec.onresult=e=>{idea.value=(idea.value+' '+e.results[0][0].transcript).trim();resize()};rec.onend=()=>{rec=null;$('mic').classList.remove('on')};rec.onerror=()=>toast('Ditado indisponível. Tente o microfone do teclado.');rec.start();$('mic').classList.add('on')}
function resize(){idea.style.height='auto';idea.style.height=idea.scrollHeight+'px'}
idea.oninput=()=>Camadas.entrada();idea.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();Producao.gerar($('generate'))}}
function createVideos(){
if(!idea.value.trim()&&!refs.length&&!sel.length&&!charId)return pop('Comece com uma ideia','<p>Escreva, anexe um vídeo ou experimente este exemplo.</p>'+row('home','Um tênis que atravessa uma nuvem de areia','Produto em foco · 9:16 · 15 s',"example()")+foot('Escrever ideia','sheet.close();idea.focus()'))
let ids=[];for(let f of chosen())for(let j=0;j<qty;j++){let c=currentChar(),media=[...(c?.story.filter(visual)||[]),...refs.filter(visual)];if(!media.length&&c)media=c.refs.filter(visual);if(!media.length)media=takeMedia(f);if(!media.length)media=defaultFormats[0].assets;media=[...media.slice(j%media.length),...media.slice(0,j%media.length)]
let v={id:uid(),charId,title:(idea.value.trim()||c?.name||refs[0]?.name||f.name).slice(0,75)+(qty>1?' · '+(j+1):''),fmt:f.name,fid:f.id,project:project==='all'?'base':project,clips:charId==='pip'&&f.id==='f3'&&!refs.some(visual)&&seconds===6?pipClips():createClips(media,seconds),ratio,saved:false,prompt:promptFor(f),plugins:[...pl],refs:[...refs],idea:idea.value}
state.videos.unshift(v);jobs[v.id]=true;ids.push(v.id)}
persist();query='';searching=false;shelf();$('shelf').scrollIntoView({behavior:'smooth',block:'start'});toast('Prévia local com as mídias disponíveis · IA simulada')
let n=0;let handle=setInterval(()=>{n+=4;for(let id of ids){let a=$('job'+id);if(a)a.innerHTML=['Lendo prompt','Organizando takes','Montando prévia'][Math.min(2,Math.floor(n/34))]+' · '+n+'%<progress value="'+n+'" max="100"></progress>'}if(n>=100){clearInterval(handle);ids.forEach(id=>delete jobs[id]);renderGrid()}},140)}
function example(){sheet.close();idea.value='Um tênis que atravessa uma nuvem de areia';sel=['f1'];charId=null;ratio='9:16';seconds=15;compose();watch('f1',2)}
function guide(){if(!Gestao.ativa)return pop('Da ideia ao vídeo','<p>Escolha um formato e uma voz. Escreva seu pedido e clique em Gerar vídeo.</p><p>Em Meus vídeos, abra o cartão para acompanhar as cenas. O percentual indica as etapas concluídas.</p><p>Para criar até dez vídeos, separe os pedidos com --- em uma linha.</p>'+foot('Entendi','sheet.close()'));pop('Da ideia ao vídeo',row('copy','Pedir formato a outro chat','Copie o pedido para receber um ZIP com o vídeo, a capa e as regras.','requestFormat()')+[['plus','Monte o pedido','Escreva ou dite uma ideia. Use + várias vezes para anexar vídeos, imagens e outros arquivos.'],['folder','Transforme uma pasta em formato','Abra Iniciar.cmd e coloque o ZIP na pasta formatos. O cartão aparece sozinho. Use Pacotes para ocultar ou reativar. Importar pasta serve para pastas antigas apenas neste navegador.'],['plugin','Escolha pelas prévias','Abra a capa para ver exemplos. Use + para combinar formatos. Adicione um personagem e seu storyboard à ideia.'],['grid','Compare os vídeos','Cada cartão representa um vídeo inteiro. Use o marcador para guardá-lo em Salvos.'],['cut','Edite um take','Abra o cartão, selecione uma cena e corte, troque o arquivo ou adicione texto. Salvar versão mantém o original.']].map(([i,a,b])=>'<div class="guide">'+I(i)+'<div><h3>'+a+'</h3><p>'+b+'</p></div></div>').join('')+'<div class="summary"><p>Gerar vídeo permite escolher a conta e revisar antes de enviar. A produção acontece no PC. As prévias locais e os plugins de terceiros continuam separados. Em Variações, revise um item para gerar só aquele vídeo.</p></div>'+foot('Usar exemplo de 15 s','sheet.close();go(0);Producao.preencher()', '<a class="flow-link" href="fluxo.html">Mapa das telas</a>'))}
let work,at,idx,playing,base,raf,undo,dirty,muted
function openVideo(id){
if(jobs[id])return toast('A prévia ainda está sendo montada.')
work=structuredClone(vid(id));at=idx=0;playing=dirty=false;muted=!id.startsWith("prod-")&&!id.startsWith('local-');undo=[]
clearToast();ed.innerHTML='<div class="edhead flex">'+btn('x','closeEd()','Fechar')+'<h2 class="cut">'+esc(work.title)+'</h2><div class="sp"></div>'+btn('doc','showPrompt()','Ver pedido')+btn('trash','Acervo.excluir(work.id,false)','Excluir vídeo')+btn('undo','backEdit()','Desfazer')+'<button class="secondary" id="mark" onclick="markVideo()"></button><button class="primary" id="saveVer" onclick="saveVersion()">Salvar versão</button></div><div class="studio"><div class="stage"><div id="screen"></div><div class="flex scrub">'+btn('play','playPause()','Reproduzir ou pausar','icon player')+'<span id="time"></span><input type="range" min="0" step="0.01" id="seek" aria-label="Posição" oninput="seekTo(+this.value)">'+btn('mute','audioToggle()','Alternar som','icon audio')+'</div></div><div class="timeline"><div class="line"><h3 id="pos"></h3><button class="plain" onclick="reuse()">'+I('copy')+'Reutilizar</button></div><div id="strip"></div><div class="actions">'+[['cut','Dividir','split()'],['edit','Ajustar','adjust()'],['upload','Trocar',"$(&quot;swap&quot;).click()"],['copy','Duplicar','duplicate()'],['trash','Excluir','removeClip()']].map(([i,t,f])=>'<button onclick="'+f+'">'+I(i)+t+'</button>').join('')+'</div><div class="chat"><label for="instruction" id="scope"></label><textarea id="instruction" rows="2" placeholder="O que você quer alterar?"></textarea><div class="flex">'+btn('plus','adjust()','Ajustar take')+'<button class="plain" onclick="commands()">Exemplos</button><div class="sp"></div>'+btn('send','instruct()','Aplicar pedido','round send')+'</div></div><p class="demo">Prévia local · '+esc(work.fmt)+' · '+work.ratio+'</p></div></div>'
if(dinamico&&typeof Elenco!=='undefined'&&work.clips.every(isvid)){
 const head=ed.querySelector('.edhead')
 const edit=document.createElement('button');edit.className='secondary';edit.textContent='Estilo e exportação'
 edit.onclick=()=>{stop();Elenco.doEditor(work,dirty)};head.append(edit)
 if(id.startsWith('local-')){const a=document.createElement('a');a.download='Rodolfi.mp4';a.href=work.clips[0].src;a.textContent='Baixar';a.className='secondary';head.append(a)}
}
if(dinamico){
 const head=ed.querySelector('.edhead')
 const actions=document.createElement('div')
 actions.className='videoActions'
 const first=head.querySelector('#mark')
 if(first){let n=first;while(n){const next=n.nextSibling;actions.append(n);n=next}}
 head.append(actions)
 const autom=document.createElement('button')
 autom.textContent='Automações';autom.className='secondary'
 autom.onclick=()=>{stop();Automacoes.abrir(work)}
 actions.append(autom)
}
if(dinamico&&disponivel(work)){
 for(const [area,label] of [[5,'Agendar'],[6,'Criar anúncio']]){
  const button=document.createElement('button')
  button.className='secondary';button.textContent=label
  button.onclick=()=>distribuir(area,[id]);ed.querySelector('.videoActions').append(button)
 }
}
if(/^prod-[a-f0-9]{32}$/.test(id)){let acesso=document.createElement('button');acesso.className='secondary';acesso.textContent='Ver produção';acesso.onclick=()=>Producao.detalhe(id.slice(5));ed.querySelector('.videoActions').append(acesso)}
if(id==='pip-demo'||/^prod-[a-f0-9]{32}$/.test(id)){let dl=document.createElement('a');dl.href=id==='pip-demo'?'Pip.mp4':'/resultado/'+id.slice(5)+'.mp4';dl.download=id==='pip-demo'?'Pip.mp4':'Rodolfi.mp4';dl.className='flow-link';dl.textContent='Baixar MP4 original';ed.querySelector('.demo').replaceChildren(dl)}
ed.showModal();ed.querySelector('.audio').innerHTML=I(muted?'mute':'sound');$('instruction').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();instruct()}};draw()}
function markVideo(){bookmark(work.id);work.saved=vid(work.id).saved;updateMark()}
function updateMark(){$('mark').innerHTML=I('save')+'<span>'+(work.saved?'Salvo':'Salvar')+'</span>';$('mark').classList.toggle('saved',work.saved);$('mark').ariaLabel=work.saved?'Remover dos salvos':'Salvar'}
function stop(){cancelAnimationFrame(raf);playing=false;ed.querySelector('video.current')?.pause();let b=ed.querySelector('.player');if(b)b.innerHTML=I('play')}
function closeEd(){stop();if(!dirty)return ed.close();pop('Guardar as alterações?','<p>Salve uma nova versão para manter o vídeo original.</p>'+foot('Salvar versão','sheet.close();saveVersion()','<button class="plain" onclick="sheet.close();ed.close()">Descartar</button>'))}
ed.oncancel=e=>{e.preventDefault();closeEd()};ed.onclick=e=>{if(e.target===ed){let r=ed.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeEd()}};ed.onclose=()=>{stop();clearToast();ed.innerHTML=''}
function saveVersion(){stop();if(!dirty){if(!work.saved)markVideo();return ed.close()}let root=work.root||work.id;let v={...work,root,id:uid(),saved:true,version:1+state.videos.filter(x=>x.id===root||x.root===root).length};state.videos.unshift(v);persist();ed.close();query='';searching=false;shelf();setTimeout(()=>toast('Versão '+v.version+' salva. Original preservado.'),80)}
function showPrompt(){stop();pop('Seu pedido','<p>'+esc(work.fmt)+' · '+work.ratio+' · '+Math.round(dur(work))+' s</p><textarea readonly id="savedprompt" class="field" rows="10">'+esc(work.idea||work.title)+'</textarea>'+foot('Copiar pedido',"copyText(work.idea||work.title)",'<button class="plain" onclick="reuse()">Reutilizar</button>'))}
function reuse(){Camadas.aplicar(work)}
const offset=i=>work.clips.slice(0,i).reduce((s,c)=>s+c.sec,0),clip=()=>work.clips[idx]
function draw(){stop();updateMark();$('saveVer').hidden=!dirty;ed.querySelector('[title="Desfazer"]').disabled=!undo.length
$('strip').innerHTML=work.clips.map((c,i)=>'<button draggable="true" class="tile" ondragstart="event.dataTransfer.setData(\'text/plain\','+i+')" ondragover="event.preventDefault()" ondrop="dropClip(event,'+i+')" onclick="jump('+i+')">'+cover(c)+'<small>'+String(i+1).padStart(2,'0')+'</small><span>'+Number(c.sec.toFixed(1))+'s</span></button>').join('')
$('seek').max=dur(work);at=offset(idx);showFrame();progress()}
function showFrame(){ed.querySelector('video.current')?.pause();let c=clip(),r=work.ratio.replace(':','/');$('screen').style.aspectRatio=r;$('screen').style.setProperty('--ratio',evalRatio(work.ratio))
$('screen').innerHTML=(isvid(c)?'<video class="current" playsinline '+(muted?'muted':'')+' src="'+source(c)+'"></video>':'<img alt="" src="'+source(c)+'">')+'<span>'+esc(c.caption)+'</span>';let m=ed.querySelector('.current');if(m){m.currentTime=c.start+Math.max(0,at-offset(idx));m.muted=muted;if(playing)m.play().catch(()=>{})}
$('pos').textContent='Take '+(idx+1)+' de '+work.clips.length;$('scope').textContent='Editar take '+(idx+1);let tiles=[...$('strip').children];tiles.forEach((el,i)=>el.classList.toggle('selected',i===idx));let t=tiles[idx];$('strip').scrollLeft=t.offsetLeft-$('strip').offsetLeft-20;ed.querySelector('.audio').disabled=!work.clips.some(isvid)}
function evalRatio(r){let [x,y]=r.split(':').map(Number);return x/y}
function progress(){$('seek').value=at;$('time').textContent=clock(at)+' / '+clock(Math.round(dur(work)));$('seek').style.setProperty('--pos',at/dur(work)*100+'%')}
function jump(i){stop();idx=i;at=offset(i);showFrame();progress()}
function seekTo(t){stop();at=t;let i=0;while(i<work.clips.length-1&&offset(i+1)<=t)i++;if(i!==idx){idx=i;showFrame()}let m=ed.querySelector('.current');if(m)m.currentTime=clip().start+at-offset(idx);progress()}
function playPause(){if(playing)return stop();if(at>=dur(work)-.01)jump(0);playing=true;base=performance.now()-at*1000;ed.querySelector('.player').innerHTML=I('pause');ed.querySelector('.current')?.play().catch(()=>{});tick()}
function tick(){if(!playing)return;at=Math.min(dur(work),(performance.now()-base)/1000);if(at>=offset(idx+1)&&idx<work.clips.length-1){idx++;showFrame()}progress();if(at>=dur(work))stop();else raf=requestAnimationFrame(tick)}
function audioToggle(){muted=!muted;let m=ed.querySelector('.current');if(m)m.muted=muted;ed.querySelector('.audio').innerHTML=I(muted?'mute':'sound')}
function remember(){stop();undo.push([structuredClone(work.clips),idx,work.prompt]);dirty=true}
function backEdit(){if(!undo.length)return;[work.clips,idx,work.prompt]=undo.pop();dirty=undo.length>0;draw()}
function split(){let t=at-offset(idx),c=clip();if(c.sec<.4)return toast('Take muito curto para dividir.');if(t<.2||t>c.sec-.2)t=c.sec/2;remember();work.clips.splice(idx+1,0,{...c,start:c.start+t,sec:c.sec-t});c.sec=t;idx++;draw();toast('Take dividido em '+t.toFixed(1)+' s')}
function duplicate(){remember();work.clips.splice(idx+1,0,{...clip()});idx++;draw()}
function removeClip(){if(work.clips.length===1)return toast('Mantenha ao menos um take.');remember();work.clips.splice(idx,1);idx=Math.min(idx,work.clips.length-1);draw()}
function dropClip(e,to){e.preventDefault();let t=e.dataTransfer.getData('text/plain');if(!/^\d+$/.test(t)||!work.clips[+t]||+t===to)return;remember();work.clips.splice(to,0,work.clips.splice(+t,1)[0]);idx=to;draw()}
$('swap').onchange=async e=>{let f=e.target.files[0];if(!f)return;e.target.value='';let w=work,i=idx;stop();try{let a=await asset(f);if(!ed.open||work!==w||!visual(a))return;remember();idx=i;work.clips[i]={...a,sec:Math.min(clip().sec,a.length||Infinity),start:0,caption:clip().caption};draw()}catch{toast('Arquivo indisponível.')}}
function adjust(){stop();let c=clip();pop('Ajustar take '+(idx+1),'<label>Texto na tela<input id="caption" class="field" maxlength="140" value="'+esc(c.caption)+'" placeholder="Adicionar legenda"></label>'+(isvid(c)?'<label>Início no arquivo (s)<input type="number" step=".1" min="0" id="ini" class="field" value="'+c.start.toFixed(2)+'"></label>':'')+'<label>Duração (s)<input type="number" min=".1" step=".1" class="field" id="secs" value="'+c.sec.toFixed(2)+'"></label><label>Posição na sequência<select class="field" id="seq">'+work.clips.map((_,i)=>'<option value="'+i+'" '+(i===idx?'selected':'')+'>Take '+(i+1)+'</option>').join('')+'</select></label>'+foot('Aplicar','updateClip()'))}
function updateClip(){let start=Number($('ini')?.value||0),s=+$('secs').value,n=+$('seq').value;if(start<0||s<.1||s>600||s+start>(clip().length||Infinity)+.01)return toast('Confira a duração e os limites do arquivo.');remember();Object.assign(clip(),{start,sec:s,caption:$('caption').value});work.clips.splice(n,0,work.clips.splice(idx,1)[0]);idx=n;sheet.close();draw()}
function commands(){stop();pop('Pedidos para o take '+(idx+1),'<p>Estes comandos funcionam localmente. Outros pedidos ficam no prompt da versão.</p>'+['Encurtar para 2 segundos','Adicionar legenda: Conheça a novidade','Duplicar take','Trocar vídeo'].map((a,i)=>row(['cut','text','copy','upload'][i],a,'',"sheet.close();$('instruction').value='"+a+"';instruct()")).join(''))}
function instruct(){let box=$('instruction'),t=box.value.trim();if(!t)return commands();let len=t.match(/(\d+(?:[.,]\d+)?)\s*s/i),cap=t.match(/(?:texto|legenda)\s*[:=]?\s*(.+)/i);if(/^(trocar|substituir)/i.test(t)){$('swap').click()}else if(/^duplic/i.test(t))duplicate();else if(/^divid/i.test(t))split();else if(cap){remember();clip().caption=cap[1].slice(0,140);draw()}else if(len){let s=parseFloat(len[1].replace(',','.'));if(s<.1||s>600||s+clip().start>(clip().length||Infinity))return toast('Duração fora dos limites deste take.');remember();clip().sec=s;draw()}else{remember();work.prompt+='\nTake '+(idx+1)+': '+t;draw();toast('Pedido registrado no prompt. Renderização por IA simulada.')}box.value=''}
let charId=null,person=null,autoNext,playingExample,examplesNow=[],frameTimer,exIdx=0
const pipArt=['022','050','107'].map((k,i)=>({type:'image/webp',src:'pip-'+k+'.webp',name:['Apresentação','Fones em detalhe','Aceno'][i]+'.webp'}))
function pipClips(){return [0,44,84].map((n,i)=>({type:'video/mp4',src:'Pip.mp4',poster:pipArt[i].src,name:'Pip.mp4',sec:([44,84,144][i]-n)/24,start:n/24,length:6,caption:''}))}
function prep(){state.lixeira??=[];state.ocultos??=[];
state.characters??=[]
if(!state.characters.find(c=>c.id==='pip'))state.characters.push({id:'pip',name:'Pip',refs:[pipArt[0]],story:pipArt},{id:'milo',name:'Milo',refs:[defaultFormats[3].assets[0]],story:defaultFormats[3].assets})
state.localPlugins??=[]
plug.splice(4,Infinity,...state.localPlugins)
if(!Acervo.excluido('pip-demo')&&!state.videos.some(v=>v.id==='pip-demo'))state.videos.unshift({id:'pip-demo',title:'Pip em cena',fmt:'Personagem 3D',fid:'f3',project:'base',clips:pipClips(),ratio:'9:16',saved:false,prompt:'Apresente o Pip, aproxime dos fones e termine com um aceno.',plugins:[],charId:'pip',refs:[],idea:'Pip flutua, mostra os fones e acena para a câmera.'})
applyColor(state.color||'red')
}
const currentChar=()=>state.characters?.find(c=>c.id===charId)
function tile(a,label,remove,show,icon){return `<div class="attach"><button title="${esc(label)}" aria-label="${esc(label)}" onclick="${show}">${visual(a)?cover(a):I('doc')}<span>${I(icon)}</span></button>${remove?btn('x',remove,'Remover','del'):''}</div>`}
function seeRef(i){let a=refs[i];pop(a.name,visual(a)?preview(a):'<p>Arquivo anexado ao pedido.</p>')}
function examples(id){
 let f=fmt(id),all=state.videos.filter(v=>v.fid===id&&!jobs[v.id])
 if(id==='f3')all.sort((x,y)=>Number(y.id==='pip-demo')-Number(x.id==='pip-demo'))
 let extras=f.assets.filter(isvid).map(a=>({title:f.rev?f.name+" · Exemplo":a.name,clips:createClips([a],a.length||15)}))
 if(!extras.length&&!all.length&&f.assets.some(visual))extras.push({title:f.name,clips:createClips(f.assets.filter(visual),9)})
 return f.rev?[...extras,...all]:[...all,...extras]
}
function watch(id,mode){
 if(!fmt(id))return toast('Formato indisponível.')
 let f=fmt(id),used=(mode===1?draft:sel).includes(id)
 examplesNow=examples(id)
 pop(f.name,'<div data-pacote="'+id+'" id="demoArea"></div><div class="sampleList" id="choices"></div>'+formatNotes(f)+foot(mode===1&&used?'Remover seleção':mode===2?'Voltar à criação':'Usar formato',"fromExample('"+id+"',"+mode+")",mode===1?'<button class="plain" onclick="pick(false)">Outros formatos</button>':''))
 if(examplesNow.length)playExample(0);else $('demoArea').innerHTML='<p>Este formato ainda não tem vídeos. Crie a primeira prévia com suas imagens.</p>'
}
function fromExample(id,mode){PedidoGuiado.editor();if(!fmt(id))return toast('Formato indisponível.');if(mode===1&&fmt(id).dae){sel=draft.includes(id)?[]:[id];if(sel.length)applyFormat(id);sheet.close();compose();return}if(mode===1){choose(id);return}if(!sel.includes(id)){sel=[id];applyFormat(id)}sheet.close();if(tab!==0)go(0);else compose()}
function playExample(i){
 clearTimeout(autoNext);exIdx=i
 let v=examplesNow[i],a=v.clips[0],full=v.id==='pip-demo'||(!v.id&&isvid(a))
 $('choices').innerHTML=examplesNow.map((x,n)=>`<button onclick="playExample(${n})" class="exampleItem ${n===i?'now':''}"><i>${cover(x.clips[0])}</i><span class="cut">${esc(x.title)}</span></button>`).join('')
 $('demoArea').innerHTML=`<div class="demoScreen" id="demoScreen"></div><div class="line nowline"><h3 class="cut">${esc(v.title)}</h3>${full&&v.id==='pip-demo'?'<a download="Pip.mp4" href="Pip.mp4">Baixar MP4</a>':full?'':`<button class="plain" id="pauseDemo" onclick="toggleDemo()">${I('pause')} Pausar</button>`}</div>`
 if(full){$('demoScreen').innerHTML='<video muted controls autoplay loop playsinline src="'+source(a)+'"></video>';return}
 playingExample=true;drawDemo(0)
}
function drawDemo(n){
 if(!sheet.open||!$('demoScreen'))return
 frameTimer=n
 let v=examplesNow[exIdx],a=v.clips[n],area=$('demoScreen')
 area.innerHTML=(isvid(a)?'<video muted playsinline autoplay src="'+source(a)+'#t='+a.start+'"></video>':'<img alt="" src="'+source(a)+'">')+'<b>'+esc(a.caption)+'</b><div class="demoDots">'+v.clips.map((c,i)=>'<button aria-label="Take '+(i+1)+'" class="'+(i===n?'lit':'')+'" onclick="jumpDemo('+i+')"></button>').join('')+'</div><small>Prévia · '+(n+1)+' / '+v.clips.length+'</small>'
 if(playingExample)autoNext=setTimeout(()=>drawDemo((n+1)%v.clips.length),isvid(a)?1000*a.sec:Math.min(2400,a.sec*1000))
}
function jumpDemo(i){clearTimeout(autoNext);playingExample=true;drawDemo(i);$('pauseDemo').innerHTML=I('pause')+' Pausar'}
function toggleDemo(){if(playingExample){clearTimeout(autoNext);playingExample=false;$('demoScreen').querySelector('video')?.pause();$('pauseDemo').innerHTML=I('play')+' Reproduzir'}else jumpDemo(frameTimer)}
function people(){
 const temElenco=dinamico&&typeof Elenco!=='undefined'
 pop('Personagens',(temElenco?Elenco.inicio():'')+'<div class="people">'+state.characters.map(c=>`<button class="person ${c.id===charId?'now':''}" onclick="inspectChar('${c.id}')"><span>${cover(c.refs[0])}</span><b class="cut">${esc(c.name)}</b><small>${c.ator?'Gerar take':c.story.length+' cenas'}</small></button>`).join('')+'</div>'+foot(temElenco?'Concluir':'+ Novo personagem',temElenco?'sheet.close()':'makeChar()',charId?'<button class="plain" onclick="charId=null;compose();sheet.close()">Remover da ideia</button>':''))
}
function inspectChar(id){if(dinamico&&typeof Elenco!=='undefined'&&state.characters.find(c=>c.id===id)?.ator)return Elenco.perfil(id);person=structuredClone(state.characters.find(c=>c.id===id));drawPerson()}
function makeChar(){person={id:uid(),name:'',refs:[],story:[]};drawPerson()}
function drawPerson(){
 let known=state.characters.find(c=>c.id===person.id)
 pop(known?person.name:'Novo personagem',`<label>Nome<input class="field" maxlength="45" id="charName" oninput="person.name=this.value" placeholder="Nome do personagem" value="${esc(person.name)}"></label><h3>Referências do personagem</h3><p>Adicione o rosto, as roupas ou a folha de poses.</p>${uploadStrip('refs','charFiles')}<h3>Storyboard</h3><p>Adicione imagens ou vídeos na ordem das cenas, ou anexe um PDF.</p>${uploadStrip('story','storyFiles')}<div class="foot"><button class="plain" onclick="people()">Biblioteca</button><button class="primary" onclick="useChar()">${known?'Usar personagem':'Salvar e usar'}</button></div>`)
}
function uploadStrip(key,input){return '<div class="attachments">'+person[key].map((a,i)=>tile(a,a.name,"person."+key+".splice("+i+",1);drawPerson()","charAsset('"+key+"',"+i+")",key==='story'?'film':'face')).join('')+`<button class="addref" aria-label="Adicionar ${key==='story'?'storyboard':'personagem'}" onclick="$('${input}').click()">${I('plus')}</button></div>`}
function charAsset(key,i){let a=person[key][i];pop(a.name,(visual(a)?preview(a):'<p>Documento do storyboard</p>')+foot('Voltar','drawPerson()',i?'<button class="plain" onclick="person.'+key+'.unshift(...person.'+key+'.splice('+i+',1));drawPerson()">Mover para o início</button>':''))}
for(let [id,k] of [['charFiles','refs'],['storyFiles','story']])$(id).onchange=async e=>{let files=Array.from(e.target.files),p=person;e.target.value='';try{for(let f of files)p[k].push(await asset(f));if(p===person&&sheet.open&&$('charName'))drawPerson()}catch{toast('Falha ao guardar referências. Confira o espaço do navegador.')}}
function useChar(){
 if(!person.name.trim())return $('charName').focus()
 if(!person.refs.length)return toast('Adicione uma imagem ou vídeo do personagem.')
 let i=state.characters.findIndex(c=>c.id===person.id)
 if(i>=0&&['pip','milo'].includes(person.id)&&JSON.stringify(person)!==JSON.stringify(state.characters[i])){person.id=uid();i=-1}
 if(i>=0)state.characters[i]=person;else state.characters.unshift(person)
 charId=person.id;persist();if(!sel.length)sel=['f3'];if(charId==='pip'&&sel.includes('f3'))seconds=6
 sheet.close();PedidoGuiado.editor();go(0);toast('Personagem vinculado à ideia')
}
const palettes=[['red','Coral metálico','#ff685f'],['blue','Azul-claro','#93d8ff'],['green','Verde original','#cefa69']]
function applyColor(key){document.documentElement.dataset.color=key}
function colorSelect(i){state.color=palettes[i][0];applyColor(state.color);persist();themes()}
function themes(){pop('Cor do estúdio',palettes.map(([id,n,col],i)=>`<button class="row" onclick="colorSelect(${i})"><i class="swatch" style="background:${col}"></i><span>${n}</span>${(state.color||'red')===id?I('check'):''}</button>`).join('')+foot('Concluir','sheet.close()'))}
function connections(){Producao.conexoes()}
function newPlugin(i=null,service=null){pop(i?'Editar plugin':'Criar plugin local',`<label>Nome<input id="pTitle" class="field" value="${esc(i?plug[i][1]:'')}" placeholder="Ex. Abertura com avatar" maxlength="48"></label><label>Instruções<textarea id="pRule" class="field" rows="5" placeholder="Ex. Use o personagem na abertura e no último take.">${esc(i?plug[i][2]:'')}</textarea></label><p>Estas instruções serão incluídas nos pedidos em que você ativar o plugin.</p>`+foot('Salvar e usar','savePlugin('+i+')'))}
function savePlugin(i){let n=$('pTitle').value.trim(),r=$('pRule').value.trim();if(!n||!r)return toast('Preencha o nome e as instruções.');let a=['plugin',n,r];i??=plug.length;plug[i]=a;state.localPlugins[i-4]=a;if(!pl.includes(i))pl.push(i);persist();sheet.close();go(0);toast('Plugin local aplicado')}
function board(n){document.body.classList.add('board');prep();go(0);idea.value='Pip flutua, mostra os fones e acena para a câmera.';sel=['f3'];charId='pip';seconds=6;compose()
if(n===1)inspectChar('pip')
if(n===2)watch('f3',2)
if(n===3)connections()
if(n===4)$('shelf').scrollIntoView()
if(n===5){openVideo('pip-demo');jump(1)}
}

// Navegação do Forma. A Central continua responsável pelas contas e pela revisão.
Object.assign(paths,{inicio:'M3 10 12 3l9 7v10H15v-7H9v7H3Z',cal:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',ads:'M4 10h5l11-5v14L9 14H4zM6 14l2 6h3l-2-6'})
const areas=['inicio','formatos','salvos','variacoes','descobrir','cronograma','ads','comentarios','biblioteca','produtos','criativos','studio','referencias','radar','afiliados','crescimento','sites','funis']
const destino=()=>Math.max(0,areas.indexOf(location.hash.slice(1)))
let marcas=[],baseAgenda,seq=0,pendente=null,modoLote=false
const escolhidos=new Set()
const atual=()=>marcas.find(m=>m.local===project)
const nomeAtual=()=>atual()?.name||state.projects.find(p=>p.id===project)?.name||'Projetos'
async function apiForma(op){
  if(!baseAgenda)baseAgenda=location.port==='4173'&&!(await fetch('/agenda.html',{method:'HEAD'})).ok?'http://127.0.0.1:4188':location.origin
  const r=await fetch(baseAgenda+'/api/agenda',{method:'POST',headers:{'X-Rodolfi':'local'},body:JSON.stringify({op})})
  if(!r.ok)throw Error()
  const data=await r.json()
  if(data.error)throw Error()
  return data
}
async function carregarMarcas(){
  const {projects}=await apiForma('list')
  marcas=projects.map(m=>({...m,local:'central-'+Array.from(new TextEncoder().encode(m.id),b=>b.toString(16).padStart(2,'0')).join('')}))
  let change=false
  for(const m of marcas){
    const p=state.projects.find(x=>x.id===m.local)
    if(!p){state.projects.push({id:m.local,name:m.name});change=true}
    else if(p.name!==m.name){p.name=m.name;change=true}
  }
  if(change&&db)persist()
  $('nomeMarca').textContent=nomeAtual();window.RodUI?.render()
}
function trocarMarca(i){
  const m=marcas[i]
  if(!m)return
  project=m.local;localStorage.setItem('central.last',m.id)
  localStorage.setItem('forma.project',project)
  const next=pendente;pendente=null
  sheet.close()
  if(next)go(next.area,next)
  else if(document.body.classList.contains('rdPanel'))RodUI.projectPanel()
  else go(tab)
}
sheet.addEventListener('close',()=>{if(!sheet.open)pendente=null})
async function menuMarca(next=null){
  pendente=next
  try{await carregarMarcas()}catch{toast('Reabra o Rodolfi para acessar a Central.')}
  if(pendente!==next)return
  pop(next?'Escolha a marca de destino':'Marcas e projetos',
    marcas.map((m,i)=>row('folder',m.name,'Central','trocarMarca('+i+')',project===m.local)).join('')+
    (!marcas.length?'<p>Central indisponível. Reabra o Rodolfi para conectar.</p>':'')+
    (next?'':row('grid','Projetos locais','Pessoal e projetos anteriores','projects()')+
    (marcas.length?row('plus','Nova marca','','abrirCadastro()')+row('tune','Gerenciar marcas e produtos','','go(9,{command:&#39;projects&#39;})')+
    row('face','Perfis do projeto','Adicionar ou selecionar Instagrams','go(9,{command:&#39;profiles&#39;})')+
    row('link','Contas e páginas','Redes sociais','go(5,{command:&#39;hubOpen&#39;})')+
    row('link','Minha nuvem','Vídeos, contas e automações','Nuvem.open()'):'')+
    row('link','Conexões','Agentes e produção','connections()')+row('help','Ajuda','','guide()')+row('tune','Aparência','','themes()')))
}
function escolherOrigemFormato(){
  if(!dinamico)return adicionarFormato()
  pop('Adicionar formato',
    row('film','Aprender com vídeos','Cole um link ou envie suas referências','go(4)')+
    row('upload','Importar pacotes','Selecione um ou mais arquivos ZIP','sheet.close();adicionarFormato()')+
    row('search','Descobrir referências','Pesquisar no Radar da marca','go(13)'))
}
function abrirCadastro(){
  if(!atual()&&marcas.length){pendente={area:9,command:'newproject'};return trocarMarca(0)}
  go(9,{command:'newproject'})
}
function painelCelular(){
  if(atual())localStorage.setItem('central.last',atual().id)
  Nuvem.open()
}
function etapas(t){
  if(t===1||t===3||t===4)return [[1,'Formatos'],[3,'Variações'],[4,'Aprender formato']]
  if([2,8,10,12,13].includes(t))return [[2,'Meus salvos'],[12,'Referências'],[13,'Descobrir'],[4,'Aprender formato'],[8,'Biblioteca'],[10,'Arquivos']]
  if([5,7].includes(t))return [[5,'Publicações'],[7,'Comentários']]
  if(t===6||t===9||t===11)return [[6,'Campanhas'],[9,'Produtos'],[11,'Studio da marca']]
  return []
}
function go(t,options={}){
  if(t>=5&&!atual()&&sheet.open)return menuMarca({...options,area:t})
  if(sheet.open)sheet.close()
  if(t>=5&&!atual()){
    if(t===destino()&&marcas.length&&project==='all'&&!options.command){
      const m=marcas.find(x=>x.id===localStorage.getItem('central.last'))
      if(m)project=m.local
    }
    if(!atual())return menuMarca({...options,area:t})
  }
  window.RodUI?.leave()
  sessionStorage.setItem('rd.project',project)
  const token=++seq
  modoLote=false;escolhidos.clear()
  if(!options.restore&&dinamico&&window===parent&&location.hash!=='#'+areas[t]&&(t||location.hash))history.pushState(null,'',location.pathname+location.search+(t?'#'+areas[t]:''))
  tab=t;searching=false;query=''
  $('hero').hidden=t!==0
  $('nomeMarca').textContent=nomeAtual()
  const active=[0,1,2,1,1,5,6,5,2,6,2,6,2,2,14,15,16,16][t]
  $('nav').innerHTML=[[0,'inicio','Início'],[1,'layers','Formatos'],[2,'save','Salvos'],...(dinamico?[[15,'search','Crescimento'],[16,'grid','Sites'],[5,'cal','Cronograma'],[6,'ads','Anúncios'],[14,'link','Afiliados']]:[])].map(([i,k,n])=>'<button aria-label="'+n+'" title="'+n+'" '+(active===i?'aria-current="page" class="active"':'')+' onclick="go('+i+')">'+I(k)+n+'</button>').join('')
  $('secNav').innerHTML=dinamico?etapas(t).map(([i,n])=>'<button class="plain '+(i===t?'on':'')+'" onclick="go('+i+')">'+n+'</button>').join(''):''
  if(t===5||t===7){
    const link=document.createElement('button');link.className='plain';link.textContent='Automações'
    link.onclick=()=>Automacoes.abrir();$('secNav').append(link)
  }
  $('descobrir').hidden=t!==4
  $('shelf').hidden=$('grid').hidden=t>=3
  $('variacoes').hidden=t!==3
  $('areaCentral').hidden=t<5
  $('areaCentral').replaceChildren()
  $('loteForma').hidden=true
  if(t>=15)Mercado.open($('areaCentral'),atual(),t,options)
  else if(t===14)Afiliados.open($('areaCentral'),atual())
  else if(t>=5)incorporar(t,options,token)
  else{compose();if(t===4)Descobrir.abrir();else if(t===3)Variacoes.abrir();else shelf()}
  window.RodUI?.render()
  window.scrollTo(0,0)
}
window.addEventListener('popstate',()=>{if(window.RodUI?.restore())return; if(destino()!==tab||document.body.classList.contains('rdPanel'))go(destino(),{restore:true})})
async function incorporar(t,options,token){
  const panel=$('areaCentral')
  const pid=atual().id
  panel.textContent='Abrindo '+nomeAtual()+'…'
  try{
    const {url}=await apiForma('studio')
    if(token!==seq)return
    const u=new URL(url)
    if(Nuvem.remote?u.origin!==location.origin||u.pathname!=='/central/studio':u.hostname!=='127.0.0.1'||u.protocol!=='http:')throw Error()
    u.searchParams.set('pid',pid)
    u.hash=t===12?'salvos':t===13?'descobrir':areas[t]
    const frame=document.createElement('iframe')
    frame.title='Central · '+nomeAtual()
    frame.referrerPolicy='no-referrer'
    frame.src=u.href
    panel.replaceChildren(frame)
    const onMessage=async e=>{
      if(token!==seq||e.origin!==u.origin||e.source!==frame.contentWindow)return
      const {event,pid:received}=e.data||{}
      if(event==='openCalendarRules'&&received===atual()?.id){const refresh=()=>{if(frame.isConnected&&received===atual()?.id)frame.contentWindow.postMessage({event:'calendarRulesRefresh',pid:received},u.origin)}
        Automacoes.abrir(typeof e.data.ruleId==='string'?{ruleId:e.data.ruleId,keyword:e.data.keyword,refresh}:undefined);return}
      if(event==='calendarRules'&&received===atual()?.id&&Array.isArray(e.data.posts)){
        const {posts,requestId}=e.data
        let rules=null
        try{
          const res=await fetch(baseAgenda+'/api/agenda',{method:'POST',headers:{'X-Rodolfi':'local'},body:JSON.stringify({op:'automation',action:'list',id:received})})
          const data=await res.json()
          if(res.ok&&Array.isArray(data.rules))rules=data.rules.filter(r=>posts.some(x=>x.net===r.net&&((x.delivery&&x.delivery===r.delivery)||(x.ref&&x.ref===r.post)))).map(({id,panel,net,delivery,post,words,active,pending,reply,dm,history})=>({id,routes:panel?.routes?.map(({word,text})=>({word,text})),button:panel?.mode==="button"?panel.button:"",url:panel?.url,net,delivery,post,words,active,pending,reply,dm,history:history?.slice(0,1)}))
        }catch{}
        if(frame.isConnected&&received===atual()?.id)frame.contentWindow.postMessage({event:'calendarRulesResult',requestId,rules},u.origin)
        return
      }
      if(event==='projectMeta'&&['projectPages','projectAccounts','projectPixels','projectCreatePixel'].includes(e.data.action)){
        const {action,requestId,account,name,confirm}=e.data
        let result
        try{
          const response=await fetch(baseAgenda+'/api/agenda',{method:'POST',headers:{'X-Rodolfi':'local','Content-Type':'application/json'},body:JSON.stringify({op:'automation',action,account,name,confirm})})
          result=await response.json()
        }catch{result={error:'Sem confirmação. Atualize a lista antes de tentar novamente.'}}
        if(frame.isConnected)frame.contentWindow.postMessage({event:'projectResult',requestId,result},u.origin)
        return
      }
      if(event==='marca'){
        await carregarMarcas()
        const i=marcas.findIndex(m=>m.id===received)
        if(i>=0&&seq===token){
          project=marcas[i].local;localStorage.setItem('forma.project',project);localStorage.setItem('central.last',received)
          $('nomeMarca').textContent=nomeAtual()
        }
      }
      if(event==='pronto'&&received===pid&&options.command){
        frame.contentWindow.postMessage({command:options.command,files:options.files,reviewPosts:options.reviewPosts===true,pid},u.origin)
        options.command=null;options.files=null
      }
      if(event==='falhou')toast('Confira a mídia e as contas da marca.')
      if(event==='importado')toast('Rascunho criado. Revise antes de confirmar.')
    }
    window.addEventListener('message',onMessage)
    const dispose=new MutationObserver(()=>{if(!frame.isConnected){window.removeEventListener('message',onMessage);dispose.disconnect()}})
    dispose.observe(panel,{childList:true})
  }catch{if(seq===token)panel.textContent='Reabra o Rodolfi para carregar a Central.'}
}
function disponivel(v){
  return /^(prod-|local-)/.test(v.id)&&v.clips.length===1&&isvid(v.clips[0])&&source(v.clips[0])&&!v.clips[0].start&&!v.version
}
function alternarLote(){
  modoLote=!modoLote;escolhidos.clear();shelf()
  if(modoLote)toast('Escolha vídeos finalizados para agendar ou anunciar.')
}
function escolherVideo(id){
  if(!modoLote)return openVideo(id)
  if(!disponivel(vid(id)))return toast('Selecione um MP4 finalizado.')
  if(escolhidos.has(id))escolhidos.delete(id);else escolhidos.add(id)
  renderGrid()
}
function barraLote(){
  $('loteForma').hidden=!modoLote||!escolhidos.size||tab>=3
  $('contagemForma').textContent=escolhidos.size+' selecionado(s)'
}
async function distribuir(area,ids=[...escolhidos]){
  if(!ids.length)return
  if(ed.open&&dirty)return toast('Exporte a edição antes de distribuir.')
  const files=[]
  const owner=project,token=seq
  try{
    for(const [i,id] of ids.entries()){
      const v=vid(id)
      if(!disponivel(v))throw Error()
      const url=new URL(source(v.clips[0]),location.href)
      if(url.origin!==location.origin)throw Error()
      const response=await fetch(url)
      if(!response.ok)throw Error()
      const blob=await response.blob()
      if(!blob.size||!blob.type.startsWith('video/mp4'))throw Error()
      files.push(new File([blob],String(i+1).padStart(3,'0')+'-'+v.title.replace(/[^a-zA-Z0-9 -]/g,'').slice(0,56)+'.mp4',{type:'video/mp4'}))
    }
    if(token!==seq||project!==owner)return
    if(ed.open){stop();ed.close()}
    go(area,{command:'media',files})
  }catch{toast('Não consegui abrir o MP4. Confira o vídeo finalizado.')}
}
// Regras do Facebook vinculadas a uma publicação da marca.
const Automacoes=(()=>{
  let pagina=[],owner=''
  const pollSeconds=10,checking=new Map()
  async function api(action,extra={},pid=owner){
    if(!baseAgenda)await apiForma('list')
    const res=await fetch(baseAgenda+'/api/agenda',{method:'POST',headers:{'X-Rodolfi':'local'},body:JSON.stringify({op:'automation',id:pid,action,...extra})})
    if(!res.ok)throw Error('Reabra o Rodolfo para acessar as automações.')
    const data=await res.json()
    if(data.error)throw Error(data.error)
    return data
  }
  const status=t=>{if($('autoNote'))$('autoNote').textContent=t}
  function button(label,fn,primary=false){
    const b=document.createElement('button')
    b.className=primary?'primary':'secondary';b.textContent=label
    b.onclick=async()=>{
      b.disabled=true
      try{await fn()}catch(e){status(e.message)}finally{b.disabled=false}
    }
    return b
  }
  const item=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n}
  function setup(){
    $('autoBox').after(Object.assign(item('p',''),{id:'autoNote',role:'status'}))
  }
  async function open(v){
    try{await carregarMarcas()}catch{return toast('Confira a conexão da Central.')}
    const target=(v?.project&&marcas.find(m=>m.local===v.project))||atual()
    if(!target){
      pop('Escolha a marca','<div id="autoBox"></div>')
      for(const m of marcas)$('autoBox').append(button(m.name,()=>list(m.id,v)))
      if(!marcas.length)$('autoBox').textContent='Conecte uma marca na Central.'
      return
    }
    return list(target.id,v)
  }
  function treinoCard(r,pid,v){
    const p=r.panel,card=item('section','')
    card.className='treinoPanel trEdit'
    const make=(tag,cls,value='')=>{const n=item(tag,value);n.className=cls;return n}
    const title=item('header',''),badge=item('span',r.active?'Ativa':'Pausada')
    badge.className=r.active?'on':''
    title.append(item('h3','Treino com cadeira'),badge)
    const tabs=make('div','trEditTabs'),edit=make('div','trForm'),activity=make('div','trActivity')
    const log=make('div','trEvents'),notice=make('small','trStatus')
    notice.role='status'
    const routes=(p.routes||[{word:'TREINO',text:p.mode==='button'?p.original:p.mode==='link'?p.linkText:r.dm}]).map(x=>({word:x.word,text:x.text}))
    let index=Math.max(0,routes.findIndex(x=>x.word===v?.keyword)),dirty=false
    const chips=make('div','trChips'),add=make('div','trAdd'),key=make('input','field')
    key.placeholder='Nova palavra ou frase';key.maxLength=48;key.setAttribute('aria-label','Nova palavra-chave')
    const field=make('textarea','field')
    field.rows=9;field.setAttribute('aria-label','Mensagem do Direct')
    const select=make('select','field')
    select.setAttribute('aria-label','Tipo de mensagem')
    for(const [k,t] of [['button','Botão no Direct'],['link','Link no texto'],['current','Somente texto']])select.append(new Option(t,k))
    select.value=p.mode
    const count=item('small',''),caption=make('label','trLabel'),cta=make('div','trCTA',p.button),hint=item('small','')
    const err=make('small','trErr')
    err.role='alert'
    const change=()=>{dirty=true;save.disabled=false;err.textContent=''}
    const stats=()=>{count.textContent=Array.from(field.value).length+' / '+(select.value==='button'?640:1000);cta.hidden=select.value!=='button';hint.textContent=cta.hidden?'O texto será enviado como aparece acima.':p.url}
    function draw(){
      chips.replaceChildren()
      routes.forEach((x,i)=>{
        const b=button(x.word,()=>{index=i;draw()})
        b.setAttribute('aria-pressed',String(i===index));chips.append(b)
      })
      field.value=routes[index].text
      caption.textContent='Direct para “'+routes[index].word+'”'
      remove.hidden=index===0
      stats()
    }
    const addWord=()=>{
      const word=key.value.trim()
      if(!word||routes.some(x=>x.word.toLowerCase()===word.toLowerCase())){err.textContent='Informe uma palavra diferente.';return}
      if(routes.length>=40){err.textContent='Este editor aceita até 40 palavras.';return}
      routes.push({word,text:routes[index].text});index=routes.length-1;key.value='';change();draw();field.focus()
    }
    key.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addWord()}}
    const remove=button('Remover palavra',()=>{if(index&&confirm('Remover '+routes[index].word+'?')){routes.splice(index,1);index=0;change();draw()}})
    field.oninput=()=>{routes[index].text=field.value;stats();change()}
    select.onchange=()=>{stats();change()}
    add.append(key,button('Adicionar',addWord))
    const head=make('div','trEditHead');head.append(caption,count)
    const adjust=item('details','')
    adjust.append(item('summary','Tipo do Direct e texto original'),select)
    const restore=button('Usar texto do ZIP nesta palavra',()=>{
      if(!confirm('Substituir só a mensagem selecionada pelo texto do ZIP?'))return
      routes[index].text=select.value==='link'?p.linkText:p.original;change();draw()
    })
    adjust.append(item('small','O tipo de mensagem vale para todas as palavras. Ao mudar, confira cada texto.'),restore)
    const reply=item('details','')
    reply.append(item('summary','Resposta pública após o Direct'),item('p',r.reply))
    const save=button('Salvar alterações',async()=>{
      if(key.value.trim()){err.textContent='Clique em Adicionar ou limpe o campo de nova palavra.';return}
      const mode=select.value
      const bad=routes.findIndex(x=>!x.text.trim()||Array.from(x.text).length>(mode==='button'?640:1000))
      if(bad>=0){index=bad;draw();field.focus();err.textContent='Revise o tamanho da mensagem desta palavra.';return}
      if(!confirm('Salvar para os próximos comentários neste Reel? Nenhum Direct será enviado agora.'))return
      await api('treinoSettings',{ruleId:r.id,rev:r.rev,version:p.version,mode,confirmed:true,experimental:mode==='button',routes},pid)
      dirty=false;v?.refresh?.();await list(pid,v);status('Alterações salvas para novos comentários.')
    },true)
    save.disabled=true
    const actions=item('footer','')
    actions.append(save)
    if(r.active)actions.append(button('Pausar',async()=>{
      if(confirm('Pausar a automação TREINO deste Reel?')){await api('off',{rule:{id:r.id,rev:r.rev}},pid);await list(pid,v)}
    }))
    else actions.append(item('small','Para retomar, use a opção 6 em Instagram-Frie.cmd.'))
    edit.append(item('b','Palavras-chave deste Reel'),chips,add,remove,item('small','Comentário inteiro, sem diferenciar maiúsculas. Escolha a palavra para editar o Direct.'),head,field,cta,hint,err,actions,reply,adjust)
    draw()
    const numbers=make('div','trStats'),day=item('small',''),balance=item('small','')
    const history=item('details',''),receipts=item('div','')
    history.append(item('summary','Últimos envios registrados'),receipts)
    const fmt=ms=>new Date(ms).toLocaleTimeString('pt-BR',{hour12:false,timeZone:'America/Sao_Paulo'})
    const latest=make('div','trLatest'),clockNote=item('small','')
    const live=make('small','trStatus'),hour=make('div','trEditHead'),meter=item('progress',''),info=item('small','')
    meter.style.cssText='width:100%;height:8px;accent-color:#22552b'
    meter.setAttribute('aria-label','Chamadas de Direct nos últimos 60 minutos')
    const timing=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',second:'2-digit',fractionalSecondDigits:3,hourCycle:'h23'})
    function paint(data){
      const events=data.events||[]
      day.textContent='Hoje · '+data.day+' · Brasília'
      numbers.replaceChildren()
      const known=Number.isInteger(data.remaining)
      for(const [label,num] of [['Directs do Reel',data.dm],['Respostas do Reel',data.public],['Saldo local',known?data.remaining:'—']]){
        const el=item('div','');el.append(item('strong',String(num)),item('small',label));numbers.append(el)
      }
      balance.textContent=known?'Saldo local da Página com reservas descontadas.':data.uncapped?'Há regras sem teto diário local.':''
      const h=data.hour
      hour.replaceChildren(item('b','Directs · 60 min'),item('strong',h?h.used+' / '+h.limit:'—'))
      meter.hidden=!h
      if(h){meter.max=h.limit;meter.value=h.used}
      const estimate=h?.estimate
      info.textContent=(Number.isInteger(estimate)?estimate+' chamadas restantes na estimativa local. ':h?'Contagem parcial desde '+fmt(h.since*1000)+'. ':'Aguardando o contador do PC. ')+'Inclui tentativas da conta neste Rodolfi. Saldo oficial da Meta indisponível.'
      const state=data.channel?.state
      live.textContent=!r.active?'':({live:'Webhook conectado',retry:'Reconectando o Webhook',fallback:'Avisos por consulta · 4 s',offline:'Webhook sem conexão'}[state]||'Verificando o Webhook…')
      receipts.replaceChildren()
      for(const h of data.history||[]){
        receipts.append(item('small',[new Date(h.when*1000).toLocaleString('pt-BR'),h.word,h.dm&&'Direct '+h.dm,h.reply&&'Resposta '+h.reply].filter(Boolean).join(' · ')))
        if(h.sentText)receipts.append(item('p',h.sentText))
      }
      log.replaceChildren()
      if(!events.length)log.append(item('small','Aguardando o primeiro ciclo registrado.'))
      const clock=data.clock
      clockNote.textContent=!r.active?'Pausada':clock?.running?'Relógio do PC ativo · 10 s'+(clock.busy?' · consultando…':Number.isFinite(clock.duration)?' · último ciclo em '+(clock.duration/1000).toLocaleString('pt-BR')+' s':''):clock?'Relógio do PC ainda sem confirmação. Confira o servidor.':'Aguardando confirmação do servidor local.'
      const lines=[...events,...(clock?.events||[]),...(data.channel?.events||[])].sort((a,b)=>b.at-a.at)
      for(const e of lines.slice(0,40)){
        const line=make('div','trLogLine')
        line.style.display='grid';line.style.gridTemplateColumns='12ch minmax(0,1fr)'
        line.append(item('time',timing.format(e.at*1000)),item('span',e.label));log.append(line)
      }
      const [last,previous]=events.filter(e=>e.label==='Consulta iniciada')
      const interval=previous?' · últimas consultas separadas por '+(last.at-previous.at).toLocaleString('pt-BR',{maximumFractionDigits:1})+' s':''
      const age=last?Math.floor(Date.now()/1000-last.at):0
      notice.textContent=!r.active?'Pausada':(last?'Consulta às '+fmt(last.at*1000):'Aguardando consulta')+' · intervalo previsto de '+pollSeconds+' s'+interval+(age>2*pollSeconds?' · consulta atrasada':'')
      const result=events.find(e=>/Direct|Resposta pública|Falha|interrompido|detectado/.test(e.label))
      latest.textContent=result?'Último evento · '+fmt(result.at*1000)+' · '+result.label:''
    }
    paint({...p,history:r.history})
    let after
    async function follow(){
      if(!card.isConnected||!sheet.open)return
      let delay=100
      if(document.hidden||!card.getClientRects().length){delay=1000;after=undefined}
      else try{
        const res=await api('treinoLive',{ruleId:r.id,after},pid)
        if(!card.isConnected||!sheet.open)return
        paint(res);after=res.events[0]?.at||0
      }catch{notice.textContent='Registro local indisponível. Tentando reconectar…';after=undefined;delay=5000}
      setTimeout(follow,delay)
    }
    activity.append(hour,meter,info,day,numbers,balance,item('b','Registro de consultas'),clockNote,log,history)
    const toggle=show=>{
      activity.hidden=!show;edit.hidden=show
      Array.from(tabs.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(show))))
    }
    tabs.append(button('Mensagens',()=>toggle(false)),button('Atividade',()=>toggle(true)))
    toggle(false)
    card.append(title,live,notice,latest,tabs,edit,activity)
    card.frieDirty=()=>dirty||!!key.value.trim()
    setTimeout(follow,0)
    return card
  }
  function frieOverview(box,rules,pid,v){
    box.className='frieHub'
    box.replaceChildren()
    const el=(tag,cls,value='')=>{const e=item(tag,value);e.className=cls;return e}
    const top=el('div','frieTop'),logo=el('span','frieLogo','frie')
    logo.setAttribute('aria-label','Frie')
    top.append(logo,el('span','frieBy','@frieapp'),button('＋ Nova automação',()=>form({net:'Instagram',title:v?.title||'',video:v?.id||''}),true))
    const grid=el('div','frieGrid'),aside=el('div','frieList'),detail=el('div','frieDetail'),tabs=el('div','frieTabs'),entries=el('div','frieEntries')
    const views={'TREINO':['Treino com cadeira','chair'],'CAMINHADA':['Caminhada sentada','walk'],'SACIEDADE':['GLP-1 e saciedade','food']}
    const names={'01-Treino-com-cadeira.mp4':'TREINO','02-Caminhada-sentada.mp4':'CAMINHADA','03-GLP-1-e-saciedade.mp4':'SACIEDADE'}
    const statusOf=r=>r.active?'Ativa':r.pending?'Aguardando Reel':r.post?'Pausada':'Rascunho'
    const title=r=>names[r.title]===r.words?views[r.words][0]:(r.title||r.words)
    const when=r=>r.start&&/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(r.start)?r.start.slice(8,10)+'/'+r.start.slice(5,7)+' às '+r.start.slice(11,16):''
    const sorted=[...rules].sort((a,b)=>Number(b.active)-Number(a.active)||Number(b.pending)-Number(a.pending)||String(a.start).localeCompare(String(b.start)))
    const scoped=v?.ruleId?sorted.filter(x=>x.id===v.ruleId):v?sorted.filter(x=>x.video===v.id):sorted
    const links=new Map()
    function discard(){return !detail.querySelector('.trEdit,.frieOther')?.frieDirty?.()||confirm('Descartar as alterações ainda não salvas?')}
    function select(r,mobile=false){
      if(mobile&&links.get(r)?.getAttribute('aria-pressed')==='true'&&detail.children.length&&matchMedia('(min-width:741px)').matches)return
      if(mobile&&!discard())return
      for(const [rule,b] of links)b.setAttribute('aria-pressed',String(rule===r))
      detail.replaceChildren()
      const back=button('‹ Todas as automações',()=>{if(!discard())return;detail.replaceChildren();grid.classList.remove('focused');links.get(r)?.focus()})
      back.classList.add('frieBack')
      detail.append(back)
      if(r.panel){
        detail.append(treinoCard(r,pid,v))
      }else{
        const card=el('section','frieOther'),desc=el('div','frieState')
        desc.append(el('h3','',title(r)),el('span','',statusOf(r)))
        card.append(desc,el('small','',r.net+' · '+r.words+(when(r)?' · '+when(r)+' (Brasília)':'')))
        if(r.pending)card.append(el('div','frieTip','A regra aguarda a confirmação da publicação do Reel.'))
        if(r.dm&&r.net==='Instagram'){
          const message=el('textarea','field'),label=el('label','','Direct para “'+r.words+'”')
          message.value=r.dm;message.rows=9;message.maxLength=1000;label.append(message)
          const save=button('Salvar Direct',async()=>{
            if(!message.value.trim())return status('Escreva a mensagem do Direct.')
            if(!confirm('Atualizar o Direct de '+r.words+' sem alterar a programação?'))return
            await api('frieDirect',{ruleId:r.id,rev:r.rev,text:message.value,confirmed:true},pid)
            await list(pid,v);status('Direct atualizado. A programação foi mantida.')
          },true)
          save.disabled=true;message.oninput=()=>{save.disabled=message.value===r.dm}
          card.frieDirty=()=>message.value!==r.dm
          card.append(label,save)
        }
        for(const [name,value] of [[r.net==='Instagram'?'':'Messenger',r.dm],['Resposta pública',r.reply]]){
          if(!name)continue
          const block=el('details','')
          block.append(el('summary','',name+(value?'':' · sem texto')),el('p','',value||'Nenhuma mensagem configurada.'))
          card.append(block)
        }
        for(const log of r.history)card.append(el('small','',[new Date(log.when*1000).toLocaleString('pt-BR'),log.dm&&'Direct '+log.dm,log.reply&&'Resposta '+log.reply].filter(Boolean).join(' · ')))
        const tools=el('footer','')
        if(!r.pending)tools.append(button('Editar',()=>form(r)))
        if(r.active||r.pending)tools.append(button('Pausar',async()=>{if(confirm('Pausar '+r.words+'?')){await api('off',{rule:r},pid);await list(pid,v)}}))
        else if(r.post)tools.append(button('Revisar e ativar',()=>review(r)))
        tools.append(button('Excluir',async()=>{if(confirm('Excluir a automação '+r.words+'?')){await api('delete',{rule:r},pid);await list(pid,v)}}))
        card.append(tools)
        detail.append(card)
      }
      if(mobile){grid.classList.add('focused');detail.scrollTop=0;if(matchMedia('(max-width:740px)').matches){sheet.scrollTop=0;back.focus()}}
    }
    const filters=[['Todas',()=>true],['Ativas',r=>r.active],['Aguardando',r=>r.pending]]
    function filter(i){
      if(!discard())return
      grid.classList.remove('focused')
      Array.from(tabs.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
      entries.replaceChildren();links.clear();detail.replaceChildren()
      const rows=scoped.filter(filters[i][1])
      for(const r of rows){
        const b=el('button','frieRow'),desc=el('span','frieDesc')
        const thumb=el('span','frieThumb '+(names[r.title]===r.words?views[r.words][1]:''),names[r.title]===r.words?'':r.words.slice(0,1))
        thumb.setAttribute('aria-hidden','true')
        const state=el('span','frieBadge'+(r.active?' live':''),statusOf(r))
        desc.append(state,el('span','frieName',title(r)),el('span','frieKey',(r.panel?.routes?.map(x=>x.word).join(' · ')||r.words)+(r.pending&&when(r)?' · '+when(r):'')))
        b.append(thumb,desc,el('span','frieChevron','›'))
        b.onclick=()=>select(r,true)
        links.set(r,b);entries.append(b)
      }
      if(rows.length)select(rows[0],!!v)
      else entries.append(el('p','frieEmpty','Nenhuma automação neste filtro.'))
    }
    filters.forEach(([label,test],i)=>tabs.append(button(label+' '+scoped.filter(test).length,()=>filter(i))))
    aside.append(tabs,entries)
    if(v)aside.append(button('Todas da marca',()=>list(pid)))
    aside.append(el('small','frieFoot','Mantenha o servidor do PC aberto. A aba pode ficar em segundo plano.'))
    grid.append(aside,detail);box.append(top,grid)
    filter(0)
  }
  async function list(pid,v){
    owner=pid
    const brand=marcas.find(m=>m.id===pid)
    pop('Automações','<div id="autoBox"></div>');setup()
    const box=$('autoBox')
    box.append(item('strong',brand.name+' · Instagram e Facebook'),item('p','Com o Rodolfo aberto, as regras ativas verificam novos comentários a cada '+pollSeconds+' segundos.'))
    if(v?.title)box.append(item('b',v.title))
    box.append(button('＋ Nova automação',()=>form({net:'Instagram',title:v?.title||'',video:v?.id||''}),true))
    const {rules}=await api('list')
    if(!box.isConnected)return
    if(brand.name.trim().toLowerCase()==='frie')return frieOverview(box,rules,pid,v)
    for(const r of rules.filter(x=>v?.ruleId?x.id===v.ruleId:!v||x.video===v.id).sort((a,b)=>Number(!!b.panel)-Number(!!a.panel))){
      if(r.panel){box.append(treinoCard(r,pid,v));continue}
      const card=item('section','');card.className='autoRule'
      card.append(item('b',r.title||r.cta||r.words),item('p',(r.active?'Ativa':r.pending?'Aprovada · aguardando Reel de '+r.start:r.post?'Pausada':'Rascunho')+' · '+(r.net||'Facebook')+' · '+r.words))
      for(const log of r.history)card.append(item('small',[new Date(log.when*1000).toLocaleString('pt-BR'),log.reply&&'Comentário '+log.reply,log.dm&&canal(r.net)+' '+log.dm].filter(Boolean).join(' · ')))
      card.append(button('Editar',()=>form(r)))
      if(r.active||r.pending)card.append(button('Pausar',async()=>{await api('off',{rule:r});await list(pid,v)}))
      else if(r.post)card.append(button('Revisar e ativar',()=>review(r)))
      card.append(button('Excluir',async()=>{if(confirm('Excluir esta automação?')){await api('delete',{rule:r});await list(pid,v)}}))
      box.append(card)
    }
    if(v)box.append(button('Todas da marca',()=>list(pid)))
    const last=localStorage.getItem('forma.poll.'+owner)
    if(last)status(last)
  }
  function field(k,title,value,max){
    const label=item('label',title),input=document.createElement(max>200?'textarea':'input')
    input.id='auto-'+k;input.className='field';input.maxLength=max;input.value=value||''
    label.append(input);$('autoBox').append(label)
    return input
  }
  const canal=net=>net==='Instagram'?'Direct do Instagram':'Messenger'
  function autorizar(){
    return button('Conectar Messenger',async()=>{
      status('Abrindo a Meta…')
      await api('connect')
      status('Conclua a autorização no navegador e carregue as publicações novamente.')
    })
  }
  async function loadPosts(select,post,net){
    const result=await api('posts',{net})
    if(!select.isConnected)return
    pagina=result.posts
    select.replaceChildren(new Option('Vincular depois',''))
    for(const p of pagina)select.add(new Option(p.label,p.id))
    if(post&&!pagina.some(p=>p.id===post))select.add(new Option('Publicação anterior',post))
    select.value=post
    return result
  }
  function form(r){
    pop((r.id?'Editar regra':'Nova regra')+' · '+(r.net||'Facebook'),'<div id="autoBox"></div>');setup()
    const box=$('autoBox')
    box.append(item('strong',marcas.find(m=>m.id===owner).name),item('p','O CTA é para copiar na legenda. Selecione o post publicado para vincular a regra.'))
    const network=document.createElement('select')
    network.className='field';network.id='autoNet';network.setAttribute('aria-label','Rede')
    network.add(new Option('Instagram · Direct','Instagram'));network.add(new Option('Facebook · Messenger','Facebook'))
    network.value=r.net||'Facebook'
    network.disabled=!!r.id
    network.onchange=()=>form({...r,net:network.value,post:'',title:title.value,words:words.value,reply:reply.value,dm:dm.value,cta:cta.value})
    box.append(network)
    const title=field('title','Vídeo ou nome da regra',r.title?.slice(0,160),160)
    const source=item('label','Publicação · '+network.value),select=document.createElement('select')
    select.className='field';select.add(new Option(r.post?'Publicação vinculada':'Vincular depois',r.post||''))
    source.append(select)
    const link=item('a','Conferir publicação ↗')
    link.hidden=true;link.target='_blank';link.rel='noopener noreferrer'
    select.onchange=()=>{const p=pagina.find(x=>x.id===select.value);link.hidden=!p?.url;if(p?.url)link.href=p.url}
    const permission=item('small','')
    const connect=autorizar()
    connect.hidden=network.value==='Instagram'
    box.append(source,button('Carregar publicações',async()=>{
      permission.textContent='Consultando a Meta…'
      try{
        const result=await loadPosts(select,select.value,network.value)
        if(!result)return
        select.onchange()
        permission.textContent=select.options.length-1+' publicações · '+(result.dm?'Permissões disponíveis para resposta privada.':'Falta autorizar '+canal(network.value)+'.')
        connect.hidden=result.dm||network.value==='Instagram'
      }catch(e){permission.textContent=e.message}
    }),link,permission,connect)
    const cta=field('cta','CTA para a legenda',r.cta??'Comente GUIA para receber o material.',300)
    box.append(button('Copiar CTA',async()=>{await navigator.clipboard.writeText(cta.value);status('CTA copiado. Cole na legenda do vídeo.')}))
    const words=field('words','Palavras ou frases separadas por vírgula',r.words??'GUIA',150)
    const reply=field('reply','Resposta pública',r.reply??'',900)
    const dm=field('dm',canal(network.value),r.dm??'',1000)
    dm.placeholder='Opcional. Uma resposta privada por comentário.'
    const test=field('test','Simule um comentário','Quero o guia!',160)
    const preview=item('p','')
    box.append(button('Testar sem enviar',async()=>{
      const {match}=await api('preview',{words:words.value,text:test.value})
      preview.textContent=match?['Palavra encontrada',reply.value&&'Público — '+reply.value,dm.value&&canal(network.value)+' — '+dm.value].filter(Boolean).join('\n'):'Esse comentário não ativa a regra.'
    }),preview,button('Voltar',()=>list(owner)),button(r.active?'Salvar e pausar':'Salvar rascunho',async()=>{
      await api('save',{rule:{...r,net:network.value,title:title.value,words:words.value,reply:reply.value,dm:dm.value,post:select.value,cta:cta.value}})
      await list(owner)
    },true))
  }
  async function review(r){
    const net=r.net||'Facebook'
    const prior=$('autoBox')
    status('Conferindo a publicação na Meta…')
    const result=await api('posts',{net})
    if(!prior.isConnected)return
    const post=result.posts.find(p=>p.id===r.post)
    if(!post)return status('Confira o vínculo com a publicação.')
    pop('Revisar automação','<div id="autoBox"></div>');setup()
    const box=$('autoBox')
    box.append(item('strong',marcas.find(m=>m.id===owner).name),item('p',post.label),item('b','Quando alguém comentar '+r.words))
    if(post.url){const a=item('a','Ver no '+net+' ↗');a.href=post.url;a.target='_blank';a.rel='noopener noreferrer';box.append(a)}
    if(r.reply)box.append(item('p','Resposta pública — '+r.reply))
    if(r.dm)box.append(item('p',canal(net)+' — '+r.dm))
    box.append(item('p','Só comentários novos desta publicação. O Rodolfo enviará as respostas automaticamente enquanto estiver aberto.'),button('Voltar',()=>list(owner)))
    if(r.dm&&!result.dm||r.reply&&!result.public){
      status('A Página ainda não autorizou '+(r.dm&&!result.dm?canal(net)+'.':'as respostas públicas.'))
      if(net==='Facebook')box.append(autorizar())
      box.append(button('Contas e páginas',()=>{pendente={area:5,command:'hubOpen'};trocarMarca(marcas.findIndex(m=>m.id===owner))}))
      return
    }
    box.append(button('Ativar envios automáticos',async()=>{
      await api('on',{rule:r,approved:true})
      await list(owner)
    },true))
  }
  // Uma verificação por marca. Se a anterior ainda está em curso, pule este ciclo.
  async function checkBrand(pid,signal=false){
    if(checking.has(pid))return false
    const key='forma.poll.'+pid
    const run=async()=>{
      const now=Date.now(),last=Number(localStorage.getItem(key+'.start')||0)
      if(!signal&&last<=now&&now-last<pollSeconds*1000-100)return false
      localStorage.setItem(key+'.start',String(now))
      try{
        const {active,scheduled}=await api('poll',{signal},pid)
        if(active&&!scheduled)localStorage.setItem(key,(signal?'Webhook':'Última verificação')+' · '+new Date().toLocaleString('pt-BR'))
        return true
      }catch{
        localStorage.setItem(key,'Confira a conexão e os recibos na Página.')
        return false
      }
    }
    checking.set(pid,true)
    try{
      if(navigator.locks?.request)return await navigator.locks.request(key,{ifAvailable:true},lock=>lock?run():false)
      return await run()
    }catch{return false}
    finally{checking.delete(pid)}
  }
  async function poll(){
    await Promise.all(marcas.map(m=>checkBrand(m.id)))
  }
  async function listen(){
    let wait=30000
    try{
      if(!marcas.length||!Nuvem.online())return
      const last=localStorage.getItem('rodolfi.igSignal')
      const result=await api('instagramSignal',{last},marcas[0].id)
      if(result.managed){wait=120000;return}
      if(!result.connected||!marcas.some(m=>m.id===result.pid))return
      if(result.signal!==last){
        if(result.signal!=='0'){
          if(!await checkBrand(result.pid,true)){wait=1500;return}
        }
        localStorage.setItem('rodolfi.igSignal',result.signal)
      }
      wait=800
    }catch{wait=15000}
    finally{setTimeout(listen,wait)}
  }
  if(dinamico&&parent===window){setInterval(poll,pollSeconds*1000);setTimeout(listen,4500)}
  return {preparar:(id,r)=>{owner=id;form(r)},iniciar:poll,abrir:v=>open(v).catch(()=>status('Não foi possível abrir as regras. Reabra o Rodolfo.'))}
})()

// Pedido guiado: arquivos ficam no navegador. A análise nunca aciona os executores.
const chatSlots=new Map()
function chatKey(id){if(!chatSlots.has(id))chatSlots.set(id,sessionStorage.getItem('rodolfi.chat.'+id)??localStorage.getItem('rodolfi.chat.'+id)??'');return 'guia-v1-'+id+chatSlots.get(id)}
const PedidoGuiado=(()=>{
 const labels={format:'Importar formato',video:'Preparar vídeo',post:'Agendar publicação',rule:'Configurar respostas',campaign:'Preparar campanha',pixel:'Conferir pixels',brand:'Criar marca',manual:'Revisar pedido'}
 const fields={video:['script','format'],post:['caption','date','network'],rule:['network','words','cta','reply','dm'],campaign:['caption','date','budget','url']}
 const names={script:'Roteiro',format:'Formato',caption:'Legenda ou texto do anúncio',date:'Data e hora de Brasília',network:'Rede',words:'Palavras-chave',cta:'Chamada para comentar',reply:'Resposta pública',dm:'Mensagem privada',budget:'Orçamento total em R$',url:'Link de destino'}
 const action={format:'Importar ZIP',video:'Levar ao editor',post:'Conferir e aprovar no cronograma',rule:'Abrir regra',campaign:'Revisar em Anúncios',pixel:'Abrir Anúncios',brand:'Abrir cadastro',manual:'Marcar como revisado'}
 const decode=b=>new TextDecoder().decode(b),safe=s=>String(s??'').slice(0,12000)
 const texts=/\.(?:txt|json|md|csv|srt|vtt)$/i
 const meta=/manifesto?|plano|campanhas|prompt.mestre|legenda|caption|roteiro|agenda|publica|copy|leia.me/i
 const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()

 function calendarRows(text,entries){
  const lines=[];let row=[],field='',quoted=false
  for(let i=0;i<=text.length;i++){
   const c=text[i]??'\n'
   if(c==='"'){
    if(quoted&&text[i+1]==='"'){field+='"';i++}else quoted=!quoted
   }else if(!quoted&&(c===';'||c==='\n')){
    row.push(field.trim());field=''
    if(c==='\n'){if(row.some(Boolean))lines.push(row);row=[]}
   }else if(c!=='\r')field+=c
  }
  const keys=lines.shift()?.map(k=>norm(k.trim()))||[]
  if(quoted||!lines.length||!['arquivo','legenda','perfil','data','hora'].every(k=>keys.includes(k)))return
  const seen=new Set(),out=[]
  for(const line of lines){
   const r=Object.fromEntries(keys.map((k,i)=>[k,line[i]||'']))
   const list=entries.filter(e=>e.name===r.arquivo&&/\.mp4$/i.test(e.name))
   if(list.length!==1||seen.has(r.arquivo)||!/^@[\w.]{1,30}$/.test(r.perfil)||!/^(\d{2})\/(\d{2})\/(\d{4})$/.test(r.data)||!/^\d\d:\d\d$/.test(r.hora)||r.fuso!=='America/Sao_Paulo')return
   seen.add(r.arquivo)
   out.push({...r,entry:list[0],date:r.data.split('/').reverse().join('-')+'T'+r.hora})
  }
  return entries.filter(e=>/\.mp4$/i.test(e.name)).length===out.length?out:null
 }
 async function reelFile(file,e){
  const h=new DataView(await file.slice(e.off,e.off+30).arrayBuffer())
  const pos=e.off+30+h.getUint16(26,true)+h.getUint16(28,true)
  if(h.getUint32(0,true)!==0x04034b50||pos+e.len>file.size||e.raw>160*1024*1024||![0,8].includes(e.method))throw Error('Confira o vídeo dentro do ZIP.')
  let blob=file.slice(pos,pos+e.len)
  if(e.method===8){
   const rd=blob.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
   const parts=[];let size=0
   for(;;){const {done,value}=await rd.read();if(done)break
    if((size+=value.length)>e.raw){await rd.cancel();throw Error('Vídeo inválido.')}
    parts.push(value)
   }
   blob=new Blob(parts)
  }
  if(blob.size!==e.raw)throw Error('Vídeo incompleto.')
  return new File([blob],e.name.split('/').pop(),{type:'video/mp4'})
 }
 function reviewCalendar(d,i,add){
  for(const r of d.calendar){
   const base={network:'Instagram',handle:r.perfil,title:r.arquivo.split('/').pop(),note:r.perfil+' · '+r.data+' às '+r.hora}
   add('post',i,{...base,member:r.arquivo,caption:r.legenda,date:r.date})
   if(r.palavra_chave&&(r.resposta_publica_apos_envio||r.mensagem_direct)){
    const link=/^https:\/\/\S+$/.test(r.url)&&!r.mensagem_direct.includes(r.url)?'\n'+r.url:''
    add('rule',-1,{...base,words:r.palavra_chave,reply:r.resposta_publica_apos_envio,dm:r.mensagem_direct+link,cta:r.botao})
   }
  }
 }
 async function inspect(file,limit={left:3000,bytes:16777216},depth=0){
  const info={name:file.name,count:1,names:[],extracts:[],warnings:[]}
  if(texts.test(file.name)){info.extracts.push(decode(await file.slice(0,5200).arrayBuffer()));return info}
  if(!/\.zip$/i.test(file.name))return info
  const slice=async(i,n)=>new DataView(await file.slice(i,i+n).arrayBuffer())
  const tail=await slice(Math.max(0,file.size-65557),65557)
  let i=tail.byteLength-22
  while(i>=0&&tail.getUint32(i,true)!==0x06054b50)i--
  if(i<0)throw Error('Confira o ZIP '+file.name)
  const size=tail.getUint32(i+12,true),offset=tail.getUint32(i+16,true)
  if(size>8388608||offset+size>file.size)throw Error('Divida o ZIP ou use um ZIP padrão sem ZIP64.')
  const dir=await slice(offset,size),entries=[]
  for(let p=0;p<size;){
   if(--limit.left<0)throw Error('Divida o pacote em arquivos com até 3.000 itens.')
   if(dir.getUint32(p,true)!==0x02014b50)throw Error('Índice ZIP inválido.')
   const u=n=>dir.getUint16(p+n,true),v=n=>dir.getUint32(p+n,true)
   const name=decode(new Uint8Array(dir.buffer,p+46,u(28)))
   if(/(^[\\/]|^[a-z]:|(?:^|[\\/])\.\.(?:[\\/]|$)|\0)/i.test(name)||u(8)&1)throw Error('ZIP protegido ou caminho inválido. Revise o pacote.')
   if(!name.endsWith('/'))entries.push({name:name.slice(0,240),off:v(42),method:u(10),len:v(20),raw:v(24)})
   p+=46+u(28)+u(30)+u(32)
  }
  const calendars=entries.filter(e=>/calendario.*[.]csv$/i.test(norm(e.name)))
  if(calendars.length===1)calendars[0].calendar=true
  entries.sort((a,b)=>Number(!!b.calendar)-Number(!!a.calendar)||Number(meta.test(b.name))-Number(meta.test(a.name)))
  info.count=entries.length
  info.names=entries.slice(0,50).map(e=>e.name)
  info.dae=entries.some(e=>/(^|\/)(dae\/|manifesto?\.json|prompt.mestre\.md)/i.test(e.name))
  info.plan=entries.some(e=>/(^|\/)(plano|campanhas|publicacoes)\.json$/i.test(e.name))
  info.ads=entries.some(e=>/(^|\/)campanhas\.json$/i.test(e.name))
  for(const e of entries){
   const nested=/\.zip$/i.test(e.name)
   if(!nested&&(!texts.test(e.name)||info.extracts.length>=6||/secret|credencial|password|token|cookie|\.env|senha/i.test(e.name)))continue
   if(e.raw>limit.bytes||e.len>16777216||e.raw>(nested?16777216:524288)||nested&&depth>=2||![0,8].includes(e.method)){
    info.warnings.push('Sem leitura interna de '+e.name);continue
   }
   const h=await slice(e.off,30),start=e.off+30+h.getUint16(26,true)+h.getUint16(28,true)
   if(h.getUint32(0,true)!==0x04034b50||start+e.len>offset)throw Error('Entrada ZIP inválida.')
   let stream=file.slice(start,start+e.len).stream()
   if(e.method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
   const reader=stream.getReader(),chunks=[]
   let total=0
   for(;;){
    const {done,value}=await reader.read()
    if(done)break
    total+=value.length
    if(total>e.raw){await reader.cancel();throw Error('Tamanho ZIP inconsistente.')}
    chunks.push(value)
   }
   limit.bytes-=total
   const f=new File(chunks,e.name.split('/').pop())
   if(e.calendar)info.calendar=calendarRows(decode(await f.arrayBuffer()),entries)
   if(nested){
    const inner=await inspect(f,limit,depth+1)
    info.nested??=[];info.nested.push({name:e.name,dae:inner.dae,plan:inner.plan})
    info.extracts.push(...inner.extracts.slice(0,2));info.warnings.push(...inner.warnings)
   }else info.extracts.push(e.name+'\n'+decode(await f.slice(0,2100).arrayBuffer()))
  }
  info.extracts=info.extracts.slice(0,6)
  return info
 }
 function local(text,docs){
  const s=norm(text),steps=[],questions=[]
  const add=(type,file=-1,extra={})=>steps.push({type,file,title:labels[type],...extra})
  const val=key=>text.match(new RegExp('(?:^|\\n)\\s*(?:'+key+')\\s*[:=]\\s*([^\\n]+)','i'))?.[1]?.trim()||''
  const network=/instagram|direct|reel/.test(s)&&!/facebook/.test(s)?'Instagram':/facebook/.test(s)&&!/instagram/.test(s)?'Facebook':''
  const lines=docs.filter(d=>texts.test(d.name)&&!d.name.endsWith('.json')).flatMap(d=>d.extracts).join('\n')
  const value=k=>val(k)||lines.match(new RegExp('(?:^|\\n)\\s*(?:'+k+')\\s*[:=]\\s*([^\\n]+)','i'))?.[1]?.trim()||''
  const clock=s.match(/\b(hoje|amanha|\d\d?\/\d\d?\/\d{4})\s*,?\s*(?:as\s+)?([01]?\d|2[0-3])(?:h|:)([0-5]\d)?\b/)
  let relative=''
  if(clock){
   const day=clock[1].includes('/')?clock[1].split('/').reverse().map(x=>x.padStart(2,'0')).join('-'):new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(Date.now()+(clock[1]==='amanha'?86400000:0))
   relative=day+'T'+clock[2].padStart(2,'0')+':'+(clock[3]||'00')
  }
  const caption=value('legenda|copy'),date=text.match(/\d{4}-\d\d-\d\d[T ]\d\d:\d\d/)?.[0]?.replace(' ','T')||relative
  const media=docs.map((d,i)=>/\.mp4$/i.test(d.name)?i:-1).filter(i=>i>=0)
  const file=media.length===1?media[0]:-1
  if(/(?:criar?|nov[ao]) (?:um[a]? )?(?:marca|projeto)/.test(s))add('brand')
  docs.forEach((d,i)=>{
   if(!/\.zip$/i.test(d.name))return
   if(d.nested?.length||d.dae&&d.plan){add('manual',i,{note:'Pacote misto ou aninhado. Separe os ZIPs internos antes de importar.'});return}
   if(d.calendar?.length&&!d.dae&&!d.ads&&/\b(sobe|suba|subir|agende|agendar|programar|publique|poste|postar|publicar)\b/.test(s)&&!(/\b(nao|exceto|menos|apenas|somente|so|anuncio|campanha)\b/.test(s))){reviewCalendar(d,i,add);return}
   if(d.dae||/\.dae\.zip$/i.test(d.name))add('format',i)
   else if(d.plan)add(d.ads?'campaign':'post',i,{note:'A Central vai ler o plano original deste pacote.'})
   else add('manual',i,{note:'Escolha o destino deste ZIP.'})
  })
  if(/pixel/.test(s))add('pixel')
  if(/(?:ger|cri|produz|fa[cç]|mont)\w*\s+.{0,20}video|roteiro:/.test(s))add('video',-1,{script:val('roteiro')||text})
  if(/agend|program|public|postar|poste|legenda/.test(s)&&!steps.some(x=>x.type==='post'))add('post',file,{caption,date,network})
  if(!steps.some(x=>x.type==='rule')&&/coment|direct|automacao|respost|\bdm\b/.test(s))add('rule',-1,{network,words:value('gatilho|palavra.chave')||text.match(/(?:comente|comentar|comentou)\s+["“']?([\p{L}\d_-]+)/iu)?.[1]||'',reply:value('resposta|comentário'),dm:value('direct|dm'),cta:value('cta')})
  if(/anuncio|campanha|trafego/.test(s)&&!steps.some(x=>x.type==='campaign'))add('campaign',file,{caption,date,budget:text.match(/R\$\s*([\d,.]+)/)?.[1]||'',url:text.match(/https:\/\/[^\s]+/)?.[0]||''})
  if(!steps.length)add('manual',-1,{note:'Detalhe o resultado desejado ou escolha o tipo de ação.'})
  if(steps.some(x=>x.type==='post'&&x.file<0))questions.push('Qual vídeo devo usar para a publicação?')
  if(steps.some(x=>x.type==='post'&&!x.date&&!docs[x.file]?.plan))questions.push('Em qual dia e horário de Brasília?')
  const order=['brand','format','video','pixel','post','rule','campaign','manual']
  steps.sort((a,b)=>order.indexOf(a.type)-order.indexOf(b.type))
  return {summary:steps.map(x=>x.title).join(' → '),questions,steps}
 }

 const $g=k=>document.getElementById('pg'+k)
 const box=document.createElement('section')
 box.id='pedidoGuiado';box.hidden=true
 box.innerHTML='<div id="pgTop"><button id="pgClose">'+I('film')+' Criar vídeo</button><span>Pedido guiado</span><button id="pgMore" aria-label="Opções do pedido">•••</button></div><div id="pgMenu" hidden></div><div id="pgCompose"><h2>O que você quer fazer hoje?</h2><div id="pgInput"><textarea id="pgText" maxlength="14000" aria-label="Pedido completo" placeholder="Ex. Agende este vídeo amanhã às 19h e mande o guia por Direct para quem comentar QUERO."></textarea><div id="pgFiles"></div><div class="pgBar"><button id="pgAttach" title="Anexar ZIP, MP4 ou texto" aria-label="Anexar arquivos">'+I('plus')+'</button><input id="pgPick" hidden type="file" multiple accept=".zip,.json,.txt,.md,.csv,.srt,.mp4"><select id="pgMode" aria-label="Como interpretar"><option value="local">Local</option><option value="ai">Codex</option></select><button id="pgRead" class="primary">Ver plano '+I('send')+'</button></div></div><small id="pgNotice"></small></div><div role="status" id="pgStatus"></div><div id="pgPlan"></div>'
 const entry=document.createElement('button')
 entry.id='pgEntry';entry.innerHTML=I('list')+' Pedido guiado';entry.className='plain'
 $('hero').querySelector('h1').after(entry,box)
 const original=$('hero').querySelector('h1').textContent
 let files=[],docs=[],plan,opened=false,token=0,scope='',busy=false,source='',serial=Promise.resolve()

 const meter=document.createElement('button')
 meter.id='rodUsage';meter.className='plain';meter.textContent='Uso dos agentes'
 $('agentePadrao').after(meter)
 const group=document.createElement('div')
 group.id='pgAgent'
 $g('Top').after(group)
 let selected='',explicitRoute=false,history=[],undoPlan=null
 const usage=new Map()
 const profiles=()=>Producao.rotas()?.perfis||[]
 const title=p=>p.agente==='agy'?'Antigravity':'Codex'
 const label=p=>title(p)+' · '+p.nome
 const choose=()=>profiles().find(p=>p.id===selected)
 const defaultAI=()=>profiles().find(p=>p.id===Producao.rotas()?.padrao)||profiles()[0]
 const slug=p=>p?.agente==='codex'?(p.modelo||''):''
 function setupRoutes(){
  const list=profiles()
  $g('Mode').replaceChildren(new Option('Local','local'))
  for(const p of list)$g('Mode').add(new Option(label(p),p.id))
  if(!explicitRoute){
   const codex=list.filter(p=>p.agente==='codex')
   selected=(codex.find(p=>p.id===Producao.rotas()?.padrao)||codex[0])?.id||'local'
  }else if(list.length&&!choose())selected='local'
  $g('Mode').value=selected
  renderRoute()
 }
 function renderRoute(){
  const p=choose(),v=usage.get(p?.id)
  group.innerHTML='<button id="pgRoute">'+esc(p?label(p):'Leitura local')+' '+I('down')+'</button><button id="pgRemaining">'+esc(v?shortUsage(v):'Ver uso')+'</button>'
  if(!p){
   const selectAI=document.createElement('button')
   selectAI.textContent='Escolher IA'
   selectAI.onclick=()=>manager(true)
   group.prepend(selectAI)
  }
  $g('Route').onclick=()=>manager(true)
  $g('Remaining').onclick=()=>manager(true)
  notice()
 }
 const shortUsage=v=>v.windows.slice(0,2).map(x=>x.label+' · '+x.remaining+'%').join('  /  ')
 async function queryUsage(p,force=false){
  const old=usage.get(p.id)
  if(!force&&old&&Date.now()-old.at<60000)return old
  if(!Nuvem.online())throw Error('Ligue o motor do PC para consultar.')
  const v=await api('usage',{profile:p.id})
  if(!v.windows?.length)throw Error('Limite indisponível.')
  usage.set(p.id,v)
  if(p.id===Producao.rotas()?.padrao){
   const w=v.windows.find(x=>x.label.includes('5 horas'))||v.windows[0]
   meter.textContent=title(p)+' · '+w.remaining+'% restantes'+(w.label==='5 horas'?' (5 h)':'')
   meter.title=shortUsage(v)+' · '+new Date(v.at).toLocaleTimeString()
  }
  if(p.id===selected&&opened)renderRoute()
  return v
 }
 function manager(guide){
  if(busy)return
  const list=profiles()
  if(!list.length)return Producao.conexoes()
  const current=guide?selected:Producao.rotas()?.padrao
  let idx=Math.max(0,list.findIndex(p=>p.id===current))
  pop(guide?'Agente da conversa':'Uso e roteamento','<section id="pgManager"></section>')
  const root=$('pgManager')
  let turn=0
  function showRoute(refresh=false){
   const p=list[idx],t=++turn
   root.innerHTML='<p>'+(guide?'A troca vale para a próxima mensagem. O plano e os anexos ficam neste projeto.':'O padrão vale para os próximos pedidos de produção. Os que já começaram continuam na conta original.')+'</p><div class="pgChooser"><select class="field" aria-label="Agente e conta">'+list.map(x=>opt(x.id,label(x),p.id)).join('')+'</select><button class="secondary" id="pgCycle" aria-label="Próximo perfil">Próximo →</button></div><div id="pgGauges" role="status">Consultando limites…</div><div class="pgFooter"><button id="pgAccounts" class="plain">'+(guide?'Usar local':'Conexões')+'</button><button id="pgPickProfile" class="primary">'+(guide?'Usar na conversa':'Usar na produção')+'</button></div>'
   const gauges=$('pgGauges')
   root.querySelector('select').onchange=e=>{idx=list.findIndex(a=>a.id===e.target.value);showRoute()}
   $('pgCycle').onclick=()=>{idx=(idx+1)%list.length;showRoute()}
   $('pgAccounts').onclick=()=>{if(!guide)return Producao.conexoes();explicitRoute=true;selected='local';setupRoutes();save();sheet.close()}
   $('pgPickProfile').onclick=async e=>{
    if(guide){explicitRoute=true;selected=p.id;setupRoutes();save();sheet.close();return}
    if(p.id!==current&&!confirm('Usar '+label(p)+' como padrão de produção no PC e nos aparelhos conectados?'))return
    try{e.currentTarget.disabled=true;await Producao.trocarRota(p.id);meter.textContent='Uso dos agentes';sheet.close();queryUsage(p).catch(()=>{})}
    catch{if(root.isConnected){showRoute();toast('Não foi possível trocar o perfil.')}}
   }
   queryUsage(p,refresh).then(v=>{
    if(t!==turn||!gauges.isConnected)return
    gauges.innerHTML='<strong>Uso restante</strong>'+v.windows.map(x=>'<div class="pgGauge"><span>'+esc(x.label)+'</span><b>'+x.remaining+'%</b><meter min="0" max="100" value="'+x.remaining+'"></meter>'+(x.reset?'<small>Renova em '+esc(new Date(x.reset*1000).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}))+'</small>':'')+'</div>').join('')+'<small>Consulta às '+esc(new Date(v.at).toLocaleTimeString('pt-BR'))+' · hora local</small>'
   }).catch(()=>{if(t===turn)gauges.textContent='Uso indisponível. Confira o login desta conta.'}).finally(()=>{
    if(t!==turn||!gauges.isConnected)return
    const refreshBtn=document.createElement('button');refreshBtn.className='plain';refreshBtn.textContent='Atualizar uso';refreshBtn.onclick=()=>showRoute(true);gauges.append(refreshBtn)
   })
  }
  showRoute()
 }
 meter.onclick=()=>manager(false)
 function activeUsage(){
  const p=profiles().find(p=>p.id===Producao.rotas()?.padrao)
  if(p&&!document.hidden&&Nuvem.online())queryUsage(p).catch(()=>{meter.textContent='Uso dos agentes'})
 }
 window.addEventListener('rodolfi-ready',activeUsage)
 setInterval(activeUsage,300000)

 function answerText(candidate,previous){
  const parts=[candidate.summary,...(candidate.questions||[])]
  for(const [i,r] of candidate.steps.entries()){
   const prior=previous?.steps[i]
   const keys=(fields[r.type]||[]).filter(k=>r[k]&&(!prior||prior[k]!==r[k]))
   if(!keys.length)continue
   parts.push([r.words||r.title||labels[r.type],...keys.map(k=>names[k]+'\n'+r[k])].join('\n\n'))
  }
  return parts.filter(Boolean).join('\n\n')
 }
 function line(container,title,value,cls){
  const node=document.createElement('div'),name=document.createElement('b'),body=document.createElement('p')
  node.className=cls;name.textContent=title;body.textContent=value;node.append(name,body);container.append(node)
 }
 function pairedRule(r){
  const list=plan.steps.filter(x=>x.type==='rule'&&x.network===r.network&&(!x.handle||x.handle===r.handle))
  const found=list.filter(x=>x.title===r.title)
  return found.length===1?found[0]:list.length===1?list[0]:null
 }
 function deliveryMatch(r,j){
  return r.network==='Instagram'&&norm(r.handle)===norm(j.label)&&r.date===j.start&&r.title===j.name&&(r.caption||'').trim()===(j.caption||'').trim()
 }
 function showReceipts(area,reels){
  const m=atual(),key=scope
  if(!m||!reels.length)return
  const panel=document.createElement('section')
  panel.id='pgDeliveries'
  $g('Steps').before(panel)
  const refresh=document.createElement('button'),list=document.createElement('div')
  refresh.className='secondary';refresh.textContent='Atualizar recibos'
  const h=document.createElement('strong');h.textContent='Publicações e respostas'
  panel.append(h,refresh,list)
  async function check(){
   if(refresh.disabled)return
   refresh.disabled=true;list.textContent='Consultando o cronograma…'
   try{
    const {items}=await api('guideReceipts',{id:m.id})
    if(!panel.isConnected||key!==scope||atual()?.id!==m.id)return
    list.replaceChildren()
    const pending=[]
    for(const r of reels){
     const card=document.createElement('article'),rule=pairedRule(r)
     list.append(card)
     const matches=items.filter(j=>deliveryMatch(r,j)&&!['Cancelado','Excluído','Falha antes do envio'].includes(j.status))
     const j=matches.length===1?matches[0]:null
     const state=j?[j.status,j.error,'Entrega '+j.id,j.final?'Reel '+j.final:'ID do Reel pendente'].filter(Boolean).join(' · '):matches.length?'Confira os recibos em Envios':r.status?'Sem confirmação de envio · confira o cronograma':'Prévia · sem confirmação de envio'
     line(card,[r.handle,r.date?whenMini(r.date):'Sem data',rule?.words||r.title].join(' · '),state,'pgItem')
     const run=$g('Steps').children[plan.steps.indexOf(r)]?.querySelector('[data-run]')
     if(run&&matches.length){
      run.textContent='Ver no cronograma';run.onclick=()=>go(5)
      if(j)run.closest('details').querySelector('summary small').textContent=j.status+' · '+j.label+' · '+whenMini(j.start)
     }
     if(!matches.length)pending.push(r)
     if(!rule)continue
     const linked=j?.rules?.find(x=>x.words===rule.words)
     const ctrl=$g('Steps').children[plan.steps.indexOf(rule)]?.querySelector('[data-run]')
     if(ctrl&&linked){ctrl.textContent='Ver automação';ctrl.onclick=()=>Automacoes.abrir()}
     const status=linked?(linked.active?'Ativo no Reel '+linked.post:linked.pending?'Aprovado · aguardando o ID do Reel':'Pausado'):'Pendente de aprovação'
     const same=linked&&linked.dm.replace(/\s+/g,' ').trim()===rule.dm.replace(/\s+/g,' ').trim()
     if(ctrl&&linked)ctrl.closest('details').querySelector('summary small').textContent=rule.words+' · '+status
     line(card,'Direct',status+(linked&&!same?' · texto diferente desta prévia':'')+(linked&&rule.reply&&linked.reply!==rule.reply?' · resposta pública não vinculada':''),'pgItem')
     if(j&&/^https:\/\//.test(j.link||'')){
      const a=document.createElement('a');a.href=j.link;a.textContent='Ver publicação';a.target='_blank';a.rel='noopener';card.append(a)
     }
     if(j?.checked&&!j.error&&!linked&&rule.dm&&rule.words&&['Programado na nuvem','Pronto na nuvem','Processando','Publicado'].includes(j.status)){
      const btn=document.createElement('button')
      const snapshot=JSON.stringify([rule.words,rule.dm,rule.reply])
      btn.className='secondary';btn.textContent=rule.reply?'Aprovar Direct e resposta pública':'Aprovar Direct'
      btn.onclick=async()=>{
       if(!deliveryMatch(r,j)||key!==scope||!panel.isConnected||snapshot!==JSON.stringify([rule.words,rule.dm,rule.reply]))return check()
       if(!confirm([j.label+' · '+j.name+' · '+j.start,rule.words,rule.dm,rule.reply,'Ativar para novos comentários após confirmar o Reel publicado? Mantenha o Rodolfo aberto.'].filter(Boolean).join('\n\n')))return
       btn.disabled=true
       try{
        await api('bindDelivery',{id:m.id,approved:true,rule:{net:'Instagram',title:r.title,words:rule.words,dm:rule.dm,reply:rule.reply,cta:rule.cta,version:j.version,delivery:j.id,account:j.account}})
        await check()
       }catch(e){btn.disabled=false;line(card,'Confira a regra',e.message,'pgItem')}
      }
      card.append(btn)
     }
    }
    const batch=$g('Batch')
    if(batch){
     batch.hidden=!pending.length
     batch.textContent='Conferir e aprovar '+pending.length+(pending.length===1?' Reel':' Reels')
     const tip=$g('Next').querySelector('p')
     if(!pending.length&&tip)tip.textContent='Consulte os recibos acima. O Instagram fornece o ID do Reel após a publicação. Deixe o Rodolfo aberto para processar os comentários.'
     batch.pending=pending
     batch.disabled=false
    }
   }catch(e){list.textContent='Sem confirmação. '+e.message}
   finally{refresh.disabled=false}
  }
  refresh.onclick=check
  check()
 }
 function conversation(){
  const area=$g('Plan'),section=document.createElement('div');section.id='pgChat'
  const log=document.createElement('div')
  log.setAttribute('role','log')
  for(const [idx,turn] of history.entries()){
   line(log,'Você',turn.text,'pgUserTurn')
   const old=idx===history.length-1&&undoPlan?.plan&&!turn.full&&turn.answer===plan.summary
   line(log,turn.agent||'Codex',old?answerText(plan,undoPlan.plan):turn.answer,'pgAgentTurn')
  }
  section.innerHTML='<div class="pgFollow"><textarea maxlength="2400" rows="2" aria-label="Continuar a conversa" placeholder="Ex. Mude só a hora para 21h e deixe o Direct mais curto."></textarea><button class="primary" aria-label="Enviar ajuste">'+I('send')+'</button></div><small id="pgChatStatus"></small>'
  section.prepend(log);area.append(section)
  const input=section.querySelector('textarea'),send=section.querySelector('.pgFollow button')
  if(undoPlan){
   const undo=document.createElement('button');undo.className='plain';undo.textContent='Desfazer última resposta'
   undo.onclick=()=>{if(!confirm('Restaurar o plano anterior? Ações externas já realizadas não serão desfeitas.'))return;plan=undoPlan.plan;source=undoPlan.source;history=undoPlan.history;undoPlan=null;draw();save()}
   section.append(undo)
  }
  send.onclick=async()=>{
   if(busy||!input.value.trim())return
   const instruction=input.value.trim(),p=choose(),before=structuredClone(plan),key=scope
   const info=$g('ChatStatus')
   let candidate,agent
   try{
    lock(true)
    if(!p){
     const match=norm(instruction).match(/^(?:mude |troque |altere )?(?:(?:so |apenas )?(?:a hora |o horario )?)?(?:para |pra |as )?([01]?\d|2[0-3])(?:h|:)([0-5]\d)?[.!]?$/)
     const posts=plan.steps.filter(x=>x.type==='post')
     if(!match||posts.length!==1||!posts[0].date||isPack(posts[0])){
      info.textContent='Para uma conversa livre, escolha Codex ou Antigravity no topo. No modo local, use Editar na etapa.'
      return
     }
     candidate=structuredClone(plan)
     const item=candidate.steps.find(x=>x.type==='post')
     item.date=item.date.slice(0,10)+'T'+match[1].padStart(2,'0')+':'+(match[2]||'00')
     item.status='';candidate.summary='Mudei apenas o horário para '+item.date.slice(11)+'.';agent='Local'
    }else{
     if(!Nuvem.online())throw Error('Ligue o motor do PC e tente novamente.')
     if(!confirm('Enviar o pedido original, plano, memória da marca, nomes e trechos dos anexos e últimos ajustes para '+label(p)+'? A revisão usa a conta escolhida.'))return
     progress('Aguardando a revisão de '+label(p)+'…')
     const brief={profile:p.id,model:slug(p),text:$g('Text').value,brand:nomeAtual(),now:new Date().toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'}),continuity:true,continuityRequest:instruction,continuityPlan:plan.steps.map(({previous,status,...r})=>({...r,file:Number.isInteger(r.file)?r.file:-1})),history:history.slice(-4).map(({text,agent,answer})=>({text,agent,answer:answer?.slice(0,1200)})),documents:docs.map((d,file)=>({file,name:d.name,extracts:(d.extracts||[]).join('\n').slice(0,Math.min(6800,Math.floor(19000/docs.length)))})),formats:formats().slice(0,80).map(f=>[f.id,f.name])}
     if(new TextEncoder().encode(JSON.stringify(brief)).length>106000)throw Error('O plano ficou grande. Ajuste uma etapa por vez.')
     const result=(await api('guide',{brief:{...brief,brandContext:await RodUI.context(project)}})).plan
     if(!result?.steps?.length||result.steps.length>32)throw Error('Plano incompleto. Seu rascunho foi mantido.')
     candidate={summary:safe(result.summary),questions:(result.questions||[]).map(safe),steps:result.steps.map((r,i)=>{
      const prior=before.steps[i]
      const next={type:Object.hasOwn(labels,r.type)?r.type:'manual',file:Number.isInteger(r.file)&&files[r.file]?r.file:-1,...Object.fromEntries(['title','note',...Object.keys(names)].map(k=>[k,safe(r[k])]))}
      if(next.file===-1&&prior?.type===next.type&&typeof prior.file==='string'&&prior.title===next.title)next.file=prior.file
      if(prior?.member||prior?.handle){
       if(prior.type!==next.type||prior.file!==next.file||prior.title!==next.title)throw Error('A revisão alterou o vínculo com o calendário. Edite o cartão diretamente.')
       next.member=prior.member;next.handle=prior.handle
      }
      if(prior&&Object.keys(next).every(k=>prior[k]===next[k]))return prior
      return next
     })}
     agent=label(p)
    }
    if(scope!==key||!section.isConnected)return
    const changed=[]
    for(let i=0;i<Math.max(before.steps.length,candidate.steps.length);i++){
     const old=before.steps[i],next=candidate.steps[i]
     if(!old||!next){changed.push((old?'Retirar ':'Adicionar ')+(i+1)+' · '+labels[(old||next).type]);continue}
     const changes=['type','file','title','note',...Object.keys(names)].filter(k=>old[k]!==next[k])
     if(changes.length)changed.push('Etapa '+(i+1)+' · '+changes.map(k=>(names[k]||({file:'Arquivo',title:'Nome',note:'Nota',type:'Ação'})[k])+' → '+safe(next[k]||'remover').slice(0,140)).join(' / '))
    }
    if(before.steps.some(x=>x.member||x.handle)&&candidate.steps.length!==before.steps.length)throw Error('Para preservar o calendário, altere uma etapa por vez.')
    if(!changed.length){info.textContent=[candidate.summary,...candidate.questions].join(' ');history=[...history,{text:instruction,agent,answer:info.textContent,full:true}].slice(-8);save();draw();$g('Chat').querySelector('.pgAgentTurn:last-child')?.scrollIntoView({block:'start'});return}
    if(!confirm([candidate.summary,...changed,'Aplicar apenas ao rascunho?'].join('\n')))return
    undoPlan={plan:before,source,history:history.slice()}
    history=[...history,{text:instruction,agent,answer:answerText(candidate,before),full:true}].slice(-8)
    plan=candidate;source=agent;save();draw();$g('Chat').querySelector('.pgAgentTurn:last-child')?.scrollIntoView({block:'start'})
   }catch(e){info.textContent=e.message}
   finally{lock(false)}
  }
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&(e.ctrlKey||e.metaKey||matchMedia('(pointer:fine)').matches)){e.preventDefault();send.click()}}
 }
 function snippet(r){
  const words=s=>'<span>'+esc(s)+'</span>'
  const kind=r.type
  if(isPack(r))return '<div class="pgMini zip">'+words(files[r.file].name)+words(docs[r.file]?.count+' arquivos')+'</div>'
  if(kind==='post')return '<div class="pgMini paper">'+words(r.caption||'Escolher legenda')+words(r.date?whenMini(r.date):'Escolher horário')+'</div>'
  if(kind==='rule')return '<div class="pgMini chat">'+words(r.words||'Palavra-chave')+words(r.reply||r.dm||'Escrever resposta')+(r.reply&&r.dm?words('Direct · '+r.dm):'')+'</div>'
  if(kind==='campaign')return '<div class="pgMini cash">'+words(r.budget?'R$ '+r.budget:'Definir limite')+words(r.caption||r.url||'Conferir destino')+'</div>'
  if(kind==='video'){
   const f=fmt(r.format||sel[0]),img=f?.assets?.find(x=>x.type?.startsWith('image/'))
   return '<div class="pgMini movie">'+(img&&(img.src||urls[img.key])?'<img alt="Referência do formato" src="'+esc(img.src||urls[img.key])+'">':'')+words(r.script||'Escreva o roteiro')+'</div>'
  }
  return '<div class="pgMini">'+words(r.note||r.title||labels[kind])+'</div>'
 }
 function whenMini(t){return t.slice(8,10)+'/'+t.slice(5,7)+' às '+t.slice(11)+' · Brasília'}

 let pulse
 function setStatus(t){
  clearInterval(pulse)
  const el=$g('Status')
  el.classList.remove('waiting');el.textContent=t
 }
 function progress(message){
  setStatus(message)
  const el=$g('Status'),clock=document.createElement('span'),start=Date.now()
  clock.setAttribute('aria-hidden','true');el.classList.add('waiting');el.append(clock)
  const tick=()=>clock.textContent=Math.floor((Date.now()-start)/1000)+' s'
  tick();pulse=setInterval(tick,1000)
  el.scrollIntoView({block:'nearest'})
 }
 function finishProgress(){if($g('Status').classList.contains('waiting'))setStatus('')}
 
 function show(v){
  if(!v)$g('Plan').querySelectorAll('details').forEach(a=>a.release?.())
  opened=v
  $('hero').classList.toggle('pgOpen',v)
  $('hero').querySelector('h1').textContent=v?'O que você quer fazer hoje?':original
  entry.hidden=v;box.hidden=!v;window.RodUI?.render()
  if(v&&!plan)$g('Text').focus()
 }
 function save(){
  if(!scope||!db)return
  if(scope!==chatKey(project))return
  const key=scope,record=structuredClone({files,docs,plan,text:$g('Text').value,source,selected,explicitRoute,history,undoPlan})
  const owner=project
  serial=serial.then(()=>window.RodUI?.saveChat(key,record,owner)??dbOp('put',key,record)).catch(()=>setStatus('Sem espaço para salvar este plano no navegador.'))
 }
 async function begin(){
  if(busy||!db)return toast('Aguarde o Estúdio carregar.')
  window.dispatchEvent(new Event('rd-chat-switch'))
  const id=project,key=chatKey(project)
  await serial
  const saved=await dbOp('get',key)
  if(project!==id||key!==chatKey(project)||tab!==0)return
  explicitRoute=saved?.explicitRoute??!!(saved?.selected&&saved.selected!=='local');selected=saved?.selected||'local';history=saved?.history||[];undoPlan=saved?.undoPlan||null;setupRoutes();scope=key;files=saved?.files||[];docs=saved?.docs||[];plan=saved?.plan;source=saved?.source||''
  $g('Text').value=saved?.text??''
  window.RodUI?.remember(key,saved,id)
  show(true);showFiles();draw();setStatus('');notice()
  if(source==='Leitura local'&&plan?.steps.length===1&&plan.steps[0].type==='manual'&&plan.steps[0].note==='Escolha o destino deste ZIP.'&&files.length===1){
   lock(true);progress('Conferindo calendário do ZIP…')
   try{
    const updated=await inspect(files[0])
    if(scope===key&&project===id&&updated.calendar?.length){
     const result=local($g('Text').value,[updated])
     if(result.steps.some(r=>r.member)&&result.steps.length<=32){
      docs=[updated];plan=result;showFiles();draw();save()
     }
    }
   }catch{setStatus('Não consegui reler o ZIP. Anexe-o novamente.')}finally{lock(false)}
  }
 }
 function resetPlan(){history=[];undoPlan=null;token++;plan=null;source='';draw();setStatus('');save()}
 function showFiles(){
  $g('Files').replaceChildren()
  files.forEach((f,i)=>{
   const row=document.createElement('div'),a=document.createElement('details')
   a.innerHTML='<summary>'+esc(f.name)+' · '+(docs[i].count||1)+' item(ns)</summary><pre></pre>'
   a.querySelector('pre').textContent=[...docs[i].warnings.slice(0,6),...docs[i].names,...docs[i].extracts].join('\n')
   const del=document.createElement('button');del.innerHTML=I('x');del.setAttribute('aria-label','Remover '+f.name)
   del.onclick=()=>{if(busy)return;files.splice(i,1);docs.splice(i,1);showFiles();resetPlan()}
   row.append(a,del);$g('Files').append(row)
  })
 }
 function lock(v){
  if(!v){finishProgress();if(opened&&scope!==chatKey(project)&&tab===0)queueMicrotask(begin)}
  busy=v;box.classList.toggle('pgBusy',v)
  for(const id of ['Text','Read','Pick','Mode','Close','More','Attach'])$g(id).disabled=v
  box.querySelectorAll('#pgPlan input,#pgPlan textarea,#pgPlan select,#pgPlan button').forEach(el=>el.disabled=v||el.hasAttribute('data-fixed'))
 }
 async function attach(input){
  if(busy||!input.length)return
  lock(true)
  try{
   if(input.length+files.length>12)throw Error('Anexe até 12 arquivos por plano.')
   const pending=[]
   for(const f of input){
    progress('Lendo '+f.name+'…')
    if(!/\.(zip|json|txt|md|csv|srt|mp4)$/i.test(f.name))throw Error('Use ZIP, MP4 ou documentos de texto.')
    pending.push(await inspect(f))
   }
   files.push(...input);docs.push(...pending);showFiles();resetPlan()
  }catch(e){setStatus(e.message)}finally{lock(false)}
 }
 async function api(action,data){
  if(!baseAgenda)await apiForma('list')
  const r=await fetch(baseAgenda+'/api/agenda',{method:'POST',signal:AbortSignal.timeout(160000),headers:{'X-Rodolfi':'local','Content-Type':'application/json'},body:JSON.stringify({op:'automation',action,...data})}).catch(e=>{throw Error(e.name==='TimeoutError'?'Tempo esgotado sem resposta. Seu rascunho foi mantido.':'Sem resposta do PC. Confira a conexão.')})
  if(!r.ok)throw Error('Confira a conexão com o motor do PC.')
  const v=await r.json()
  if(v.error)throw Error(v.error)
  return v
 }
 function notice(){
  $g('Read').innerHTML=(choose()?'Pedir plano ao '+title(choose()):'Ver plano local')+' '+I('send')
  $g('Notice').textContent=choose()?label(choose())+' analisa o texto e trechos dos anexos com sua conta.':'Para conversar, escolha Codex ou Antigravity. A leitura local usa palavras-chave.'
 }
 async function read(){
  const text=$g('Text').value.trim(),ai=!!choose()
  if(busy)return
  if(scope!==chatKey(project))return begin()
  if(!text&&!files.length)return setStatus('Escreva seu pedido ou anexe um arquivo.')
  const t=++token
  lock(true)
  try{
   let result
   if(ai){
    const p=choose()
    if(!p)throw Error('Selecione uma conta Codex em Conexões ou use a leitura local.')
    const brief={text,profile:p.id,model:slug(p),brand:nomeAtual(),now:new Date().toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'}),formats:formats().slice(0,80).map(f=>[f.id,f.name]),documents:docs.map((d,file)=>({file,name:d.name,count:d.count,dae:d.dae,plan:d.plan,names:d.names.join('\n').slice(0,850),extracts:d.extracts.join('\n').slice(0,Math.min(6800,Math.floor(19000/docs.length)))}))}
    const catalog=[]
    docs.forEach((d,file)=>{
     if(!d.calendar?.length||d.dae||d.ads||d.nested?.length)return
     brief.documents[file].extracts=''
     reviewCalendar(d,file,(type,idx,fields)=>catalog.push({...fields,file:idx,type}))
    })
    if(catalog.length){
     brief.calendarActions=catalog.map((r,i)=>({ref:'CSV-'+(i+1),type:r.type,file:r.file,profile:r.handle,date:r.date,video:r.title,keyword:r.words,caption:r.caption,reply:r.reply,dm:r.dm,cta:r.cta}))
    }
    if(new TextEncoder().encode(JSON.stringify(brief)).length>109000)throw Error('Reduza o texto ou divida os anexos.')
    if(!confirm('Enviar o pedido, a marca, a memória salva do projeto, nomes de formatos e trechos dos documentos para '+label(p)+' para análise? Não envie senhas ou dados privados.'))return
    progress('Aguardando o plano de '+label(p)+'…')
    const response=await api('guide',{brief:{...brief,brandContext:await RodUI.context(project)}})
    result=response.plan
    if(catalog.length&&result?.steps?.length){
     const used=new Set()
     for(const step of result.steps){
      const i=brief.calendarActions.findIndex(x=>x.ref===step.title)
      if(i===-1&&step.type==='manual')continue
      if(i<0||catalog[i].type!==step.type||used.has(i))throw Error('A IA não vinculou cada ação ao calendário. Revise o pedido ou use a leitura local.')
      used.add(i)
      Object.assign(step,catalog[i])
     }
     if(used.size!==catalog.length)result.questions=['A IA incluiu apenas parte do calendário. Confira os itens antes de continuar.',...(result.questions||[])]
    }
    }else{
    progress('Organizando o plano neste aparelho…');await new Promise(resolve=>setTimeout(resolve,0))
    const lines=text.split(/\n/).map(x=>x.trim()).filter(Boolean)
    if(!docs.length&&lines.length>1&&lines.every(x=>/^(?:\d+[.)]|[-•])\s+/.test(x))){
     const parts=lines.map(x=>local(x.replace(/^(?:\d+[.)]|[-•])\s+/,''),[]))
     result={summary:'',questions:parts.flatMap(x=>x.questions),steps:parts.flatMap(x=>x.steps)}
    }else result=local(text,docs)
   }
   if(t!==token||scope!==chatKey(project))return
   if(!result?.steps?.length||result.steps.length>32)throw Error('Divida o pedido em planos menores.')
   plan={summary:safe(result.summary),questions:(result.questions||[]).map(safe),steps:result.steps.map(r=>{
    const type=Object.hasOwn(labels,r.type)?r.type:'manual'
    return {type,...((!ai||r.handle&&docs.some(d=>d.calendar?.some(e=>e.perfil===r.handle)))?{member:r.member,handle:r.handle}:{}),file:Number.isInteger(r.file)&&files[r.file]?r.file:-1,...Object.fromEntries(['title','note',...Object.keys(names)].map(k=>[k,safe(r[k])]))}
   })}
   history=[];undoPlan=null;source=ai?label(choose()):'Leitura local';draw();save();setStatus('');box.scrollIntoView({block:'start'})
  }catch(e){setStatus(e.message)}finally{lock(false)}
 }
 const opt=(k,n,v)=>'<option value="'+esc(k)+'" '+(String(k)===String(v)?'selected':'')+'>'+esc(n)+'</option>'
 const isPack=r=>!r.member&&/\.zip$/i.test(files[r.file]?.name||'')
 const icons={format:'layers',post:'cal',rule:'send',campaign:'ads',pixel:'grid',brand:'folder',video:'film',manual:'doc'}
 function detail(r){
  const when=r.date&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(r.date)?r.date.slice(8,10)+'/'+r.date.slice(5,7)+' às '+r.date.slice(11):''
  const name=r.handle||files[r.file]?.name
  return r.status||({
   format:name||'Escolha o ZIP do formato',
   video:r.script||'Falta o roteiro',
   post:isPack(r)?name:[r.network,when||'Escolher horário',name].filter(Boolean).join(' · '),
   rule:[r.words?'Comentou “'+r.words+'”':'Definir palavra-chave',r.dm?'enviar Direct':r.reply?'responder comentário':''].filter(Boolean).join(' → '),
   campaign:[r.budget?'R$ '+r.budget:'Definir orçamento',name||r.url].filter(Boolean).join(' · '),
   pixel:'Confira a conta e crie o pixel na Meta',
   brand:'Abrir cadastro na Central',
   manual:r.note||'Escolha a ação para continuar'
  })[r.type]
 }

 // O pedido original não é reescrito. Cada proposta pertence a uma única etapa.
 function preview(a,r,i){
  const one=s=>a.querySelector(s),panel=one('.pgPreview'),edit=one('.pgEdit'),adjust=one('.pgAdjust'),run=one('[data-run]'),group=one('.pgCommands')
  const kset=(isPack(r)&&['post','campaign'].includes(r.type)?[]:fields[r.type]||[]).filter(k=>!['format','network'].includes(k))
  const options=kset.length?kset:['title']
  const label=k=>({title:'Nome',date:'Horário',caption:r.type==='campaign'?'Texto do anúncio':'Legenda',dm:'Direct',reply:'Resposta pública'})[k]||names[k]
  const text=(tag,value,klass='')=>'<'+tag+' class="'+klass+'">'+esc(value)+'</'+tag+'>'
  const when=v=>/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)?v.slice(8,10)+'/'+v.slice(5,7)+'/'+v.slice(0,4)+' às '+v.slice(11)+' · Brasília':v
  const showValue=(k,v)=>!v?'Ainda vazio':k==='date'?when(v):k==='budget'?'R$ '+v:v
  const file=files[r.file],doc=docs[r.file]
  const clip=typeof r.file==='string'&&r.file.startsWith('v:')?vid(r.file.slice(2)):null
  let url='',rev=0
  function release(){if(url)URL.revokeObjectURL(url);url='';panel.querySelector('video')?.pause()}
  a.release=release
  function paint(){
   release()
   const notes=[]
   let body=''
   const check=(k,msg)=>{if(!r[k]?.trim())notes.push(msg)}
   if(isPack(r)){
    body=text('b',file.name)+text('p',doc.count+' arquivos · '+(doc.dae?'Possível formato DAE':doc.plan?'Plano da Central':'Tipo a conferir'))
    body+=doc.names.slice(0,4).map(n=>text('small',n)).join('')
    if(doc.nested?.length)notes.push('Há pacotes internos. Confira os ZIPs antes de importar.')
    if(doc.warnings.length)notes.push('Alguns arquivos não puderam ser lidos.')
    if(r.type!=='format')notes.push('O ZIP mantém os valores originais. Confira o conteúdo na Central.')
   }else if(['post','campaign'].includes(r.type)){
    const video=file&&/\.mp4$/i.test(file.name)?(url=URL.createObjectURL(file)):clip&&disponivel(clip)?source(clip.clips[0]):''
    body='<div class="pgVisual">'+(video?'<video playsinline controls preload="metadata" src="'+esc(video)+'"></video>':'')+'<div>'+text('b',nomeAtual())+text('small',r.type==='post'?r.network||'Escolher rede':'Campanha de tráfego')+text('p',r.caption||'Adicione uma legenda','pgCopy')+'</div></div>'
    if(video)body+=text('small',file?.name||clip.title)
    else if(r.member)body+=text('small',r.member);else notes.push('Escolha o vídeo em Editar.')
    if(r.date){body+=text('p',when(r.date),'pgDate');if(!(Date.parse(r.date+':00-03:00')>Date.now()))notes.push('Escolha um horário futuro.')}
    else notes.push('Defina o dia e o horário.')
    if(r.type==='post'){
     check('network','Selecione a rede.')
     const rule=pairedRule(r)
     const word=rule?.words?.split(',')[0]?.trim()
     if(word&&!norm(r.caption||'').includes(norm(word)))notes.push('A legenda não menciona a palavra “'+word+'” da resposta automática.')
    }else{
     body+=text('p','Orçamento total · '+showValue('budget',r.budget))+text('small',r.url||'Sem link')
     if(!(Number(r.budget?.replace(',','.'))>0))notes.push('Defina o orçamento total.')
     if(!/^https:\/\/\S+$/.test(r.url))notes.push('Informe o link de destino.')
    }
   }else if(r.type==='rule'){
    const trigger=r.words?.split(',')[0]?.trim()
    body=text('small','Exemplo de comentário')+text('p',trigger||'Falta a palavra-chave','pgIn')
    if(r.reply)body+=text('small','Sua resposta pública')+text('p',r.reply,'pgOut')
    if(r.dm)body+=text('small',r.network==='Facebook'?'Messenger':'Direct')+text('p',r.dm,'pgOut')
    if(r.cta)body+=text('small','Chamada na legenda')+text('p',r.cta)
    if(!trigger)notes.push('Escolha a palavra que inicia a conversa.')
    if(!r.dm&&!r.reply)notes.push('Escreva a resposta pública ou privada.')
    if(/link|https?:/i.test(r.reply||'')&&r.dm&&!/https?:\/\//i.test(r.dm))notes.push('A resposta promete um link. Confira se ele está no Direct.')
    body+=text('small','Simulação · nenhuma mensagem enviada')
   }else if(r.type==='video'){
    const words=r.script?.trim().split(/\s+/).filter(Boolean).length||0
    body=text('b',fmt(r.format||sel[0])?.name||'Roteiro')+text('p',r.script||'Adicione o roteiro','pgCopy')+text('small',words+' palavras · '+Math.ceil(words/2.5)+' s se tudo for narrado')
   }else body=text('b',r.title||labels[r.type])+text('p',r.note||detail(r))
   panel.innerHTML='<div class="pgSample">'+body+'</div>'+notes.map(n=>text('p',n,'pgTip')).join('')
   if(r.member){
    const holder=panel.querySelector('.pgVisual'),entry=doc.calendar?.find(x=>x.arquivo===r.member)?.entry
    const tag=document.createElement('small');tag.textContent='Abrindo vídeo…';holder.prepend(tag)
    if(entry)reelFile(file,entry).then(blob=>{
     if(!holder.isConnected||!a.open||panel.hidden)return
     const player=document.createElement('video')
     player.controls=true;player.playsInline=true;player.preload='metadata'
     player.src=url=URL.createObjectURL(blob);tag.replaceWith(player)
    }).catch(()=>{tag.textContent='Prévia indisponível'})
   }
   const v=panel.querySelector('video')
   if(v)v.onerror=()=>{if(v.isConnected)v.replaceWith(document.createTextNode('Prévia indisponível'))}
   if(r.previous){
    const undo=document.createElement('button')
    undo.className='pgUndo'
    undo.textContent='Desfazer ajuste · '+label(r.previous.k)
    undo.onclick=()=>{r[r.previous.k]=r.previous.old;delete r.previous;r.status='';refresh()}
    panel.append(undo)
   }
  }
  function refresh(){
   save();draw()
   $g('Steps').children[i].open=true
  }
  function mode(which){
   rev++;release()
   panel.hidden=which!=='preview';edit.hidden=which!=='edit';adjust.hidden=which!=='adjust'
   group.hidden=which!=='preview'
   one('[role=status]').textContent=''
   if(which==='preview')paint()
   if(which==='adjust')feedback()
   if(which!=='edit')requestAnimationFrame(()=>{if(a.isConnected&&a.open&&a.getBoundingClientRect().bottom>innerHeight-88)a.scrollIntoView({block:'start'})})
  }
  a.preview=()=>mode('preview')
  one('[data-edit]').onclick=()=>mode('edit')
  one('[data-back]').onclick=()=>mode('preview')
  one('[data-adjust]').onclick=()=>mode('adjust')
  function feedback(){
   const initial=options.includes('caption')?'caption':options.includes('dm')?'dm':options[0]
   adjust.innerHTML='<label>O que você quer mudar?<select data-field>'+options.map(k=>opt(k,label(k),initial)).join('')+'</select></label><textarea rows="3" data-comment maxlength="2500" aria-label="Seu ajuste"></textarea><div class="pgBar"><button data-local>Usar meu texto</button><button data-ask>Pedir crítica</button></div><div class="pgCompare" aria-live="polite"></div><button data-cancel>Voltar à prévia</button>'
   const field=one('[data-field]'),input=one('[data-comment]'),result=one('.pgCompare')
   function reset(){rev++;result.replaceChildren();one('[data-ask]').disabled=false}
   function choose(){
    reset()
    const k=field.value
    input.value=''
    input.placeholder=k==='date'?'Ex. Mude para 21h ou amanhã às 19h':k==='budget'?'Ex. 35,00':'Cole a nova versão ou peça ao Codex algo como “menos formal, sem perder o convite”.'
    one('[data-local]').textContent=['date','budget'].includes(k)?'Propor mudança':'Usar meu texto'
   }
   field.onchange=choose;input.oninput=reset;choose()
   one('[data-cancel]').onclick=()=>mode('preview')
   function compare(k,next,comment){
    let value=safe(next).trim()
    const old=r[k]||''
    if(value===old&&comment)return result.textContent=comment
    if(k==='date'){
     const time=norm(value).match(/(?:^|\s)([01]?\d|2[0-3])(?:h|:)([0-5]\d)?\s*$/)
     const parsed=local('agende no instagram '+value,[]).steps.find(x=>x.type==='post')?.date
     if(parsed)value=parsed
     else if(time&&old&&!/\d\/|amanha|hoje|segunda|terca|quarta|quinta|sexta|sabado|domingo/.test(norm(value)))value=old.slice(0,10)+'T'+time[1].padStart(2,'0')+':'+(time[2]||'00')
     if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)||!(Date.parse(value+':00-03:00')>Date.now()))return result.textContent='Use uma data futura, por exemplo “amanhã às 19h”.'
    }
    if(k==='budget'&&!/^\d+(?:[,.]\d{1,2})?$/.test(value))return result.textContent='Digite somente o valor em reais.'
    if(!value||value===old)return result.textContent=comment||'Escreva uma mudança para comparar.'
    result.innerHTML=(comment?text('p',comment,'pgTip'):'')+text('small','Antes')+text('p',showValue(k,old))+text('small','Proposta')+text('p',showValue(k,value),'pgNew')+'<div class="pgBar"><button data-discard>Descartar</button><button class="primary" data-accept>Aplicar ajuste</button></div>'
    one('[data-discard]').onclick=reset
    one('[data-accept]').onclick=()=>{
     if(scope!==chatKey(project)||!a.isConnected)return
     r.previous={k,old};r[k]=value;r.status='';refresh()
    }
    result.scrollIntoView({block:'center'})
   }
   one('[data-local]').onclick=()=>{reset();compare(field.value,input.value,'')}
   one('[data-ask]').onclick=async()=>{
    const p=choose()||defaultAI(),k=field.value
    if(!p||!Nuvem.online())return result.textContent='Conecte o PC e escolha Codex em Conexões.'
    if(!confirm('Enviar só os textos desta etapa e seu comentário para '+title(p)+' · '+p.nome+' para uma crítica? Isso usa sua conta.'))return
    const request=++rev
    one('[data-ask]').disabled=true
    result.textContent='Avaliando '+label(k).toLowerCase()+'…'
    try{
     const brief={profile:p.id,model:slug(p),revision:true,field:k,comment:input.value.trim()||'Avalie a clareza e proponha uma melhoria concreta.',step:{type:r.type,title:r.title,...Object.fromEntries((fields[r.type]||[]).map(f=>[f,r[f]]))}}
     const response=(await api('guide',{brief})).plan
     if(rev===request&&a.isConnected){
      const turn={text:brief.comment,agent:title(p)+' · '+p.nome,answer:[response.summary,label(k),response.steps[0][k]].filter(Boolean).join('\n\n'),full:true}
      history=[...history,turn].slice(-8)
      const log=$g('Chat').querySelector('[role=log]')
      line(log,'Você',turn.text,'pgUserTurn');line(log,turn.agent,turn.answer,'pgAgentTurn');save()
      compare(k,response.steps[0][k],response.summary)
     }
    }catch(e){if(rev===request)result.textContent=e.message}
    finally{if(rev===request&&a.isConnected)one('[data-ask]').disabled=false}
   }
  }
 }
 function draw(){
  notice()
  const area=$g('Plan');area.querySelectorAll('details').forEach(a=>a.release?.());area.replaceChildren()
  $g('Compose').hidden=!!plan
  $g('Menu').hidden=true
  $g('More').style.visibility=plan?'visible':'hidden'
  if(!plan)return
  const pending=plan.steps.findIndex(x=>!x.status&&!x.member&&!(x.type==='rule'&&x.handle&&plan.steps.some(y=>y.member&&y.title===x.title))),need=!atual()&&plan.steps.some(x=>['rule','campaign','pixel','post'].includes(x.type))
  const verbs={video:'preparar o roteiro',format:'adicionar o formato',post:'programar a publicação',rule:'configurar as respostas',campaign:'montar a campanha',pixel:'conferir o pixel',brand:'cadastrar a marca',manual:'revisar os detalhes'}
  const requests=[...new Set(plan.steps.map(r=>verbs[r.type]))]
  const intro=source&&source!=='Leitura local'?plan.summary:requests.length<=3?'Você quer '+new Intl.ListFormat('pt-BR').format(requests)+'.':'Organizei as '+plan.steps.length+' etapas na ordem de revisão.'
  area.innerHTML='<button id="pgBubble"><span>'+esc($g('Text').value.trim()||files.map(f=>f.name).join(', '))+'</span>'+I('edit')+'</button><div class="pgAnswer">'+document.querySelector('header .logo svg').outerHTML+'<div><b>Entendi seu pedido</b><p>'+esc(intro)+'</p></div></div><div id="pgBrandRow" '+(need?'':'hidden')+'><label for="pgBrand">Qual marca vamos usar?</label><select id="pgBrand">'+opt('','Escolher marca',project)+marcas.map(m=>opt(m.local,m.name,project)).join('')+'</select></div><div id="pgSteps"></div><div id="pgNext"></div>'
  if(plan.steps.length===1&&plan.steps[0].type==='manual'&&plan.steps[0].title==='Conversa'&&source!=='Leitura local'){
   area.querySelector('.pgAnswer b').textContent=source
   area.querySelector('.pgAnswer p').style.whiteSpace='pre-wrap'
   $g('Steps').hidden=true
   $g('Next').hidden=true
  }
  const stateLine=document.createElement('small')
  stateLine.className='pgReceipt'
  const n=plan.steps.filter(x=>x.member).length
  stateLine.textContent=(source==='Leitura local'?'Leitura local · sem envio à IA':source||'Rascunho')+' · '+plan.steps.length+' etapas · '+(plan.steps.some(x=>x.status)?'Confira o estado de cada etapa':'Aguardando revisão')
  if(!$g('Steps').hidden)$g('Bubble').after(stateLine)
  if(source==='Leitura local'&&plan.steps.some(x=>x.type==='manual')){
   const advise=document.createElement('button')
   advise.className='secondary';advise.textContent='Analisar com IA'
   advise.onclick=()=>{if(choose())read();else{$g('Bubble').click();manager(true)}}
   stateLine.after(advise)
  }
  if(n&&source==='Leitura local')area.querySelector('.pgAnswer p').textContent='Encontrei '+n+' vídeos no calendário e '+plan.steps.filter(x=>x.type==='rule').length+' automações. Confira o perfil, os horários e as mensagens antes de prosseguir.'
  $g('Bubble').onclick=()=>{area.querySelectorAll('details').forEach(a=>a.release?.());$g('Compose').hidden=false;area.replaceChildren();$g('Menu').hidden=true;$g('More').style.visibility='hidden';$g('Text').focus()}
  $g('Brand').onchange=async e=>{
   const target=e.target.value
   if(!target||target===project)return draw()
   if(!confirm('Copiar o plano e seus anexos para a outra marca? Você manterá o original.'))return draw()
   const suffix=':'+uid()
   chatSlots.set(target,suffix);sessionStorage.setItem('rodolfi.chat.'+target,suffix);sessionStorage.setItem('rd.project',target)
   const key=chatKey(target)
   undoPlan=null;project=target;scope=key;localStorage.setItem('forma.project',project);$('nomeMarca').textContent=nomeAtual()
   for(const s of plan.steps){s.status='';if(typeof s.file==='string')s.file=-1}
   save();draw();renderGrid()
  }
  plan.steps.forEach((r,i)=>{
   const a=document.createElement('details')
   a.open=false
   const pack=isPack(r)&&['post','campaign'].includes(r.type)
   const opts=Object.keys(labels).map(k=>opt(k,labels[k],r.type)).join('')
   let html='<summary><span class="pgIcon">'+I(icons[r.type])+'</span><span class="pgDesc"><b>'+esc(labels[r.type])+'</b><small>'+esc(detail(r))+'</small></span>'+I('down')+snippet(r)+'</summary><div class="pgBody"><div class="pgPreview"></div><div class="pgAdjust" hidden></div><div class="pgEdit" hidden><label>Ação<select data-k="type">'+opts+'</select></label>'
   a.ontoggle=()=>{if(!a.isConnected)return;if(a.open){for(const d of area.querySelectorAll('details'))if(a!==d)d.open=false;a.preview()}else a.release();$g('Next').hidden=!!area.querySelector('details[open]')}
   if(r.note)html+='<p>'+esc(r.note)+'</p>'
   if(!r.member&&['format','post','campaign','manual'].includes(r.type)){
    html+='<label>Arquivo<select data-k="file">'+opt(-1,'Escolher na ferramenta',r.file)+files.map((f,n)=>opt(n,f.name,r.file)).join('')
    if(['post','campaign'].includes(r.type))html+=state.videos.filter(v=>disponivel(v)&&(project==='all'||v.project===project)).map(v=>opt('v:'+v.id,v.title,r.file)).join('')
    html+='</select></label>'
   }
   if(pack)html+='<p>A Central lerá as datas, contas e textos do ZIP. Confira os dados na revisão.</p>'
   if(r.type==='pixel')html+='<p>Abra Pixels na conta de anúncios. A criação de um pixel novo exige configuração na Meta.</p>'
   for(const k of ['title',...(pack?[]:fields[r.type]||[])]){
    let v=r[k]||'',control
    if(k==='format')control='<select>'+opt('','Manter seleção do editor','')+formats().map(f=>opt(f.id,f.name,v)).join('')+'</select>'
    else if(k==='network')control='<select>'+opt('','Selecione a rede',v)+['Instagram','Facebook'].map(x=>opt(x,x,v)).join('')+'</select>'
    else if(['caption','script','reply','dm'].includes(k))control='<textarea rows="3">'+esc(v)+'</textarea>'
    else control='<input type="'+(k==='date'?'datetime-local':'text')+'" value="'+esc(v)+'">'
    html+='<label>'+esc(names[k]||'Nome')+control.replace(/^<(\w+)/,'<$1 data-k="'+k+'"')+'</label>'
   }
   a.innerHTML=html+'<div class="pgBar"><button data-remove>Retirar etapa</button><button data-back>Ver prévia</button></div></div><div class="pgCommands"><div class="pgBar"><button data-edit>Editar</button><button data-adjust>Pedir ajuste</button></div><button class="primary" data-run>'+action[r.type]+'</button></div><p role="status"></p></div>'
   if(r.handle){const type=a.querySelector('[data-k=type]');if(type){type.disabled=true;type.dataset.fixed=''}}
   preview(a,r,i)
   a.querySelectorAll('[data-k]').forEach(el=>el.oninput=()=>{
    const k=el.dataset.k
    r[k]=k==='file'&&!el.value.startsWith('v:')?Number(el.value):el.value
    delete r.previous;r.status='';a.querySelector('summary small').textContent=detail(r);a.querySelector('.pgMini').outerHTML=snippet(r);undoPlan=null;save()
    if(['type','file'].includes(k)){draw();const el=area.querySelectorAll('details')[i];el.open=true;el.addEventListener('toggle',()=>el.querySelector('[data-edit]').click(),{once:true})}
   })
   a.querySelector('[data-remove]').onclick=()=>{undoPlan=null;plan.steps.splice(i,1);if(!plan.steps.length)plan=null;draw();save()}
   a.querySelector('[data-run]').onclick=async()=>{
    if(busy)return
    const msg=a.querySelector('[role=status]')
    lock(true);msg.textContent='Preparando…'
    try{
     if(scope!==chatKey(project))throw Error('Volte ao projeto deste plano.')
     const status=await run(r)
     if(status){r.status=status;save();draw()}else msg.textContent=''
    }catch(e){msg.textContent=e.message||'Confira os dados da etapa.'}finally{lock(false)}
   }
   $g('Steps').append(a)
  })
  const next=$g('Next')
  const reels=plan.steps.filter(x=>x.member&&x.type==='post')
  if(!need&&reels.length){
   showReceipts(area,reels)
   const batch=document.createElement('button')
   batch.id='pgBatch';batch.className='primary';batch.hidden=true;batch.textContent='Conferir e aprovar'
   batch.onclick=async()=>{
    if(busy)return
    const m=atual(),key=scope,reels=batch.pending
    if(!reels?.length)return
    lock(true)
    try{
     const {targets}=await api('guideTargets',{id:m.id})
     const media=[],publicacoes=[]
     for(const r of reels){
      const dest=targets.filter(x=>x.net==='Instagram'&&norm(x.name)===norm(r.handle))
      if(dest.length!==1||r.network!=='Instagram')throw Error('Selecione a marca de '+r.handle+' para continuar.')
      if(!r.caption||!(Date.parse(r.date+':00-03:00')>Date.now()))throw Error('Revise os horários e as legendas.')
      const e=docs[r.file]?.calendar?.find(row=>row.arquivo===r.member)?.entry
      progress('Abrindo vídeo '+(media.length+1)+' de '+reels.length+'…')
      const arquivo='reel-'+(media.length+1)+'.mp4'
      media.push(new File([await reelFile(files[r.file],e)],arquivo,{type:'video/mp4'}))
      publicacoes.push({nome:r.title,legenda:r.caption,arquivo,data:r.date.slice(0,10),horario:r.date.slice(11,16),contas:[dest[0].id]})
     }
     if(scope!==key||m.id!==atual()?.id||tab!==0)return
     const data={tipo:'publicacoes',projeto:m.name,fuso:'America/Sao_Paulo',aprovacao_obrigatoria:true,publicacoes}
     go(5,{command:'media',reviewPosts:true,files:[new File([JSON.stringify(data)],'plano.json',{type:'application/json'}),...media]})
    }catch(e){setStatus(e.message)}finally{lock(false)}
   }
   next.append(batch)
  }
  if(!need&&pending>=0){
   const step=plan.steps[pending]
   const q=source&&source!=='Leitura local'&&pending===0?plan.questions[0]:''
   if(q){const ask=document.createElement('p');ask.textContent=q;next.append(ask)}
   const review=document.createElement('button')
   review.className='primary';review.textContent='Ver prévia · '+(pending+1)+' de '+plan.steps.length
   review.onclick=()=>{const d=area.querySelectorAll('details')[pending];d.open=true;d.scrollIntoView({block:'nearest'})}
   next.append(review)
  }
  if(!need&&pending===-1&&!reels.length)next.textContent='Confira o resultado em cada ferramenta. Abrir um formulário não confirma o envio.'
  if(!need&&reels.length){
   const tip=document.createElement('p')
   tip.textContent='Confira as prévias e escolha Conferir e aprovar. No cronograma, confirme em Aprovar e agendar. Volte aqui e atualize os recibos para aprovar cada Direct. As respostas dependem do Reel publicado e do Rodolfo aberto.'
   next.prepend(tip)
  }
  const bar=$g('Menu')
  bar.innerHTML='<button>Adicionar etapa</button><button>Copiar JSON</button><button>Novo pedido</button><button>Trocar marca</button>'
  bar.children[3].onclick=()=>{bar.hidden=true;$g('BrandRow').hidden=false;$g('Brand').focus()}
  bar.children[0].onclick=()=>{plan.steps.push({type:'manual',file:-1});draw();area.querySelector('details:last-of-type').open=true;save()}
  bar.children[1].onclick=async()=>{await navigator.clipboard.writeText(JSON.stringify({marca:nomeAtual(),pedido:$g('Text').value,arquivos:files.map(f=>f.name),...plan},null,2));setStatus('Plano copiado sem os anexos.')}
  bar.children[2].onclick=()=>{if($('rdActions'))return $('rdActions').querySelector('[data-r=new]').click();if(confirm('Limpar este rascunho? As ações já realizadas serão preservadas.')){files=[];docs=[];$g('Text').value='';resetPlan();showFiles()}}
  bar.onclick=()=>{bar.hidden=true};conversation()
 }

 async function run(r){
  const f=files[r.file],m=atual()
  if(r.status&&r.type!=='manual'&&!confirm('Reabrir esta etapa? Confira se já existe um rascunho antes de repetir.'))return
  if(r.type==='manual')return 'Revisado'
  if(r.type==='video'){
   if(!r.script?.trim())throw Error('Preencha o roteiro.')
   if(idea.value.trim()&&idea.value!==r.script&&!confirm('Substituir o roteiro no editor?'))return
   if(r.format&&!fmt(r.format))throw Error('Selecione um formato disponível.')
   if(r.format){sel=[r.format];applyFormat(r.format)}
   show(false);idea.value=r.script;resize();compose();idea.focus()
   return 'No editor'
  }
  if(!Nuvem.online())throw Error('Ligue o motor do PC para continuar.')
  if(r.type==='brand'){abrirCadastro();return 'Cadastro aberto'}
  if(r.type==='format'){
   if(!isPack(r))throw Error('Selecione um ZIP de formato.')
   if(docs[r.file]?.nested?.length&&!docs[r.file]?.dae)throw Error('Anexe o ZIP interno do formato separadamente.')
   if(!confirm('Importar '+f.name+' na biblioteca? Faça isso apenas com arquivos de origem confiável.'))return
   const [item]=await importarFormatos([f])||[]
   if(!item?.ok)throw Error(item?.erro||'Confira a importação antes de continuar.')
   if(item.id&&fmt(item.id)&&plan.steps.filter(x=>x.type==='format').length===1){
    for(const s of plan.steps)if(s.type==='video'&&!s.format)s.format=item.id
   }
   return item.igual?'Já estava na biblioteca':'Importado'
  }
  if(!m)throw Error('Selecione a marca de destino acima para continuar.')
  if(r.handle){
   const {targets}=await api('guideTargets',{id:m.id})
   if(r.network!=='Instagram'||!targets.some(t=>t.net==='Instagram'&&norm(t.name)===norm(r.handle)))throw Error('Escolha a marca ligada a '+r.handle+' antes de continuar.')
  }
  if(r.type==='rule'){
   if(!['Instagram','Facebook'].includes(r.network))throw Error('Escolha a rede.')
   Automacoes.preparar(m.id,{title:r.title,net:r.network,words:r.words||'',reply:r.reply||'',dm:r.dm||'',cta:r.cta||'',post:''})
   return 'Formulário aberto'
  }
  if(r.type==='pixel'){go(6);return 'Abra Pixels'}
  const ads=r.type==='campaign',area=ads?6:5
  let media=f
  if(r.member){
   const entry=docs[r.file]?.calendar?.find(x=>x.arquivo===r.member)?.entry
   if(!entry||r.type!=='post')throw Error('Confira o vídeo e o tipo de etapa.')
   media=await reelFile(f,entry)
  }
  if(typeof r.file==='string'&&r.file.startsWith('v:')){
   const v=vid(r.file.slice(2))
   if(!v||v.project!==project||!disponivel(v))throw Error('Confira o vídeo da marca.')
   const url=new URL(source(v.clips[0]),location.href)
   if(url.origin!==location.origin)throw Error('Confira a origem do vídeo.')
   const res=await fetch(url)
   if(!res.ok)throw Error('Não consegui abrir o vídeo.')
   media=new File([await res.blob()],'video.mp4',{type:'video/mp4'})
  }
  if(!media){go(area);return 'Painel aberto · falta anexar mídia'}
  if(isPack(r)){
   if(docs[r.file]?.dae)throw Error('Separe o DAE do pacote de publicação.')
   go(area,{command:'media',files:[media]});return 'Enviado à revisão'
  }
  if(!/\.mp4$/i.test(media.name))throw Error('Selecione um vídeo MP4 ou um ZIP da Central.')
  if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(r.date)||!(Date.parse(r.date+':00-03:00')>Date.now()))throw Error('Escolha uma data futura no horário de Brasília.')
  if(!r.caption?.trim())throw Error('Preencha o texto.')
  const data={tipo:ads?'anuncios':'publicacoes',projeto:m.name,fuso:'America/Sao_Paulo',aprovacao_obrigatoria:true}
  const name=r.title||'Vídeo',arquivo='video.mp4'
  if(ads){
   const valor=Number(r.budget?.replace(',','.'))
   if(!Number.isFinite(valor)||valor<=0||!/^https:\/\/\S+$/.test(r.url))throw Error('Confira o orçamento total e o link HTTPS.')
   data.campanhas=[{nome:name,inicio:r.date+':00-03:00',objetivo:'trafego',estrutura:'1-1-1',orcamento:{tipo:'total',valor,distribuicao:'ABO'},criativos:[{nome:name,arquivo,titulo:name,texto_principal:r.caption,url_destino:r.url,botao:'Saiba mais'}]}]
  }else{
   const {targets}=await api('guideTargets',{id:m.id})
   const dest=targets.filter(a=>a.net===r.network)
   if(dest.length!==1)throw Error('Confira a rede e a conta da marca.')
   data.publicacoes=[{nome:name,legenda:r.caption,arquivo,data:r.date.slice(0,10),horario:r.date.slice(11,16),contas:[dest[0].id]}]
  }
  if(scope!==chatKey(project)||tab!==0)throw Error('Volte ao projeto para revisar.')
  go(area,{command:'media',reviewPosts:!ads,files:[new File([JSON.stringify(data)],ads?'campanhas.json':'plano.json',{type:'application/json'}),new File([media],arquivo,{type:'video/mp4'})]})
  return 'Enviado à revisão'
 }
 $g('Attach').onclick=()=>$g('Pick').click()
 $g('More').onclick=()=>{$g('Menu').hidden=!$g('Menu').hidden}
 entry.onclick=begin
 const adapt=document.createElement('button')
 adapt.id='pgAdapt';adapt.className='plain';adapt.innerHTML=I('film')+' Adaptar anúncio'
 $g('Compose').append(adapt)
 adapt.onclick=()=>{
  const p=choose()
  PreRodolfo.open({id:project,brand:nomeAtual(),profile:p?.agente==='codex'?{profile:p.id,model:slug(p)}:null,file:files.find(f=>/\.mp4$/i.test(f.name)),text:$g('Text').value}).catch(()=>toast('Abra a marca e tente de novo.'))
 }
 $g('Close').onclick=()=>show(false)
 $g('Text').oninput=resetPlan
 $g('Mode').onchange=()=>{explicitRoute=true;selected=$g('Mode').value;renderRoute();save()};window.addEventListener('rodolfi-ready',()=>{if(opened)setupRoutes()})
 $g('Pick').onchange=e=>{attach([...e.target.files]);e.target.value=''}
 $g('Read').onclick=read
 for(const n of ['dragover','drop'])box.addEventListener(n,e=>{e.preventDefault();e.stopPropagation();if(n==='drop')attach([...e.dataTransfer.files])})
 new MutationObserver(()=>{if(opened&&scope!==chatKey(project)&&!busy){show(false);if(tab===0)begin()}}).observe($('nomeMarca'),{childList:true})
 return {begin,editor:()=>show(false),busy:()=>busy}
})()


// Conversas locais por projeto. O primeiro pedido mantém sua chave original.
window.RodUI=(()=>{
 let rail,threads=[],filter=''
 const mobile=matchMedia('(max-width: 820px)')
 const index='rodolfi-conversas-v1'
 const chat=()=>!tab&&!$('pedidoGuiado').hidden
 const button=(icon,name,key)=>'<button type="button" data-r="'+key+'" title="'+esc(name)+'" aria-label="'+esc(name)+'">'+I(icon)+'<span>'+esc(name)+'</span></button>'
 const main=[['edit','Nova conversa','new'],['search','Pesquisar','search'],['home','Dashboard','dash'],['plugin','Plugins','plugins'],['target','Prospecção','prospect'],['list','E-mail Studio','mailLab'],['trend','Oportunidades',15],['film','Criativos','video'],['grid','Sites e funis',16],['cal','Cronograma',5],['dots','Mais','more']]
 const extra=[['layers','Formatos',1],['save','Salvos',2],['folder','Biblioteca',8],['ads','Anúncios',6],['grid','Produtos',9],['link','Afiliados',14],['plugin','Automações','auto'],['tune','Conexões','connect']]
 const expanded=new Set(), channel=typeof BroadcastChannel==='function'?new BroadcastChannel('rd-conversas'):null
 const title=t=>t.custom||t.name
 const projectName=id=>state.projects.find(p=>p.id===id)?.name||'Geral'
 const memoryKey=id=>'rd-memory-v1:'+id
 const fields=[['about','Sobre a marca','O que a marca oferece e para quem?'],['products','Produtos e links','Uma oferta por linha'],['tone','Voz e identidade visual','Tom, cores, referências e estilo'],['notes','Preferências permanentes','O que lembrar nas próximas conversas?']]
 const context=async id=>id==='all'?null:(await dbOp('get',memoryKey(id)))?.data||null
 const panelActive=()=>!!$('rdBoard')&&!$('rdBoard').hidden
 let mode='',section='',rev=0
 function sync(list){
  threads=list.sort((a,b)=>b.at-a.at)
  render()
  if(panelActive()&&section!=='context')paint()
 }
 function mutate(change){
  return new Promise((ok,no)=>{
   const tx=db.transaction('data','readwrite'),st=tx.objectStore('data'),req=st.get(index)
   let list
   req.onsuccess=()=>{
    list=req.result||[]
    change(list,st)
    st.put(list,index)
   }
   tx.oncomplete=()=>{sync(list);channel?.postMessage('index');ok()}
   tx.onabort=()=>no(tx.error)
  })
 }
 function refresh(){return dbOp('get',index).then(v=>sync(v||[]))}
 function saveChat(key,r,id){
  if(!rail)return dbOp('put',key,r)
  return mutate((list,st)=>{
   st.put(r,key)
   const name=(r.text?.trim()||r.files?.[0]?.name||'').replace(/\s+/g,' ').slice(0,72)
   const i=list.findIndex(t=>t.key===key),old=list[i]
   if(!name){if(old&&!old.pin&&!old.custom)list.splice(i,1);return}
   const item={...old,project:id,key,name,turns:r.history?.length||0,at:Date.now(),files:r.files.map(f=>f.name)}
   if(i<0)list.push(item);else list[i]=item
  })
 }
 function remember(key,r,id){
  if(!rail||!r||threads.some(t=>t.key===key&&t.files))return
  const name=(r.text?.trim()||r.files?.[0]?.name||'').slice(0,72)
  if(name)mutate(list=>{const old=list.find(t=>t.key===key),files=r.files?.map(f=>f.name)||[];if(!old)list.push({key,project:id,name,at:0,files});else old.files??=files}).catch(()=>toast('Histórico indisponível.'))
 }
 function update(t,values){
  return mutate(list=>{const old=list.find(x=>x.key===t.key);if(old)Object.assign(old,values)}).catch(()=>toast('Não foi possível atualizar a conversa.'))
 }
 const rowChat=t=>{
  const i=threads.indexOf(t)
  return '<div class="rdThread '+(!panelActive()&&chat()&&chatKey(project)===t.key?'chosen':'')+'">'+button(t.pin?'pin':'bubble',title(t),'thread:'+i)+button('dots','Opções da conversa','options:'+i)+'</div>'
 }
 function navigation(){
  const match=s=>s.toLocaleLowerCase().includes(filter)
  const list=threads.filter(t=>!t.archived&&(match(title(t))||match(t.name)))
  const group=(s,v,extra='')=>v||extra?'<div class="rdLabel">'+s+extra+'</div>'+v:''
  const projects=state.projects.map((p,i)=>{
   const mine=list.filter(t=>t.project===p.id).sort((a,b)=>Number(!!b.pin)-Number(!!a.pin)),open=expanded.has(p.id)
   if(!match(p.name)&&(!filter||!mine.length))return ''
   return '<div class="rdProject '+(p.id===project?'selected':'')+'">'+
    button('down',open?'Recolher':'Expandir','expand:'+i)+
    button('folder',p.name,'proj:'+i)+button('plus','Nova conversa em '+p.name,'add:'+i)+button('dots','Opções de '+p.name,'settings:'+i)+'</div>'+
    (open&&!filter?'<div class="rdTree">'+(mine.slice(0,4).map(rowChat).join('')||button('plus','Iniciar conversa','add:'+i))+(mine.length>4?button('list','Ver todas ('+mine.length+')','all:'+i):'')+'</div>':'')
  }).join('')
  const recent=list.filter(t=>t.project!==project&&!t.pin&&(filter||!expanded.has(t.project)))
  $('rdList').innerHTML=pcSide()+group('Fixados',list.filter(t=>t.pin&&(!expanded.has(t.project)||filter)).map(rowChat).join(''))+
   group('Projetos',projects,button('plus','Novo projeto','projects'))+
   group(filter?'Resultados':'Recentes',recent.slice(0,filter?100:8).map(rowChat).join(''))+
   (filter&&!list.length&&!projects?'<small>Nenhum resultado</small>':'')+
   (threads.length?button('list','Todas as conversas','history'):'')
  rail.querySelector('[data-r=dash]').classList.toggle('current',mode==='dash')
 }
 function chooseProject(id){
  if(PedidoGuiado.busy()){toast('Aguarde o fim da análise.');return false}
  if(id!=='all'&&!state.projects.some(p=>p.id===id))return false
  if(id!==project)PedidoGuiado.editor()
  project=id
  localStorage.setItem('forma.project',id);sessionStorage.setItem('rd.project',id)
  if(atual())localStorage.setItem('central.last',atual().id)
  $('nomeMarca').textContent=nomeAtual()
  if(id!=='all')expanded.add(id)
  return true
 }
 function createProject(){
  pop('Novo projeto','<form id="rdCreate"><input class="field" required maxlength="55" placeholder="Nome do projeto" aria-label="Nome do projeto"><div class="foot"><button type="button" class="plain" id="rdCentral">Cadastrar marca na Central</button><button class="primary">Criar projeto local</button></div></form>')
  $('rdCreate').querySelector('input').focus()
  $('rdCreate').onsubmit=e=>{
   e.preventDefault()
   const name=e.target.querySelector('input').value.trim()
   if(!name||PedidoGuiado.busy())return
   const id=uid()
   state.projects.unshift({id,name});persist();sheet.close();chooseProject(id);openPanel('project')
  }
  $('rdCentral').onclick=()=>{sheet.close();abrirCadastro()}
 }
 function startThread(id,t){
  if(!chooseProject(id))return
  switchChat(t?t.key.slice(('guia-v1-'+id).length):':'+uid())
 }
 function options(t){
  pop('Conversa','<form id="rdRename"><input class="field" aria-label="Título da conversa" maxlength="90" required value="'+esc(title(t))+'"><button class="primary">Renomear</button></form><div class="rdOps">'+button('pin',t.pin?'Desafixar':'Fixar','pin')+button('copy','Duplicar conversa','copy')+button('folder','Mover para projeto','move')+button('save',t.archived?'Restaurar':'Arquivar','archive')+'</div>')
  $('rdRename').onsubmit=e=>{e.preventDefault();const custom=e.target.querySelector('input').value.trim();if(custom){update(t,{custom});sheet.close()}}
  sheet.querySelector('.rdOps').onclick=async e=>{
   const k=e.target.closest('button')?.dataset.r
   if(!k)return
   sheet.close()
   if(k==='move'){
    if(PedidoGuiado.busy())return toast('Aguarde o fim da análise.')
    const choices=state.projects.filter(p=>p.id!==t.project)
    if(!choices.length)return toast('Crie outro projeto primeiro.')
    pop('Mover para projeto','<p>A conversa e os anexos vão para o destino. A original ficará arquivada. A memória de cada marca continua separada.</p><div class="rdOps">'+choices.map((p,i)=>button('folder',p.name,i)).join('')+'</div>')
    sheet.querySelector('.rdOps').onclick=async event=>{
     const dest=choices[event.target.closest('button')?.dataset.r]
     if(!dest||!confirm('Incluir a conversa e seus anexos em '+dest.name+'?'))return
     sheet.close()
     const original=await dbOp('get',t.key)
     if(!original)return toast('Conversa indisponível.')
     const key='guia-v1-'+dest.id+':'+uid()
     try{
      const moved={...t,key,project:dest.id,at:Date.now(),archived:false}
      await mutate((list,st)=>{
       const current=list.find(x=>x.key===t.key)
       if(!current)return
       current.archived=true;current.pin=false;st.add(original,key);list.push(moved)
      })
      if(chatKey(t.project)===t.key){
       const suffix=':'+uid()
       chatSlots.set(t.project,suffix)
       for(const storage of [sessionStorage,localStorage])storage.setItem('rodolfi.chat.'+t.project,suffix)
      }
      startThread(dest.id,moved)
     }catch{toast('Não foi possível mover a conversa. Confira o armazenamento.')}
    }
    return
   }
   if(k==='copy'){
    const original=await dbOp('get',t.key)
    if(!original)return toast('Conversa indisponível.')
    const key='guia-v1-'+t.project+':'+uid()
    try{
     await mutate((list,st)=>{st.add(original,key);list.push({...t,key,custom:title(t)+' · cópia',at:Date.now(),pin:false,archived:false})})
    }catch{toast('Espaço insuficiente para duplicar.')}
   }else{
    await update(t,k==='pin'?{pin:!t.pin}:{archived:!t.archived,pin:false})
    if(k==='archive'&&!t.archived&&chatKey(t.project)===t.key){
     const suffix=':'+uid()
     chatSlots.set(t.project,suffix)
     for(const storage of [sessionStorage,localStorage])storage.setItem('rodolfi.chat.'+t.project,suffix)
     if(chat()&&!panelActive()&&project===t.project)switchChat(suffix)
    }
   }
  }
 }
 function handle(k,n,b){
  if(k==='agenda'){if(chooseProject(marcas[n].local))go(5);return true}
  if(k==='expand'){
   const id=state.projects[n].id
   if(expanded.has(id))expanded.delete(id);else expanded.add(id)
   render();return true
  }
  if(!['dash','proj','all','add','history','thread','options','settings','tab','site','clip','widgets','central','newsite','schedule','pending','refresh','projectsTop'].includes(k))return false
  const t=threads[n],p=state.projects[n]
  drawer(false);filter=$('rdSearch').value='';$('rdSearch').hidden=true
  if(k==='options')options(t)
  if(k==='thread')startThread(t.project,t)
  if(k==='add')startThread(p.id)
  if(k==='dash'||k==='history')openPanel('dash',k==='history'?'chats':'overview')
  if(['proj','all','settings'].includes(k)&&chooseProject(p.id))openPanel('project',k==='all'?'chats':k==='settings'?'context':'overview')
  if(k==='tab')openPanel(mode,n)
  if(k==='site'){
   const item=shownSites[n]
   if(chooseProject(item.owner))go(16,{siteId:item.id})
  }
  if(k==='clip')openVideo(shownVideos[n].id)
  if(k==='projectsTop')$('rdBoard').querySelector('.rdCards')?.scrollIntoView({block:'center'})
  if(k==='widgets')widgets()
  if(k==='central')menuMarca()
  if(k==='newsite')go(16)
  if(k==='schedule')go(5)
  if(k==='pending'){if(chooseProject(shownPending[n].project)){PedidoGuiado.editor();go(0)}}
  if(k==='refresh')paint()
  render()
  return true
 }
 function leave(){
  if(!$('rdBoard'))return
  rev++;mode='';section='';$('rdBoard').hidden=true;$('rdBoard').replaceChildren()
  document.body.classList.remove('rdPanel')
 }
 function restore(){
  if(!rail)return false
  const parts=location.hash.slice(1).split('/')
  if(['plugins','prospeccao'].includes(parts[0])){openPanel(parts[0]==='plugins'?'plugins':'prospect','overview',false);return true}
  if(!['dashboard','projeto'].includes(parts[0]))return false
  if(parts[0]==='projeto'&&!chooseProject(parts[2]))return false
  openPanel(parts[0]==='dashboard'?'dash':'project',parts[1],false);return true
 }
 function openPanel(kind,part='overview',push=true){
  if(sheet.open)sheet.close()
  if(tab!==0)go(0,{restore:true})
  mode=kind;section=part
  const hash=kind==='plugins'?'#plugins':kind==='prospect'?'#prospeccao':kind==='dash'?'#dashboard/'+section:'#projeto/'+section+'/'+project
  if(push&&location.hash!==hash)history.pushState(null,'',hash)
  $('rdBoard').hidden=false;document.body.classList.add('rdPanel')
  render();if(kind==='plugins')pluginPage($('rdBoard'));else if(kind==='prospect')prospectPage($('rdBoard'));else paint();window.scrollTo(0,0)
 }
 function setupPanel(){
  const board=document.createElement('section');board.hidden=true;board.id='rdBoard'
  document.querySelector('main').prepend(board);board.onclick=act
  if(project!=='all')expanded.add(project)
  if(channel)channel.onmessage=()=>refresh()
  window.addEventListener('storage',e=>{if(e.key?.startsWith('market.2.')&&panelActive()&&section!=='context')paint()})
  window.addEventListener('rd-production',()=>{if(panelActive()&&['overview','clips'].includes(section))paint()})
  refresh().then(async()=>{
   const req=db.transaction('data').objectStore('data').getAllKeys()
   req.onsuccess=async()=>{
    const keys=new Set(req.result)
    for(const id of ['all',...state.projects.map(p=>p.id)]){
     const k='guia-v1-'+id
     if(keys.has(k)&&!threads.some(t=>t.key===k))remember(k,await dbOp('get',k),id)
    }
   }
  }).catch(()=>toast('Histórico indisponível neste navegador.'))
 }


 const widgetNames={chats:'Conversas',clips:'Vídeos',sites:'Sites salvos',queue:'Produções pendentes',agenda:'Próximas publicações',prospects:'Prospecção',tools:'Plugins instalados'}
 const widgetKey=()=>mode==='dash'?'rd-widgets:global':'rd-widgets:project:'+project
 const visibleWidgets=()=>{try{return JSON.parse(localStorage.getItem(widgetKey()))||Object.keys(widgetNames).slice(0,5)}catch{return Object.keys(widgetNames).slice(0,5)}}
 function widgets(){
  const enabled=visibleWidgets(),key=widgetKey()
  pop('Personalizar painel','<form id="rdWidgets">'+Object.entries(widgetNames).map(([id,label])=>'<label><input type="checkbox" value="'+id+'" '+(enabled.includes(id)?'checked':'')+'>'+label+'</label>').join('')+'<button class="primary">Aplicar</button></form>')
  $('rdWidgets').onsubmit=e=>{
   e.preventDefault();const values=[...e.target.querySelectorAll(':checked')].map(i=>i.value)
   if(!values.length)return toast('Escolha pelo menos um widget.')
   localStorage.setItem(key,JSON.stringify(values));sheet.close();paint()
  }
 }
 let shownSites=[],shownVideos=[],shownPending=[]
 const empty=s=>'<p class="rdEmpty">'+esc(s)+'</p>'
 const card=(name,content,key)=>'<section class="rdBlock"><div class="rdLine"><h3>'+name+'</h3>'+(key?button('trend','Ver tudo','tab:'+key):'')+'</div>'+content+'</section>'
 let scheduleCache,readingSchedule
 async function agendaWidget(host,owner){
  try{
   if(!scheduleCache||Date.now()-scheduleCache.at>30000){
    readingSchedule??=fetch((baseAgenda||location.origin)+'/api/agenda',{method:'POST',headers:{'X-Rodolfi':'local','Content-Type':'application/json'},body:JSON.stringify({op:'automation',action:'dashboardSchedule'})}).then(r=>r.json()).then(r=>{
     if(!Array.isArray(r.items))throw Error()
     return {items:r.items,at:Date.now()}
    }).finally(()=>readingSchedule=null)
    scheduleCache=await readingSchedule
   }
   if(!host.isConnected)return
   const posts=scheduleCache.items.filter(j=>!owner||j.pid===owner)
   host.innerHTML=posts.slice(0,6).map(j=>{
    const i=marcas.findIndex(m=>m.id===j.pid)
    if(i<0)return ''
    const date=j.start.slice(8,10)+'/'+j.start.slice(5,7)+' às '+j.start.slice(11,16)
    return button('cal',[date,marcas[i].name,j.label,j.name,j.status].filter(Boolean).join(' · '),'agenda:'+i)
   }).join('')||empty('Nenhum agendamento futuro confirmado neste PC.')
  }catch{host.textContent='Cronograma local indisponível.'}
 }
 function paint(){
  if(!panelActive()||!['dash','project'].includes(mode))return
  const out=$('rdBoard'),single=mode==='project',id=project,ver=++rev
  const projects=single?state.projects.filter(p=>p.id===id):state.projects
  const include=pid=>!single||pid===id
  const all=threads.filter(t=>include(t.project)),chats=all.filter(t=>!t.archived)
  const videos=shownVideos=state.videos.filter(v=>include(v.project)&&!((v.id==='pip-demo'||/^v\d+$/.test(v.id))&&v.project==='base'&&!v.version)&&v.clips?.length&&!Acervo.excluido(v.id)&&!jobs[v.id])
  const queue=shownPending=(Producao.pendencias?.()||[]).filter(j=>include(j.project))
  const sites=shownSites=[]
  let bad=false
  for(const m of marcas.filter(x=>include(x.local))){
   try{
    const data=JSON.parse(localStorage.getItem('market.2.'+m.id)||'{}')
    for(const s of data.sites||[])sites.push({owner:m.local,id:s.id,name:s.a?.title||'Sem título',kind:s.a?.kind||'Página'})
   }catch{bad=true}
  }
  const tabs={overview:'Visão geral',chats:'Conversas',clips:'Criativos',sites:'Sites',files:'Arquivos',...(single?{context:'Contexto'}:{}),archive:'Arquivadas'}
  if(!Object.hasOwn(tabs,section))section='overview'
  const overview=section==='overview',visible=visibleWidgets()
  let html='<div class="rdLine rdTitle"><div><small>'+(single?'Projeto':'Seu espaço')+'</small><h1>'+esc(single?projectName(id):'Dashboard')+'</h1></div><div>'+(overview?button('tune','Widgets','widgets'):'')+button('plus',single?'Nova conversa':'Novo projeto',single?'add:'+state.projects.indexOf(projects[0]):'projects')+'</div></div>'
  html+='<div class="rdTabs">'+Object.entries(tabs).map(([k,label])=>'<button data-r="tab:'+k+'" aria-pressed="'+(section===k)+'">'+label+'</button>').join('')+'</div>'
  if(overview){
   const stats=single?[[chats.length,'Conversas','chats'],[videos.length,'Vídeos','clips'],[sites.length,'Sites salvos','sites']]:[[projects.length,'Projetos','projects'],[chats.length,'Conversas','chats'],[videos.length,'Vídeos','clips'],[sites.length,'Sites salvos','sites']]
   html+='<div class="rdStats">'+stats.map(([n,title,key])=>'<button data-r="'+(key==='projects'?'projectsTop':'tab:'+key)+'"><strong>'+(key==='sites'&&(!marcas.length||bad)?'—':n)+'</strong>'+title+'</button>').join('')+'</div>'
   if(!single)html+=card('Projetos','<div class="rdCards">'+projects.map((p,i)=>{
    const v=videos.filter(x=>x.project===p.id),t=chats.filter(x=>x.project===p.id)
    return '<article><button data-r="proj:'+i+'">'+(v.length?cover(v[0].clips[0]):'<span class="rdInitial">'+esc(p.name.slice(0,1).toUpperCase())+'</span>')+'<span><b>'+esc(p.name)+'</b><small>'+t.length+' conversas · '+v.length+' vídeos</small></span></button>'+button('plus','Nova conversa em '+p.name,'add:'+i)+'</article>'
   }).join('')+'</div>')
   else html+='<div class="rdShort">'+button('edit','Criar vídeo','video')+button('folder','Memória da marca','tab:context')+(atual()?button('cal','Cronograma','schedule'):button('link','Marcas e contas','central'))+'</div>'
   if(visible.includes('queue')&&queue.length)html+=card('Produções pendentes',queue.map((j,i)=>button('film',(j.title||'Vídeo')+' · '+j.status,'pending:'+i)).join(''))
  }
  if(section==='chats'||section==='archive'||overview&&visible.includes('chats')){
   const rows=section==='archive'?all.filter(t=>t.archived):chats
   html+=card(section==='archive'?'Arquivadas':overview?'Conversas recentes':'Conversas',rows.slice(0,overview?5:rows.length).map(t=>'<div class="rdChatLine">'+rowChat(t)+'<small>'+esc((single?'':projectName(t.project)+' · ')+(t.at?new Date(t.at).toLocaleDateString('pt-BR'):'Anterior'))+'</small></div>').join('')||empty(section==='archive'?'Nenhuma conversa arquivada.':'Suas conversas aparecerão aqui assim que você escrever.'),overview?'chats':'')
  }
  if(section==='clips'||overview&&visible.includes('clips')){
   html+=card('Criativos',videos.length?'<div class="rdVideos">'+videos.slice(0,overview?4:videos.length).map((v,i)=>'<button data-r="clip:'+i+'">'+cover(v.clips[0])+'<b>'+esc(v.title)+'</b><small>'+esc(projectName(v.project))+' · '+clock(Math.round(dur(v)))+'</small></button>').join('')+'</div>':empty('Ainda não há vídeos na biblioteca.')+button('film','Criar vídeo','video'),overview?'clips':'')
  }
  if(section==='sites'||overview&&visible.includes('sites')){
   html+=card('Sites salvos neste navegador',(bad||!marcas.length?empty('Não consegui consultar todos os sites.'):single&&!atual()?empty('A criação de sites requer uma marca da Central.'):sites.length?'':empty('Nenhum site salvo.'))+
    sites.slice(0,overview?4:sites.length).map((s,i)=>button('grid',s.name+' · '+projectName(s.owner),'site:'+i)).join('')+
    (single&&!atual()?button('link','Abrir marcas','central'):button('plus','Criar site','newsite')),overview?'sites':'')
  }
  if(section==='files')html+=card('Anexos · abrir na conversa',all.flatMap(t=>(t.files||[]).map(f=>button('doc',f+' · '+title(t),'thread:'+threads.indexOf(t)))).join('')||empty('Anexe arquivos a uma conversa para encontrá-los aqui.'))
  if(overview&&visible.includes('agenda')&&(!single||atual()))html+=card('Próximas publicações · Brasília','<div id="rdSchedule">Consultando registros deste PC…</div>')
  if(overview&&visible.includes('prospects')){
   html+=card('Prospecção','<div id="rdProspects">Última pesquisa</div>'+button('target','Encontrar empresas','prospect'))
   dbOp('get',localKey(id)+'.latest').then(r=>r||dbOp('get',localKey(id))).then(r=>{if(ver===rev&&$('rdProspects'))$('rdProspects').textContent=r?r.rows.length+' empresas · '+r.area:'Nenhuma pesquisa neste projeto.'})
  }
  if(overview&&visible.includes('tools'))html+=card('Plugins instalados','<div class="rdShort">'+catalog.filter(t=>enabled().includes(t[0])).map(t=>button(t[2],t[1],'invoke:'+t[0])).join('')+button('plus','Plugins','plugins')+'</div>')
  if(section==='context')html+='<div id="rdMemory">Abrindo memória…</div>'
  out.innerHTML=html
  if($('rdSchedule'))agendaWidget($('rdSchedule'),single?atual()?.id:null)
  if(section==='context')editMemory(id,ver).catch(()=>{if(ver===rev)$('rdMemory').textContent='Não foi possível abrir a memória.'})
 }
 async function editMemory(id,ver){
  const key=memoryKey(id),old=await dbOp('get',key)
  if(ver!==rev)return
  $('rdMemory').innerHTML='<h3>Memória da marca</h3><p>Salva neste navegador. Estes textos acompanham os pedidos e ajustes enviados à IA pelo chat deste projeto. Não inclua credenciais.</p><form id="rdMemForm">'+fields.map(([name,label,hint])=>'<label>'+label+'<textarea rows="3" maxlength="1500" name="'+name+'" placeholder="'+esc(hint)+'">'+esc(old?.data[name]||'')+'</textarea></label>').join('')+'<div><button class="primary">Salvar memória</button> <small role="status"></small></div></form>'
  const form=$('rdMemForm'),status=form.querySelector('small')
  form.oninput=()=>status.textContent='Alterações não salvas'
  form.onsubmit=e=>{
   e.preventDefault()
   const data=Object.fromEntries(new FormData(form)),tx=db.transaction('data','readwrite'),st=tx.objectStore('data'),req=st.get(key)
   let conflict=false
   req.onsuccess=()=>{
    if(old?.version!==req.result?.version){conflict=true;tx.abort();return}
    st.put({version:uid(),data},key)
   }
   tx.onabort=()=>status.textContent=conflict?'Alterado em outra aba. Copie as mudanças antes de atualizar.':'Não foi possível salvar.'
   tx.oncomplete=()=>{if(ver===rev)editMemory(id,ver).then(()=>{if(ver===rev)$('rdMemForm').querySelector('small').textContent='Memória salva'})}
  }
 }
 function render(){
  if(!rail)return
  document.body.classList.toggle('rdChat',chat())
  const active=panelActive()?mode:chat()?'chat':tab===0?'video':String(tab===17?16:tab===7?5:tab)
  for(const b of rail.querySelectorAll('[data-r]'))b.classList.toggle('current',b.dataset.r===active)
  if(chat()&&!panelActive()){
   const clips=state.videos.filter(v=>(project==='all'||v.project===project)&&v.clips?.length&&!jobs[v.id]&&!Acervo.excluido(v.id)).slice(0,3)
   const key=JSON.stringify(clips.map(v=>[v.id,v.version,v.title]))
   if($('rdClips').dataset.key!==key){
    $('rdClips').dataset.key=key
    $('rdClips').innerHTML=clips.length?'<div>Recentes</div><div class="rdThumbs">'+clips.map(v=>'<button title="'+esc(v.title)+'" aria-label="'+esc(v.title)+'">'+cover(v.clips[0])+'<span>'+I('play')+esc(clock(Math.round(dur(v))))+'</span></button>').join('')+'</div>':''
    $('rdClips').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>openVideo(clips[i].id))
   }
  }
  navigation()
 }
 function drawer(on){
  document.body.classList.toggle('rdOpen',on)
  $('rdShade').hidden=!on
  rail.inert=mobile.matches&&!on
  if(mobile.matches)for(const n of document.querySelectorAll('body>header,body>main'))n.inert=on
 }
 function collapse(v){
  document.body.classList.toggle('rdSlim',v)
  localStorage.setItem('rodolfi.slim',v?'1':'0')
 }
 function switchChat(suffix){
  if(PedidoGuiado.busy())return toast('Aguarde a resposta antes de trocar de conversa.')
  sessionStorage.setItem('rodolfi.chat.'+project,suffix)
  localStorage.setItem('rodolfi.chat.'+project,suffix)
  chatSlots.set(project,suffix)
  PedidoGuiado.editor();go(0);PedidoGuiado.begin()
 }
 function video(){
  if(chat()&&!$('pgCompose').hidden&&$('pgText').value.trim()){
   if(idea.value.trim()&&idea.value!==$('pgText').value&&!confirm('Substituir o texto do editor pelo roteiro desta conversa?'))return
   idea.value=$('pgText').value;idea.dispatchEvent(new Event('input'))
  }
  const attached=chat()&&$('pgFiles').childElementCount
  PedidoGuiado.editor();go(0);idea.focus()
  if(attached)toast('Os anexos ficam no chat. Use o + do editor para incluir referências no vídeo.')
 }
 function act(e){
  const b=e.target.closest('[data-r]')
  if(!b)return
  const [key,n]=b.dataset.r.split(':')
  if(key==='mailLab'){drawer(false);return window.openMailLab()}
  if(key==='pcopen'||key==='pcnew'){pcSwitch(n);return}
  if(['plugins','prospect'].includes(key)){drawer(false);openPanel(key);return}
  if(key==='more'){$('rdMore').hidden=!$('rdMore').hidden;return}
  $('rdMore').hidden=true
  if(key==='search'){
   collapse(false);drawer(mobile.matches);$('rdSearch').hidden=false;$('rdSearch').focus();return
  }
  if(handle(key,n,b))return
  drawer(false)
  filter='';$('rdSearch').value='';$('rdSearch').hidden=true
  if(key==='slim'){if(!mobile.matches)collapse(!document.body.classList.contains('rdSlim'));return}
  if(key==='new')return switchChat(':'+uid())
  if(key==='projects')return createProject()
  if(key==='invoke')return launch(n)
  if(key==='connect')return connections()
  if(key==='auto')return Automacoes.abrir()
  if(key==='video'){if(b.closest('#rdRail')){PedidoGuiado.editor();go(0);return}return video()}
  if(key==='adapt')return $('pgAdapt').click()
  if(key==='edit'){PedidoGuiado.editor();go(0);$('sourceUse').value='edit';$('photos').click();return}
  if(/^\d+$/.test(key))go(Number(key))
 }













 // Ferramentas internas. Os atalhos não carregam código de terceiros.
 const catalog=[
  ['prospect','Prospecção','search','Encontre empresas e contatos publicados.','#3584ea'],
  ['video','Criativos','film','Leve seu roteiro para o editor de vídeo.','#9a5bea'],
  ['radar','Oportunidades','trend','Investigue um perfil do Instagram.','#168971'],
  ['sites','Sites e funis','grid','Abra a criação de páginas da marca.','#d07640'],
  ['agenda','Cronograma','cal','Veja o calendário do projeto.','#bc526e'],
  ['formatos','Formatos','layers','Explore a biblioteca de formatos.','#5969cd'],
  ['voz','Vozes','mic','Ouça e selecione uma voz.','#cb4c93'],
  ['salvos','Salvos','save','Reabra os criativos que você guardou.','#008799']
 ]
 
 const toolKey=()=> 'rodolfi.tools.1.'+project
 const enabled=()=>JSON.parse(localStorage.getItem(toolKey())||'["video","radar","prospect"]')
 const localKey=id=>'prospect.v1.'+id
 const iconFor=t=>'<i class="pfIcon" style="--tone:'+t[4]+'">'+I(t[2])+'</i>'
 let promptSeed='',toolInput
 function launch(k,text=''){
  if(sheet.open)sheet.close()
  if(k==='prospect'){promptSeed=text;return openPanel('prospect')}
  if(k==='video'){
   if(text.trim()&&idea.value&&idea.value!==text&&!confirm('Substituir o texto do editor pelo pedido atual?'))return
   if(text.trim()){idea.value=text;idea.dispatchEvent(new Event('input'))}
   PedidoGuiado.editor();go(0);return idea.focus()
  }
  if(k==='voz'){PedidoGuiado.editor();go(0);return Voz.painel()}
  const dest={radar:15,sites:16,agenda:5,formatos:1,salvos:2}[k]
  if(dest!==undefined)go(dest)
  if(k==='radar'&&text){
   const match=text.match(/(?:instagram\.com\/|@)[\w.]+/i)
   if(match){
    const profile=match[0].replace(/^instagram\.com\//i,'@')
    let tries=0
    const poll=setInterval(()=>{
     const field=document.querySelector('.mkStart [name=profile]')
     if(field){field.value=profile;field.dispatchEvent(new Event('input'))}
     if(field||tab!==15||++tries>80)clearInterval(poll)
    },120)
   }
  }
 }
 function pluginPage(out){
  out.innerHTML='<div class="pfHero"><small>'+esc(nomeAtual())+'</small><h1>Plugins</h1><p>Escolha as ferramentas que aparecem no + e no @.</p><input type="search" id="pfFilter" placeholder="Pesquisar ferramentas" aria-label="Pesquisar ferramentas"></div><div class="rdTabs"><button aria-pressed="true">Explorar</button><button>Instalados</button><button>Widgets</button></div><div id="pfCatalog"></div>'
  let view=0
  const list=$('pfCatalog')
  function show(){
   const query=$('pfFilter').value.toLowerCase()
   const ids=enabled()
   const entries=view===2?Object.entries(widgetNames).map(([k,v],i)=>[k,v,catalog[i][2],'Mostrar no painel de '+nomeAtual(),catalog[i][4]]):catalog
   const have=view===2?visibleWidgets():ids
   list.innerHTML=entries.filter(t=>(view!==1||ids.includes(t[0]))&&(t[1]+' '+t[3]).toLowerCase().includes(query)).map(t=>{
    const active=have.includes(t[0])
    return '<article>'+iconFor(t)+'<h3>'+t[1]+'</h3><p>'+esc(t[3])+'</p><div><button data-install="'+t[0]+'" class="'+(active?'':'pfAccent')+'">'+(active?'Remover':'Adicionar')+'</button>'+(view!==2&&active?'<button data-open="'+t[0]+'">Abrir ↗</button>':'')+'</div></article>'
   }).join('')||empty('Nenhuma ferramenta nesta seleção.')
  }
  $('pfFilter').oninput=show
  const tabs=[...out.querySelectorAll('.rdTabs button')]
  tabs.forEach((b,i)=>b.onclick=()=>{view=i;tabs.forEach(x=>x.setAttribute('aria-pressed',x===b));show()})
  list.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.open)return launch(b.dataset.open)
   const k=b.dataset.install,ids=view===2?visibleWidgets():enabled()
   if(view===2&&project==='all')return toast('Selecione uma marca para personalizar seus widgets.')
   localStorage.setItem(view===2?widgetKey():toolKey(),JSON.stringify(ids.includes(k)?ids.filter(x=>x!==k):[...ids,k]))
   show()
  }
  show()
 }
 function setupTools(){
  const menu=document.createElement('div')
  menu.id='pfMenu';menu.hidden=true;document.body.append(menu)
  const close=()=>{menu.hidden=true}
  function popup(input,query='',attach=false){
   toolInput=input
   const choices=catalog.filter(t=>enabled().includes(t[0])&&[t[0],t[1]].some(x=>x.toLowerCase().startsWith(query.toLowerCase())))
   if(!choices.length&&query)return close()
   menu.innerHTML=(attach&&input.id==='pgText'?'<button data-tool="file">'+I('upload')+'Anexar arquivos</button>':'')+choices.map(t=>'<button data-tool="'+t[0]+'">'+iconFor(t)+t[1]+'</button>').join('')+'<button data-tool="plugins">'+I('plugin')+'Gerenciar plugins</button>'
   menu.hidden=false
   const rect=input.getBoundingClientRect()
   menu.style.left=Math.max(6,Math.min(innerWidth-menu.offsetWidth-8,rect.left))+'px'
   menu.style.top=Math.max(6,Math.min(innerHeight-menu.offsetHeight-8,rect.bottom+6))+'px'
  }
  function chip(input,k){
   const box=input.closest('#pgInput,.pgFollow')
   box.querySelector('.pfChip')?.remove()
   if(!k){delete input.dataset.plugin;return}
   const t=catalog.find(t=>t[0]===k)
   input.dataset.plugin=k
   const b=document.createElement('button');b.className='pfChip';b.innerHTML=iconFor(t)+t[1]+' ×';b.title='Remover ferramenta'
   b.onclick=()=>{chip(input,null);input.focus()}
   box.prepend(b)
  }
  menu.onclick=e=>{
   const k=e.target.closest('button')?.dataset.tool
   if(!k)return
   close()
   if(k==='file')return $('pgPick').click()
   const input=toolInput
   const before=input.value.slice(0,input.selectionStart),match=before.match(/(?:^|\s)(@[\p{L}\d_-]*)$/u)
   if(match){input.setRangeText('',input.selectionStart-match[1].length,input.selectionStart,'end');input.dispatchEvent(new Event('input'))}
   if(k==='plugins')return openPanel('plugins')
   chip(input,k);input.focus()
  }
  $('pgAttach').onclick=()=>popup($('pgText'),'',true)
  $('pgAttach').title='Anexar ou usar plugin'
  $('pgText').placeholder='Descreva sua ideia ou digite @ para usar um plugin…'
  document.addEventListener('input',e=>{
   if(!e.target.matches('#pgText,.pgFollow textarea'))return
   const m=e.target.value.slice(0,e.target.selectionStart).match(/(?:^|\s)@([\p{L}\d_-]*)$/u)
   if(m)popup(e.target,m[1]);else close()
  })
  document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&!e.target.closest('#pgAttach,.pfAdd'))close()})
  document.addEventListener('keydown',e=>{
   if(menu.hidden)return
   if(e.key==='Escape')return close()
   if(['Enter','ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();e.stopImmediatePropagation()
    const buttons=[...menu.querySelectorAll('button')],i=buttons.indexOf(document.activeElement)
    if(e.key==='Enter')return buttons[Math.max(i,0)].click()
    buttons[(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus()
   }
  },true)
  document.addEventListener('click',e=>{
   const b=e.target.closest('#pgRead,.pgFollow button.primary')
   if(!b)return
   const input=b.closest('#pgInput,.pgFollow').querySelector('textarea')
   const k=input.dataset.plugin
   if(!k)return
   e.preventDefault();e.stopImmediatePropagation();chip(input,null);close()
   if(!enabled().includes(k))return toast('Plugin removido. Abra Plugins para adicioná-lo.')
   launch(k,input.value)
  },true)
  new MutationObserver(()=>{
   const f=document.querySelector('.pgFollow')
   if(!f||f.querySelector('.pfAdd'))return
   const add=document.createElement('button');add.className='pfAdd';add.innerHTML=I('plus');add.title='Usar plugin'
   add.onclick=()=>popup(f.querySelector('textarea'),'',true)
   f.prepend(add)
  }).observe($('pgPlan'),{childList:true,subtree:true})
  window.addEventListener('rd-chat-switch',()=>{chip($('pgText'),null);close()})
 }
 const offerDefaults=[['Criação de site','50'],['Adicional · 100 vídeos','250'],['Adicional · gestão de tráfego sem verba','500'],['Carrosséis',''],['Pesquisa de concorrentes',''],['Calendário de publicações',''],['Parcerias com creators','']]
 const columns={name:'Empresa',segment:'Segmento',site:'Site',email:'E-mail',phone:'Telefone',whatsapp:'WhatsApp',country:'País',state:'Estado',city:'Cidade',district:'Bairro',address:'Endereço',km:'Km',source:'Fonte',status:'Verificação',opportunity:'Oportunidade',date:'Consulta UTC',license:'Atribuição'}
 function csvData(rows){
  const quote=v=>{let s=String(v??'');if(/^\s*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
  return '\ufeff'+[Object.values(columns).concat('Fontes por campo'),...rows.map(r=>Object.keys(columns).map(k=>r[k]).concat(JSON.stringify(r.sources)))].map(row=>row.map(quote).join(';')).join('\r\n')
 }
 function exportResults(rows){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csvData(rows)],{type:'text/csv;charset=utf-8'}))
  a.download='Prospect-Finder-'+new Date().toISOString().slice(0,10)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 async function prospectApi(params){
  const res=await fetch((baseAgenda||location.origin)+'/api/agenda',{method:'POST',headers:{'Content-Type':'application/json','X-Rodolfi':'local'},body:JSON.stringify({op:'automation',action:'prospect',...params})})
  if(!res.ok)throw Error('Rodolfi local indisponível.')
  const data=await res.json()
  if(data.error)throw Error(data.error)
  return data
 }


 function advancedSearch(out,whenReady,slot){
  const id=project,key=localKey(id)
  const q=JSON.parse(localStorage.getItem(key)||'{}')

  const field=(k,label,hint='',number='')=>'<label>'+label+'<input name="'+k+'" placeholder="'+esc(hint)+'" value="'+esc(q[k]??(k==='radius'?1:k==='limit'?30:''))+'" '+number+'></label>'
  out.innerHTML='<div class="pfHero small"><small>PROSPECT FINDER &nbsp; / &nbsp; '+esc(nomeAtual())+'</small><h1>Encontre empresas</h1><p>Pesquise por proximidade ou filtre uma base da sua marca.</p></div>'+
  '<form id="pfForm"><div class="pfGrid">'+field('country','País')+field('state','Estado')+field('city','Cidade')+field('district','Bairro ou região')+
  field('radius','Raio em km','','type="number" step="0.1" min="0" max="50"')+field('segments','Segmentos','café, restaurante')+field('keywords','Palavras-chave','Termos separados por vírgulas')+
  '<label>Site<select name="site"><option value="">Todos</option><option value="yes">Com site informado</option><option value="no">Sem site informado</option></select></label>'+
  field('limit','Resultados','','type="number" min="1" max="500" required')+
  '<label>Fonte<select name="provider"><option value="osm">OpenStreetMap</option><option value="overture">Overture Maps</option><option value="local">Base importada</option></select></label></div>'+
  '<div class="pfChecks">'+['email','phone','whatsapp'].map(k=>'<label><input type="checkbox" name="'+k+'" '+(q[k]?'checked':'')+'> '+columns[k]+'</label>').join('')+
  '<button type="button" id="pfImport">'+I('upload')+'Importar base</button><input hidden type="file" id="pfFile" accept=".csv,.geojson,.json,.parquet"><button class="pfAccent" id="pfFind">'+I('search')+'Buscar empresas</button></div>'+
  '<details><summary>Coordenadas e critérios de pesquisa</summary>'+field('coords','Centro manual · substitui a região','Latitude, longitude')+'<p>O raio cobre um círculo ao redor do centro, inclusive bairros vizinhos. Sem coordenadas, a região é enviada ao Nominatim. Para filtrar a base local por endereço sem consultar a internet, use raio 0. Combine segmentos separados por vírgula. Os contatos marcados são exigidos juntos. Importação de até 50 MB e 50 mil registros. CSV em UTF-8 com nome, segmento, endereço, cidade, estado, país, bairro, latitude, longitude, site, email, telefone, whatsapp e fonte.</p></details></form>'+
  '<div id="pfState" role="status"></div><div id="pfResults"></div><details class="pfOffers"><summary>Ofertas e valores de referência</summary><p>Valores em reais, sem periodicidade definida. Nenhuma mensagem será enviada.</p><form id="pfOffers"></form></details>'+
  '<p class="pfFoot"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors · ODbL</a> · <a href="https://docs.overturemaps.org/attribution/" target="_blank" rel="noopener">Overture Maps</a> · Os dados podem vir do cache local de até 1 hora. Site informado na fonte, sem confirmação de titularidade ou entrega.</p>'
  const form=$('pfForm'),state=$('pfState'),result=$('pfResults'),file=$('pfFile'),offers=$('pfOffers')
  form.elements.site.value=q.site||'';form.elements.provider.value=q.provider||'overture'
  const amounts=JSON.parse(localStorage.getItem(key+'.offers')||'null')||offerDefaults.map(x=>x[1])
  offers.innerHTML='<div class="pfGrid">'+offerDefaults.map(([label],i)=>'<label>'+label+'<input name="n'+i+'" type="number" min="0" step="0.01" placeholder="A definir" value="'+esc(amounts[i])+'"></label>').join('')+'</div><button>Salvar valores</button>'
  offers.onsubmit=e=>{e.preventDefault();localStorage.setItem(key+'.offers',JSON.stringify([...new FormData(offers).values()]));toast('Valores salvos neste projeto.')}
  function show(data){
   const rows=data.rows
   const link=(v,label)=>/^https?:\/\//i.test(v)?'<a href="'+esc(v)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':esc(label)
   result.innerHTML='<div class="rdLine"><h3>'+rows.length+' empresas</h3><button class="pfAccent" id="pfCsv" '+(!rows.length?'disabled':'')+'>Exportar CSV</button></div><p>'+esc(data.area)+' · '+esc(data.provider)+' · '+data.seconds+' s · '+data.scanned+' registros consultados</p><div class="rdStats">'+['site','email','phone','whatsapp'].map(k=>{
    const n=rows.filter(r=>r[k]).length
    return '<div><strong>'+n+'</strong><small>'+columns[k]+' · '+(rows.length?Math.round(n*1000/rows.length)/10+'%':'—')+'</small></div>'
   }).join('')+'</div>'+data.warnings.map(w=>'<p>'+esc(w)+'</p>').join('')+
    (rows.length?'<div class="pfScroll"><table><thead><tr>'+Object.values(columns).map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr>'+Object.keys(columns).map(k=>'<td>'+(k==='name'?'<button data-detail="'+i+'">'+esc(r.name)+'</button>':k==='site'&&r.site?link(r.site,'Abrir site ↗'):k==='source'?link(r.source,/^https?:/.test(r.source)?'Fonte ↗':r.source):esc(r[k]??'')||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':empty('Tente ampliar o raio ou remover um filtro.'))
   result.querySelector('#pfCsv').onclick=()=>exportResults(rows)
   result.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>{
    const r=rows[b.dataset.detail]
    pop(r.name,'<p>Encontrado na fonte indicada. A titularidade e a entrega dos contatos não foram verificadas.</p>'+Object.entries(columns).map(([k,label])=>'<div class="pfDetail"><b>'+label+'</b> '+esc(r[k]??'')+(r[k]!==0&&!r[k]?'Não encontrado':'')+' '+(r.sources[k]?link(r.sources[k],/^http/.test(r.sources[k])?'Ver origem':r.sources[k]):'')+'</div>').join(''))
   })
  }
  let touched=false
  dbOp('get',slot).then(last=>{if(last&&out.isConnected&&result.isConnected&&!touched){state.textContent='Última pesquisa salva · '+(last.rows[0]?.date?.slice(0,10)||'sem resultados');show(last)}})
  function lock(v){form.querySelectorAll('input,button,select').forEach(x=>x.disabled=v)}
  $('pfImport').onclick=()=>file.click()
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return
   file.value=''
   if(f.size>50*1024*1024||!f.size){state.textContent='Selecione um arquivo de até 50 MB.';return}
   touched=true;lock(true)
   try{
    const upload=crypto.randomUUID()
    for(let i=0;i<f.size;i+=96000){
     state.textContent='Importando '+Math.floor(i*100/f.size)+'%…'
     const bytes=new Uint8Array(await f.slice(i,i+96000).arrayBuffer())
     let raw='';for(let j=0;j<bytes.length;j+=8192)raw+=String.fromCharCode(...bytes.subarray(j,j+8192))
     const r=await prospectApi({mode:'upload',project:id,upload,part:i/96000,last:i+96000>=f.size,file:f.name,bytes:btoa(raw)})
     if(r.count){state.textContent=r.count+' registros lidos. Clique em Buscar empresas.';form.elements.provider.value='local';form.elements.radius.value=0}
    }
   }catch(e){state.textContent=e.message}finally{lock(false)}
  }
  form.onsubmit=async e=>{
   e.preventDefault();touched=true
   const query=Object.fromEntries(new FormData(form))
   localStorage.setItem(key,JSON.stringify(query));lock(true);result.replaceChildren()
   let s=0;state.textContent='Consultando a fonte…'
   const timer=setInterval(()=>state.textContent='Consultando '+query.provider+' · '+(++s)+' s',1000)
   try{
    const data=await prospectApi({project:id,query})
    await dbOp('put',slot,data)
    await dbOp('put',key+'.latest',data)
    state.textContent='Consulta concluída · '+new Date().toLocaleTimeString('pt-BR')
    if(result.isConnected){show(data);whenReady(data,query)}
   }catch(e){state.textContent=e.message;whenReady(null,query,e.message)}finally{clearInterval(timer);lock(false)}
  }
 }



 const pcBase=id=>localKey(id)+'.threads'
 const pcIndex=id=>JSON.parse(localStorage.getItem(pcBase(id))||'[]')
 const pcCurrent=id=>localStorage.getItem(pcBase(id)+'.current')||'original'
 function pcSide(){
  const list=pcIndex(project)
  const items=list.map((v,i)=>({v,i})).filter(({v})=>v.title.toLowerCase().includes(filter))
  const other=threads.filter(t=>!t.archived&&!t.pin&&t.project===project&&title(t).toLowerCase().includes(filter))
  return '<div class="rdLabel">Conversas'+button('plus','Nova conversa de prospecção','pcnew')+'</div>'+
   items.map(({v,i})=>'<div class="rdThread '+(mode==='prospect'&&panelActive()&&v.id===pcCurrent(project)?'chosen':'')+'">'+button('target',v.title,'pcopen:'+i)+'</div>').join('')+
   (expanded.has(project)&&!filter?'':other.slice(0,6).map(rowChat).join(''))+(!other.length&&!items.length?button('bubble','Iniciar conversa','new'):'')
 }
 function pcSwitch(n){
  const next=n===undefined?uid():pcIndex(project)[Number(n)]?.id
  if(!next)return
  localStorage.setItem(pcBase(project)+'.current',next)
  drawer(false);openPanel('prospect')
 }

 async function prospectPage(out){
  const id=project,key=localKey(id),seed=promptSeed;promptSeed=''
  const thread=pcCurrent(id),slot=thread==='original'?key:key+'.thread.'+thread
  out.innerHTML='<section id="pc"><div class="pcBar"><span>'+esc(nomeAtual())+' &nbsp; / &nbsp; Prospecção</span><button data-pc="email" id="pcEmail">E-mail</button><button data-pc="visualRadar">Galeria</button><button data-pc="reset">Nova pesquisa</button><button data-pc="drafts" title="Rascunhos salvos">'+I('doc')+'</button><button data-pc="settings" title="Filtros, importação e valores">'+I('tune')+'</button></div><div id="pcLog" role="log"></div><div id="pcAdvanced" hidden></div><form id="pcSend"><button type="button" data-pc="quick" aria-label="Mais ações" hidden>'+I('plus')+'</button><textarea rows="1" maxlength="3000" placeholder="Ex. Dentistas sem site em Pinheiros, SP" aria-label="Converse sobre a pesquisa"></textarea><div id="pcMenu" hidden></div><button type="button" id="pcModel" data-pc="model">Modelos…</button><button title="Enviar ao assistente" id="pcDo">Preparar busca</button></form></section>'
  const root=$('pc'),log=$('pcLog'),adv=$('pcAdvanced'),send=$('pcSend'),input=send.querySelector('textarea')
  let data=await dbOp('get',slot),s=await dbOp('get',slot+'.conversation')||{},busy=false,menu='',timer,notice=''
  if(!root.isConnected)return
  const identity=JSON.parse(sessionStorage.getItem(key+'.identity')||'{}')
  s.from=identity.email||''
  let mailStatus=null
  function checkMail(){
   const b=root.querySelector('#pcEmail')
   b.textContent=s.from?'E-mail confirmado':'Conferindo e-mail…'
   return prospectApi({mode:'mailStatus',project:id}).then(v=>{
    mailStatus=v
    b.textContent=s.from?'E-mail confirmado':v.Gmail||v.Outlook?'Conectar e-mail':'Configurar e-mail'
   }).catch(()=>{b.textContent='Verificar e-mail';mailStatus=null})
  }
  checkMail()
  advancedSearch(adv,complete,slot)
  const F=$('pfForm'),f=F.elements
  function set(q){for(const [k,v] of Object.entries(q))if(f[k]?.tagName){if(f[k].type==='checkbox')f[k].checked=!!v;else f[k].value=v}}
  if(!localStorage.getItem(key))set({radius:2})
  if(s.query)set(s.query)
  const query=()=>Object.fromEntries(new FormData(F))
  function persist(){
   const title=s.history.find(t=>t[1])?.[0]?.slice(0,52)||'Nova prospecção'
   const list=pcIndex(id)
   if(list[0]?.id!==thread||list[0]?.title!==title){
    localStorage.setItem(pcBase(id),JSON.stringify([{id:thread,title},...list.filter(t=>t.id!==thread)]))
    if(root.isConnected)navigation()
   }
   return dbOp('put',slot+'.conversation',s).catch(()=>toast('Não foi possível salvar a conversa.'))
  }
  const rows=()=>data?.rows||[],current=()=>s.archived||rows()[s.index],filtered=()=>rows().filter(r=>!s.filter||r[s.filter])
  const offers=()=>JSON.parse(localStorage.getItem(key+'.offers')||'null')||offerDefaults.map(x=>x[1])
  const cost=()=>offers()[s.offer]?'R$ '+offers()[s.offer]:'A combinar'
  const btn=(a,t,c='')=>'<button type="button" class="'+c+'" data-pc="'+a+'">'+t+'</button>'
  const line=(text,user)=>'<div class="'+(user?'pcUser':'pcAI')+'">'+(user?'':document.querySelector('header .logo svg')?.outerHTML||I('bubble'))+'<span>'+esc(text)+'</span></div>'
  const place=()=>[f.district.value,f.city.value,f.state.value,f.country.value].filter(Boolean).join(', ')||f.coords.value||'Escolher região'
  const tags=()=>[/^(dentist|dental|odontologia)(,\s*(dentist|dental|odontologia))*$/i.test(f.segments.value)?'Odontologia':f.segments.value,f.keywords.value,({yes:'Com site',no:'Sem site informado'})[f.site.value],...['email','phone','whatsapp'].filter(k=>f[k].checked).map(k=>columns[k])].filter(Boolean).map(esc).join(' · ')
  function say(user,reply,stage){
   s.suggestions=[]
   if(user)s.history.push([user,true])
   if(reply)s.history.push([reply,false])
   s.history=s.history.slice(-60);s.stage=stage||s.stage;menu='';notice='';adv.hidden=true;log.hidden=false
   if(!F.querySelector(':disabled'))s.query=query()
   persist();draw()
  }
  function filters(){
   return '<div class="pcBox"><div class="pcRow">'+btn('region',esc(place())+' · '+esc(f.radius.value)+' km ▾')+btn('count',esc(f.limit.value)+' empresas ▾')+btn('search','Buscar','hot')+'</div><small>'+tags()+'</small></div>'+
    (menu==='count'?'<div class="pcBox pcRow">'+btn('less','−')+'<input id="pcCount" aria-label="Quantidade" type="number" min="1" max="500" value="'+esc(f.limit.value)+'">'+btn('more','+')+[10,30,50,100].map(n=>btn('n:'+n,n,n==f.limit.value?'sel':'')).join('')+btn('apply','Aplicar','hot')+'</div>':'')+
    (menu==='region'?'<div class="pcBox"><div class="pcRow">'+['district','city','state','country'].map((k,i)=>'<input data-loc="'+k+'" placeholder="'+['Bairro','Cidade','Estado','País'][i]+'" value="'+esc(f[k].value)+'">').join('')+'</div><div id="pcMap"></div><div class="pcRow">Raio <output>'+esc(f.radius.value)+' km</output><input aria-label="Raio" type="range" min=".5" step=".5" max="50" value="'+esc(f.radius.value)+'">'+btn('apply','Aplicar','hot')+'</div></div>':'')
  }
  async function map(){
   const node=root.querySelector('#pcMap');if(!node)return
   node.textContent='Localizando…'
   try{
    const {center:[lat,lon,name]}=await prospectApi({project:id,mode:'center',query:query()})
    const radius=Number(f.radius.value)||1,y=radius*1.3/111,x=y*2/Math.max(.1,Math.cos(lat*Math.PI/180))
    node.innerHTML='<iframe title="Mapa da região" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox='+[lon-x,lat-y,lon+x,lat+y].join('%2C')+'&amp;layer=mapnik&amp;marker='+lat+'%2C'+lon+'"></iframe><small>'+esc(name)+'</small>'
   }catch(e){node.textContent=e.message}
   if(node.isConnected)log.scrollTop=log.scrollHeight
  }
  function results(){
   const list=filtered()
   return '<div class="pcRow">'+['','email','whatsapp','phone','site'].map(k=>btn('filter:'+k,(columns[k]||'Todas')+' '+rows().filter(r=>!k||r[k]).length,(s.filter||'')===k?'sel':'')).join('')+'</div>'+
   '<small>'+esc(data?.area)+' · '+esc(data?.provider)+' · '+esc(data?.seconds)+' s · '+esc(data?.scanned)+' registros consultados</small>'+
   (data?.warnings||[]).map(w=>'<p>'+esc(w)+'</p>').join('')+
   '<div id="pcNext">'+nextActions()+'</div>'+(list.length?'<div class="pcRows">'+list.slice(0,s.stage==='list'?500:3).map(r=>{
    const n=rows().indexOf(r)
    return '<div class="pcRow"><input type="checkbox" aria-label="Selecionar '+esc(r.name)+'" data-check="'+n+'" '+(s.checked?.includes(n)?'checked':'')+'>'+btn('company:'+n,'<span><b>'+esc(r.name)+'</b><small>'+esc(r[s.filter]||r.address||r.segment)+'</small></span> ›','pcCompany')+'</div>'
   }).join('')+'</div><div class="pcRow">'+(s.stage==='list'?'':btn('list','Ver lista'))+btn('csv','Exportar CSV')+btn('save','Salvar seleção')+btn('saved','Salvas')+'</div>':'<p>Nenhuma empresa neste filtro.</p>')+btn('edit','Ajustar busca')+' <small>Contatos não verificados · '+(data?.provider==='osm'?'© OpenStreetMap contributors':'Ver fontes na ficha')+'</small>'
  }
  function preview(){
   return '<section class="pcSite"><strong>'+esc(current().name)+'</strong><h2>'+esc(s.headline)+'</h2><p>'+esc(s.subtitle)+'</p><span>'+esc(s.offer===0?'Entrar em contato':offerDefaults[s.offer][0])+' ↗</span></section>'
  }
  const back=()=>btn('results','← Resultados')
  function widget(){
   const r=current()
   if(s.stage==='mail')return mailOptions()
   if(s.stage==='start')return '<div class="pcRow">'+btn('settings','Buscar com filtros')+btn('import','Importar base')+btn('saved','Empresas salvas')+(data?btn('results','Última pesquisa'):'')+'</div>'
   if(s.stage==='search')return filters()+btn('settings','Editar filtros')
   if(s.stage==='results'||s.stage==='list'||!r)return data?results():filters()
   if(s.stage==='company')return '<div class="pcBox"><h2>'+esc(r.name)+'</h2><p>'+esc([r.segment,r.address,r.city].filter(Boolean).join(' · '))+'</p>'+['site','email','phone','whatsapp'].map(k=>'<p>'+columns[k]+' &nbsp; '+esc(r[k]||'Não informado')+'</p>').join('')+'<div class="pcRow">'+back()+btn('source','Ver fontes ↗')+btn('visualRadar:1','E-mail visual')+btn('offer','Criar proposta','hot')+'</div></div>'
   if(s.stage==='offer')return '<div class="pcRow pcOffers">'+['Site','100 vídeos','Tráfego'].map((t,i)=>btn('offer:'+i,I(['grid','film','trend'][i])+t+'<b>'+esc(offers()[i]?'R$ '+offers()[i]:'A combinar')+'</b>',s.offer===i?'sel':'')).join('')+'</div><p>'+esc(r.name)+(s.offer===2?' · Sem verba publicitária':'')+'</p>'+back()+btn('preview','Gerar prévia','hot')
   if(s.stage==='preview')return preview()+btn('offer','Voltar')+btn('editSite','Editar')+btn('mail','Usar na proposta','hot')
   if(s.stage==='editSite')return '<div class="pcBox">'+field('headline','Título')+field('subtitle','Texto')+btn('preview','Aplicar','hot')+'</div>'
   if(s.stage==='draft')return '<div class="pcBox"><div class="pcRow"><b>'+esc(s.provider)+' '+esc(s.from||'')+' · Rascunho local</b>'+btn('email',s.from?'Trocar':'Conectar e-mail')+(s.provider==='Gmail'||s.provider==='Outlook'?'<a target="_blank" rel="noopener noreferrer" href="'+(s.provider==='Gmail'?'https://mail.google.com/':'https://outlook.live.com/mail/')+'">Abrir caixa ↗</a>':'')+'</div>'+field('to','Para','email')+field('subject','Assunto')+'<textarea aria-label="Mensagem" data-field="body" rows="5">'+esc(s.body)+'</textarea>'+btn('preview','Ver prévia')+btn('rewrite','Melhorar texto')+btn('review','Revisar envio','hot')+'</div>'
   return '<div class="pcBox"><h3>'+esc(r.name)+' · '+esc(cost())+'</h3><p>'+esc(s.to)+'</p><b>'+esc(s.subject)+'</b><p style="white-space:pre-line">'+esc(s.body)+'</p><p>Envio bloqueado · Nenhum e-mail enviado</p>'+btn('draft','Editar')+btn('saveDraft','Salvar rascunho','hot')+'<button disabled>Aprovar e enviar</button></div>'+(s.saved&&s.queue?.length>1?btn('next','Próxima empresa →','hot'):back())
  }
  function field(k,label,type='text'){return '<label>'+label+'<input type="'+type+'" data-field="'+k+'" value="'+esc(s[k])+'"></label>'}
  function draw(){
   send.hidden=false
   if(!root.isConnected)return
   const titles={start:'Encontrar empresas',search:'Confirmar busca',results:'Empresas encontradas',list:'Selecionar empresas',company:'Dados da empresa',offer:'Escolher oferta',preview:'Prévia da oferta',editSite:'Editar prévia',mail:'E-mail',draft:'Rascunho',review:'Revisar proposta'}
   root.dataset.step=s.stage
   input.hidden=s.stage!=='start'
   send.hidden=s.stage==='mail'||busy
   if(s.stage==='start')send.dataset.title='Encontrar empresas'
   else delete send.dataset.title
   root.querySelector('#pcDo').hidden=input.hidden
   log.innerHTML='<h1>'+titles[s.stage]+'</h1><p class="pcSummary">'+esc(s.stage==='start'&&s.history.length===1?'':s.history.at(-1)?.[0])+'</p>'+'<div id="pcWidget">'+(busy?'<div class="pcWait" role="status"></div>':widget()+'<div class="pcSuggest">'+(s.suggestions||[]).map((x,i)=>btn('suggest:'+i,esc(x))).join('')+'</div>')+'</div><div id="pcNotice" role="status">'+esc(notice)+'</div>'
   if(menu==='region')map()
   log.scrollTop=0
   root.querySelectorAll('#pcSend button,.pcBar button').forEach(b=>b.disabled=busy)
  }


  function waitFor(label){
   log.hidden=false
   busy=true;notice='';draw()
   const start=Date.now(),tick=()=>{const n=log.querySelector('.pcWait');if(n)n.textContent=label+' · '+Math.floor((Date.now()-start)/1000)+' s'}
   tick();timer=setInterval(tick,1000)
  }
  function stop(){busy=false;clearInterval(timer)}
  function complete(d,q,error){
   stop()
   if(error){say('',error,'search');return}
   data=d;s.query=q;s.index=-1;s.archived=null;s.checked=[];s.filter='';s.latest=d.rows[0]?.date
   say('','Encontrei '+rows().length+' empresas.','results')
  }
  function start(){
   s={stage:'start',query:query(),history:[['Quem você quer encontrar?',false]],index:-1,offer:0}
   persist();draw();input.focus()
  }
  function openCompany(n,queued=false){
   if(!queued)s.queue=[]
   s.saved=false
   const r=rows()[n];if(!r)return
   Object.assign(s,{index:n,archived:null,offer:0,headline:'',subtitle:'',provider:'',to:(r.email||'').split(';')[0].trim(),subject:'',body:''})
   say('Abra '+r.name,r.site?'Há um site informado.':'Não encontrei site na fonte consultada.','company')
  }
  function draft(){
   const name=current().name
   s.subject||='Uma ideia para '+name
   s.body||='Olá, equipe '+name+'!\n\nPreparei uma proposta de '+offerDefaults[s.offer][0].toLowerCase()+' para vocês. O que acham?\n\n'+s.headline+'\n'+s.subtitle+'\n'+cost()
   say('','Revise a mensagem e o destinatário.','draft')
  }
  const selection=()=>filtered().filter(r=>s.checked?.includes(rows().indexOf(r)))

  const panel=root.querySelector('#pcMenu'),modelButton=root.querySelector('#pcModel')
  const routeKey=key+'.route'
  let route=JSON.parse(localStorage.getItem(routeKey)||'{}'),profiles=[],models=[],seq=0
  const friendly=m=>m.replace(/^gpt/,'GPT').replace(/-(astra|terra|sol|luna)$/i,(_,t)=>' '+t[0].toUpperCase()+t.slice(1))
  async function loadModels(profile){
   const turn=++seq
   models=[]
   modelButton.textContent='Modelos…'
   try{
    const {modelos}=await Producao.modelosAprender(profile.id)
    if(turn!==seq)return
    if(!modelos?.length)throw Error()
    models=modelos
    const saved=route.profile===profile.id?route.model:profile.modelo
    route={profile:profile.id,model:models.includes(saved)?saved:models[0]}
    if(saved&&!models.includes(saved))toast('Modelo indisponível. Confira o modelo selecionado antes de enviar.')
    showModel();localStorage.setItem(routeKey,JSON.stringify(route))
   }catch{
    if(turn!==seq)return
    route={};modelButton.textContent='Reconectar IA'
   }
  }
  function showModel(){
   modelButton.textContent=friendly(route.model)+' ▾'
   modelButton.title=profiles.find(p=>p.id===route.profile)?.nome+' · '+route.model
  }
  async function initModels(){
   for(let i=0;i<25&&root.isConnected&&!Producao.rotas();i++)await new Promise(r=>setTimeout(r,120))
   if(!root.isConnected)return
   const routes=Producao.rotas()
   profiles=routes?.perfis||[]
   const chosen=profiles.find(p=>p.id===route.profile)||profiles.find(p=>p.id===routes?.padrao)||profiles[0]
   if(chosen)return loadModels(chosen)
   modelButton.textContent='Conectar IA'
  }
  let ready=initModels()
  function toggleMenu(type){
   if(!panel.hidden&&panel.dataset.type===type){panel.hidden=true;return}
   panel.dataset.type=type
   panel.hidden=false
   panel.innerHTML=type==='model'?'<strong>Conta e modelo</strong>'+
    profiles.map(p=>btn('account:'+p.id,esc((p.agente==='agy'?'Antigravity':'Codex')+' · '+p.nome),p.id===route.profile?'sel':'')).join('')+
    '<hr>'+models.map((m,i)=>btn('pick:'+i,esc(friendly(m))+(route.model===m?' ✓':''),route.model===m?'sel':'')).join('')+btn('routes','Gerenciar conexões ↗'):
    btn('import',I('upload')+'Importar empresas')+btn('email',I('link')+'Conectar e-mail')+btn('saved',I('save')+'Empresas salvas')+btn('drafts',I('doc')+'Rascunhos')+btn('routes',I('plugin')+'Conexões')
  }
  root.addEventListener('keydown',e=>{if(e.key==='Escape')panel.hidden=true})
  root.addEventListener('pointerdown',e=>{if(!e.target.closest('#pcMenu,#pcModel,[data-pc=quick]'))panel.hidden=true})
  function mailOptions(){
   return '<div class="pcBox"><b>'+(s.from?'Identidade confirmada nesta sessão · '+esc(s.from):'E-mail não conectado')+'</b>'+['Gmail','Outlook'].map(t=>'<div class="pcRow"><span>'+t+'</span>'+(mailStatus?.[t]?btn('login:'+t,'Conectar'):mailStatus?btn('setupMail:'+t,'Configurar'):btn('recheck','Verificar'))+'</div>').join('')+
   '<small>'+(mailStatus&&!mailStatus.Gmail&&!mailStatus.Outlook?'Falta configurar o login no servidor deste PC. ':'')+'O login confirma seu endereço. O envio permanece bloqueado.</small>'+
   (current()&&s.headline?btn('localDraft','Continuar com rascunho local','hot'):btn('resume','Voltar'))+'</div>'
  }
  function nextActions(){
   const set=selection(),list=filtered()
   if(!list.length)return btn('edit','Ampliar a pesquisa','hot')
   const count=set.length
   return '<div class="pcNext"><span>'+(count?count+' selecionada'+(count>1?'s':''):'Escolha uma empresa ou peça à IA para comparar.')+'</span>'+
    btn('prepare',count>1?'Preparar '+count+' propostas':count?'Criar proposta':'Abrir primeira empresa','hot')+
    btn('compare','Comparar com IA')+'</div>'
  }
  function prepare(){
   const chosen=selection()
   if(!chosen.length)return openCompany(rows().indexOf(filtered()[0]))
   s.queue=chosen.map(r=>rows().indexOf(r))
   openCompany(s.queue[0],true)
   say('','Escolha uma oferta para '+current().name+(s.queue.length>1?' · 1 de '+s.queue.length:'')+'.','offer')
  }

  async function click(action){
   if(busy)return
   const [a,k]=action.split(':'),n=Number(k)
   if(a==='visualRadar'){
    const row=n?current():null,w=window.open('','_blank')
    if(!w)return alert('Permita abrir a galeria em outra aba.')
    w.opener=null;w.document.body.textContent='Abrindo galeria…'
    try{
     const d=await prospectApi({mode:'visualRadar',project:id})
     if(!d.html)throw Error()
     w.document.open();w.radarSeed={project:id,row};w.document.write(d.html);w.document.close()
    }catch{if(!w.closed)w.document.body.textContent='A galeria local não respondeu. Verifique o Rodolfi no PC.'}
    return
   }

   if(a==='model'||a==='quick')return toggleMenu(a)
   panel.hidden=true
   if(a==='routes')return connections()
   if(a==='account'){ready=loadModels(profiles.find(p=>p.id===k));await ready;toggleMenu('model');return}
   if(a==='pick'){route.model=models[n];localStorage.setItem(routeKey,JSON.stringify(route));showModel();input.focus();return}
   if(a==='email'){adv.hidden=true;log.hidden=false;send.hidden=false;await checkMail();s.returnStage=s.stage==='mail'?s.returnStage:s.stage;say('',mailStatus?.Gmail||mailStatus?.Outlook?'Escolha seu provedor.':'Configure o login para confirmar seu endereço.','mail');return}
   if(a==='resume'){s.stage=s.returnStage||'start';s.history.pop();persist();draw();return}
   if(a==='localDraft'){s.provider='Local';return draft()}
   if(a==='import'){adv.hidden=false;log.hidden=true;send.hidden=true;$('pfFile').click();return}
   if(a==='prepare')return prepare()
   if(a==='rewrite')return ask('Melhore a clareza e personalize o rascunho para esta empresa. Preserve fatos e valores, finalize com uma pergunta, sem enviar.')
   if(a==='suggest')return ask(s.suggestions[n])
   if(a==='compare')return ask('Compare as empresas '+(selection().length?'selecionadas':'visíveis')+' pelos dados disponíveis. Sugira por qual começar e explique por quê. Não envie nada.')
   if(a==='next'&&s.saved&&s.queue?.length>1){s.queue.shift();openCompany(s.queue[0],true);say('','Escolha a oferta. Empresas restantes · '+s.queue.length+'.','offer');return}
   if(a==='settings'){adv.hidden=!adv.hidden;log.hidden=!adv.hidden;send.hidden=!adv.hidden;return}
   if(a==='drafts'){adv.hidden=true;log.hidden=false;send.hidden=false;
    const drafts=Object.values(await dbOp('get',key+'.drafts')||{}).reverse()
    pop('Rascunhos salvos',drafts.map((d,i)=>'<button data-pdraft="'+i+'">'+esc(d.name)+' · '+esc(d.subject)+'</button>').join('')||'Nenhum rascunho salvo.')
    sheet.querySelectorAll('[data-pdraft]').forEach(b=>b.onclick=()=>{
     const d=drafts[b.dataset.pdraft]
     sheet.close()
     if(!d.company){pop(d.subject,'<p>'+esc(d.body)+'</p>');return}
     s={...d,from:identity.email||'',queue:[],index:-1,archived:d.company,history:[['Rascunho recuperado.',false]],stage:'draft'};persist();draw()
    });return
   }
   if(a==='setupMail'){
    pop('Configurar '+k,'<p>O login do '+esc(k)+' ainda não está configurado neste PC.</p><p>'+(k==='Gmail'?'No Google Cloud, registre um aplicativo OAuth para computador. Configure RODOLFI_GOOGLE_CLIENT_ID e RODOLFI_GOOGLE_CLIENT_SECRET no ambiente do servidor.':'No Microsoft Entra, registre um aplicativo de desktop com retorno local. Configure RODOLFI_MICROSOFT_CLIENT_ID no ambiente do servidor.')+'</p><p>Reabra o Rodolfi pelo atalho e clique em Conectar. Não cole credenciais no chat.</p><a target="_blank" rel="noopener noreferrer" href="'+(k==='Gmail'?'https://console.cloud.google.com/auth/clients':'https://entra.microsoft.com/')+'">Abrir configuração do provedor ↗</a>')
    return
   }
   if(a==='recheck'){await checkMail();draw();return}
   if(a==='login'){
    waitFor('Aguardando login no PC')
    try{
     const r=await prospectApi({mode:'identity',project:id,provider:k})
     stop();s.provider=k;s.from=r.email;root.querySelector('#pcEmail').textContent='E-mail confirmado';identity.email=r.email;identity.provider=k;sessionStorage.setItem(key+'.identity',JSON.stringify({email:r.email,provider:k}));if(current()&&s.headline)draft();else say('','Endereço confirmado.',s.returnStage||'start')
    }catch(e){stop();say('',e.message,'mail')}
    return
   }
   if(a==='reset'){if(adv.hidden&&s.history.length===1&&s.stage==='start'){input.value='';input.focus();return}await persist();pcSwitch();return}
   log.hidden=false
   if(a==='sample')return ask('Quero 30 clínicas odontológicas sem site em Pinheiros, São Paulo, Brasil, num raio de 2 km.')
   if(a==='edit'){adv.hidden=false;log.hidden=true;send.hidden=true;return}
   if(a==='count'||a==='region'){menu=menu===a?'':a;draw();return}
   if(a==='apply'){menu='';s.query=query();persist();draw();return}
   if(['less','more','n'].includes(a)){f.limit.value=Math.min(500,Math.max(1,k?n:Number(f.limit.value)+(a==='less'?-1:1)));draw();return}
   if(a==='search'){if(!F.checkValidity()){adv.hidden=false;log.hidden=true;F.reportValidity();return}F.requestSubmit();return}
   if(a==='filter'){s.filter=k;s.checked=[];say(k?'Mostrar com '+columns[k]:'Mostrar todas',filtered().length+' empresas.','list');return}
   if(a==='results'||a==='list'){s.filter='';s.checked=[];say('','Resultados da última pesquisa.',a);return}
   if(a==='company')return openCompany(n)
   if(a==='csv')return exportResults(selection().length?selection():filtered())
   if(a==='save'||a==='saved'){
    let saved=await dbOp('get',key+'.saved')||[]
    if(a==='save'){
     if(!selection().length)return toast('Marque pelo menos uma empresa.')
     saved=[...new Map([...saved,...selection()].map(r=>[[r.name,r.address,r.source].join('|'),r])).values()]
     await dbOp('put',key+'.saved',saved);return toast(saved.length+' empresas salvas.')
    }
    pop('Empresas salvas',saved.map((r,i)=>'<button data-pcompany="'+i+'">'+esc(r.name)+' · '+esc(r.email||r.phone||r.address)+'</button>').join('')||'Lista vazia.')
    sheet.querySelectorAll('[data-pcompany]').forEach(el=>el.onclick=()=>{
     sheet.close();log.hidden=false
     const r=saved[el.dataset.pcompany]
     Object.assign(s,{index:-1,archived:r,queue:[],saved:false,offer:0,headline:'',subtitle:'',provider:'',to:(r.email||'').split(';')[0].trim(),subject:'',body:''})
     say('Abra '+r.name,'Empresa salva neste projeto.','company')
    });return
   }
   if(a==='source'){
    const r=current()
    pop('Fontes · '+r.name,Object.entries(columns).map(([field,label])=>{
     const source=r.sources?.[field]||r.source||''
     return '<p><strong>'+label+'</strong> · '+esc(r[field]||'Não informado')+' '+(r[field]&&/^https?:\/\//i.test(source)?'<a href="'+esc(source)+'" target="_blank" rel="noreferrer">Ver origem ↗</a>':esc(source))+'</p>'
    }).join(''));return
   }
   if(a==='offer'){
    if(k!==undefined){if(n!==s.offer)Object.assign(s,{offer:n,headline:'',subtitle:'',body:''});persist();draw();return}
    return say('O que posso oferecer?','Escolha uma oferta para '+current().name+'.','offer')
   }
   if(a==='preview'){
    const dental=/dent|odonto/i.test(current().segment+' '+current().name)
    s.headline||=[dental?'Seu sorriso em boas mãos':current().name,'100 vídeos para '+current().name,'Gestão de tráfego'][s.offer]
    s.subtitle||=[dental?'Conheça a equipe e agende sua consulta.':'Conheça nossos serviços e fale com a equipe.','Planejamento e produção de conteúdo para sua marca.','Acompanhamento de campanhas. Verba publicitária à parte.'][s.offer]
    return say('','Confira a prévia. Quer mudar algo?','preview')
   }
   if(a==='editSite')return say('','Edite os textos da prévia.','editSite')
   if(a==='mail'){await checkMail();if(s.from){s.provider=identity.provider||s.provider;return draft()}s.returnStage='preview';return say('Usar na proposta','Quer conectar seu e-mail ou continuar com um rascunho?','mail')}
   if(a==='provider'){s.from='';s.provider=['Gmail','Outlook','E-mail profissional'][n];return draft()}
   if(a==='draft')return draft()
   if(a==='review'){
    if(!s.to||!root.querySelector('[data-field=to]').checkValidity()||!s.subject.trim()||!s.body.trim())return toast('Confira destinatário, assunto e mensagem.')
    return say('Conferir proposta','Confira o destinatário antes de salvar.','review')
   }
   if(a==='saveDraft'){
    const drafts=await dbOp('get',key+'.drafts')||{}
    drafts[JSON.stringify([current().name,s.to,s.offer])]={...s,company:current(),name:current().name,price:cost()}
    await dbOp('put',key+'.drafts',drafts)
    s.saved=true
    say('','Rascunho salvo neste projeto. Nenhum e-mail enviado.','review')
   }
  }
  async function ask(message){
   if(!message||busy)return
   log.hidden=false;adv.hidden=true;menu='';input.value=''
   const previous=s.history.slice(-10)
   s.history.push([message,true]);persist();waitFor('Interpretando com IA')
   try{
    await ready
    if(!route.model)throw Error('Conecte uma conta no seletor de modelo.')
    const selected=selection(),sample=(selected.length?selected:filtered()).slice(0,50).map(r=>({name:r.name.slice(0,100),segment:r.segment.slice(0,90),distance:r.km,site:!!r.site,email:!!r.email,phone:!!r.phone,whatsapp:!!r.whatsapp}))
    const response=await prospectApi({action:'guide',brief:{prospectChat:true,profile:route.profile,model:route.model,message,previous,stage:s.stage,filters:query(),selected:selected.length,total:filtered().length,companies:sample,company:current()?.name,headline:s.headline,subtitle:s.subtitle,subject:s.subject,body:s.body}})
    const plan=response.plan
    if(response.model)modelButton.title='Última resposta · '+response.model
    if(!plan?.action)throw Error('A IA não retornou os filtros.')
    stop()
    if(!root.isConnected)return
    let stage=s.stage
    s.suggestions=Array.isArray(plan.suggestions)?plan.suggestions.slice(0,2):[]
    if(plan.action==='query'){
     const patch={}
     for(const k of ['city','country','district','state','segments','keywords','limit','radius','site'])if(plan[k])patch[k]=plan[k]
     if(patch.city||patch.district||patch.country){patch.coords='';if(!patch.district)patch.district=''}
     if(s.stage==='start')set({site:'',segments:'',keywords:'',phone:false,email:false,whatsapp:false})
     set(patch)
     if(['email','phone','whatsapp'].includes(plan.contact))f[plan.contact].checked=true
     stage='search'
    }
    if(plan.action==='filter'&&data){s.filter=['email','phone','whatsapp','site'].includes(plan.contact)?plan.contact:'';s.checked=[];stage='list'}
    if(plan.action==='offer'&&!current()&&selection().length){prepare();return}
    if(plan.action==='company'){
     const i=rows().findIndex(r=>r.name.toLowerCase()===plan.company.toLowerCase())
     if(i>=0){openCompany(i);return}
    }
    if(current()){
     if(plan.action==='offer')stage='offer'
     if(plan.action==='preview'){s.headline=plan.headline||s.headline;s.subtitle=plan.subtitle||s.subtitle;stage='preview'}
     if(plan.action==='mail'){s.returnStage=stage;stage='mail'}
     if(plan.action==='draft'){s.subject=plan.subject||s.subject;s.body=plan.body||s.body;stage='draft';s.provider||='Local'}
    }
    const suggestions=s.suggestions;say('',plan.summary,stage);s.suggestions=suggestions;persist();draw()
   }catch(e){
    stop()
    if(!root.isConnected)return

    say('',e.message+' Use os filtros ou tente novamente.',s.stage)
    input.value=message
   }
  }
  F.addEventListener('submit',()=>{adv.hidden=true;log.hidden=false;menu='';s.history.push(['Buscar em '+place(),true]);waitFor('Consultando '+f.provider.value)},true)
  root.addEventListener('click',e=>{const b=e.target.closest('[data-pc]');if(b)click(b.dataset.pc).catch(()=>toast('Não foi possível concluir a ação.'))})
  root.addEventListener('input',e=>{
   const el=e.target,k=el.dataset.field
   if(k){s[k]=el.value;persist()}
   if(el.dataset.loc){f[el.dataset.loc].value=el.value;f.coords.value=''}
   if(el.type==='range'){f.radius.value=el.value;root.querySelector('#pcWidget output').value=el.value+' km'}
   if(el.id==='pcCount')f.limit.value=Math.min(500,Math.max(1,Number(el.value)))
   if(el.dataset.check){const n=Number(el.dataset.check);s.checked=(s.checked||[]).filter(i=>i!==n);if(el.checked)s.checked.push(n);persist();root.querySelector('#pcNext').innerHTML=nextActions()}
  })
  root.addEventListener('change',e=>{if(e.target.dataset.loc||e.target.type==='range')map()})
  send.onsubmit=e=>{e.preventDefault();ask(input.value.trim())}
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send.requestSubmit()}}
  if(s.history&&s.latest&&s.latest!==data?.rows?.[0]?.date&&!s.archived){
   s.stage='results';s.index=-1;s.checked=[];s.filter='';s.latest=data?.rows?.[0]?.date
  }
  if(!s.history){if(thread!=='original')set({site:'',segments:'',keywords:'',city:'',country:'',state:'',district:'',coords:'',radius:2,limit:30,phone:false,email:false,whatsapp:false});start()}else{persist();draw()}
  if(seed)ask(seed)
 }

 function init(){
  if(rail||window!==parent||!dinamico||Gestao.ativa||new URLSearchParams(location.search).has('site'))return
  Object.assign(paths,{target:'M21 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM13 18v4M13 6v8M9 10h8',side:'M3 4h18v16H3ZM9 4v16',trend:'M3 17l7-7 4 4 7-9M14 5h7v7',dots:'M4 12h.5M12 12h.5M20 12h.5',pin:'M9 3h6l1 8 3 4H5l3-4zM12 15v6',bubble:'M4 4h16v13H9l-5 4Z',up:'M12 20V4M5 11l7-7 7 7'})
  rail=document.createElement('aside');rail.id='rdRail';rail.setAttribute('aria-label','Navegação')
  rail.innerHTML='<div class="rdHead">'+document.querySelector('header .logo').outerHTML+button('side','Alternar barra lateral','slim')+'</div><div id="rdActions">'+main.map(a=>button(...a)).join('')+'</div><input hidden id="rdSearch" placeholder="Conversas e projetos" aria-label="Buscar conversas e projetos"><div id="rdList"></div><div id="rdMore" hidden>'+extra.map(a=>button(...a)).join('')+'</div><div class="rdFoot">'+button('face','Contas e conexões','connect')+'</div>'
  document.body.prepend(rail)
  rail.insertAdjacentHTML('afterend','<button id="rdShade" hidden aria-label="Fechar navegação"></button>')
  document.querySelector('header .bar').insertAdjacentHTML('afterbegin','<button id="rdShow" aria-label="Abrir navegação">'+I('side')+'</button>')
  document.body.classList.add('rdShell')
  collapse(localStorage.getItem('rodolfi.slim')==='1')
  const respond=()=>{drawer(false);document.querySelector('main').inert=document.querySelector('header').inert=false}
  mobile.addEventListener('change',respond);respond()
  rail.onclick=act
  if(window.mountRodAssist){
   $('rdActions').insertAdjacentHTML('afterbegin',button('search','Pedir ao Rodolfi','assist'))
   window.mountRodAssist({
    trigger:rail.querySelector('[data-r=assist]'),closeRail:()=>drawer(false),
    current:()=>({id:project,name:nomeAtual(),area:panelActive()?mode:String(tab)}),
    navigate:key=>rail.querySelector('[data-r="'+key+'"]')?.click(),
    request:prospectApi
   })
  }
  $('rdShow').onclick=()=>{drawer(true);rail.querySelector('[data-r=slim]').focus()}
  $('rdShade').onclick=()=>drawer(false)
  $('rdSearch').oninput=e=>{filter=e.target.value.toLocaleLowerCase();render()}
  document.addEventListener('pointerdown',e=>{if(!rail.contains(e.target))$('rdMore').hidden=true})
  document.addEventListener('keydown',e=>{
   if(document.querySelector('dialog[open]'))return
   if(e.key==='Escape'){
    $('rdMore').hidden=true;drawer(false);$('rdSearch').hidden=true;filter=$('rdSearch').value='';render()
   }
   if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='o'){e.preventDefault();rail.querySelector('[data-r=new]').click();return}
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();rail.querySelector('[data-r=search]').click()}
  })
  $('pgCompose').querySelector('h2').textContent='O que vamos criar hoje?'
  $('pgText').placeholder='Descreva sua ideia ou cole uma referência…'
  $('pgText').onkeydown=e=>{
   if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&(e.ctrlKey||e.metaKey||matchMedia('(pointer:fine)').matches)){e.preventDefault();$('pgRead').click()}
  }
  $('pgRead').setAttribute('aria-label','Enviar pedido');$('pgRead').title='Enviar pedido'
  $('pgClose').onclick=video
  $('pgCompose').insertAdjacentHTML('beforeend','<div id="rdQuick">'+[['film','Criar vídeo','video'],['cut','Anexar vídeo','edit'],['layers','Adaptar anúncio','adapt'],['trend','Oportunidades',15]].map(a=>button(...a)).join('')+'</div>')
  $('rdQuick').onclick=act
  $('rdQuick').insertAdjacentHTML('afterend','<section id="rdClips"></section>')
  $('pgRead').before($('pgAgent'))
  $('pgEntry').innerHTML=I('bubble')+' Voltar à conversa'
  new MutationObserver(()=>{if($('pgCompose').hidden)$('pgTop').after($('pgAgent'));else $('pgRead').before($('pgAgent'))}).observe($('pgCompose'),{attributes:true,attributeFilter:['hidden']})
  setupPanel();setupTools()
 }
 return {init,render,saveChat,remember,restore,leave,context,projectPanel:()=>{if(chooseProject(project))openPanel('project')}}
})()
