// Servidor local do Forma Studio. Nenhum pacote externo necessário.
import { createServer } from 'node:http';
import { readdirSync, createReadStream, statSync } from 'node:fs';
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
const port = Number(process.env.RODOLFI_PORT || 4173);
const host = '127.0.0.1';
const server = createServer((req, res) => {
  const address = host + ':' + server.address().port;
  if (req.headers.host !== address) return res.writeHead(403).end();
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
  const name = req.url.split('?')[0];
  const file = files.get(name === '/' ? '/index.html' : name);
  if (!file) return res.writeHead(404).end();
  const size = statSync(file.path).size;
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
  console.error(err.code === 'EADDRINUSE' ? 'Porta ocupada. Feche o servidor anterior ou defina RODOLFI_PORT.' : err.message);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  const url = 'http://' + host + ':' + server.address().port + '/';
  console.log('Forma Studio  •  ' + url + '\nMantenha esta janela aberta. Ctrl+C encerra o servidor.');
  if (process.argv.includes('--open') && process.platform === 'win32') {
    const child = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], {stdio:'ignore'});
    child.on('error', () => console.log('Abra o endereço acima no navegador.'));
    child.unref();
  }
});
