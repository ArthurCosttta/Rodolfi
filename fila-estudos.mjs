// As rotas recebem somente modelos que a CLI retornou para o perfil.
export function rotear(lista,x){
  const base=lista.find(m=>m.slug===x.modelo)
  if(!base)return null
  const fixa=(modelo,nivel)=>{
    const forca=nivel||modelo.padrao||''
    if(forca&&!modelo.niveis.includes(forca))return null
    return {modelo:modelo.slug,forca}
  }
  const criacao=fixa(base,x.forca)
  if(!criacao)return null
  let leitura=criacao
  if(x.modo==='manual'){
    const m=lista.find(m=>m.slug===x.leitor)
    if(!m||!(leitura=fixa(m,x.nivel)))return null
  }else if(x.modo==='auto'){
    const m=lista.find(m=>m.slug===x.leitor)||base
    if(x.leitor&&m.slug!==x.leitor)return null
    // Mantém o modelo escolhido para direção. Reduz só o esforço de análise quando autorizado.
    leitura=fixa(m,m.niveis.includes('medium')?'medium':m.padrao)
  }
  return leitura?{leitura,criacao}:null
}
export function candidatos(filas){
  return [...filas.values()].filter(j=>j.fase==='fila').sort((a,b)=>a.ordem-b.ordem)
}
export function despachante(filas,reservar,iniciar){
  const ativos=new Set()
  let local=false
  function rodar(){
    for(const j of candidatos(filas)){
      if(ativos.has(j.id))continue
      const ia=j.tarefa==='aprender'
      if(!ia&&local)continue
      const liberar=ia?reservar(j.rota.perfil):()=>{local=false}
      if(!liberar)continue
      if(!ia)local=true
      ativos.add(j.id)
      iniciar(j).finally(()=>{
        ativos.delete(j.id)
        liberar()
        setImmediate(rodar)
      })
    }
  }
  return {ativos,rodar}
}
