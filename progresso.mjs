import {join} from 'node:path'
import {readFileSync,lstatSync,realpathSync} from 'node:fs'
import {base} from './agentes.mjs'
import {seguroParaTela} from './acesso.mjs'
const acoes={
  roteiro:'Escrevendo o roteiro',voz:'Preparando a narração',imagens:'Criando as imagens',
  cenas:'Animando as cenas',edicao:'Editando o vídeo',final:'Finalizando o vídeo'
}
function atividade(j){
  if(!j.dae||j.fase!=='gerando')return null
  const path=join(base,'producoes',j.id,'Trabalho','Previas','Etapa.json')
  try{
    const s=lstatSync(path)
    if(!s.isFile()||s.nlink!==1||s.size>500||realpathSync(path)!==path)return null
    const {etapa,atual,total}=JSON.parse(readFileSync(path,'utf8').replace(/^\uFEFF/,''))
    if(!Object.hasOwn(acoes,etapa))return null
    const contagem=Number.isInteger(atual)&&Number.isInteger(total)&&atual>=0&&total>0&&atual<=total&&total<=50000?' · '+atual+'/'+total:''
    return {etapa,titulo:acoes[etapa]+contagem,tempo:Math.floor(s.mtimeMs)}
  }catch{return null}
}
function previa(m,i=0){
  if(!m)return
  return {url:m.url,chave:m.chave,tipo:m.tipo,nome:({'image':'Imagem','audio':'Áudio','video':'Cena'})[m.tipo.split('/')[0]]+' '+(i+1)}
}
function painel(j){
  const p=j.painel
  if(!p)return null
  const pronta=j.fase==='pronto',a=atividade(j)
  const voz=j.voz!=='sem-voz',locucao=p.vozPronta
  const video=!!(p.principal||p.montagem)
  const etapas=[['Pedido',true],['Roteiro',!!p.passos.find(([n])=>n==='Roteiro')?.[1]||!!j.literal||video]]
  if(voz)etapas.push(['Voz',!!locucao])
  etapas.push(['Imagens',!!(p.imagens||p.videos)],['Montagem',video],['Revisão',false])
  if(pronta)for(const e of etapas)e[1]=true
  const feitos=etapas.filter(e=>e[1]).length
  const ultima=['erro','pausado','cancelado'].includes(j.fase)?(p.principal?'Prévia disponível':p.capa?'Última imagem salva':locucao?'Narração salva':''):j.gravando?'Gravando a narração':p.principal?'Conferindo o vídeo':
    a&&a.tempo>=(p.capa?.tempo||0)?a.titulo:p.montagem?'Montagem disponível':
    p.capa?'Nova imagem disponível':p.videos?'Cena disponível':locucao?'Narração pronta':etapas[1][1]?'Roteiro preparado':'Preparando o roteiro'
  const lista=p.lista?.filter(m=>!m.nome.startsWith('Trabalho/Entrega/')&&(!j.finalVoz||m.nome!=='video.mp4')).slice(0,60).map(previa)
  return {principal:previa(p.principal),capa:previa(p.capa),imagens:p.imagens,videos:p.videos,
    atual:Math.max(p.atual||0,a?.tempo||0),ultima,passos:etapas,feitos,lista,
    porcentagem:pronta?100:['fila','checando'].includes(j.fase)?0:Math.round(100*feitos/etapas.length),
    podeNarrar:p.podeNarrar,locucao:p.podeNarrar?p.locucao:undefined}
}
// Lista permitida, independente das mensagens livres gravadas pelo agente.
export function publicar(j){
  const {id,chave,modo,fase,perfil,agente,criado,inicio,alterado,ocupado,orfao,titulo,formato,fid,seconds,ratio,voz,modelo,forca,dae,literal,automatico,skill}=j
  return {editar:!!j.editar,id,chave,modo,fase,perfil,agente,criado,inicio,alterado,ocupado,orfao,titulo,formato,fid,seconds,ratio,voz,modelo,forca,dae,literal,automatico,
    revisao:j.revisao,texto:j.texto,skill:skill?{etapa:skill.etapa,prova:skill.prova,entrega:skill.entrega}:undefined,
    painel:painel(j),aviso:fase==='erro'?seguroParaTela(j.erro||''):undefined}
}
