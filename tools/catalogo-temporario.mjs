import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const parent = Number(process.argv[2])
if(!Number.isSafeInteger(parent)||parent<1) throw Error('Informe o processo do estúdio')
const pages=new Map(['vitrines','vitrine-cafe','vitrine-plano','vitrine-hora'].map(n=>['/'+n+'.html',readFileSync(new URL('../dist/'+n+'.html',import.meta.url))]))
const server=createServer((req,res)=>{
 if(req.headers.host!=='127.0.0.1:'+server.address().port||!pages.has(req.url)||!['HEAD','GET'].includes(req.method))return res.writeHead(404).end()
 res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store','content-security-policy':"frame-ancestors 'self' http://127.0.0.1:4173; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'",'access-control-allow-origin':'http://127.0.0.1:4173','x-content-type-options':'nosniff'})
 res.end(pages.get(req.url))
})
server.listen(0,'127.0.0.1')
setInterval(()=>{try{process.kill(parent,0)}catch{server.close();process.exit(0)}},10000)
