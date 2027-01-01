// Teste local do inventário de prévias. Não faz chamadas de produção.
import {readFile,mkdtemp,mkdir,writeFile,utimes,rm,copyFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const app=fileURLToPath(new URL('../',import.meta.url))
const dir=await mkdtemp(join(tmpdir(),'rodolfi-cartoes-'))
try{
  for(const nome of ['midias.mjs','acesso.mjs','progresso.mjs'])await copyFile(join(app,nome),join(dir,nome))
  await writeFile(join(dir,'agentes.mjs'),'export const base='+JSON.stringify(dir)+', dados=base')
  const {publicar}=await import(pathToFileURL(join(dir,'progresso.mjs')))
  const {panorama,amostra}=await import(pathToFileURL(join(dir,'midias.mjs')))
  const id='1'.repeat(32),root=join(dir,'producoes',id),local=join(root,'Trabalho'),p=join(local,'Previas')
  await mkdir(p,{recursive:true})
  const privado='TEXTO_INTERNO_PRIVADO'
  const j={id,modo:'video',dae:true,voz:'F3',fase:'gerando',erro:privado,resposta:privado,direcao:privado,mensagem:privado}
  const painel=()=>{
    const dados=publicar({...j,painel:panorama(j,true)})
    assert(!JSON.stringify(dados).includes(privado))
    return dados.painel
  }
  const img=join(app,'dist','a1.webp')
  await copyFile(img,join(p,'999.webp'))
  await utimes(join(p,'999.webp'),new Date(0),new Date(0))
  await copyFile(img,join(p,'001.webp'))
  await copyFile(img,join(local,privado+'.webp'))
  await writeFile(join(root,'progresso.md'),'## '+privado)
  for(const k of ['DAE','Extras','Referencias']){
    await mkdir(join(local,k))
    await copyFile(img,join(local,k,privado+'.webp'))
  }
  const etapa=join(p,'Etapa.json')
  await writeFile(etapa,JSON.stringify({etapa:'cenas',atual:2,total:5,nota:privado}))
  let v=painel()
  assert.equal(v.lista.length,2)
  assert.equal(amostra(id,v.capa.chave).path,join(p,'001.webp'))
  assert.equal(v.ultima,'Animando as cenas · 2/5')
  assert(v.porcentagem<100)
  await writeFile(etapa,JSON.stringify({etapa:privado}))
  assert.equal(painel().ultima,'Nova imagem disponível')
  await writeFile(etapa,'{')
  assert.equal(painel().ultima,'Nova imagem disponível')
  j.fase='erro'
  assert(painel().porcentagem<100)
  j.fase='pronto'
  assert.equal(painel().porcentagem,100)
  console.log('OK · mídia mais recente, pastas privadas, campos permitidos, atualização parcial e porcentagem')
}finally{
  if(dir.startsWith(join(tmpdir(),'rodolfi-cartoes-')))await rm(dir,{recursive:true,force:true})
}
