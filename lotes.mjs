import './dist/lote.js'
import {randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {mkdir,rename,writeFile} from 'node:fs/promises'
const raiz=fileURLToPath(new URL('lotes/',import.meta.url))
const {compilar,num,item}=globalThis.RodolfiLote

export async function salvarLote(dados){
  const lote=compilar(dados)
  const id=new Date().toISOString().replace(/\D/g,'').slice(0,14)+'-'+randomUUID().slice(0,8)
  const tmp=join(raiz,'.'+id)
  await mkdir(join(tmp,'roteiros'),{recursive:true})
  const salvar=(arq,valor)=>writeFile(join(tmp,arq),valor,{encoding:'utf8',flag:'wx'})
  await salvar('lote.json',JSON.stringify(lote,null,2))
  const mapa=['variacao;roteiro;perfil']
  for(let n=1;n<=lote.total;n++){
    const {r,p}=item(lote,n)
    mapa.push(n+';'+r+';'+p)
  }
  await salvar('combinacoes.csv','\uFEFF'+mapa.join('\r\n')+'\r\n')
  for(let i=0;i<lote.roteiros.length;i++){
    await salvar('roteiros/R'+num(i+1)+(lote.modo==='ideia'?'-ideia':'')+'.txt',lote.roteiros[i].texto)
  }
  const guia=[
    '# '+lote.nome,
    lote.porPerfil?lote.total+' pedidos com o perfil definido em cada linha.':lote.roteiros.length+' entrada(s) × '+lote.perfis.length+' perfis = '+lote.total+' pedidos de produção.',
    'O lote contém dados e pedidos preparados. Produza apenas os itens solicitados. Não publique automaticamente.',
    lote.modo==='ideia'?'Redija um roteiro único com base em roteiros/R001-ideia.txt, obtenha aprovação e grave o texto em roteiros/R001.txt. Todas as versões devem usar esse mesmo arquivo.':'Cada arquivo em roteiros/ é o texto único de todos os perfis daquele item. Não o reescreva para acomodar um estilo.',
    'Leia combinacoes.csv. Os IDs correspondem à ordem das listas em lote.json, contando a partir de 1. Use um diretório separado por saída. Registre as adaptações técnicas necessárias e confira as provas de produto.',
    'Na raiz do Rodolfi, confira o primeiro pedido com o comando abaixo. Troque o último número pela variação desejada.',
    '    node tools/lote.mjs '+id+' 1',
    'Acrescente --preparar para gravar o pedido individual em uma pasta independente. Se houver pacote v2, essa ação também separa seus recursos de produção. A escolha de roteiro, personagem e edição deste lote prevalece sobre os exemplos do pacote.',
    '## Perfis',
    ...lote.perfis.map((p,i)=>'**P'+num(i+1)+' · '+p.nome+'** — '+p.formato+' · '+p.personagem+'\n\n'+p.edicao)
  ]
  await salvar('PEDIDO.md',guia.join('\n\n')+'\n')
  await rename(tmp,join(raiz,id))
  return {pasta:'lotes/'+id,total:lote.total}
}

