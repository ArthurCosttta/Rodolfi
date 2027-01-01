const Variacoes=(()=>{
  const L=RodolfiLote
  let v,lote,erro,indice=1,adiar,pendente=0
  const chave='variacoes-v1'
  window.addEventListener('pagehide',()=>{
    if(v&&(adiar||pendente||!db))try{sessionStorage.setItem(chave,JSON.stringify(v))}catch{}
  })
  const visuais={
    'rf-pip-estudio':'Animação 3D de formas arredondadas, luz suave de estúdio e movimentos amortecidos. Traduza as frases em gestos legíveis e detalhes físicos.',
    f0:'Fotografia cinematográfica, iluminação motivada, profundidade de campo e planos gerais de contexto.',
    f1:'Fotografia de produto. Combine detalhes da textura, escala real e demonstração fiel em uso.',
    f2:'Câmera de ação e pontos de vista imersivos. Preserve a direção dos movimentos.',
    f3:'Animação de personagem em 3D. Mostre o gesto, o objeto em uso e a reação com silhuetas claras.',
    f4:'Imagens de viagem. Situe o lugar por planos gerais, detalhes e deslocamentos contínuos.',
    f5:'Fotografia de beleza. Mostre embalagem, textura e aplicação sob luz difusa.',
    f6:'Linguagem de videoclipe. Use luz cênica e gestos rítmicos, sem acrescentar música automaticamente.',
    f7:'Fotografia gastronômica. Mostre as transformações, os ingredientes e os detalhes de textura.'
  }
  const meta=f=>visuais[f.id]||f.production?.descricao||'Consulte a direção visual da prévia de '+f.name+'.'
  const padrao=f=>({nome:({'rf-pip-estudio':'Pip explica',f1:'Vitrine prática'})[f.id]||f.name,
    fid:f.id,personagem:f.id==='rf-pip-estudio'?'pip':'',estilo:f.id==='rf-pip-estudio'?1:0,
    edicao:'',visual:'',ativo:true})
  const doCatalogo=()=>ativos().filter(f=>f.dae&&f.estrutura)
  const modelos=()=>[...v.modelos,...doCatalogo().map(f=>f.estrutura),...L.estruturas.filter(a=>!v.modelos.some(b=>b.id===a.id))]
  function opcoes(m){
    const nomes=new Map(doCatalogo().map(f=>[f.estrutura.id,f.name]))
    return modelos().map(x=>op(x.id,(nomes.has(x.id)?nomes.get(x.id)+' · ':'')+x.nome,m.id)).join('')
  }
  async function verEstrutura(id){
    await abrir()
    if(!modelos().some(m=>m.id===id))return toast('Estrutura indisponível.')
    v.modelo=id;v.modo='estrutura';gravar();sheet.close();go(3)
  }
  const modelo=()=>modelos().find(x=>x.id===v.modelo)||modelos()[0]
  const lista=()=>v.perfis.map((p,i)=>({p,i,f:fmt(p.fid)}))
  const pessoa=p=>state.characters.find(x=>x.id===p.personagem)
  const edicao=p=>p.edicao||L.edicoes[p.estilo]?.[1]
  const ativo=({p,f})=>p.ativo&&!!f&&(!p.personagem||!!pessoa(p))
  function novo(){
    const fs=[ativos().find(f=>f.dae),fmt('rf-pip-estudio'),fmt('f1')].filter(Boolean)
    return {nome:'Meu primeiro lote',modo:'texto',texto:'',ideia:'',modelo:L.estruturas[0].id,modelos:[],tabelas:{},
      duracao:15,proporcao:'9:16',perfis:fs.map(padrao)}
  }
  function gravar(){
    clearTimeout(adiar);adiar=null
    if(!db)return
    pendente++
    dbOp('put',chave,v).then(()=>{if(pendente===1)try{sessionStorage.removeItem(chave)}catch{}})
      .catch(()=>toast('Não foi possível guardar as variações. Baixe o JSON.')).finally(()=>pendente--)
  }
  function dados(){
    const m=modelo()
    const perfis=lista().filter(ativo).map(({p,f})=>{
      const c=pessoa(p)
      return {nome:p.nome,fid:p.fid,formato:f.name,edicao:edicao(p),visual:p.visual||meta(f),
        personagem:c?.name||'Sem personagem fixo',referencias:c?c.refs.map(x=>x.name):[],
        digest:f.digest||null,versao:f.rev||null,motor:!!f.production}
    })
    return {schema:'rodolfi/lote-1',voz:Voz.id(),modo:v.modo,nome:v.nome,entrada:v.modo==='estrutura'?v.tabelas[m.id]||'':v[v.modo],
      duracao:v.duracao,proporcao:v.proporcao,estrutura:v.modo==='estrutura'?m:null,perfis}
  }
  function op(k,n,sel){return '<option value="'+esc(k)+'"'+(k===sel?' selected':'')+'>'+esc(n)+'</option>'}
  const b=(fn,t,cl='plain')=>'<button class="'+cl+'" onclick="Variacoes.'+fn+'">'+t+'</button>'
  const acao=(fn,ico,t)=>'<button class="icon" title="'+esc(t)+'" aria-label="'+esc(t)+'" onclick="Variacoes.'+fn+'">'+I(ico)+'</button>'
  function entrada(){
    if(v.modo==='estrutura'){
      const m=modelo()
      return '<div class="vFlex"><label class="vGrow">Estrutura<select id="vModelo" class="field">'+opcoes(m)+'</select></label>'+
      acao('editarModelo()','edit','Editar uma cópia')+acao('baixarModelo()','down','Baixar estrutura')+'</div>'+
      '<div class="vMini">'+b('editarModelo(true)','+ Nova estrutura')+b('importar()','Importar JSON')+'</div>'+
      '<div class="vSequence">'+m.blocos.map(x=>'<span>'+esc(x.funcao)+'</span>').join('<i>›</i>')+'</div>'+
      '<label>Produtos ou assuntos<textarea rows="6" id="vEntrada" class="field" spellcheck="false" placeholder="'+esc(L.campos(m).join(';'))+'">'+esc(v.tabelas[m.id]||'')+'</textarea></label>'+
      '<div class="vMini">'+b('tabela()','Importar CSV')+b('cabecalho()','Copiar colunas')+(L.sugestoes[m.id]&&!v.modelos.some(x=>x.id===m.id)?b('exemplo()','Usar exemplo'):'')+'</div>'+
      '<p>Cole do Excel ou use CSV com cabeçalho. Acrescente a coluna <b>perfil</b> para escolher um único destino por linha.</p>'
    }
    const fixo=v.modo==='texto'
    return '<label>'+(fixo?'Texto aprovado':'Ideia para o roteiro')+'<textarea rows="7" id="vEntrada" class="field" placeholder="'+(fixo?'Cole o roteiro que deve permanecer igual em todos os perfis.':'Descreva o tema. O roteiro será escrito e aprovado uma única vez.')+'">'+esc(v[v.modo])+'</textarea></label><div class="vMini">'+b('exemplo()','Usar exemplo')+b('textoArquivo()','Importar TXT')+'</div><p>'+
      (fixo?'As palavras e a ordem permanecem iguais. Cada perfil escolhe como mostrar o texto.':'A primeira etapa do pedido é aprovar um único texto para todos os perfis. Nenhum roteiro será gerado automaticamente.')+'</p>'
  }
  function tela(){
    $('variacoes').innerHTML='<div class="vHead"><div><h2>Variações</h2><p>Combine um roteiro ou uma estrutura com diferentes perfis.</p></div>'+
      '<div class="vMini"><button class="secondary" data-voz onclick="Voz.painel()">'+(Voz.id()==='sem-voz'?'Sem voz':esc(Voz.rotulo(Voz.id())))+'</button>'+b('mais()','Mais opções')+'</div></div>'+
      '<div class="vColumns"><div class="vBox"><div class="vTitle"><h3>Roteiro</h3></div><div class="vSwitch">'+
      [['texto','Texto fixo'],['estrutura','Estrutura'],['ideia','Ideia']].map(([k,t])=>b("modo('"+k+"')",t,v.modo===k?'active':'')).join('')+'</div>'+
      entrada()+'<details class="opcoesLote"><summary id="vTempo">Duração e proporção</summary><div class="vOptions"><label>Nome do lote<input id="vNome" maxlength="100" class="field" value="'+esc(v.nome)+'"></label>'+
      '<label>Duração (s)<input type="number" id="vDur" class="field" min="3" max="3600" value="'+v.duracao+'"></label>'+
      '<label>Proporção<select id="vProp" class="field">'+['9:16','16:9','1:1'].map(x=>op(x,x,v.proporcao)).join('')+'</select></label></div></details></div>'+
      '<div class="vBox"><div class="vTitle"><h3>Perfis</h3>'+b('perfil()','+ Novo perfil','secondary')+'</div>'+
      '<div class="vMini">'+b('todos(!lista().every(ativo))','Marcar ou desmarcar todos')+b('completar()','Um por formato')+'</div>'+
      '<div id="vPerfis"></div></div></div>'+
      '<section class="vSummary"><div><b id="vResumo"></b><p id="vAviso" role="status"></p></div><div class="vFlex">'+b('ver()','Revisar','secondary')+
      '<button class="primary" id="vPreparar" onclick="Variacoes.preparar()">Preparar lote</button></div></section>'
    $('vEntrada').oninput=()=>{if(v.modo==='estrutura')v.tabelas[modelo().id]=$('vEntrada').value;else v[v.modo]=$('vEntrada').value;mudou()}
    if($('vModelo'))$('vModelo').onchange=e=>{v.modelo=e.target.value;gravar();tela()}
    $('vNome').oninput=e=>{v.nome=e.target.value;mudou()}
    $('vDur').oninput=e=>{v.duracao=Number(e.target.value);mudou()}
    $('vProp').onchange=e=>{v.proporcao=e.target.value;mudou()}
    atualizar()
  }
  function mudou(){clearTimeout(adiar);adiar=setTimeout(gravar,300);resumo()}
  function atualizar(){
    if(!v||!$('vPerfis'))return
    if($('vModelo')&&$('vModelo').value!==modelo().id)return tela()
    if($('vModelo'))$('vModelo').innerHTML=opcoes(modelo())
    $('vPerfis').innerHTML=lista().map(({p,i,f})=>{
      const c=pessoa(p), ok=f&&(!p.personagem||c)
      const capa=f&&(formatCover(f)||f.assets.find(visual))
      return '<div class="vProfile"><label><input type="checkbox" aria-label="'+esc(p.nome)+'" onchange="Variacoes.marcar('+i+',this.checked)" '+(!ok?'disabled':p.ativo?'checked':'')+'>'+
        '<i>'+(capa?cover(capa):I('film'))+'</i><span><strong>'+esc(p.nome)+'</strong><small>'+esc(!ok?'Falta o formato ou o personagem. Edite o perfil.':f.name+' · '+(c?.name||'Sem personagem')+' · '+(p.edicao?'Edição própria':L.edicoes[p.estilo][0]))+'</small></span></label>'+
        acao('perfil('+i+')','edit','Editar '+p.nome)+'</div>'
    }).join('')||'<p>Adicione um perfil ou crie um por formato.</p>'
    resumo()
  }
  function resumo(){
    $('vTempo').textContent=v.duracao+' s · '+v.proporcao
    const item=dados()
    lote=null;erro=''
    try{lote=L.compilar(item)}catch(e){erro=e.message}
    $('vResumo').textContent=lote?lote.roteiros.length+(lote.modo==='ideia'?' ideia':lote.roteiros.length===1?' roteiro':' roteiros')+' × '+lote.perfis.length+(lote.perfis.length===1?' perfil':' perfis')+' = '+lote.total+(lote.total===1?' variação':' variações'):item.perfis.length+' perfis selecionados'
    const longo=lote&&lote.modo!=='ideia'&&lote.roteiros.filter(r=>r.texto.trim().split(/\s+/).length>lote.duracao*3).length
    if(lote?.porPerfil)$('vResumo').textContent=lote.total+' variações · 1 perfil por linha'
    $('vAviso').textContent=erro||(longo?'Texto denso para a duração escolhida. Revise o tempo de leitura.':'Gera pedidos e arquivos de trabalho. Sem renderização automática.')
    $('vPreparar').disabled=!lote
  }
  function modo(k){v.modo=k;gravar();tela()}
  function exemplo(){
    const anterior=$('vEntrada').value
    if(anterior.trim()&&!confirm('Substituir o conteúdo atual pelo exemplo?'))return
    $('vEntrada').value=v.modo==='estrutura'?L.sugestoes[modelo().id]:v.modo==='ideia'?'Como uma dobra muda a resistência de uma folha de papel?':'Será que uma folha de papel segura um livro? Primeiro, apoie a folha lisa entre dois copos. Agora dobre o papel como uma sanfona e repita o teste. O papel é o mesmo. O que mudou foi a forma.'
    $('vEntrada').oninput()
  }
  function marcar(i,a){v.perfis[i].ativo=a;gravar();resumo()}
  function todos(a){v.perfis.forEach(p=>p.ativo=a);gravar();atualizar()}
  function completar(){
    const usados=new Set(v.perfis.map(p=>p.nome))
    v.perfis.forEach(p=>p.ativo=false)
    for(const f of formats()){
      let p=v.perfis.find(a=>a.fid===f.id)
      if(!p&&v.perfis.length<100){
        p=padrao(f)
        const base=p.nome
        let i=2
        while(usados.has(p.nome))p.nome=base+' '+i++
        usados.add(p.nome);v.perfis.push(p)
      }
      if(p)p.ativo=true
    }
    gravar();atualizar()
    if(formats().some(f=>!v.perfis.some(p=>p.fid===f.id)))toast('Limite de 100 perfis neste lote.')
  }
  function perfil(i=-1){
    const p=v.perfis[i]||{...padrao(formats()[0]),nome:'',personagem:''}
    pop(i===-1?'Novo perfil':'Editar perfil','<label>Nome do perfil<input id="vpNome" class="field" maxlength="80" value="'+esc(p.nome)+'" placeholder="Ex. Curiosidades em 3D"></label>'+
      '<label>Formato visual<select id="vpFmt" class="field">'+formats().map(f=>op(f.id,f.name,p.fid)).join('')+'</select></label>'+
      '<label>Personagem<select id="vpChar" class="field">'+op('','Sem personagem fixo',p.personagem)+state.characters.map(c=>op(c.id,c.name,p.personagem)).join('')+'</select></label>'+
      '<label>Estilo de edição<select class="field" id="vpEdit">'+L.edicoes.map((e,n)=>op(n,e[0],p.estilo)).join('')+op(-1,'Edição própria',p.edicao?-1:null)+'</select></label>'+
      '<textarea class="field" id="vpCustom" aria-label="Edição própria" maxlength="1000" rows="3" placeholder="Ritmo, cortes, transições e legendas">'+esc(p.edicao)+'</textarea>'+
      '<label>Direção visual<textarea class="field" rows="3" maxlength="3000" id="vpVisual">'+esc(p.visual||meta(fmt(p.fid)||formats()[0]))+'</textarea></label>'+
      foot('Salvar perfil','Variacoes.salvarPerfil('+i+')',i<0?'':b('remover('+i+')','Remover')))
    $('vpFmt').onchange=()=>{$('vpVisual').value=meta(fmt($('vpFmt').value))}
    $('vpEdit').onchange=()=>{$('vpCustom').hidden=$('vpEdit').value!=='-1'}
    $('vpEdit').onchange()
  }
  function salvarPerfil(i){
    const fid=$('vpFmt').value,estilo=Number($('vpEdit').value)
    const p={nome:$('vpNome').value.trim(),fid,personagem:$('vpChar').value,estilo,edicao:estilo===-1?$('vpCustom').value.trim():'',visual:$('vpVisual').value.trim(),ativo:true}
    if(!p.nome||!p.visual||!edicao(p)||!fmt(fid))return toast('Preencha o nome, o formato e a direção.')
    if(v.perfis.some((x,j)=>i!==j&&x.nome.toLowerCase()===p.nome.toLowerCase()))return toast('Escolha outro nome para o perfil.')
    if(i===-1&&v.perfis.length>=100)return toast('Limite de 100 perfis por lote.')
    if(i<0)v.perfis.push(p);else v.perfis[i]=p
    gravar();sheet.close();atualizar()
  }
  function remover(i){
    if(!confirm('Remover este perfil da lista? Os lotes já preparados serão mantidos.'))return
    v.perfis.splice(i,1);gravar();sheet.close();atualizar()
  }
  function editarModelo(novo=false){
    pop('Criar estrutura','<label>Nome<input id="vmNome" class="field" maxlength="80" value="'+esc(novo?'':(modelo().nome+' · cópia').slice(0,80))+'"></label>'+
      '<p>Um bloco por linha. Separe a função e o texto com | e marque os campos como {{produto}}.</p><textarea aria-label="Blocos da estrutura" class="field" rows="8" id="vmBlocos">'+esc(novo?'Pergunta | {{pergunta}}\nProva | {{prova}}':modelo().blocos.map(x=>x.funcao+' | '+x.texto).join('\n'))+'</textarea>'+
      foot('Salvar estrutura','Variacoes.salvarModelo()'))
  }
  function adicionarModelo(m){
    m=L.estrutura(m)
    if(modelos().some(a=>a.id===m.id&&a.versao>=m.versao))throw Error('ID e versão já cadastrados. Aumente a versão ou escolha outro ID.')
    v.modelos=[m,...v.modelos.filter(a=>a.id!==m.id)];v.modelo=m.id;v.modo='estrutura'
    gravar();sheet.close();tela()
  }
  function salvarModelo(){
    try{
      const blocos=$('vmBlocos').value.split('\n').filter(l=>l.trim()).map(l=>{
        const a=l.split('|');return {funcao:a.shift().trim(),texto:a.join('|').trim()}
      })
      adicionarModelo({schema:'rodolfi/estrutura-1',id:'m-'+uid(),versao:1,nome:$('vmNome').value.trim(),blocos})
    }catch(e){toast(e.message)}
  }
  function arquivo(tipo,usar){
    const i=document.createElement('input')
    i.type='file';i.accept=tipo
    i.onchange=async()=>{
      try{
        const f=i.files[0]
        if(!f)return
        if(f.size>12000000)throw Error('Arquivo acima de 12 MB. Divida o lote.')
        usar(await f.text())
      }catch(e){toast(e.message)}
    };i.click()
  }
  function download(obj,nome){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}))
    a.download=nome+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
  function importar(){arquivo('.json',s=>adicionarModelo(JSON.parse(s)))}
  function preencher(s){$('vEntrada').value=s;$('vEntrada').oninput()}
  function tabela(){arquivo('.csv,.tsv,.txt',preencher)}
  function planilha(){
    pop('Importar perfis','<p>Use as colunas perfil, formato, personagem e edicao. A coluna visual é opcional. Escreva o nome do formato como aparece na galeria. Para dispensar o personagem, deixe a célula vazia.</p>'+
      '<p>Escolha um estilo de edição ou escreva a direção em suas palavras. O nome do perfil identifica as atualizações.</p>'+
      '<p>Os perfis importados ficam selecionados. Os demais permanecem na lista. Para abrir um grupo separado, salve primeiro o lote atual em JSON.</p>'+
      foot('Escolher CSV','Variacoes.lerPerfis()',b('colunasPerfil()','Copiar colunas')))
  }
  function colunasPerfil(){copyText('perfil;formato;personagem;edicao;visual')}
  function lerPerfis(){
    arquivo('.csv,.tsv,.txt',s=>{
      const {header,linhas}=L.lerTabela(s)
      if(!['perfil','formato','personagem','edicao'].every(k=>header.includes(k)))throw Error('Confira as colunas da tabela de perfis.')
      if(linhas.length>100)throw Error('Use até 100 perfis por lote.')
      const nomes=new Set()
      const perfis=linhas.map((row,i)=>{
        const cell=k=>row[header.indexOf(k)]||''
        const nome=cell('perfil'),nomeChar=cell('personagem'),montagem=cell('edicao')
        const f=formats().find(f=>f.name===cell('formato')||f.id===cell('formato'))
        const c=state.characters.find(a=>a.name===nomeChar)
        const estilo=L.edicoes.findIndex(([k])=>k===montagem)
        if(!nome||nome.length>80||nomes.has(nome.toLowerCase()))throw Error('Linha '+(i+2)+' · confira o nome do perfil ou se há duplicatas.')
        if(!f||nomeChar&&!c||!montagem||montagem.length>1000||cell('visual').length>3000)throw Error('Linha '+(i+2)+' · confira o formato, personagem e edição.')
        nomes.add(nome.toLowerCase())
        return {nome,fid:f.id,personagem:c?.id||'',estilo,edicao:estilo===-1?montagem:'',visual:cell('visual'),ativo:true}
      })
      const outros=v.perfis.filter(p=>!nomes.has(p.nome.toLowerCase())).map(p=>({...p,ativo:false}))
      const excede=outros.length+perfis.length>100
      if(!confirm(excede?'A lista ultrapassaria 100 perfis. Substituir os perfis do rascunho atual pelos do CSV? Salve o JSON primeiro se quiser manter a configuração anterior.':'Selecionar '+perfis.length+' perfis e atualizar os que têm o mesmo nome?'))return
      v.perfis=excede?perfis:[...perfis,...outros]
      gravar();sheet.close();atualizar()
    })
  }
  function textoArquivo(){arquivo('.txt,.md',preencher)}
  function baixarModelo(){download(modelo(),modelo().id)}
  function cabecalho(){copyText(L.campos(modelo()).join(';'))}
  function baixar(){if(!lote)return toast(erro);download(lote,'Rodolfi-Lote')}
  function mais(){
    pop('Mais opções',row('folder','Abrir lote','Retomar um arquivo JSON.','Variacoes.carregar()')+
      row('down','Baixar JSON','Guardar a configuração deste lote.','Variacoes.baixar()')+
      row('list','Importar perfis','Adicionar perfis a partir de uma tabela.','Variacoes.planilha()'))
  }
  function carregar(){
    arquivo('.json',s=>{
      const a=L.compilar(JSON.parse(s))
      const pr=a.perfis.map(x=>{
        const f=fmt(x.fid)
        if(!f||(x.digest&&x.digest!==f.digest))throw Error('Reative o formato e versão de '+x.formato+'.')
        const c=x.personagem==='Sem personagem fixo'?null:state.characters.find(z=>z.name===x.personagem)
        if(!c&&x.personagem!=='Sem personagem fixo')throw Error('Cadastre o personagem '+x.personagem+' antes de importar.')
        const estilo=L.edicoes.findIndex(e=>e[1]===x.edicao)
        return {nome:x.nome,fid:x.fid,personagem:c?.id||'',visual:x.visual,estilo,edicao:estilo===-1?x.edicao:'',ativo:true}
      })
      if(!confirm('Abrir este lote no lugar do rascunho atual? As pastas de produção continuam preservadas.'))return
      if(a.estrutura){
        let m=a.estrutura
        if(modelos().some(e=>e.id===m.id&&JSON.stringify(e)!==JSON.stringify(m)))m={...m,id:'m-'+uid(),nome:m.nome.slice(0,70)+' · lote'}
        if(!modelos().some(e=>e.id===m.id))v.modelos.unshift(m)
        v.modelo=m.id;v.tabelas[v.modelo]=a.entrada
      }else v[a.modo]=a.entrada
      const antigos=v.perfis.filter(p=>!pr.some(x=>x.nome===p.nome)).map(p=>({...p,ativo:false}))
      if(antigos.length+pr.length>100)throw Error('Remova perfis sem uso antes de importar.')
      Object.assign(v,{nome:a.nome,perfis:[...pr,...antigos],duracao:a.duracao,proporcao:a.proporcao,modo:a.modo})
      Voz.escolher(a.voz);gravar();sheet.close();tela()
    })
  }
  function ver(n=1){
    if(!lote)return toast(erro)
    indice=Math.max(1,Math.min(n||1,lote.total))
    const {roteiro,perfil}=L.item(lote,indice)
    pop('Variação '+indice+' de '+lote.total,'<div class="vFlex">'+
      '<select aria-label="Roteiro da variação" class="field" id="vvR">'+lote.roteiros.map((r,i)=>op(i,r.nome,roteiro===r?i:-1)).join('')+'</select>'+
      '<select aria-label="Perfil da variação" class="field" id="vvP">'+lote.perfis.map((p,i)=>op(i,p.nome,perfil===p?i:-1)).join('')+'</select></div>'+
      '<textarea aria-label="Pedido da variação" class="field" readonly id="vPedido" rows="13">'+esc(Gestao.ativa?L.pedido(lote,indice):roteiro.texto)+'</textarea>'+
      foot('Gerar este vídeo',"Variacoes.gerarItem()",b('ver('+(indice-1)+')','Anterior')+b('ver('+(indice+1)+')','Próxima')+'<button class="plain" onclick="copyText($(\'vPedido\').value)">Copiar</button>'))
    $('vvP').disabled=lote.porPerfil
    $('vvR').onchange=$('vvP').onchange=()=>ver(lote.porPerfil?Number($('vvR').value)+1:Number($('vvR').value)*lote.perfis.length+Number($('vvP').value)+1)
  }
  function gerarItem(){
    if(!lote)return toast(erro)
    if(lote.modo==='ideia')return toast('Aprove o roteiro comum e cole em Texto fixo antes de gerar.')
    const {perfil,roteiro}=L.item(lote,indice)
    const c=state.characters.find(x=>x.name===perfil.personagem)
    Producao.revisar({fid:perfil.fid,digest:perfil.digest,pessoa:c,proporcao:lote.proporcao,duracao:lote.duracao,
      texto:fmt(perfil.fid)?.dae?roteiro.texto:'Use este roteiro sem reescrever palavras ou mudar sua ordem.\n\n'+roteiro.texto,
      direcao:[perfil.visual,perfil.personagem,perfil.edicao,'O texto é fixo. Preserve as palavras.'].join('\n')})
  }
  async function preparar(){
    if(!lote)return toast(erro)
    if(!dinamico){baixar();return toast('JSON baixado. Abra por Iniciar.cmd para salvar na pasta do projeto.')}
    const button=$('vPreparar')
    button.disabled=true
    try{
      const r=await fetch('/api/lote',{method:'POST',headers:{'Content-Type':'application/json','X-Rodolfi':'local'},body:JSON.stringify(dados())})
      const j=await r.json()
      if(!r.ok)throw Error(j.error)
      toast('Variações salvas.')
    }catch(e){toast('Não foi possível salvar as variações.')}
    finally{button.disabled=false}
  }
  async function abrir(){
    if(!v){
      try{v=JSON.parse(sessionStorage.getItem(chave))}catch{}
      if(v)gravar()
      else v=(db&&await dbOp('get',chave).catch(()=>null))||novo()
    }
    if(tab===3)tela()
  }
  async function doEstudio(){
    await abrir()
    if(idea.value.trim()){
      if(v.ideia&&v.ideia!==idea.value&&!confirm('Usar a ideia do estúdio no lugar da ideia atual?'))return
      v.modo='ideia';v.ideia=idea.value
    }
    if(sel.length){
      v.perfis.forEach(p=>p.ativo=false)
      for(const id of sel){
        const f=fmt(id)
        if(!f)continue
        let p=v.perfis.find(p=>p.fid===id&&p.personagem===(charId||''))
        if(!p&&v.perfis.length<100){
          p={...padrao(f),personagem:charId||'',nome:(f.name.slice(0,58)+' · Estúdio '+(v.perfis.length+1))}
          v.perfis.push(p)
        }
        if(p)p.ativo=true
      }
    }
    v.duracao=seconds;v.proporcao=ratio;gravar();go(3)
  }
  return {abrir,verEstrutura,atualizar,mais,modo,exemplo,marcar,todos,completar,perfil,salvarPerfil,remover,editarModelo,salvarModelo,planilha,colunasPerfil,lerPerfis,
    importar,baixarModelo,cabecalho,tabela,textoArquivo,baixar,carregar,ver,gerarItem,preparar,doEstudio}
})()