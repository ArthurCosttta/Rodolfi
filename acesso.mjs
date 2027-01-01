import {randomBytes} from 'node:crypto'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {dados} from './agentes.mjs'

// A chave dura só até o servidor reiniciar. A página de entrada fica fora de dist.
const chave=randomBytes(32).toString('hex')
export function criarEntrada(url){
  writeFileSync(join(dados,'administrar.html'),'<!doctype html><meta charset="utf-8"><meta name="referrer" content="no-referrer"><script>location.replace('+JSON.stringify(url+'#gestao='+chave)+')</script>',{mode:0o600})
}
export const admin=req=>req.headers['x-gestao']===chave
export function seguroParaTela(m){
  const take=String(m).match(/\btake (\d{1,2})\b/i)
  if(take)return 'Confira a cena '+take[1]+' e retome a montagem.'
  if(/legenda/i.test(m))return 'Confira o texto e os tempos das legendas.'
  if(/timeline/i.test(m))return 'Confira a ordem e a duração das cenas.'
  if(/(voz|locu[cç]|narra[cç])/i.test(m))return 'Confira a voz e a duração da fala.'
  if(/(login|perfil|conta|modelo|conex)/i.test(m))return 'Confira sua conta em Conexões.'
  if(/(referência|anexo)/i.test(m))return 'Confira os anexos do pedido.'
  if(/(formato|pacote|versão)/i.test(m))return 'Selecione novamente o formato.'
  return 'Não foi possível concluir. Tente novamente.'
}
