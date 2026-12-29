// 横向きの絵の作り直し。studio.js の作り方が新しくなったら、もう入っている服の横向きも、ひまな時に1着ずつ置きかえる
// 計算は別の働き手(Worker)がするので、スワイプは止まらない。元の写真には触らない。失敗したら前の絵のまま
// variants[].sv = 作った時の版と写真の印。同じなら何もしない。'te' は、本人が自分で選んだ横の写真なので、ずっと触らない
(()=>{
const sig=(v,cat)=>[STUDIO.SIDE,cat,v.front,v.back||''].join('.');
const WP={target_size:0,target_PSNR:0,method:4,sns_strength:50,filter_strength:60,filter_sharpness:0,filter_type:1,partitions:0,segments:4,pass:1,show_compressed:0,preprocessing:0,autofilter:0,partition_limit:0,alpha_compression:1,alpha_filtering:1,alpha_quality:100,lossless:0,exact:0,image_hint:0,emulate_jpeg_size:0,thread_level:0,low_memory:0,near_lossless:100,use_delta_palette:0,use_sharp_yuv:0,quality:90};
// 実寸に置いた写真(横1148px)だけが相手。ほかの大きさの写真からは作れない
const draw=(m,w,h)=>{if(w!==1148||h<200||h>2600)throw Error('size '+w+'x'+h);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d',{willReadFrequently:true}).drawImage(m,0,0);return c};
if(typeof importScripts==='function'){self.document={createElement:()=>new OffscreenCanvas(1,1)};importScripts('studio.js');let enc=null;
 const webp=async c=>{const b=await c.convertToBlob({type:'image/webp',quality:.9});if(b.type==='image/webp')return b;const m=await(enc??=import('./ai/webp_enc.js').then(x=>x.default({noInitialRun:true,locateFile:f=>new URL('ai/'+f,self.location.href).href}))),d=c.getContext('2d').getImageData(0,0,c.width,c.height),o=m.encode(d.data,d.width,d.height,WP);if(!o)throw Error('webp');return new Blob([o.slice()],{type:'image/webp'})};
 onmessage=async({data:d})=>{try{const im=async b=>{if(!b)return null;const m=await createImageBitmap(b),c=draw(m,m.width,m.height);m.close?.();return c},f=await im(d.f),b=await im(d.b),t=performance.now(),c=STUDIO.side(f,b,d.cat),ms=performance.now()-t;postMessage({out:await webp(c),ms})}catch(e){postMessage({err:String(e?.message||e)})}};return}
let A=null,on=false,last=0,skip=new Set();
const zz=t=>new Promise(r=>setTimeout(r,t)),KEY='closet-yoko',memo=x=>{try{if(x===undefined)return JSON.parse(localStorage.getItem(KEY)||'{}');localStorage.setItem(KEY,JSON.stringify(x))}catch{}return{}};
for(const t of['pointerdown','pointermove','touchmove','keydown','wheel'])addEventListener(t,()=>last=performance.now(),{passive:true,capture:true});addEventListener('scroll',()=>last=performance.now(),{passive:true,capture:true});
// さわっていない、何も開いていない、画面が見えている時
const calm=async()=>{while(document.visibilityState!=='visible'||performance.now()-last<2500||document.querySelector('dialog[open]')||!A.free())await zz(400)};
const work=(f,b,cat)=>typeof OffscreenCanvas==='undefined'||!OffscreenCanvas.prototype.convertToBlob?(async()=>{const im=async x=>{if(!x)return null;const u=URL.createObjectURL(x),m=new Image;try{m.src=u;await m.decode();return draw(m,m.naturalWidth,m.naturalHeight)}finally{URL.revokeObjectURL(u)}},F=await im(f),B=await im(b);await calm();const c=STUDIO.side(F,B,cat);await zz(300);await calm();return A.toWebp(c)})()
 :new Promise((ok,no)=>{const w=new Worker('yoko.js'),t=setTimeout(()=>end(no,Error('timeout')),60000),end=(g,v)=>{clearTimeout(t);w.terminate();g(v)};w.onmessage=({data:d})=>d.err?end(no,Error(d.err)):end(ok,d.out);w.onerror=e=>{e.preventDefault?.();end(no,Error('worker '+(e.message||'')))};w.postMessage({f,b,cat})});
const todo=()=>{for(const it of A.mine())if(['outer','tops','bottoms'].includes(it.cat)&&it.cm&&!it.hung)for(let i=0;i<it.variants.length;i++){const v=it.variants[i],s=v.front&&v.side&&v.sv!=='te'&&sig(v,it.cat);if(s&&v.sv!==s&&!skip.has(it.id+i+s))return{it,i,s,v}}return null};
async function run(){if(on)return;on=true;try{for(let q;(q=todo());await zz(700)){const{it,i,s,v}=q,k=it.id+i+s,tried=memo();
  // 途中でアプリが落ちた服は、2回でやめる
  if((tried[k]||0)>1){skip.add(k);continue}await calm();memo({[k]:(tried[k]||0)+1});skip.add(k);let up=null,as=null;
  try{const get=async x=>x?(await fetch(A.src(x))).blob():null,bl=await work(await get(v.front),await get(v.back),it.cat);if(!bl?.size)throw Error('empty');await calm();const[db,a]=await A.stores();as=a;up=(await as.upload(bl)).id;await calm();
   // 待っている間に服が変わっていたら、やり直す
   const now=A.mine().find(x=>x.id===it.id),w=now?.variants[i];if(!w||w.side!==v.side||sig(w,now.cat)!==s){skip.delete(k);throw 0}
   const{id,...d}=now,old=v.side;await db.doc('items/'+id).set({...d,variants:now.variants.map((x,j)=>j===i?{...x,side:up,sv:s}:x)});up=null;if(!A.mine().some(x=>x.variants.some(y=>y.side===old)))as.delete(old).catch(()=>{})}
  catch(e){if(up)as.delete(up).catch(()=>{});if(e)console.warn('横向き',e)}memo({})}}finally{on=false}}
window.YOKO={sig,start(a){A=a;setTimeout(run,5000)},
 // 服の一覧が変わったお知らせのうち、変わったのが横向きだけなら、並べ直さずに絵だけ取りかえる
 only(docs){if(!A)return false;const M=A.mine(),bare=i=>JSON.stringify({...i,name:0,id:0,variants:i.variants?.map(({side,sv,...v})=>[v,!!side])}),D=new Map(docs.map(d=>[d.id,d.data()]));if(D.size!==M.length||!M.every(m=>D.has(m.id)&&bare(D.get(m.id))===bare(m)&&String(D.get(m.id).name||'名前なし')===m.name)){setTimeout(run,3000);return false}
  let n=0;for(const m of M)D.get(m.id).variants.forEach((v,j)=>{const w=m.variants[j];if(w.side===v.side&&w.sv===v.sv)return;n++;const was=w.side;Object.assign(w,{side:v.side,sv:v.sv});if(!j&&was!==v.side)swap(m,v.side)});return n>0}};
async function swap(it,id){const find=()=>A.rack.children[A.list().indexOf(it)]?.querySelector('.s .ph'),o=find();if(!o)return;const m=A.pic(id,'ph ok');m.style.cssText=o.style.cssText;await m.decode().catch(()=>{});const p=find();if(p&&p.getAttribute('src')!==m.getAttribute('src')){p.replaceWith(m);A.spread()}}
})();
