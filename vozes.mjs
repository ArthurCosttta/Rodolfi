import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const cwd=fileURLToPath(new URL('./',import.meta.url))
let ocupado=false
function executar(dados){
  return new Promise((resolve,reject)=>{
    const p=spawn(process.platform==='win32'?'python':'python3',['-I','-X','utf8','tools/voz.py',dados?.tipo==='registrar'?'--registrar':dados?'--api':'--listar'],{cwd,windowsHide:true})
    const buf=[]
    let erro=''
    p.stdout.on('data',parte=>buf.push(parte))
    p.stderr.setEncoding('utf8')
    p.stderr.on('data',s=>erro+=s)
    p.on('error',()=>reject(Error('Confira a instalação do Python.')))
    p.on('close',n=>n===0?resolve(Buffer.concat(buf)):reject(Error(erro.trim().slice(-250)||'Falha no Voice Studio.')))
    p.stdin.on('error',()=>{})
    p.stdin.end(dados?JSON.stringify(dados):'')
  })
}
export async function vozApi(req,res,address,path){
  const enviar=(status,tipo,b)=>res.writeHead(status,{'Content-Type':tipo,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Length':b.length}).end(b)
  const err=(s,m)=>enviar(s,'application/json',Buffer.from(JSON.stringify({error:m})))
  try{
    if(req.method==='GET'&&path==='/api/vozes')return enviar(200,'application/json',await executar())
    if(req.method!=='POST'||path!=='/api/narrar'||req.headers.origin!=='http://'+address||req.headers['x-rodolfi']!=='local'||req.headers['content-type']!=='application/json')return err(403,'Use o aplicativo local.')
    let size=0;const partes=[]
    for await(const parte of req){size+=parte.length;if(size>17*1024*1024)return err(413,'Use um trecho menor.');partes.push(parte)}
    const j=JSON.parse(Buffer.concat(partes).toString('utf8'))
    if(j.tipo==='registrar'){
      if(j.autorizo!==true||typeof j.audio!=='string'||typeof j.nome!=='string'||typeof j.texto!=='string')return err(400,'Confira os dados da voz.')
      return enviar(200,'application/json',await executar(j))
    }
    if(typeof j.voz!=='string'||!/^(?:[FM][1-5]|vs-[a-zA-Z0-9_-]{1,64}|rv-[0-9a-f]{32})$/.test(j.voz)||!['amostra','referencia'].includes(j.tipo))return err(400,'Escolha uma voz da lista.')
    if(ocupado)return err(409,'Aguarde a locução atual terminar.')
    ocupado=true
    try{
      const b=await executar({voz:j.voz,texto:j.texto,tipo:j.tipo})
      return enviar(200,'audio/wav',b)
    }finally{ocupado=false}
  }catch(e){return err(400,e.message)}
}
