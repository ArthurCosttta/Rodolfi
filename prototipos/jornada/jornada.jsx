import React,{useState as state,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
import {Play,Pause,Check,ArrowUp,ArrowRight,ArrowLeft,RotateCcw,Paperclip,ChevronRight,Layers,Mic,Film,ScanLine,Clock,AlertCircle,X,FileText,Maximize,Clapperboard,VolumeX,Square,LayoutGrid,CheckCheck} from 'lucide-react'
const steps=[
['Envio','O que vamos criar?','O pedido começa com uma ideia e as escolhas do estúdio.'],
['Interpretação','Entendi o pedido','Confira o que o orquestrador extraiu antes de produzir.'],
['Vinculação','Recursos do episódio','Cada escolha aponta para uma referência ou ferramenta.'],
['Decomposição','Plano de produção','Cada etapa recebe uma instrução própria. Clique para ler.'],
['Dependências','Ordem de execução','Uma entrega desbloqueia a próxima etapa.'],
['Confirmação','Na fila','O recibo distingue um pedido enviado de um pedido aceito.'],
['Storyboard','Seis cenas planejadas','As referências do formato orientam os enquadramentos.'],
['Sincronização','Tempo de fala','A duração de cada frase orienta o corte da cena.'],
['Animação','Movimento em foco','O plano ativo ganha uma prévia enquanto as outras cenas aguardam.'],
['Montagem','Primeiro corte','A montagem reúne as cenas na ordem da história.'],
['Revisão','Conferir o episódio','Um ajuste pode voltar só para a cena afetada.'],
['Entrega','Vídeo pronto','A prévia fica disponível para assistir e baixar.']]
const scenes=['O desafio','A decisão','A pedra','A funda','O impacto','A vitória']
const jobs=['Preparar referências','Criar storyboard','Sincronizar voz','Animar cenas','Montar episódio','Revisar vídeo']
const prompts=[
'Abra o manifesto e a direção do DAE. Compare o tamanho dos personagens, o desenho das roupas, a paleta e a linguagem de câmera da demonstração. Prepare fichas de Davi, Golias e da funda para manter a continuidade.',
'Com o roteiro e as fichas visuais, desenhe seis quadros verticais. Abra com a diferença de escala. Mostre a decisão de Davi, o encaixe da pedra, a rotação, o impacto e o desfecho. Preserve a direção dos olhares.',
'Use o perfil Elias no Voice Studio. Leia com tensão crescente e uma pausa antes do lançamento. Confira o áudio obtido e registre os tempos reais das frases. Ajuste os cortes sem truncar palavras.',
'Anime a partir do storyboard aprovado. Confira a pegada na funda e a trajetória da pedra. Use antecipação e reação corporal. Compare o primeiro e o último quadro de cada take com os planos adjacentes.',
'Monte os takes em 9:16 a 30 fps. Use as marcações da fala e sincronize as legendas. Preserve a leitura do quadro final. Exporte 450 quadros e confira a duração.',
'Assista à montagem e compare com o pedido e a direção do formato. Inspecione mãos, continuidade, cortes, legibilidade e voz. Localize defeitos por cena e tempo. Devolva apenas os takes afetados para correção.']
const files=['DAE · Direção','Ficha de Davi','Storyboard','Tempos de fala','Cenas','Montagem']
const pad=n=>String(n).padStart(2,'0'),xs=[0,1,2,3,4,5],initial=Number(new URLSearchParams(location.search).get('etapa')||0)
function Pic({i}){return <img src={pics[i]} alt={scenes[i]}/>}
function App(){
 const [n,set]=state(initial),[auto,run]=state(false),[speed,rate]=state(1),[modal,show]=state(null),[alt,change]=state(''),[sel,choose]=state(3),[note,write]=state(''),[rev,update]=state(false)
 const video=useRef(),[size,resize]=state(innerWidth)
 function go(i,play=false){
  i=Math.max(0,Math.min(11,i))
  const move=()=>{set(i);change('');show(null);run(play&&i<11);choose(i===8?3:0)}
  if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&i!==n)document.startViewTransition(()=>flushSync(move));else move()
 }
 useEffect(()=>{const f=()=>resize(innerWidth);window.addEventListener('resize',f);return()=>window.removeEventListener('resize',f)},[])
 useEffect(()=>{if(auto){const t=setTimeout(()=>go(n+1,true),3700/speed);return()=>clearTimeout(t)}},[auto,n,speed])
 useEffect(()=>{function keys(e){if(e.target.matches('textarea, input,button'))return;if(e.key==='Escape')show(null);if(e.key==='ArrowRight')go(n+1);if(e.key==='ArrowLeft')go(n-1)}window.addEventListener('keydown',keys);return()=>window.removeEventListener('keydown',keys)})
 function inspect(i){run(false);show(i)}
 function test(t){run(false);change(t)}
 function select(i){choose(i);if(video.current){video.current.currentTime=i*2.5+.25;video.current.pause()}}
 const at=[0,0,0,0,0,0,1,2,3,4,5,6][n],issue=alt==='Falha de conexão',paused=alt==='Pausado'
 const film=<div className="strip">{xs.map(i=><button key={i} className={i===sel?'chosen':''} onClick={()=>select(i)}><Pic i={i}/><em>{pad(i+1)}</em></button>)}</div>
 const flow=<div className="flow">{jobs.map((s,i)=><button key={s} onClick={()=>inspect(i)} className={i===at?'active':''}><i className={i<at?'done':''}>{i<at?<Check/>:i+1}</i>{i===2?<Mic/>:<Pic i={i}/>}<span>{s}<small>{n===3?'Ver prompt':n===4?(i?'Após '+jobs[i-1].toLowerCase():'Pode começar'):i<at?'Concluído':i===at?(alt|| (rev&&i===3?'Em correção':n===5?'Aguardando início':'Em andamento')):'Na fila'}</small></span><span className="stack">{xs.slice(0,Math.min(3,i+1)).map(k=><Pic key={k} i={k}/>)}<Paperclip/>{i+1}</span></button>)}</div>
 const head=<><div className="eyebrow">Verso a Verso　 /　 Episódio 01</div><h1>{steps[n][1]}</h1></>
 const chips=<div className="chips"><span><Layers/> Aula bíblica ilustrada</span><span><Mic/> Elias</span><span>9:16　·　15 s</span></div>
 const action=(text,to=n+1)=><button className="cta" onClick={()=>go(to,true)}>{text}<ArrowRight/></button>
 return <><header><b><Layers/> Rodolfi</b><span>Estúdio <ChevronRight/> Verso a Verso</span><small>Simulação local</small></header>
 <main key={n}>
 {n===0?<div className="start"><div className="fan">{[4,2,0,1,3].map((i,k)=><div key={i} style={{'--k':k-2}}><Pic i={i}/></div>)}</div><h1>{steps[n][1]}</h1><div className="composer"><p>Conte como Davi venceu Golias em 15 segundos. Mostre o tamanho do gigante, a pedra na funda e a reação de Davi. Use a voz de Elias e legendas.</p><div className="row">{chips}<button className="cta" onClick={()=>go(1,true)}>Simular envio <ArrowUp/></button></div></div></div>
 :n<3?<div className="split"><div>{head}<h2>Davi e Golias</h2>{(n===1?['1 vídeo vertical · 15 segundos','Aula bíblica ilustrada · 1.1','Narração de Elias · Português','Legendas sincronizadas']:['Pacote DAE · Aula bíblica','Guia de direção do episódio','Personagens · Davi e Golias','Perfil de voz · Elias']).map((v,i)=><div className="entry" key={v}>{n===2?<Pic i={i}/>:<Check/>}{v}</div>)}{action(n===1?'Conferir recursos':'Ver planejamento')}</div><div className="poster"><Pic i={n===1?0:1}/></div></div>
 :n<6?<div className="split"><div>{head}<div className="banner"><Pic i={0}/><div><small>01 / 01</small><h2>Davi e Golias</h2><span>15 segundos · 9:16</span></div></div>{n===3?<p>6 instruções preparadas</p>:n===4?<p>Direção → storyboard → voz → cenas → edição → revisão</p>:<p className="receipt"><CheckCheck/> Pedido 001 recebido · posição 1</p>}{action(['Ver dependências','Entrar na fila','Acompanhar'][n-3])}</div>{flow}</div>
 :n===6?<div className="boards">{head}<div className="tiles">{xs.map(i=><button key={i} onClick={()=>inspect('img'+i)}><Pic i={i}/><small>{pad(i+1)}　{scenes[i]}</small></button>)}</div>{action('Sincronizar voz')}</div>
 :<div className="desk"><div>{head}{n===7?<><h2>Elias</h2><div className="wave">{Array.from({length:66},(_,i)=><i key={i} style={{height:8+Math.abs(Math.sin(i*.18)*Math.cos(i*2))*64}}/>)}</div><small>Ritmo ilustrativo · sem áudio</small><p>“Como um pastor venceu um gigante?”</p></>:<><h2>Davi e Golias</h2><p>{n===8?'Cena 04 · A funda':n===9?'6 cenas · 450 quadros':n===10?'Confira o movimento e a continuidade dos cortes.':'15 segundos · Vertical · MP4'}</p></>}{n<10?action(steps[n+1][0]):n===10?<div className="row"><button onClick={()=>inspect('rev')}>Pedir ajuste</button>{action('Aprovar')}</div>:<a className="cta" href={demo} download="Davi-e-Golias-previa-sem-audio.mp4">Baixar prévia ↓</a>}</div>
 <div className="player">{n>=9?<video controls playsInline muted ref={video} poster={pics[0]} src={demo} autoPlay={auto||n===11}/>:<Pic i={sel}/>}<small>{n>=9?'Prévia reaproveitada · sem áudio':scenes[sel]}</small></div>{flow}<div className="rail">{film}</div></div>}
 {alt&&<div className="warning"><AlertCircle/>{alt}<button onClick={()=>{change('');run(true)}}>{issue?'Reconectar':'Retomar'}</button></div>}
 </main>
 <footer><div className="controls"><button className="round" onClick={()=>go(0)} aria-label="Recomeçar"><RotateCcw/></button><button className="round" disabled={!n} onClick={()=>go(n-1)} aria-label="Anterior"><ArrowLeft/></button><button className="round primary" onClick={()=>{if(n===11)go(0,true);else{change('');run(!auto)}}} aria-label="Reproduzir ou pausar">{auto?<Pause/>:<Play/>}</button><button className="round" disabled={n===11} onClick={()=>go(n+1)} aria-label="Próxima"><ArrowRight/></button><button onClick={()=>rate(speed===1?2:speed===2?4:1)}>{speed}×</button><div className="info"><b>{pad(n+1)} / 12　 {steps[n][0]}</b><small>{steps[n][2]}</small></div><button onClick={()=>inspect('states')}>Testar estados</button></div>
 <div className="nav">{steps.map(([t],i)=><button key={i} className={i===n?'on':''} onClick={()=>go(i)}>{pad(i+1)} <span>{t}</span></button>)}</div></footer>
 {modal!==null&&<div className="overlay" onClick={()=>show(null)}><article onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>show(null)} aria-label="Fechar"><X/></button>
 {modal==='states'?<><h2>Estados da produção</h2>{['Aguardando envio','Interpretando','Verificando recursos','Planejando','Preparado','Na fila','Criando storyboard','Sincronizando','Animando','Montando','Em revisão','Concluído'].map((s,i)=><button key={s} onClick={()=>go(i)}>{s}</button>)}{['Pausado','Falha de conexão'].map(t=><button key={t} onClick={()=>{go(8);setTimeout(()=>test(t),450)}}>{t}</button>)}<button onClick={()=>{go(10);setTimeout(()=>inspect('rev'),450)}}>Ajuste solicitado</button></>:modal==='rev'?<><h2>Ajustar cena 04</h2><textarea value={note} onChange={e=>write(e.target.value)} placeholder="Ex. Corrigir a posição da mão na funda."/><button className="cta" onClick={()=>{update(true);go(8)}}>Voltar à animação</button></>:typeof modal==='string'?<div className="poster"><Pic i={Number(modal.at(-1))}/></div>:<><small>Instrução simulada · {pad(modal+1)}</small><h2>{jobs[modal]}</h2><p>{prompts[modal]}</p>{rev&&modal===3&&<p>{note||'Revisar a posição da mão na funda.'}</p>}<small>Referências</small><p>{files.slice(0,modal+1).join(' · ')}</p></>}</article></div>}</>
}
createRoot(document.querySelector('#root')).render(<App/>)
