/* on Cloudflare, _worker.js replaces this version automatically */
const V='shikkha-v61';
const FILES=['./','index.html','listen.html','tiamok-chase.html','tiamok-chase.js','bank.js','themes.js','extras.js','boost.js','ict.js','calc.js','chess.html','chess.js','chess-engine.js','lab.js','game.js','graph.js','horror.js','qbimport.js','qlib.js','tiamok-brain.js','manifest.webmanifest','icon.svg','favicon.svg','favicon-32.png','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','tiamok-mark.png','tiamok-logo.png','vendor/pdf.min.mjs','vendor/pdf.worker.min.mjs'];
/* cloudflare may redirect .html addresses; a redirected response cannot answer a page load, so copy it */
const put=(c,f)=>fetch(f,{cache:'reload'}).then(async r=>{if(!r.ok)throw new Error(f);await c.put(f,r.redirected?new Response(await r.blob(),{headers:r.headers}):r)});
/* all files or nothing, so versions never mix */
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>put(c,f)))))});
self.addEventListener('message',e=>{if(e.data==='update')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* saved copy first; a new version arrives through a new V above */
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
  e.respondWith(caches.open(V).then(async c=>{
    let m=await c.match(r,{ignoreSearch:true});
    if(!m&&r.mode==='navigate'&&!/\.[a-z0-9]+$|\/$/i.test(u.pathname))m=await c.match(u.pathname+'.html');
    return m||fetch(r).catch(()=>r.mode==='navigate'?c.match('index.html'):Response.error())}))});
