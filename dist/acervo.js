const Acervo=(()=>{
  const excluido=id=>!!state.lixeira?.some(t=>t.id===id)
  const botao=()=>btn('trash','Acervo.abrir()','Lixeira')
  const icone=(id,f)=>/^[a-zA-Z0-9_-]+$/.test(id)?btn('trash',"event.stopPropagation();Acervo.excluir('"+id+"',"+f+")",f?'Excluir formato':'Excluir vídeo','icon apagarCard'):''
  async function excluir(id,f){
    if(excluido(id)||jobs[id])return
    const item=f?fmt(id):vid(id),nome=item?.name||item?.title||document.querySelector('[data-job="'+id.slice(5)+'"] b')?.textContent||'Produção'
    if(!confirm('Mover '+nome.slice(0,65)+' para a lixeira? '+(f?'Os vídeos existentes serão mantidos.':'O original em disco será preservado.')))return
    try{
      if(f){
        if(pacoteAtivo(id)){await postar(pacoteAtivo(id),{acao:'pausar',pausado:true});await lerBiblioteca()}
        else state.ocultos.push({id,nome})
        sel=sel.filter(v=>v!==id);draft=draft.filter(v=>v!==id)
      }else{
        if(ed.open){stop();ed.close()}
        state.lixeira.push({id,nome,item});state.videos=state.videos.filter(v=>v.id!==id)
      }
      persist();go(tab);await Producao.sincronizar();toast('Movido para a lixeira')
    }catch(e){toast(e.message)}
  }
  function abrir(){
    const arr=[...state.lixeira,...state.ocultos,...(pacotes?.formats||[]).filter(f=>pacotes.paused.includes(f.id)).map(f=>({id:f.id,nome:f.name,pacote:true}))]
    pop('Lixeira',arr.map((t,i)=>'<div class="line"><span class="cut">'+esc(t.nome)+'</span><button class="secondary" data-recuperar="'+i+'">Restaurar</button></div>').join('')||'<p>Nenhum item excluído.</p>')
    sheet.querySelectorAll('[data-recuperar]').forEach(b=>b.onclick=async()=>{
      const t=arr[b.dataset.recuperar]
      b.disabled=true
      try{
        if(t.pacote){await postar(pacoteAtivo(t.id),{acao:'pausar',pausado:false});await lerBiblioteca()}
        else if(excluido(t.id)){
          state.lixeira=state.lixeira.filter(v=>v.id!==t.id)
          if(t.item&&!vid(t.id))state.videos.unshift(t.item)
        }else state.ocultos=state.ocultos.filter(v=>v.id!==t.id)
        persist();sheet.close();go(tab);await Producao.sincronizar()
      }catch(e){b.disabled=false;toast(e.message)}
    })
  }
  return {icone,excluir,botao,abrir,excluido}
})()
