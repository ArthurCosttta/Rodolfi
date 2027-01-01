import {readdirSync,lstatSync,realpathSync,readFileSync} from 'node:fs'
import {join,extname,basename} from 'node:path'
import {createHash} from 'node:crypto'
import {execFile} from 'node:child_process'
import {base} from './agentes.mjs'

const raiz=join(base,'producoes')
const tipos={'.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.mp4':'video/mp4','.webm':'video/webm','.mp3':'audio/mpeg','.wav':'audio/wav','.m4a':'audio/mp4'}
const audio=new Map(),cache=new Map()
function som(path,versao){
  const anterior=audio.get(path)
  if(anterior?.versao===versao)return anterior.valor
  const estado={versao,valor:null}
  audio.set(path,estado)
  execFile('ffprobe',['-v','error','-protocol_whitelist','file','-f','mov','-select_streams','a','-show_entries','stream=codec_name','-of','csv=p=0',path],{windowsHide:true,timeout:10000},(err,data)=>{
    if(err)audio.delete(path)
    else estado.valor=!!data.trim()
  })
  return null
}
function seguro(path){
  const st=lstatSync(path)
  return st.isFile()&&st.nlink===1&&st.size>0&&realpathSync(path)===path?st:null
}
function inventario(id){
  if(!/^[0-9a-f]{32}$/.test(id))throw Error('Produção inválida.')
  const dir=join(raiz,id),lista=[]
  let atual=0,limite=3000
  function visitar(pasta,rel='',nivel=0){
    if(nivel>6||realpathSync(pasta)!==pasta)return
    for(const item of readdirSync(pasta,{withFileTypes:true})){
      if(--limite<0)return
      const n=item.name,arq=join(pasta,n)
      if(n.startsWith('.')||item.isSymbolicLink()||/^(DAE|Referencias|Extras|producao|node_modules|__pycache__|venv|referencia-\d+\..*)$/i.test(n))continue
      try{
        if(item.isDirectory()){
          if(!['Trabalho','Trabalho/Previas','Trabalho/Entrega','prova'].includes(rel+n))continue
          visitar(arq,rel+n+'/',nivel+1);continue}
        if(!item.isFile())continue
        // Somente saídas de exibição, nunca uma varredura geral das referências e fontes.
        if(!/^(?:Trabalho\/Previas\/[a-zA-Z0-9_-]{1,80}\.(?:png|jpe?g|webp|mp4)|Trabalho\/Entrega\/Final\.mp4|prova\/Storyboard\.jpg|(?:final-voz|video)\.mp4|Narracao\.wav)$/i.test(rel+n))continue
        const tipo=tipos[extname(n).toLowerCase()]
        if(!tipo)continue
        const st=seguro(arq)
        if(!st)continue
        const tempo=Math.floor(st.mtimeMs)
        atual=Math.max(atual,tempo)
        const chave=createHash('sha256').update(rel+n).digest('hex').slice(0,32)
        const versao=tempo+'-'+st.size
        lista.push({nome:rel+n,tipo,tamanho:st.size,tempo,chave,url:'/amostra/'+id+'/'+chave+'?v='+versao})
      }catch{}
    }
  }
  visitar(dir)
  lista.sort((a,b)=>b.tempo-a.tempo||b.nome.localeCompare(a.nome,'pt-BR',{numeric:true}))
  return {lista,atual,dir,quando:Date.now()}
}
export function amostra(id,chave){
  try{
    const inv=cache.get(id)||inventario(id)
    const item=inv.lista.find(a=>a.chave===chave)
    if(!item)return
    const path=join(inv.dir,item.nome)
    if(seguro(path))return {path,type:item.tipo}
  }catch{}
}
function texto(dir,nome){
  try{
    const caminho=join(dir,nome),st=seguro(caminho)
    if(st&&st.size<150000)return readFileSync(caminho,'utf8').replace(/^\uFEFF/,'')
  }catch{}
  return ''
}
export function panorama(j,completo=false){
  if(j.modo!=='video')return null
  try{
    let inv=cache.get(j.id)
    if(!inv||completo||Date.now()-inv.quando>(['pronto','cancelado'].includes(j.fase)?60000:1400)){
      inv=inventario(j.id);cache.set(j.id,inv)
    }
    const {lista,atual,dir}=inv
    const imagens=lista.filter(m=>m.tipo.startsWith('image/'))
    const videos=lista.filter(m=>m.tipo.startsWith('video/'))
    const original=videos.find(m=>m.nome==='video.mp4')
    const principal=j.skill?.etapa==='prova'?null:(j.finalVoz&&videos.find(m=>m.nome==='final-voz.mp4'))||original
    const audivel=principal?som(join(dir,principal.nome),principal.tempo+'-'+principal.tamanho):null
    const voz=j.voz!=='sem-voz'
    const locucao=texto(dir,'Locucao.txt').trim()
    const roteiro=texto(dir,'roteiro.md')
    const legendas=texto(dir,'legendas.srt')
    const progresso=''
    const pronto=j.fase==='pronto'
    const passos=[['Pedido',true],['Roteiro',!!(locucao||roteiro||legendas)],['Imagens',!!(imagens.length||videos.length)],['Vídeo',!!principal]]
    if(voz)passos.push(['Narração',audivel===true])
    passos.push(['Validação',pronto])
    const podeNarrar=!j.dae&&!!((!j.skill||j.skill.render&&j.fase==='erro')&&voz&&original&&audivel===false&&locucao&&locucao.length<=1400&&!pronto)
    if(j.skill){
      passos[1][1]=!!(passos[1][1]||j.skill.prova)
      passos.splice(1,0,['Contexto',!!j.skill.ambiente])
      passos[3]=['Prancha',!!j.skill.prova]
      passos[4]=['Render',!!j.skill.render]
      passos[passos.length-1]=[j.automatico?'Validação':'Aprovação',pronto]
      if(j.automatico){
        passos[2][1]||=!!j.literal
        passos[3][1]||=imagens.some(a=>a.nome==='prova/Storyboard.jpg')
        if(voz&&j.literal){passos.splice(5,1);passos.splice(3,0,['Voz',!!j.wav])}
      }
    }
    const ultima=progresso.split('\n').filter(x=>/^##\s+/.test(x)).at(-1)?.replace(/^##\s+/,'').slice(0,100)
    const titulos=passos.map(([nome,ok])=>[nome,ok||pronto])
    const feitos=titulos.filter(a=>a[1]).length
    const dados={principal,vozPronta:lista.some(a=>a.nome==='Narracao.wav'),montagem:videos.some(a=>a.nome==='Trabalho/Entrega/Final.mp4'),capa:imagens[0],imagens:imagens.length,videos:videos.length,
      audivel,podeNarrar,passos:titulos,feitos,atual,ultima}
    if(completo)Object.assign(dados,{lista,locucao,progresso,roteiro,legendas})
    return dados
  }catch{return null}
}

