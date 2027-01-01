// Suporte temporário enquanto a versão anterior do servidor ainda está aberta.
import {createServer} from 'node:http'
import {acervo} from '../elenco.mjs'
import {agenda} from '../agenda.mjs'
import {readFileSync} from 'node:fs'
createServer((req,res)=>{
 const name=req.url.split('?')[0],addr='127.0.0.1:4173'
 if(req.headers.host!=='127.0.0.1:4188')return res.writeHead(403).end()
 res.setHeader('Access-Control-Allow-Origin','http://'+addr)
 res.setHeader('Access-Control-Allow-Headers','X-Rodolfi, Content-Type, Range')
 if(req.method==='OPTIONS')return res.writeHead(204).end()
 if(name==='/api/agenda')return agenda(req,res,addr)
 if(name.startsWith('/acervo/'))return acervo(req,res,addr,name)
 if(/^\/elenco\.(js|css)$/.test(name))return res.writeHead(200,{'Content-Type':name.endsWith('js')?'text/javascript':'text/css'}).end(readFileSync(new URL('../dist'+name,import.meta.url)))
 res.writeHead(404).end()
}).listen(4188,'127.0.0.1')
