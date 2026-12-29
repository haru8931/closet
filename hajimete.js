// はじめての人が、入力なしで服を掛けられるようにする。写真を何枚でもまとめて選ぶと、うしろで1枚ずつ切り抜いてラックに掛ける
// 写真は端末の中(IndexedDBの closet-hajimete)に置いてから始めるので、途中で閉じても、次に開いたとき続きをする。アプリ版だけで動く
(()=>{
const C=window.CLOSET;if(!C)return;
const $=i=>document.getElementById(i),el=(t,p,...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},nap=t=>new Promise(r=>setTimeout(r,t));
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,app=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches,here=ios?'このiPhone':'この端末';
const KIND=[['outer','アウター'],['tops','トップス'],['bottoms','ボトムス'],['shoes','シューズ'],['goods','かばん・小物']];
document.head.append(el('style',{textContent:`
#hajimete-bar{grid-area:1/2;min-width:168px;padding:3px 6px;text-align:center;font-size:13px;line-height:1.45;position:relative}#hajimete-bar:disabled{color:inherit;cursor:default}#hajimete-bar b{display:block;font-weight:500}#hajimete-bar span{display:block;justify-self:auto;color:var(--dim)}#hajimete-bar:enabled span{color:var(--ink);text-decoration:underline;text-underline-offset:4px}
#hajimete-bar i{position:absolute;left:8px;right:8px;bottom:0;height:1px;background:var(--line)}#hajimete-bar i::before{content:"";position:absolute;inset:0;background:var(--ink);transform-origin:0 0;transform:scaleX(var(--hajimete-p,0));transition:transform .4s}
.hajimete-on h1{visibility:hidden;grid-area:1/2}.hajimete-on header{grid-template-columns:auto 1fr auto}.hajimete-on header #hajimete-bar{justify-self:center}.hajimete-on h1{justify-self:center;width:0}
#hajimete-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}#hajimete-two .pill{min-height:52px;padding:0 4px;font-size:14px;letter-spacing:.02em}
#hajimete-tip{color:var(--dim);font-size:14px;line-height:1.75}
#hajimete-qs p,#hajimete-dlg p{margin:0}#hajimete-qs{border-top:0!important;padding-top:0!important}.again #hajimete-qs{border-top:1px solid var(--line)!important;padding-top:12px!important}.again #hajimete-qs .go{background:none;color:var(--ink);border:1px solid var(--ink)}#hajimete-left .txt{padding:0}#hajimete-more{justify-self:start;padding:0;text-align:left}.hajimete-less #qs1,.hajimete-less #qs2{display:none!important}
#hajimete-dlg{overflow:hidden}#hajimete-dlg form{padding:0;gap:0;display:flex;flex-direction:column;max-height:94dvh}#hajimete-body{overflow:auto;overscroll-behavior:contain;padding:18px 20px 14px;display:grid;gap:14px}#hajimete-foot{display:flex;padding:8px 20px calc(16px + env(safe-area-inset-bottom))}
.hajimete-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 26px}@media(min-width:560px){.hajimete-g{grid-template-columns:repeat(3,minmax(0,1fr))}}
.hajimete-c{display:grid;gap:6px;align-content:start}.hajimete-c>div:first-child{height:min(25dvh,210px);background:var(--lit);display:grid;place-items:center;padding:8px;overflow:hidden;position:relative}.hajimete-c img{max-width:100%;max-height:100%;min-height:0;object-fit:contain}.hajimete-c .row{gap:0;justify-content:space-between;flex-wrap:nowrap}.hajimete-c .txt{padding:0 2px;font-size:14px;white-space:nowrap}.hajimete-c .pill{padding:0 8px;letter-spacing:.02em}.hajimete-c select{padding:0 8px}
.hajimete-c.w img{opacity:.35}.hajimete-c.w>div:first-child::after{content:"直しています…";position:absolute;inset:0;display:grid;place-items:center;font-size:14px;font-weight:500}`}));

// ---- 写真の置き場所。q = 覚え書き(軽い)、f = 写真 {f:元の写真(終わったら小さくしたもの), cut:切り抜いた服}
let dbP=null;const box=()=>dbP??=new Promise((ok,no)=>{const r=indexedDB.open('closet-hajimete',1);r.onupgradeneeded=()=>{r.result.createObjectStore('q',{keyPath:'id'});r.result.createObjectStore('f')};r.onsuccess=()=>{const d=r.result;d.onclose=()=>dbP=null;d.onversionchange=()=>{d.close();dbP=null};ok(d)};r.onerror=()=>no(r.error)});
async function tx(mode,f){for(let n=0;;n++)try{const d=await box();return await new Promise((ok,no)=>{const t=d.transaction(['q','f'],mode),r=f(t.objectStore('q'),t.objectStore('f'));t.oncomplete=()=>ok(r?.result);t.onabort=()=>no(t.error||Error('abort'))})}catch(e){dbP=null;if(n||e?.name==='QuotaExceededError')throw e}}
const buf=async b=>({t:b.type,b:await b.arrayBuffer()}),bl=f=>new Blob([f.b],{type:f.t}),MEM=new Map();
// 空きが足りず端末に置けないときは、開いている間だけ覚えておく
const put=async(r,d)=>{const{w,...m}=r;try{await tx('readwrite',(q,f)=>{q.put(m);if(d)f.put(d,r.id)});if(d)MEM.delete(r.id)}catch(e){console.warn('写真の置き場所',e);if(d)MEM.set(r.id,d)}},get=async id=>MEM.get(id)||await tx('readonly',(q,f)=>f.get(id)),del=async id=>{MEM.delete(id);await tx('readwrite',(q,f)=>{q.delete(id);f.delete(id)}).catch(()=>{})};

let A=null,Q=[],busy=false,taking=0,run={n:0,of:0},load=null,stop='',bar=null,adding=false;
const unit=()=>has('done').some(r=>r.cat==='shoes'||r.cat==='goods')?'点':'着';
const has=s=>Q.filter(r=>r.s===s),nowItem=r=>A.see().mine.find(i=>i.id===r.id);

// ---- 切り抜きの計算。Workerが使えない古いiPhoneでは、画面の側で動かす
let wk=null,wn=0,line=Promise.resolve();const J=new Map();
const ask=async x=>{let f;try{f=await A.ai(p=>{load=p;paint()})}catch(e){throw Error('net')}load=null;return f(x)};
function worker(){if(wk)return wk;const w=wk=new Worker('hajimete-cut.js');w.onmessage=({data:d})=>{if(d.ask)return void ask(d.x).then(out=>w.postMessage({ans:d.ask,out},[out.buffer]),e=>w.postMessage({ans:d.ask,err:e.message}));const j=J.get(d.id);J.delete(d.id);d.err?j?.no(Error(d.err)):j?.ok(d.out)};w.onerror=e=>{e.preventDefault?.();kill(Error('worker '+(e.message||'')))};return w}
function kill(e){wk?.terminate();wk=null;for(const j of J.values())j.no(e);J.clear()}
const alone=()=>window.hajimeteCut?Promise.resolve():new Promise((ok,no)=>document.head.append(el('script',{src:'hajimete-cut.js',onload:ok,onerror:()=>no(Error('net'))})));
const cut=job=>line=line.catch(()=>{}).then(async()=>{if(typeof OffscreenCanvas==='undefined'||!OffscreenCanvas.prototype.convertToBlob){await alone();return window.hajimeteCut(job,ask)}
 return new Promise((ok,no)=>{const id=++wn;let t=0;const watch=()=>{t=setTimeout(()=>load!==null?watch():kill(Error('timeout')),90000)};watch();J.set(id,{ok:v=>{clearTimeout(t);ok(v)},no:e=>{clearTimeout(t);no(e)}});worker().postMessage({id,job},job.mask?[job.mask]:[])})});
const sizeOf=b=>new Promise((ok,no)=>{const u=URL.createObjectURL(b),i=new Image;i.onload=()=>{ok([i.naturalWidth,i.naturalHeight]);URL.revokeObjectURL(u)};i.onerror=()=>{no(Error('read'));URL.revokeObjectURL(u)};i.src=u});
// 向きを正しく読めない端末では、画面の側で読み直してから渡す
async function cutNew(b,more){const job={file:b,size:await sizeOf(b),...more};try{return await cut(job)}catch(e){if(e.message!=='orient')throw e;const p=await A.load(b);return cut({...more,file:await new Promise(r=>p.cv.toBlob(r,'image/jpeg',.92))})}}

// ---- ラックに掛ける
let finger=false,moved=0;for(const[t,v]of[['pointerdown',1],['pointerup',0],['pointercancel',0]])addEventListener(t,()=>{finger=!!v;moved=Date.now()},{capture:true,passive:true});addEventListener('touchend',e=>{if(!e.touches.length){finger=false;moved=Date.now()}},{capture:true,passive:true});
// 眺めている途中で並びが変わると驚くので、指が離れて落ち着くまで待つ
const calm=async()=>{for(let k=0;k<40&&(finger||Date.now()-moved<900);k++)await nap(200)};
const label=(color,cat)=>A.tone(color)+'の'+A.NM[cat];
async function wear(o,cat){const[db,as]=await A.stores(),up=[];try{const front=(await as.upload(o.front)).id;up.push(front);let side=null;if(o.side){side=(await as.upload(o.side)).id;up.push(side)}const flat=cat==='shoes'||cat==='goods';return{db,as,up,v:{front,...(side&&{side,sv:window.YOKO?.sig({front},cat)})},z:flat?{}:{cm:82,raw:true,...(o.hem&&{hem:o.hem})}}}catch(e){for(const i of up)as.delete(i).catch(()=>{});throw e}}
async function hangOne(r,o){const w=await wear(o,o.cat),id=r.id;await calm();const s=A.see(),free=!s.opened&&!s.mix&&(s.cat==='all'||s.cat===o.cat)&&Date.now()-moved>5000;if(free)A.next(id);
 try{await w.db.doc('items/'+id).set({name:label(o.color,o.cat),cat:o.cat,hung:false,brand:'',size:'',memo:'',createdAt:r.at,...w.z,...(w.z.cm&&A.liked(o.cat)),variants:[{name:'',color:o.color,...w.v}]})}catch(e){A.next(null);for(const i of w.up)w.as.delete(i).catch(()=>{});throw e}
 // 掛かる動き。はじめに開いたときの動き(hangUp)とそろえる
 const n=A.see(),li=$('rack').children[n.list.findIndex(i=>i.id===id)];if(li&&!n.opened&&!n.mix&&n.list.length>1&&!matchMedia('(prefers-reduced-motion:reduce)').matches)li.animate([{opacity:0,transform:'translate(22px,84px) scale(1.1)',easing:'cubic-bezier(.3,.7,.3,1)'},{opacity:1,offset:.4},{transform:'translateY(-9px) scale(1.01)',offset:.72,easing:'cubic-bezier(.5,0,.6,1)'},{transform:'none'}],{duration:620})}
const facts=o=>({cat:o.cat,turn:o.turn,color:o.color,sig:o.sig});
// 先に切り抜きを置いてから掛ける。間で閉じられても、次に開いたとき服の有無だけで続きが分かる
async function finish(r,o){Object.assign(r,facts(o),{why:''});await put(r,{f:await buf(o.small),cut:await buf(o.cut)});await hangOne(r,o);r.s='done';await put(r)}

let lock=null;const awake=async()=>{try{lock??=await navigator.wakeLock?.request('screen');lock?.addEventListener('release',()=>lock=null)}catch{}};
async function go(){if(busy||!A)return;busy=true;stop='';run={n:0,of:0};awake();
 for(;;){const r=has('wait')[0];run.of=run.n+has('wait').length+taking;paint();if(!r){if(!taking)break;await nap(100);continue}let d=null;
  try{d=await get(r.id);if(!d?.f){Q=Q.filter(x=>x!==r);await del(r.id);continue}
   if(nowItem(r)){r.s='done';await put(r);run.n++;continue}
   // 開くたびに落ちる写真で止まり続けないよう、2回だめなら後回しにする
   if((r.n=(r.n||0)+1)>2)throw Error('again');await put(r);
   const o=await cutNew(bl(d.f),r.want&&{cat:r.want});if(o.bad){r.s='bad';await put(r,{f:await buf(o.small)})}else await finish(r,o);run.n++}
  catch(e){const m=e?.message||'';console.info('まとめて掛ける',m);if(m==='net'||/[ぁ-ん]/.test(m)){r.n=0;await put(r);stop=m;break}
   r.s='bad';r.why=m==='read'?'read':'';await put(r);run.n++}
  sheet()}
 load=null;busy=false;lock?.release?.().catch(()=>{});lock=null;adding=adding||Q.length>0;paint();sheet()}
async function add(F,want){F=[...F].filter(f=>f.type.startsWith('image/')||!f.type);if(!F.length)return;adding=true;if($('qk').open)$('qk').close();const at=Date.now();taking=F.length;paint();navigator.storage?.persist?.().catch(()=>{});
 // 選んだ写真は、アプリが裏に回ると読めなくなることがある。先に全部、端末の中へ写す
 for(let i=0;i<F.length;i++){const r={id:'i'+at.toString(36)+i.toString(36).padStart(2,'0')+Math.random().toString(36).slice(2,5),at:at+i,s:'wait',n:0,...(want&&{want})};try{await put(r,{f:await buf(F[i])});Q.push(r)}catch(e){console.warn('写真',e)}taking--;if(i%3===0)paint();go()}taking=0;paint();if(!busy)go()}
let want='';const ready=()=>A?.ai(null).catch(()=>{}),pick=k=>{want=typeof k==='string'?k:'';ready();const f=$('hajimete-file');f.value='';f.click()};

// ---- 画面の上のまん中に、今どこまで進んだかを出す。ほかのボタンはふさがない
function paint(){if(!A)return;empty();left();const w=has('wait').length,d=has('done').length,x=has('bad').length,on=busy||taking||stop||adding&&(d||x);$('app').classList.toggle('hajimete-on',!!on);bar.hidden=!on;if(!on)return;
 let t,s='',p=0,tap=false;if(stop){t=stop==='net'?'準備が途中です':'保存できませんでした';s=stop==='net'?'電波のある所でもう一度':'わけを見る';tap=true}
 else if(taking||busy){if(load!==null&&load<1){t='準備しています '+Math.round(load*100)+'%';s='はじめの1回だけ';p=load}else{const of=Math.max(1,run.of,run.n+w+taking);t=`${Math.min(run.n+1,of)} / ${of} 掛けています`;s='閉じても続きからです';p=run.n/of}}
 else{t=d?d+unit()+'掛けました':'切り抜けませんでした';s=x?`${x}枚を直す`:'見直す';p=1;tap=true}
 bar.style.setProperty('--hajimete-p',p.toFixed(3));bar.disabled=!tap;const[b,q]=bar.children;if(b.textContent!==t)b.textContent=t;if(q.textContent!==s)q.textContent=s}
function empty(){const n=C.count().items,m=$('msg');if(n||m.hidden)return;const on=busy||taking;$('msgt').textContent=on?'1着目を掛けています…':stop?'選んだ写真は、残っています。':'まだ服がありません';$('add2').textContent='写真を選ぶ';$('add2').hidden=!!on;$('hajimete-tip').hidden=!!(on||stop);if($('ld2'))$('ld2').hidden=!!on}
function left(){const d=has('done').length,x=has('bad').length,b=$('hajimete-left');b.hidden=!(d||x)||busy;if(!b.hidden)b.firstChild.textContent=x?`切り抜けなかった写真が${x}枚あります。直す`:`まとめて掛けた${d}${unit()}を見直す`}

// ---- 見直す画面。ちがう所だけ直す
let urls=[];const face=r=>{if(r.s==='done')return C.src(nowItem(r).variants[0].front);const i=el('img',{alt:''});get(r.id).then(f=>{if(!f?.f)return;const u=URL.createObjectURL(bl(f.f));urls.push(u);i.src=u});return i};
const tb=(t,f,c='txt')=>el('button',{type:'button',className:c,textContent:t,onclick:f});
const twin=(r,i,D)=>{const p=D[i-1];if(!p?.sig||!r.sig||p.cat!==r.cat||nowItem(p).variants[0].back||nowItem(r).variants[0].back)return null;const h=r.sig.h.reduce((n,v,k)=>n+Math.min(v,p.sig.h[k]),0),c=Math.hypot(...r.sig.c.map((v,k)=>v-p.sig.c[k]));return h>.68&&c<36&&Math.abs(Math.log(r.sig.a/p.sig.a))<.16?p:null};
function sheet(open){const g=$('hajimete-dlg');if(open===undefined&&!g.open)return;Q=Q.filter(r=>r.s!=='done'||nowItem(r)||(del(r.id),0));const D=has('done').sort((a,b)=>a.at-b.at),B=has('bad'),o=[];for(const u of urls)URL.revokeObjectURL(u);urls=[];if(!D.length&&!B.length){if(g.open)g.close();adding=false;return paint()}
 if(B.length)o.push(el('h2',{textContent:'切り抜けなかった写真'}),el('p',{className:'tip',textContent:'まだ捨てていません。「切り抜く」を押すと、別の方法で切り抜きます。はみ出した所は、指でなぞると消えます。'}),el('div',{className:'hajimete-g'},...B.map(r=>{const c=el('div',{className:'hajimete-c'+(r.w?' w':'')},el('div',{},face(r)));c.append(el('div',{className:'row'},r.why==='read'?el('span',{className:'tip',textContent:'開けない写真'}):tb('切り抜く',()=>redraw(r),'pill'),drop(r)));return c})));
 if(D.length)o.push(el('h2',{textContent:'掛けた服'}),el('p',{className:'tip',textContent:'ちがう所だけ直してください。名前はあとから「編集」で変えられます。'}),el('div',{className:'hajimete-g'},...D.map((r,i)=>{const it=nowItem(r),im=el('img',{src:face(r),alt:it.name}),s=el('select',{onchange(){redo(r,{cat:s.value})},disabled:!!r.w},...KIND.map(([k,t])=>el('option',{value:k,textContent:t})));s.value=it.cat;s.setAttribute('aria-label',it.name+'の種類');const c=el('div',{className:'hajimete-c'+(r.w?' w':'')},el('div',{},im),s,el('div',{className:'row'},tb('切り抜き',()=>redraw(r)),tb('回す',()=>redo(r,{turn:(r.turn+1)&3})),drop(r))),p=twin(r,i,D);if(p)c.append(el('p',{className:'tip',textContent:'1つ前と同じ服ですか？'}),tb('後ろ側としてまとめる',()=>back(r,p),'pill'));return c})));
 const y=$('hajimete-body').scrollTop;$('hajimete-body').replaceChildren(...o);if(open){g.showModal();$('hajimete-body').scrollTop=0}else $('hajimete-body').scrollTop=y;$('hajimete-ok').textContent=D.length?'これでOK':'あとで直す'}
const drop=r=>tb('外す',async e=>{const b=e.currentTarget;if(b.textContent==='外す'){b.textContent='本当に外す';return}b.disabled=true;try{const it=nowItem(r);if(it)await gone(it);Q=Q.filter(x=>x!==r);await del(r.id)}catch(x){say(x)}sheet();paint()});
const ids=it=>it.variants.flatMap(v=>[v.front,v.back,v.side,v.alt]).filter(Boolean),gone=async(it,keep=[])=>{const[db,as]=await A.stores();await db.doc('items/'+it.id).delete();for(const i of ids(it))if(!keep.includes(i))as.delete(i).catch(()=>{})};
const say=e=>{$('hajimete-er').textContent=/[ぁ-ん]/.test(e?.message||'')?e.message:e?.message==='net'?'準備が途中です。電波のある所で、もう一度押してください。':'うまく直せませんでした。もう一度押してください。';$('hajimete-er').hidden=false};
// 掛け直す。名前を自分で変えていたら、そのままにする
async function rehang(r,o){const it=nowItem(r),w=await wear(o,o.cat),v=it.variants[0],{id,cm,hem,raw,...d}=it,auto=it.name===label(v.color,it.cat);await w.db.doc('items/'+id).set({...d,...w.z,cat:o.cat,name:auto?label(o.color,o.cat):it.name,variants:[{...(({side,...x})=>x)(v),color:o.color,...w.v},...it.variants.slice(1)]});for(const i of[v.front,v.side])if(i)w.as.delete(i).catch(()=>{});Object.assign(r,facts(o))}
async function work(r,f){if(r.w)return;$('hajimete-er').hidden=true;r.w=1;sheet();try{await f()}catch(e){console.info('直す',e?.message);say(e)}delete r.w;sheet();paint()}
const redo=(r,c)=>work(r,async()=>{const f=await get(r.id),o=await cut({cut:bl(f.cut),cat:r.cat,turn:r.turn,color:r.color,...c});await rehang(r,o);await put(r)});
async function redraw(r){if(r.w)return;const f=await get(r.id);let p;try{p=await A.load(bl(f.f))}catch{return say()}
 // 切り抜けなかった写真は、別の方法(色)で大まかに切り抜いてから見せる
 let draft=false;if(r.s!=='done'){r.w=1;sheet();try{const o=await cut({file:bl(f.f),draft:1}),c=el('canvas',{width:o.w,height:o.h}),i=new ImageData(o.w,o.h);for(let k=0;k<o.A.length;k++)i.data[k*4+3]=o.A[k];c.getContext('2d').putImageData(i,0,0);p.m.getContext('2d').drawImage(c,0,0,p.m.width,p.m.height);draft=true}catch(e){console.info('下書き',e?.message)}delete r.w;sheet();if(!$('hajimete-dlg').open)return}
 A.openEd(p,'切り抜きを直す',r.s==='done'?'これで掛ける':'ラックに掛ける',()=>work(r,async()=>{const old=r.s==='done',o=await cutNew(bl(f.f),{mask:await createImageBitmap(p.m),...(old?{cat:r.cat,turn:r.turn}:r.want&&{cat:r.want})});if(!old)return finish(r,o);await rehang(r,o);await put(r,{f:f.f,cut:await buf(o.cut)})}),draft);if(draft)$('tool').querySelector('[data-t=cut]').click()}
const back=(r,p)=>work(r,async()=>{const a=nowItem(p),b=nowItem(r),x=b.variants[0].front,{id,...d}=a,[db]=await A.stores();await db.doc('items/'+id).set({...d,variants:[{...d.variants[0],back:x},...d.variants.slice(1)]});await gone(b,[x]);Q=Q.filter(q=>q!==r);await del(r.id)});
// 確かめ終わったら、元の写真は端末からも消す(部屋などが写っているため)。切り抜けなかったものは残す
async function okay(){$('hajimete-dlg').close();const D=has('done').filter(r=>!r.w);Q=Q.filter(r=>!D.includes(r));adding=false;paint();for(const r of D)await del(r.id)}

// ---- 部品を置く
function build(){bar=el('button',{id:'hajimete-bar',hidden:true,onclick(){if(stop){if(stop!=='net'){$('hajimete-why').textContent=stop;$('hajimete-no').showModal();return}stop='';go()}else sheet(true)}},el('b'),el('span'),el('i'));bar.setAttribute('aria-live','polite');document.querySelector('#app>header').append(bar);
 document.body.append(el('input',{type:'file',id:'hajimete-file',accept:'image/*',multiple:true,hidden:true,onchange(e){add(e.target.files,want)}}));
 const tip=el('p',{id:'hajimete-tip'},'服や靴、かばんの写真を選ぶだけで、',el('br'),'切り抜いてラックに掛けます。',el('br'),'何着も撮ってから、一度に選べます。',el('br'),`写真は、${here}の外に出ません。`);if(ios&&!app)tip.append(el('br'),'ここで入れた服は、ホーム画面のアプリには移りません。');$('msgt').after(tip);$('add2').onclick=pick;
 const s=el('section',{id:'hajimete-qs'},el('b',{textContent:'写真から、まとめて掛ける'}),el('p',{className:'tip',textContent:'1枚に1つずつ写した写真を、何枚でも。切り抜きは自動です。靴は左右そろえて1枚に。'}),tb('服の写真を選ぶ',pick,'go'),el('div',{id:'hajimete-two'},tb('靴の写真を選ぶ',()=>pick('shoes'),'pill'),tb('かばん・小物を選ぶ',()=>pick('goods'),'pill')),el('div',{id:'hajimete-left',hidden:true},tb('',()=>{$('qk').close();adding=true;sheet(true)})));$('qs1').before(s);
 // はじめての人には、ChatGPTを使う手順をたたんでおく
 const more=tb('ChatGPTで商品写真みたいに仕上げてから入れる',()=>{$('q1').classList.remove('hajimete-less');more.hidden=true});more.id='hajimete-more';s.after(more);$('qr').textContent='1着だけ、名前なども書いて入れる';
 const old=$('add').onclick;$('add').onclick=e=>{old(e);const a=$('q1').classList.contains('again');$('q1').classList.toggle('hajimete-less',!a);more.hidden=a;left()};
 const g=el('dialog',{id:'hajimete-dlg'},el('form',{noValidate:true,onsubmit:e=>{e.preventDefault();okay()}},el('div',{id:'hajimete-body'}),el('p',{id:'hajimete-er',className:'er',hidden:true,style:'padding:0 20px'}),el('div',{id:'hajimete-foot'},el('button',{id:'hajimete-ok',className:'go',textContent:'これでOK'}))));g.setAttribute('aria-label','掛けた服を見直す');g.addEventListener('close',()=>{$('hajimete-er').hidden=true});
 const no=el('dialog',{id:'hajimete-no'},el('form',{onsubmit:e=>{e.preventDefault();no.close();stop='';go()}},el('p',{id:'hajimete-why',style:'margin:0'}),el('p',{className:'tip',textContent:'選んだ写真は、まだ残っています。'}),el('button',{className:'go',textContent:'もう一度'})));document.body.append(g,no)}
// LINEなどの中で開くと「ホーム画面に追加」が出ない。Safariで開いてもらう
function inside(){const u=navigator.userAgent,line=/\bLine\//i.test(u),o=/Instagram|FBAN|FBAV|Twitter/i.test(u);if(!ios||app||!line&&!o||!$('ins')||$('ins').hidden)return;$('int').textContent='Safariで開いてください';const p=$('ins').querySelector('p'),ol=$('ins').querySelector('ol');p.style.whiteSpace='pre-line';p.textContent=(line?'LINE':'このアプリ')+'の中では、\nホーム画面に追加できません。'+(line?'':'「…」や共有のボタンから「ブラウザで開く」を選んでください。');if(line)ol.replaceWith(el('a',{className:'pill fill',href:'?openExternalBrowser=1',textContent:'Safariで開く',style:'display:grid;place-items:center;min-height:52px;width:min(340px,100%);text-decoration:none;font-size:15px'}));else ol.remove()}

window.hajimete=async a=>{A=a;build();document.readyState==='loading'?addEventListener('DOMContentLoaded',inside):inside();C.on(()=>queueMicrotask(()=>A&&paint()));addEventListener('online',()=>{if(stop==='net'){stop='';go()}});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&busy)awake()});
 await C.load.catch(()=>{});try{Q=await tx('readonly',q=>q.getAll())}catch(e){console.warn('写真の置き場所',e)}Q.sort((x,y)=>x.at-y.at);for(let k=0;k<50&&!A.see().ready;k++)await nap(100);paint();if(has('wait').length){adding=true;go()}}
})();
