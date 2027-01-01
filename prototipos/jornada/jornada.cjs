const fs=require('fs'),es=require('esbuild'),b=p=>fs.readFileSync(p).toString('base64')
const js=es.buildSync({entryPoints:['jornada.jsx'],bundle:true,minify:true,write:false}).outputFiles[0].text
const imgs=Array.from({length:6},(_,i)=>'data:image/jpeg;base64,'+b('j'+(i+1)+'.jpg'))
fs.writeFileSync('../../outputs/Rodolfi-Jornada.html','<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rodolfi • Do pedido ao vídeo</title><style>'+fs.readFileSync('jornada.css','utf8')+'</style><div id="root"></div><script>const pics='+JSON.stringify(imgs)+', demo="data:video/mp4;base64,'+b('jornada.mp4')+'";'+js.replaceAll('</script','<\\/script')+'</script></html>')
