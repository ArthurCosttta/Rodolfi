self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
let owner,loading=0
const cache=new Map(),waiting=[]
self.addEventListener('message',e=>{if(e.data==='active')owner=e.source.id})
async function request(e,u){
 if(!/^\/central\/[a-z]+[.](js|css)$/.test(u.pathname)||e.request.method!=='GET')return relay(e,u)
 const path=owner+u.pathname
 if(cache.has(path))return cache.get(path).clone()
 if(loading>=3)await new Promise(r=>waiting.push(r))
 loading++
 try{
  let r=await relay(e,u)
  if(r.status===502)r=await relay(e,u)
  if(r.ok)cache.set(path,r.clone())
  return r
 }finally{loading--;waiting.shift()?.()}
}
async function relay(e,u){
 const req=e.request
 const list=await clients.matchAll({type:'window'})
 const top=list.filter(c=>c.frameType==='top-level'&&new URL(c.url).pathname==='/')
 const c=top.find(c=>c.id===e.clientId)||top.find(c=>c.id===owner)||top[0]
 const frame=req.mode==='navigate'&&req.destination==='iframe'&&u.pathname==='/central/studio'
 if(!c||(!frame&&(!e.clientId||req.mode==='navigate')))return new Response(null,{status:403})
 const b=await req.arrayBuffer(),mc=new MessageChannel()
 const q={path:u.pathname+u.search,method:req.method,headers:Object.fromEntries(req.headers)}
 const range=/^bytes=(\d+)-$/.exec(q.headers.range)
 if(range)q.headers.range+=''+(Number(range[1])+524287)
 return new Promise(resolve=>{
  const timer=setTimeout(()=>resolve(new Response(null,{status:504})),185000)
  mc.port1.onmessage=({data})=>{
   clearTimeout(timer)
   if(frame){
    data.headers={...data.headers,'Content-Security-Policy':"frame-ancestors 'self'; object-src 'none'; base-uri 'none'",'Referrer-Policy':'no-referrer'}
   }
   resolve(new Response([204,304].includes(data.status)||req.method==='HEAD'?null:data.data,data))
  }
  c.postMessage({type:'relay',q,b},[mc.port2,b])
 })
}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin===location.origin&&(/^\/(?:rf-[a-z0-9-]+[.](?:webp|mp4)|Pip[.]mp4)$/.test(u.pathname)||/^\/(api|midia|acervo|resultado|amostra|central|files)\//.test(u.pathname)))e.respondWith(request(e,u))
})