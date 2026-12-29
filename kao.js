// マネキンの頭を、自分の顔にする。写真から頭と首だけを切り抜いて、この端末の中だけに置く。
// バックアップ、見せ合い、コーデの保存には入れない。顔の絵そのものは描き直さず、向きと大きさを合わせるだけ
(()=>{
const $=i=>document.getElementById(i),S=20,W=44*S,H=46*S,CX=22*S,CY=30*S; // 切り抜きは 20px = 1cm。あごの先が (CX,CY)
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
// 端末の中の置き場所。使えないとき(見るだけの画面など)は、開いているあいだだけ覚えておく
let mem=null;const store=async(mode,f)=>{const d=await new Promise((ok,no)=>{const r=indexedDB.open('closet-kao',1);r.onupgradeneeded=()=>r.result.createObjectStore('kao');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});try{return await new Promise((ok,no)=>{const t=d.transaction('kao',mode),q=f(t.objectStore('kao'));t.oncomplete=()=>ok(q.result);t.onabort=()=>no(t.error)})}finally{d.close()}};
const read=()=>store('readonly',s=>s.get('me')).catch(()=>null).then(v=>v||mem),write=v=>{mem=v;return store('readwrite',s=>v?s.put(v,'me'):s.delete('me')).then(()=>'').catch(e=>{console.warn('kao',e);return'x'})};
// 顔の場所と、目・鼻・口の位置。写真をそのまま640の四角に収めて調べる
let modelP=null;
async function find(c){const run=await K.G.ai(null);await(modelP??=(async()=>{const r=await fetch('ai/yunet.onnx');if(!r.ok)throw Error('yunet '+r.status);const b=await r.arrayBuffer();await run.ask({face:b},[b])})().catch(e=>{modelP=null;throw e}));
 let best=null;for(const z of[1,.55]){const N=640,k=N*z/Math.max(c.width,c.height),[q,x]=cv(N,N);x.fillStyle='#808080';x.fillRect(0,0,N,N);x.imageSmoothingQuality='high';x.drawImage(c,0,0,c.width*k,c.height*k);const d=x.getImageData(0,0,N,N).data,t=new Float32Array(3*N*N);for(let i=0;i<N*N;i++){t[i]=d[i*4+2];t[N*N+i]=d[i*4+1];t[2*N*N+i]=d[i*4]}
  const o=await run.ask({fx:t},[t.buffer]);for(const s of[8,16,32]){const n=N/s,C=o['cls_'+s],O=o['obj_'+s],B=o['bbox_'+s],K=o['kps_'+s];for(let i=0;i<n*n;i++){const f=Math.sqrt(Math.max(0,C[i])*Math.max(0,O[i]));if(f<.7)continue;const a=i%n,b=i/n|0,w=Math.exp(B[i*4+2])*s/k,h=Math.exp(B[i*4+3])*s/k,g=f*Math.sqrt(w*h);
    // 何人か写っていたら、いちばん大きい顔
    if(!best||g>best.g)best={g,f,x:(a+B[i*4])*s/k,y:(b+B[i*4+1])*s/k,w,h,p:[0,1,2,3,4].map(j=>[(a+K[i*10+j*2])*s/k,(b+K[i*10+j*2+1])*s/k])}}}if(best)break}return best}
const med=a=>{a.sort((x,y)=>x-y);return a[a.length>>1]};
async function cut(file,say){let p;try{p=await K.G.load(file)}catch{throw Error('この写真は開けませんでした。ほかの写真を選んでください。')}say('顔を探しています…');const F=await find(p.cv);if(!F||F.w<90)throw Error(F?'顔が小さすぎます。もう少し近くで撮った写真を選んでください。':'顔が見つかりませんでした。正面から明るい所で撮った写真を選んでください。');
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],e=mid(F.p[0],F.p[1]),m=mid(F.p[3],F.p[4]);let dx=F.p[1][0]-F.p[0][0],dy=F.p[1][1]-F.p[0][1];if(dx<0){dx=-dx;dy=-dy}const t=Math.atan2(dy,dx),sn=Math.sin(t),cs=Math.cos(t),em=(m[0]-e[0])*-sn+(m[1]-e[1])*cs;
 // 目からあごまでを11cmとみなす。あごは、目と口の間の長さと、顔の枠の下の端の両方から決める
 const ec=(em*1.67*2+(F.y+F.h/2-e[1])/Math.max(.8,cs))/3,k=ec/11,side=(m[0]-e[0])*cs+(m[1]-e[1])*sn,X=e[0]+side*cs-ec*sn,Y=e[1]+side*sn+ec*cs;
 say('頭を切り抜いています…');const r=Math.round(26*k),x0=Math.max(0,X-r|0),y0=Math.max(0,Y-28*k|0),x1=Math.min(p.cv.width,X+r|0),y1=Math.min(p.cv.height,Y+18*k|0);if(p.alpha)K.G.full(p);else{try{await K.G.aiCut(p,null,x0,y0,x1-x0,y1-y0)}catch(err){console.warn('kao',err);throw Error('うまく切り抜けませんでした。背景がすっきりした写真を選んでください。')}}
 const lay=im=>{const[c,x]=cv(W,H);x.imageSmoothingQuality='high';x.translate(CX,CY);x.scale(S/k,S/k);x.rotate(-t);x.translate(-X,-Y);x.drawImage(im,0,0);return[c,x]};
 const[c,x]=lay(p.cv),a=lay(p.m)[1].getImageData(0,0,W,H).data,im=x.getImageData(0,0,W,H),d=im.data;
 // 頭のてっぺんや横が写真の外に切れていないか(縁に0.5cm以上くっついていたら、切れている)
 {const head=(px,py)=>p.m.getContext('2d').getImageData(px,py,1,1).data[3]>128;let n=0;for(let i=Math.max(0,X-7*k|0);i<Math.min(p.cv.width,X+7*k);i+=2)n+=head(i,1);if(n*2>2*k)throw Error('頭の上が切れています。頭のてっぺんまで入った写真を選んでください。')}
 const[A,skin]=trim(d,a);for(let i=0;i<W*H;i++)d[i*4+3]=Math.min(d[i*4+3],A[i]);x.putImageData(im,0,0);return{c,skin}}
// あごより下は、首の肌と髪だけを残す。着ていた服と肩は消す
function trim(d,a){const n=W*H,A=new Uint8ClampedArray(n);for(let i=0;i<n;i++)A[i]=a[i*4+3];
 const pick=(cx,cy,r)=>{const C=[[],[],[]];for(let y=cy-r*S|0;y<cy+r*S;y+=2)for(let x=cx-r*S|0;x<cx+r*S;x+=2){const i=y*W+x;if(A[i]>200)for(let j=0;j<3;j++)C[j].push(d[i*4+j])}return C[0].length>20?C.map(med):null};
 const face=pick(CX-3*S,CY-6*S,1)||[190,150,125],face2=pick(CX+3*S,CY-6*S,1)||face,sk=face.map((v,i)=>(v+face2[i])/2);
 const chroma=(r,g,b)=>{const s=r+g+b+30;return[(r+10)/s,(g+10)/s]},K0=chroma(...sk),lum=(r,g,b)=>r*.3+g*.59+b*.11,L0=lum(...sk);
 const like=i=>{const r=d[i*4],g=d[i*4+1],b=d[i*4+2],[u,v]=chroma(r,g,b),l=lum(r,g,b);return Math.hypot(u-K0[0],v-K0[1])<.05&&l>L0*.28&&l<L0*1.35};
 // 首: あごのすぐ下から、となりと色がなめらかにつながる肌だけをたどる(えりの境目で止まる)
 const T=new Uint8Array(n),q=[],y0=CY-4*S,put=i=>{if(!T[i]&&A[i]>128&&like(i)){T[i]=1;q.push(i)}};for(let y=CY-S;y<CY+1.2*S;y+=2)for(let x=CX-2.5*S;x<CX+2.5*S;x+=2)put((y|0)*W+(x|0));
 while(q.length){const i=q.pop(),X=i%W,Y=i/W|0;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=X+u,y=Y+v;if(x<2||x>W-3||y<y0||y>CY+9*S||Math.abs(x-CX)>7.2*S)continue;const j=y*W+x;if(T[j])continue;const h=(Y+v*3)*W+X+u*3;let g=0;for(let c=0;c<3;c++)g+=Math.abs(d[h*4+c]-d[i*4+c]);if(g<54)put(j)}}
 // あごの影は暗くて肌に見えないことがある。左右が首の肌なら、間も首とみなす
 for(let y=y0;y<CY+7*S;y++){let l=-1,r=-1;for(let x=CX-7.2*S|0;x<CX+7.2*S;x++)if(T[y*W+x]){if(l<0)l=x;r=x}if(l>=0&&l<CX&&r>CX)for(let x=l;x<=r;x++)if(A[y*W+x]>128)T[y*W+x]=1}
 // 髪: 頭の上から続いていて、髪の色に近い所。肩より下の髪は、服のうしろに隠れる長さまで
 let top=0;while(top<CY&&!(A[top*W+CX]>200))top++;const hair=pick(CX,top+1.6*S,.7)||[40,34,30],G=new Uint8Array(n);const hl=i=>!T[i]&&Math.hypot(...[0,1,2].map(c=>{const v=d[i*4+c]-hair[c];return v<0?v*.6:v}))<46;
 for(let y=CY-5*S;y<CY-4*S;y++)for(let x=0;x<W;x++){const i=y*W+x;if(A[i]>128&&hl(i)){G[i]=1;q.push(i)}}while(q.length){const i=q.pop(),X=i%W;for(const j of[X?i-1:-1,X<W-1?i+1:-1,i-W,i+W])if(j>=(CY-5*S)*W&&j<n&&!G[j]&&A[j]>128&&hl(j)){G[j]=1;q.push(j)}}
 // あごの線(耳の下から、あごの先へ下がる曲線)より上は、全部残す
 const M=new Float32Array(n);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,u=Math.abs(x-CX)/S,jaw=Math.max(CY-4.6*S,CY+.7*S-Math.max(0,u-1.2)**1.9*.2*S),h=(y-CY)/S;let v=y<jaw?1:T[i]?Math.min(1,Math.max(0,(6-h)/3)):G[i]?Math.min(1,Math.max(0,(11-h)/3)):0;if(y<jaw&&h>-4.6&&u>6.5&&!G[i]&&!like(i))v=0;M[i]=v}
 // 境目を0.15cmぼかす
 const r=3,o=new Float32Array(n);for(let y=0;y<H;y++){let s=0;for(let x=-r;x<W;x++){if(x+r<W)s+=M[y*W+x+r];if(x-r-1>=0)s-=M[y*W+x-r-1];if(x>=0)o[y*W+x]=s/(2*r+1)}}for(let x=0;x<W;x++){let s=0;for(let y=-r;y<H;y++){if(y+r<H)s+=o[(y+r)*W+x];if(y-r-1>=0)s-=o[(y-r-1)*W+x];if(y>=0){const v=s/(2*r+1);A[y*W+x]*=Math.max(0,Math.min(1,(v-.35)*1.7))}}}
 // 首の付け根の色。首が写っていればその色、服で隠れていれば頬の色を少し暗く
 const C=[[],[],[]];for(let y=CY+2.2*S;y<CY+5*S;y+=2)for(let x=CX-3*S;x<CX+3*S;x+=2){const i=(y|0)*W+(x|0);if(T[i])for(let j=0;j<3;j++)C[j].push(d[i*4+j])}
 return[A,C[0].length>120?C.map(med):sk.map(v=>v*.86)]}
const blob=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('png')),'image/png'));
const toCanvas=async b=>{const u=URL.createObjectURL(b);try{const i=new Image;i.src=u;await i.decode();const[c,x]=cv(W,H);x.drawImage(i,0,0);return c}finally{URL.revokeObjectURL(u)}};
const open=async v=>({id:v.id,c:await toCanvas(new Blob([v.b],{type:'image/png'})),skin:v.skin,x:v.x||0,y:v.y||0,s:v.s||1,b:v.b});
const keep=m=>write({id:m.id,b:m.b,skin:m.skin,x:m.x,y:m.y,s:m.s});
// 選ぶ画面
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#kao form{gap:14px}#kao .kh{display:flex;justify-content:space-between;align-items:center}#kaoX{font-weight:500;font-size:15px;white-space:nowrap}#kao .seg{margin:0;width:100%}#kao .seg button{flex:1 1 0;min-height:48px;font-size:15px}
#kaoP{display:grid;gap:12px}#kaoP[hidden]{display:none}#kaoV{width:100%;height:min(46dvh,360px);background:#fff;touch-action:none;cursor:grab;display:block}#kaoP label{grid-template-columns:auto 1fr;align-items:center;gap:14px;flex:none}#kaoS:empty{display:none}#kao .row{justify-content:space-between}#kaoD{color:var(--err)}`}));
const dl=Object.assign(document.createElement('dialog'),{id:'kao'});dl.setAttribute('aria-labelledby','kaoT');dl.innerHTML=`<form onsubmit="return false"><div class="kh"><h2 id="kaoT">モデルを選ぶ</h2><button type="button" id="kaoX">閉じる ×</button></div>
<div class="seg"><button type="button" id="kaoM">マネキン</button><button type="button" id="kaoI">自分の顔</button></div>
<p class="tip" id="kaoN">正面を向いて、頭のてっぺんから首まで入った写真を選んでください。写真はこの端末の中だけに残り、どこにも送りません。</p><p class="tip" id="kaoS" role="status"></p>
<div id="kaoP" hidden><canvas id="kaoV" role="img" aria-label="自分の顔をのせた見本"></canvas><label>顔の大きさ<input type="range" id="kaoZ" min="85" max="118" step="1"></label><p class="tip">ずれているときは、顔を指で動かせます。</p><button type="button" class="go" id="kaoO">これでOK</button><div class="row"><button type="button" class="txt" id="kaoC">別の写真にする</button><button type="button" class="txt" id="kaoD">顔の写真を消す</button></div></div>
<input type="file" id="kaoF" accept="image/*" hidden></form>`;document.body.append(dl);
let M=null,done=null,run=0,P=8;const say=(t,bad)=>{$('kaoS').textContent=t;$('kaoS').className=bad?'er':'tip'},remember=()=>{try{localStorage.setItem('closet-model',M.on?'kao':'')}catch{}};
function look(){$('kaoM').setAttribute('aria-pressed',!M.on);$('kaoI').setAttribute('aria-pressed',M.on);$('kaoP').hidden=!M.me;$('kaoN').hidden=!!M.me;if(M.me){$('kaoZ').value=Math.round(M.me.s*100);view()}}
let vq=0;function view(){cancelAnimationFrame(vq);vq=requestAnimationFrame(async()=>{const c=$('kaoV'),r=c.getBoundingClientRect(),d=Math.min(3,devicePixelRatio||1);if(!M.me||!r.width)return;const w=Math.round(r.width*d),h=Math.round(r.height*d),p=h/56,o=document.createElement('canvas');o.width=w;o.height=h;P=p/d;try{await AVATAR.paint(o,M.me,p,h+127*p)}catch(e){return console.warn('kao',e)}c.width=w;c.height=h;c.getContext('2d').drawImage(o,0,0)})}
const close=()=>{if(dl.open)dl.close()};
// 押してすぐ切りかえたいので、顔がもうあるときは、選んだら閉じる
$('kaoM').onclick=()=>{run++;M.on=false;remember();close()};$('kaoI').onclick=()=>{if(!M.me)return $('kaoF').click();M.on=true;remember();close()};
$('kaoX').onclick=$('kaoO').onclick=close;$('kaoC').onclick=()=>$('kaoF').click();
$('kaoD').onclick=async()=>{run++;M.me=null;M.on=false;remember();await write(null);say('消しました');look()};
$('kaoZ').oninput=e=>{if(!M.me)return;M.me.s=e.target.value/100;view()};
{let id=null,x=0,y=0;const c=$('kaoV');c.onpointerdown=e=>{if(id!==null||!M.me)return;id=e.pointerId;x=e.clientX;y=e.clientY;try{c.setPointerCapture(id)}catch{}};c.onpointermove=e=>{if(e.pointerId!==id||!M.me)return;const l=(v,a)=>Math.max(-a,Math.min(a,v));M.me.x=l(M.me.x+(e.clientX-x)/P,5);M.me.y=l(M.me.y-(e.clientY-y)/P,5);x=e.clientX;y=e.clientY;view()};c.onpointerup=c.onpointercancel=e=>{if(e.pointerId===id)id=null}}
$('kaoF').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const n=++run,ok=()=>n===run&&dl.open;for(const i of['kaoI','kaoC'])$(i).disabled=true;say('写真を読み込んでいます…');try{const r=await cut(f,t=>ok()&&say(t));if(!ok())return;const m={id:Date.now().toString(36),c:r.c,skin:r.skin,x:0,y:0,s:1,b:await(await blob(r.c)).arrayBuffer()};M.me=m;M.on=true;remember();const bad=await keep(m);if(ok())say(bad?'この端末には残せませんでした。閉じるまでは使えます。':'');look()}catch(x){if(ok())say(/[ぁ-ん]/.test(x.message||'')?x.message:'うまくできませんでした。もう一度選んでください。',1);console.warn('kao',x)}finally{for(const i of['kaoI','kaoC'])$(i).disabled=false}};
dl.addEventListener('close',()=>{run++;if(M.me)keep(M.me);done?.()});dl.addEventListener('click',e=>{if(e.target===dl)close()});
function sheet(m,f){M=m;done=f;say('');dl.showModal();look()}
const K=window.KAO={S,CX,CY,cut,store:{read,write},open,sheet};
})();
