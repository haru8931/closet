// 朝、はじめてアプリを開いた時に、持っている服だけで今日のコーデ(上・下・靴)を1つ出す。「これにする」で消えて、その日はもう出ない
// 着た記録は付けない。端末に覚えるのは、同じ組が続かないための「出した組」と、今日はもう済んだかだけ(localStorage の closet-asa。バックアップには入らない)
window.ASA=G=>{
const KEY='closet-asa',FROM=4,TO=12,{el,still}=G,$=i=>document.getElementById(i);
const read=()=>{try{const s=JSON.parse(localStorage.getItem(KEY));return s&&Array.isArray(s.seen)?s:{seen:[]}}catch{return{seen:[]}}},write=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}};
const day=()=>{const d=new Date;return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')},morning=()=>{const h=new Date().getHours();return h>=FROM&&h<TO};
// 名前から分かる範囲で、季節に合わない服は後まわしにする。ほかに無ければ出す
const WARM=/ニット|ウール|セーター|ダウン|コート|ボア|フリース|カシミ|モヘア/,COOL=/サマー|リネン|麻/,BARE=/ショートパンツ|ハーフパンツ|短パン|ショーツ|サンダル|ノースリーブ|タンクトップ/;
const off=p=>{const m=new Date().getMonth()+1,n=x=>x.it.name;return m>5&&m<10?p.filter(x=>x.k==='up'&&WARM.test(n(x))&&!COOL.test(n(x))).length:m>11||m<4?p.filter(x=>BARE.test(n(x))).length:0};
// 店で試しただけの服、見本、人からもらった服は入れない。上と下がそろわなければ空
const looks=()=>{const[u,l,f]=G.ROWS.map(([k,cs])=>G.entries(cs).filter(x=>!x.it.trial&&!x.it.sample).map(x=>({...x,k})));return u.flatMap(a=>l.flatMap(b=>(f.length?f:[null]).map(c=>{const p=[a,b,c].filter(Boolean);return{p,id:p.map(x=>x.v.front).join('|')}})))};
// まだ出していない組、いちばん前に出した組の順。その中では、直前の組と同じ服が少ない物
function choose(all,seen){const last=(seen.at(-1)||'').split('|'),at=new Map(seen.map((x,i)=>[x,i]));let best=null,B;for(const c of all){const r=[off(c.p),at.get(c.id)??-1,c.id.split('|').filter(x=>last.includes(x)).length,Math.random()];const i=B?r.findIndex((v,j)=>v!==B[j]):0;if(!B||i>=0&&r[i]<B[i]){best=c;B=r}}return best}

document.head.append(el('style','',{textContent:`
#asa{position:fixed;inset:0;z-index:10;display:grid;grid-template-rows:auto minmax(0,1fr) auto;padding:max(8px,env(safe-area-inset-top)) 18px calc(26px + env(safe-area-inset-bottom));background:linear-gradient(var(--top) 24px,transparent 176px),var(--wi) 50% 100%/cover,var(--wall)}
#asaH{display:grid;grid-template-columns:1fr auto 1fr;align-items:center}#asaH h2{grid-column:2;margin:0;font:500 18px/1.4 var(--name);letter-spacing:.1em}#asaX{justify-self:end;font-size:13px;letter-spacing:.06em}
#asaF{display:grid;place-items:center;min-height:0;container-type:size}#asaF .fig{width:min(74cqw,calc(94cqh/var(--H,1.8)))}
#asaT{margin:0;text-align:center;font:500 14px/1.6 var(--name);letter-spacing:.04em;min-height:3.2em;text-wrap:balance;overflow-wrap:anywhere}#asaT span{display:inline-block;max-width:100%}
#asaB{display:flex;gap:12px;justify-content:center;margin-top:10px}#asaB button{min-height:52px;font-size:15px}#asaOk{flex:0 1 190px}#asaNo{flex:0 1 130px}`}));
const box=el('section','',{id:'asa',hidden:true}),ttl=el('h2','',{id:'asaT0',textContent:'今日のコーデ'}),head=el('div','',{id:'asaH'}),X=el('button','',{id:'asaX',textContent:'閉じる ×'}),F=el('div','',{id:'asaF'}),T=el('p','',{id:'asaT'}),row=el('div','',{id:'asaB'}),no=el('button','pill',{id:'asaNo',textContent:'ほかの'}),yes=el('button','pill fill',{id:'asaOk',textContent:'これにする'});
box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','asaT0');T.setAttribute('aria-live','polite');head.append(ttl,X);row.append(no,yes);box.append(head,F,T,row);document.body.append(box);

let cur=null,turn=0,out=null;
async function put(c,s,first){const k=++turn;cur=c;const g=G.figure(c.p);await Promise.race([Promise.all([...g.querySelectorAll('img')].map(m=>m.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,600))]);if(k!==turn)return;
 s.seen=[...s.seen.filter(x=>x!==c.id),c.id].slice(-300);s.day=day();s.cur=c.id;write(s);
 F.replaceChildren(g);T.replaceChildren(...c.p.flatMap((x,i)=>[i?' × ':'',el('span','',{textContent:G.label(x)})]));
 if(first){out?.cancel();out=null;box.hidden=false;$('app').inert=true;yes.focus({preventScroll:true,focusVisible:false})}
 if(!still())(first?box:g).animate([{opacity:0},{opacity:1}],{duration:first?320:240,easing:'ease-out'})}
function shut(done){turn++;cur=null;if(done)write({...read(),done:day()});$('app').inert=false;if(still()||box.hidden){box.hidden=true;return}
 box.style.pointerEvents='none';const a=out=box.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease-in',fill:'forwards'}),end=()=>{box.style.pointerEvents='';if(out===a){out=null;box.hidden=true}a.cancel()};a.finished.then(end,()=>{box.style.pointerEvents=''})}
function show(){const s=read();if(!morning()||s.done===day()||cur||!G.free())return;const all=looks();if(!all.length)return;no.hidden=all.length<2;put(s.day===day()&&all.find(c=>c.id===s.cur)||choose(all,s.seen),s,true)}
no.onclick=()=>{const s=read(),all=looks().filter(c=>c.id!==cur?.id);if(all.length)put(choose(all,s.seen),s)};
yes.onclick=()=>{if(!cur)return;G.wear(cur.p);shut(true)};X.onclick=()=>shut(true);
box.addEventListener('keydown',e=>{if(e.key==='Escape')shut(true)});
// アプリは裏で開いたままのことが多いので、戻ってきた時も「開いた時」と数える。朝に出したまま昼に戻ったら、何も言わずに消す
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;if(cur&&(!morning()||read().day!==day()))shut(false);show()});
return{show}};
