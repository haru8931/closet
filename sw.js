// 電波がなくても開けるように、画面の部品を端末に置く。服のデータはここには入らない(IndexedDB)
const APP='closet-app-c2c68e3e029f',AI='closet-ai-031e3a1bf5a3',FONT='closet-fonts',CORE=["","local.js","app.js","asa.js","studio.js","mise-net.js","mise.js","kao.js","avatar.js","hajimete.js","miseai.js","hajimete-cut.js","eki.json","manifest.webmanifest","icon/icon-180.png","icon/icon-192.png","img/avatar-torso.webp","img/floor-day.webp","img/hw-clip.webp","img/hw-clips.webp","img/hw-hook.webp","img/hw-q.webp","img/hw-rail.webp","img/hw-rod.webp","img/hw-wood.webp","img/wall-day-w.webp","img/wall-day.webp"],ROOT=new URL('./',self.location).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(APP);await Promise.all(CORE.map(async u=>{const r=await fetch(ROOT+u+'?c2c68e3e029f',{cache:'no-store'});if(!r.ok)throw Error(u+' '+r.status);await c.put(ROOT+u,new Response(r.body,{headers:r.headers}))}));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('closet-')&&![APP,AI,FONT].includes(k))await caches.delete(k);await self.clients.claim()})()));
const first=async(e,name,key=e.request)=>{const c=await caches.open(name),h=await c.match(key);if(h)return h;const r=await fetch(e.request);if(r.ok)e.waitUntil(c.put(key,r.clone()).catch(()=>{}));return r};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
 if(u.host==='fonts.gstatic.com')return e.respondWith(first(e,FONT));
 if(u.host==='fonts.googleapis.com')return e.respondWith((async()=>{const c=await caches.open(FONT),h=await c.match(q),n=fetch(q).then(async r=>{if(r.ok)await c.put(q,r.clone());return r});if(!h)return n;e.waitUntil(n.catch(()=>{}));return h})());
 if(!u.href.startsWith(ROOT))return;const p=u.origin+u.pathname;
 if(q.mode==='navigate')return e.respondWith((async()=>await(await caches.open(APP)).match(ROOT)||fetch(q))());
 if(p.startsWith(ROOT+'ai/'))return e.respondWith(first(e,AI,p));
 e.respondWith((async()=>await(await caches.open(APP)).match(p)||fetch(q))())});
// 初めて開いたときに画面が使った文字の形も、忘れずに置いておく
self.addEventListener('message',e=>{const L=(e.data?.fonts||[]).filter(u=>/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u));if(L.length)e.waitUntil((async()=>{const c=await caches.open(FONT);for(const u of L)if(!await c.match(u))try{const r=await fetch(u,{mode:'cors',credentials:'omit'});if(r.ok)await c.put(u,r)}catch{}})())});
