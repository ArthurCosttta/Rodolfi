import {adaptar} from './adaptar.mjs'
import {agenda} from './agenda.mjs'
import {acervo} from './elenco.mjs'
import {descobrir} from './descobrir.mjs'
import {criarEntrada} from './acesso.mjs'
import {observarEntrada} from './entrada.mjs'
import { apiDae } from './dae.mjs'
import {amostra} from './midias.mjs';
import { producao, arquivoPronto } from './produzir.mjs';
import { vozApi } from './vozes.mjs';
import { api } from './biblioteca.mjs';
// Servidor local do Forma Studio. Nenhum pacote externo necessário.
import { createServer, get } from 'node:http';
import { readdirSync, createReadStream, statSync, lstatSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { extname } from 'node:path';

const root = new URL('./dist/', import.meta.url);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.mp4': 'video/mp4'
};
const files = new Map();
for (const entry of readdirSync(root, { withFileTypes: true })) {
  const type = types[extname(entry.name)];
  if (entry.isFile() && type) files.set('/' + entry.name, { path: new URL(entry.name, root), type });
}
// Local-only affiliate library. Serve only the curated Frie assets.
for(const id of [1,2]) for(const suffix of ['.mp4','-1.webp','-2.webp','-3.webp']){
  const file='frie-'+id+suffix
  files.set('/afiliados/'+file,{path:new URL('./.rodolfi/afiliados/'+file,import.meta.url),type:types[extname(file)]})
}
const port = Number(process.env.RODOLFI_PORT || 4173);
const host = '127.0.0.1';
const server = createServer(async (req, res) => {
  const address = host + ':' + server.address().port;
  if (req.headers.host !== address) return res.writeHead(403).end();
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Frame-Options','SAMEORIGIN')
  const name = req.url.split('?')[0];
  if(name.startsWith('/api/pre/'))return adaptar(req,res,address)
  if(name==='/api/agenda')return agenda(req,res,address)
  if(name.startsWith('/acervo/'))return acervo(req,res,address,name)
  if(name==='/catalogo.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end('globalThis.rodolfiCatalogo=[]')
  if(name==='/api/estudio')res.setHeader('X-Rodolfi-Anexos','1')
  if (name==='/api/estudio' && req.method==='GET') return res.writeHead(200,{'Content-Type':'text/plain','Cache-Control':'no-store'}).end('Rodolfi-estudio-v3');
  if (name.startsWith('/api/descobrir/')) return descobrir(req,res,address,name);
  if (name.startsWith('/api/producao')) return producao(req,res,address,name);
  const pronto=/^\/resultado\/([a-f0-9]{32})\.mp4$/.exec(name)
  if (pronto) {
    const path=await arquivoPronto(pronto[1])
    if(!path)return res.writeHead(404).end()
    files.set(name,{path,type:'video/mp4'})
  }
  if (name==='/api/vozes'||name==='/api/narrar')return vozApi(req,res,address,name);
  if(name.startsWith('/api/dae/'))return apiDae(req,res,address,name)
  if (name.startsWith('/api/')) return api(req,res,address,name);
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
  const midia = /^\/midia\/([a-f0-9]{64})\/(preview\.mp4|capa\.webp)$/.exec(name);
  if (midia) {
    let path = new URL('./biblioteca/cache/'+midia[1]+'/'+midia[2],import.meta.url);
    if (!lstatSync(path,{throwIfNoEntry:false})?.isFile())path=new URL('./daes/'+midia[1]+'/'+midia[2],import.meta.url)
    if (!lstatSync(path,{throwIfNoEntry:false})?.isFile()) return res.writeHead(404).end();
    files.set(name, {path,type:types[extname(name)]});
  }
  // O instalador pode publicar mídia enquanto o servidor está aberto.
  if (/^\/rf-[a-z][a-z0-9-]{1,47}-v[1-9][0-9]{0,5}\.(mp4|webp)$/.test(name)) {
    const path = new URL(name.slice(1), root);
    if (!lstatSync(path, { throwIfNoEntry: false })?.isFile()) return res.writeHead(404).end();
    files.set(name, { path, type: types[extname(name)] });
  }
  if (!files.has(name) && /^\/(?:vitrines|vitrine-(?:cafe|plano|hora))\.html$/.test(name)) {
    const path = new URL(name.slice(1), root);
    if (lstatSync(path, { throwIfNoEntry: false })?.isFile()) files.set(name, { path, type: types['.html'] });
  }
  const saida=/^\/amostra\/([a-f0-9]{32})\/([a-f0-9]{32})$/.exec(name)
  if(saida)res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  const file = saida?amostra(saida[1],saida[2]):files.get(name === '/' ? '/index.html' : name);
  if (!file) return res.writeHead(404).end();
  const size = statSync(file.path,{throwIfNoEntry:false})?.size;
  if (!size) return res.writeHead(404).end();
  let start = 0, end = size - 1;
  const range = req.headers.range;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!m || !(m[1] || m[2])) return res.writeHead(416, {'Content-Range': 'bytes */' + size}).end();
    start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    if (m[1] && m[2]) end = Math.min(Number(m[2]), end);
    if (start > end) return res.writeHead(416, {'Content-Range': 'bytes */' + size}).end();
    res.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
  }
  res.writeHead(range ? 206 : 200, {
    'Content-Type': file.type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff', 'Content-Length': end - start + 1
  });
  if (req.method === 'HEAD') return res.end();
  const stream = createReadStream(file.path, { start, end });
  res.on('close', () => stream.destroy());
  stream.on('error', () => res.destroy()).pipe(res);
});
server.on('error', err => {
  if(err.code==='EADDRINUSE'&&process.argv.includes('--open')){
    const url='http://'+host+':'+port+'/'
    const r=get(url+'api/estudio',res=>{
      let data=''
      res.on('data',p=>{data+=p;if(data.length>50)r.destroy(Error('Porta ocupada.'))})
      res.on('end',()=>{if(data==='Rodolfi-estudio-v3')abrir(url);else{console.error('Porta ocupada.');process.exitCode=1}})
    })
    r.setTimeout(2500,()=>r.destroy(Error('Porta ocupada.')))
    r.on('error',()=>{console.error('Porta ocupada.');process.exitCode=1})
    return
  }
  console.error(err.code === 'EADDRINUSE' ? 'Porta ocupada. Feche o servidor anterior ou defina RODOLFI_PORT.' : err.message);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  const url = 'http://' + host + ':' + server.address().port + '/';
  criarEntrada(url)
  const entrada=observarEntrada()
  server.once('close',()=>entrada.stdin.end())
  console.log('Forma Studio  •  ' + url + '\nMantenha esta janela aberta. Ctrl+C encerra o servidor.');
  if(process.argv.includes('--open')) abrir(url);
});
function abrir(url){
  if(process.platform==='win32') {
    const child = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], {stdio:'ignore'});
    child.on('error', () => console.log('Abra o endereço acima no navegador.'));
    child.unref();
  }
}
