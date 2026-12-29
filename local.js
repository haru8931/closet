// アプリ版の保存場所。服・コーデ・画像を、この端末の中(IndexedDB)だけに置く。ネットには送らない
(()=>{
const FULL='この端末の空きが足りず、保存できませんでした。写真などを減らしてから、もう一度押してください。',BAD='保存できませんでした。アプリを閉じて、開き直してください。';
const docs=new Map(),urls=new Map(),subs=[];let dbP=null;
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('closet',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('files')};r.onsuccess=()=>{const d=r.result;d.onclose=()=>dbP=null;d.onversionchange=()=>{d.close();dbP=null};ok(d)};r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('blocked'))});
// iPhoneは裏に回ったアプリの接続を切ることがある。切れていたら1回だけつなぎ直す
async function run(mode,f){for(let n=0;;n++)try{const d=await(dbP??=open());return await new Promise((ok,no)=>{const t=d.transaction(['docs','files'],mode);let out;t.oncomplete=()=>ok(out);t.onabort=()=>no(t.error||Error('abort'));out=f(t.objectStore('docs'),t.objectStore('files'))})}catch(e){dbP=null;if(e?.name==='QuotaExceededError')throw Error(FULL);if(n){console.warn('保存場所',e);throw Error(BAD)}}}
const list=c=>[...docs].filter(([p])=>p.startsWith(c+'/')).map(([p,v])=>({id:p.slice(c.length+1),data:()=>JSON.parse(JSON.stringify(v))})),fire=()=>{for(const[c,f]of subs){const d=list(c);f({docs:d,empty:!d.length,metadata:{fromCache:false}})}};
const link=(id,f)=>urls.set(id,URL.createObjectURL(new Blob([f.b],{type:f.t}))),drop=id=>{const u=urls.get(id);urls.delete(id);if(u)setTimeout(()=>URL.revokeObjectURL(u),60000)};
const keep=()=>navigator.storage?.persist?.().catch(()=>{});
const load=run('readonly',(d,f)=>[d.getAllKeys(),d.getAll(),f.getAllKeys(),f.getAll()]).then(([a,b,c,d])=>{a.result.forEach((k,i)=>docs.set(k,b.result[i]));c.result.forEach((k,i)=>link(k,d.result[i]))});
const db={collection:c=>({onSnapshot(f){subs.push([c,f]);const d=list(c);f({docs:d,empty:!d.length,metadata:{fromCache:false}})}}),
 doc:p=>({async set(v){v=JSON.parse(JSON.stringify(v));await run('readwrite',d=>{d.put(v,p)});docs.set(p,v);keep();fire()},async delete(){await run('readwrite',d=>{d.delete(p)});docs.delete(p);fire()}})};
const assets={async upload(bl){const id=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join(''),f={t:bl.type,b:await bl.arrayBuffer()};await run('readwrite',(_,s)=>{s.put(f,id)});link(id,f);return{id}},async delete(id){await run('readwrite',(_,s)=>{s.delete(id)});drop(id)}};
window.claude={use:async n=>{if(n!=='db'&&n!=='assets')return null;await load;return n==='db'?db:assets}};

// バックアップ。1つのファイルに、服・コーデ・画像を全部入れる
const b64=b=>{const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const used=(id,D)=>{for(const v of D.values())if(JSON.stringify(v).includes(id))return true;return false};
window.CLOSET={src:id=>urls.get(id)||'data:,',load,on:f=>subs.push(['items',f],['outfits',f]),count:()=>({items:list('items').length,outfits:list('outfits').length,places:list('items').filter(i=>i.data().place).length}),
 async save(){await load;const[k,v]=await run('readonly',(_,s)=>[s.getAllKeys(),s.getAll()]).then(r=>r.map(x=>x.result)),out=['{"app":"closet","v":1,"at":'+Date.now()+',"docs":'+JSON.stringify(Object.fromEntries(docs))+',"files":{'];let n=0;
  k.forEach((id,i)=>{if(used(id,docs))out.push((n++?',':'')+JSON.stringify(id)+':{"t":'+JSON.stringify(v[i].t)+',"b":"'+b64(v[i].b)+'"}')});out.push('}}');const d=new Date;
  return new File(out,`closet-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`,{type:'application/json'})},
 // 全部入るか、何も変わらないかのどちらか。同じ服はファイルの内容に置きかえ、ほかの服は残す
 async restore(file){await load;let j;try{j=JSON.parse(await file.text())}catch{}const no=()=>Error('このファイルは読み込めません。クローゼットのバックアップ（closet-〇〇.json）を選んでください。');if(j?.app!=='closet'||j.v!==1||!j.docs||!j.files)throw no();
  const D=Object.entries(j.docs),F=[];if(!D.length||!D.every(([p,v])=>/^(items|outfits)\/[\w-]+$/.test(p)&&v&&typeof v==='object'&&(p[0]==='o'||Array.isArray(v.variants))))throw no();
  try{for(const[id,f]of Object.entries(j.files)){if(!/^[\w-]+$/.test(id)||!/^image\/(webp|png|jpeg)$/.test(f.t))throw 0;F.push([id,{t:f.t,b:un(f.b)}])}}catch{throw no()}
  const has=new Set([...urls.keys(),...F.map(f=>f[0])]);for(const[p,v]of D)if(p[0]==='i')for(const x of v.variants)for(const k of['front','back','side','alt'])if(x[k]&&!has.has(x[k]))throw Error('画像が足りないファイルなので、読み込みませんでした。バックアップを作り直してください。');
  const next=new Map([...docs,...D]),old=[...urls.keys()].filter(id=>used(id,docs)&&!used(id,next));
  await run('readwrite',(d,s)=>{for(const[p,v]of D)d.put(v,p);for(const[id,f]of F)s.put(f,id);for(const id of old)s.delete(id)});
  for(const[p,v]of D)docs.set(p,v);for(const[id,f]of F){drop(id);link(id,f)}old.forEach(drop);keep();fire();return{items:D.filter(d=>d[0][0]==='i').length,outfits:D.filter(d=>d[0][0]==='o').length}}};
})();
