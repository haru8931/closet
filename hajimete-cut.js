// まとめて掛ける: 写真1枚を、切り抜いて、種類と向きを当て、掛ける画像にする。画面が固まらないよう、別の場所(Worker)で動かす
// 画面の側から呼ぶ: hajimeteCut(仕事, ai) → 結果。ai = 写真から服を見分ける計算(ai/worker.js)への問い合わせ
self.hajimeteCut=(()=>{
const MAX=1400,cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},g2=c=>c.getContext('2d',{willReadFrequently:true}),px=c=>g2(c).getImageData(0,0,c.width,c.height).data;
const blobOf=(c,t,q)=>c.convertToBlob?c.convertToBlob({type:t,quality:q}):new Promise(r=>c.toBlob(r,t,q));
// iPhoneはWebPを書き出せないので、同梱の変換を使う。だめならPNGのまま
let enc=null;async function webp(c,q){const b=await blobOf(c,'image/webp',q);if(b?.type==='image/webp')return b;try{const m=await(enc??=import('./ai/webp_enc.js').then(x=>x.default({noInitialRun:true,locateFile:f=>new URL('ai/'+f,self.document?.baseURI||self.location.href).href}))),o=m.encode(px(c),c.width,c.height,{target_size:0,target_PSNR:0,method:3,sns_strength:50,filter_strength:60,filter_sharpness:0,filter_type:1,partitions:0,segments:4,pass:1,show_compressed:0,preprocessing:0,autofilter:0,partition_limit:0,alpha_compression:1,alpha_filtering:1,alpha_quality:100,lossless:0,exact:0,image_hint:0,emulate_jpeg_size:0,thread_level:0,low_memory:0,near_lossless:100,use_delta_palette:0,use_sharp_yuv:0,quality:q*100});if(!o)throw Error('webp');return new Blob([o.slice()],{type:'image/webp'})}catch(e){enc=null;console.warn('webp',e);return b}}
// 大きな写真は半分ずつ縮めて、ザラつかせない
const shrink=(s,w,h)=>{while(s.width>w*2){const n=cnv(s.width>>1,s.height>>1),x=g2(n);x.imageSmoothingQuality='high';x.drawImage(s,0,0,n.width,n.height);s.close?.();s=n}const o=cnv(w,h),x=g2(o);x.imageSmoothingQuality='high';x.drawImage(s,0,0,w,h);s.close?.();return o};
const open=async(b,max)=>{const s=await createImageBitmap(b),r=Math.min(1,max/Math.max(s.width,s.height));return shrink(s,Math.max(1,Math.round(s.width*r)),Math.max(1,Math.round(s.height*r)))};
const turned=(c,q)=>{if(!(q&=3))return c;const o=q&1?cnv(c.height,c.width):cnv(c.width,c.height),x=g2(o);x.translate(o.width/2,o.height/2);x.rotate(q*Math.PI/2);x.drawImage(c,-c.width/2,-c.height/2);return o};
// ぼやけた輪郭を、写真の実際の輪郭に合わせて締める(index.html の refine と同じ)
function tight(I,P,w,h){const n=w*h,r=Math.max(3,Math.round(Math.max(w,h)/170)),g=new Float32Array(n),m=new Float32Array(n);for(let i=0;i<n;i++){g[i]=(I[i*4]*.3+I[i*4+1]*.59+I[i*4+2]*.11)/255;m[i]=P[i*4]/255}
 const box=a=>{const t=new Float32Array(n),o=new Float32Array(n);for(let y=0;y<h;y++){let s=0,c=0;for(let x=0;x<=Math.min(r,w-1);x++){s+=a[y*w+x];c++}for(let x=0;x<w;x++){t[y*w+x]=s/c;if(x+r+1<w){s+=a[y*w+x+r+1];c++}if(x-r>=0){s-=a[y*w+x-r];c--}}}for(let x=0;x<w;x++){let s=0,c=0;for(let y=0;y<=Math.min(r,h-1);y++){s+=t[y*w+x];c++}for(let y=0;y<h;y++){o[y*w+x]=s/c;if(y+r+1<h){s+=t[(y+r+1)*w+x];c++}if(y-r>=0){s-=t[(y-r)*w+x];c--}}}return o},mul=(a,b)=>a.map((v,i)=>v*b[i]);
 const mg=box(g),mm=box(m),gm=box(mul(g,m)),gg=box(mul(g,g)),a=new Float32Array(n),b=new Float32Array(n);for(let i=0;i<n;i++){a[i]=(gm[i]-mg[i]*mm[i])/(gg[i]-mg[i]*mg[i]+.0008);b[i]=mm[i]-a[i]*mg[i]}const A=box(a),B=box(b),o=new Float32Array(n);
 for(let i=0;i<n;i++){const v=Math.max(0,Math.min(1,(A[i]*g[i]+B[i]-.42)/.4));o[i]=v*v*(3-2*v)}return o}
// 服を見分ける。soft = 迷った所の割合(大きいほど失敗らしい)、box = 服の範囲
async function see(cv,ai,X=0,Y=0,w=cv.width,h=cv.height){const N=320,c=cnv(N,N),q=g2(c);q.imageSmoothingQuality='high';q.drawImage(cv,X,Y,w,h,0,0,N,N);const im=q.getImageData(0,0,N,N),d=im.data;let mx=1;for(let i=0;i<d.length;i++)if(i%4<3&&d[i]>mx)mx=d[i];
 const t=new Float32Array(3*N*N),M=[.485,.456,.406],D=[.229,.224,.225];for(let i=0;i<N*N;i++)for(let k=0;k<3;k++)t[k*N*N+i]=(d[i*4+k]/mx-M[k])/D[k];const o=await ai(t);let lo=1,hi=0;for(const v of o){if(v<lo)lo=v;if(v>hi)hi=v}for(let i=0;i<o.length;i++)o[i]=(o[i]-lo)/(hi-lo||1);
 const id=new Int32Array(N*N),sz=[0];for(let i=0;i<N*N;i++)if(o[i]>.3&&!id[i]){const n=sz.length,k=[i];id[i]=n;let z=0;while(k.length){const j=k.pop();z++;for(const e of[j%N?j-1:-1,j%N<N-1?j+1:-1,j-N,j+N])if(e>=0&&e<N*N&&!id[e]&&o[e]>.3){id[e]=n;k.push(e)}}sz.push(z)}const big=Math.max(...sz);if(big<N*N*.005)throw Error('no garment');
 let un=0; {const q=[],z=new Uint8Array(N*N);for(let i=0;i<N*N;i++)if(o[i]>.8){z[i]=1;q.push(i)}for(let e=0;e<q.length;e++){const i=q[e];if(z[i]>7)continue;for(const j of[i%N?i-1:-1,i%N<N-1?i+1:-1,i-N,i+N])if(j>=0&&j<N*N&&!z[j]&&o[j]>.3){z[j]=z[i]+1;q.push(j)}}for(let i=0;i<N*N;i++)if(o[i]>.15&&o[i]<.85)un++;const f=new Uint8Array(N*N),k=[];for(let i=0;i<N;i++)k.push(i,(N-1)*N+i,i*N,i*N+N-1);while(k.length){const i=k.pop();if(f[i]||z[i])continue;f[i]=1;for(const j of[i%N?i-1:-1,i%N<N-1?i+1:-1,i-N,i+N])if(j>=0&&j<N*N&&!f[j]&&!z[j])k.push(j)}for(let i=0;i<N*N;i++)if(o[i]>.3&&f[i])o[i]=0}
 let x0=N,x1=0,y0=N,y1=0,on=0;for(let i=0;i<N*N;i++){if(sz[id[i]]<big*.12)o[i]=id[i]?0:o[i]*.5;else if(id[i]){const x=i%N,y=i/N|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}if(o[i]>.5)on++;d[i*4]=d[i*4+1]=d[i*4+2]=o[i]*255;d[i*4+3]=255}q.putImageData(im,0,0);
 const u=cnv(w,h),ux=g2(u);ux.imageSmoothingQuality='high';ux.drawImage(c,0,0,w,h);const A=tight(g2(cv).getImageData(X,Y,w,h).data,ux.getImageData(0,0,w,h).data,w,h);
 return{A,soft:un/Math.max(1,on),area:on/N/N,box:[X+x0*w/N,Y+y0*h/N,X+(x1+1)*w/N,Y+(y1+1)*h/N]}}
// 色で見分ける、もう1つの方法。写真のふちを背景と決めて、服の色と背景の色を交互に覚え直す。AIが迷った写真を手で直すとき、はじめから大まかに切り抜いておくのに使う
function byColor(cv){const k=240/Math.max(cv.width,cv.height),w=Math.round(cv.width*k),h=Math.round(cv.height*k),N=w*h,c=cnv(w,h),x=g2(c);x.imageSmoothingQuality='high';x.drawImage(cv,0,0,w,h);const im=x.getImageData(0,0,w,h),d=im.data,B=12,bin=new Int32Array(N),L=new Uint8Array(N),fix=new Uint8Array(N);
 // 明るさより色みを重く見る(影で切れないように)
 for(let i=0;i<N;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2],y=(r+g+b)/3,u=128+(r-b)*.9,v=128+(g-(r+b)/2)*1.4,q=(t,n)=>Math.max(0,Math.min(n-1,t*n/256|0));bin[i]=q(y,10)*B*B*4+q(u,B*2)*B*2+q(v,B*2);const X=i%w,Y=i/w|0;fix[i]=X<w*.035||X>w*.965||Y<h*.035||Y>h*.965?1:0;L[i]=X>w*.12&&X<w*.88&&Y>h*.08&&Y<h*.92?1:0}
 const Z=10*B*B*4,sm=a=>{const o=new Float32Array(Z),n=B*2;for(let i=0;i<Z;i++)if(a[i]){const v=i%n,u=(i/n|0)%n,y=i/(n*n)|0;for(let p=-1;p<=1;p++)for(let q=-1;q<=1;q++)for(let r=-1;r<=1;r++){const Y=y+p,U=u+q,V=v+r;if(Y>=0&&Y<10&&U>=0&&U<n&&V>=0&&V<n)o[Y*n*n+U*n+V]+=a[i]/(1+Math.abs(p)+Math.abs(q)+Math.abs(r))**1.5}}return o};
 const soft=(a,r)=>{for(let z=0;z<2;z++){const t=new Float32Array(N);for(let y=0;y<h;y++)for(let X=0;X<w;X++){let s=0,n=0;for(let e=-r;e<=r;e++)if(X+e>=0&&X+e<w){s+=a[y*w+X+e];n++}t[y*w+X]=s/n}const o=new Float32Array(N);for(let y=0;y<h;y++)for(let X=0;X<w;X++){let s=0,n=0;for(let e=-r;e<=r;e++)if(y+e>=0&&y+e<h){s+=t[(y+e)*w+X];n++}o[y*w+X]=s/n}a=o}return a};let P=null;
 for(let t=0;t<7;t++){const F=new Float32Array(Z),G=new Float32Array(Z);let nf=0,ng=0;for(let i=0;i<N;i++){const m=fix[i]?3:1;if(L[i]&&!fix[i]){F[bin[i]]++;nf++}else{G[bin[i]]+=m;ng+=m}}const f=sm(F),g=sm(G),a=new Float32Array(N);for(let i=0;i<N;i++){const p=(f[bin[i]]/nf+1e-5)/(f[bin[i]]/nf+g[bin[i]]/ng+2e-5);a[i]=fix[i]?0:p}P=soft(a,2);for(let i=0;i<N;i++)L[i]=P[i]>.5?1:0}
 // いちばん大きなかたまりだけを残し、小さな穴をふさぐ
 const lump=v=>{const id=new Int32Array(N),z=[0];for(let i=0;i<N;i++)if(L[i]===v&&!id[i]){const n=z.length,q=[i];id[i]=n;for(let e=0;e<q.length;e++){const j=q[e],X=j%w;for(const m of[X?j-1:-1,X<w-1?j+1:-1,j-w,j+w])if(m>=0&&m<N&&!id[m]&&L[m]===v){id[m]=n;q.push(m)}}z.push(q.length)}return[id,z]};const[id,z]=lump(1),big=z.indexOf(Math.max(...z));for(let i=0;i<N;i++)if(id[i]!==big)L[i]=0;const[a,b]=lump(0);for(let i=0;i<N;i++)if(!L[i]&&b[a[i]]<N*.004)L[i]=1;
 const s=soft(Float32Array.from(L),1);for(let i=0;i<N;i++){d[i*4]=d[i*4+1]=d[i*4+2]=s[i]*255;d[i*4+3]=255}x.putImageData(im,0,0);const W=cv.width,H=cv.height,u=cnv(W,H),ux=g2(u);ux.imageSmoothingQuality='high';ux.drawImage(c,0,0,W,H);return tight(px(cv),px(u),W,H)}
// 服の形を粗い目で見る。横に並ぶ続き(run)の数と場所で、脚・袖・持ち手を見分ける
function shape(c){const k=Math.min(1,150/Math.max(c.width,c.height)),w=Math.max(8,Math.round(c.width*k)),h=Math.max(8,Math.round(c.height*k)),s=shrink(c,w,h),d=px(s),R=[];for(let y=0;y<h;y++){const r=[];let a=-1;for(let x=0;x<=w;x++){const on=x<w&&d[(y*w+x)*4+3]>128;if(on&&a<0)a=x;if(!on&&a>=0){if(x-a>w*.03)r.push([a,x]);a=-1}}R.push(r)}return{w,h,R}}
// まん中が空いて左右に分かれている行の割合(ズボンの脚)
const forked=(S,a,b)=>{let n=0,t=0;for(let y=Math.floor(S.h*a);y<Math.floor(S.h*b);y++){t++;const r=S.R[y].filter(q=>q[1]-q[0]>S.w*.12);if(r.length===2){const m=(r[0][1]+r[1][0])/2/S.w;if(m>.3&&m<.7&&S.R[y].length<4)n++}}return n/Math.max(1,t)};
const solid=(S,a,b)=>{let n=0,t=0;for(let y=Math.floor(S.h*a);y<Math.floor(S.h*b);y++){t++;if(S.R[y].some(q=>q[0]<S.w*.47&&q[1]>S.w*.53))n++}return n/Math.max(1,t)};
const span=(S,a,b)=>{let n=0,t=0;for(let y=Math.floor(S.h*a);y<Math.floor(S.h*b);y++){const r=S.R[y];if(r.length){t++;n+=(r.at(-1)[1]-r[0][0])/S.w}}return n/Math.max(1,t)};
const legs=S=>S.h/S.w>.75&&forked(S,.6,.95)>.6&&forked(S,.05,.2)<.3&&S.R[Math.floor(S.h*.08)].length<3;
// 左右の対称さ(1が完全に対称)。横倒しの上着は、横より縦に対称になる
const mirror=S=>{let a=0,b=0;for(const R of S.R){const v=new Uint8Array(S.w);for(const[l,r]of R)v.fill(1,l,r);for(let x=0;x<S.w;x++){a+=v[x]&v[S.w-1-x];b+=v[x]|v[S.w-1-x]}}return a/(b||1)};
function kind(c){const S=shape(c),r=S.h/S.w;
 // 2つに完全に分かれているものは、そろえて置いた靴
 if(forked(S,.05,.95)>.9)return{cat:'shoes',turn:0};
 for(const q of[0,2,1,3])if(legs(q?shape(turned(c,q)):S)&&(q!==1&&q!==3||r<.95))return{cat:'bottoms',turn:q};
 // 靴は横長で下が広い。長袖を広げた服も横長だが、上が広い。ブーツは、上の筒が片側に寄る
 const up=span(S,.08,.3),lo=span(S,.72,.95),R=S.R[Math.floor(S.h*.18)],mid=R.length?(R[0][0]+R.at(-1)[1])/2/S.w:.5;if(r<.62&&lo>up*.7||r<.85&&lo>up*1.2||r<1.5&&up<.7&&lo>up*1.25&&Math.abs(mid-.5)>.12)return{cat:'shoes',turn:0};
 // 持ち手の輪があって、下が四角いものは、かばん
 let hole=0;for(let y=Math.floor(S.h*.06);y<S.h*.45;y++){const q=S.R[y];if(q.length===2&&q[1][0]-q[0][1]>S.w*.22&&q[0][1]-q[0][0]<S.w*.2&&q[1][1]-q[1][0]<S.w*.2)hole++}if(hole>S.h*.12&&solid(S,.55,.95)>.95&&S.R[Math.floor(S.h*.8)].length===1)return{cat:'goods',turn:0};
 // 脚をそろえて畳んだズボンは、細長くて幅があまり変わらない
 if(r>1.75&&span(S,.7,.95)<span(S,.03,.15)*1.35&&span(S,0,.03)>span(S,.08,.2)*.72)return{cat:'bottoms',turn:0};
 const T=shape(turned(c,1));if(mirror(T)-mirror(S)>.1&&mirror(T)>.8)return{cat:'tops',turn:span(T,.02,.05)<span(T,.95,.98)?1:3};
 return{cat:'tops',turn:0}}
// 種類は、お店係の見分け(mise.js)がはっきり言えば、そちらを使う。形だけで見ると、靴とパンツ、短パンと靴をまちがえやすい。向きは、種類が同じ時だけ形の答えを使う
const better=c=>{const a=kind(c);let k=null;try{k=self.MISE?.kind(c)}catch(e){console.warn('kind',e)}return!k?.sure||k.cat===a.cat?a:{cat:k.cat,turn:0}};
// 写っているハンガーと、裾の下に見えるスタンドの棒を落とす。服に触りそうなときは、何もしない
function trim(c,cat){const w=c.width,h=c.height,x=g2(c),im=x.getImageData(0,0,w,h),d=im.data,on=(X,Y)=>d[(Y*w+X)*4+3]>110,off=i=>{d[i*4+3]=0},low=cat==='bottoms',up=cat==='tops'||cat==='outer';let hit=false,top=0;
 const row=y=>{let a=-1,b=-1,n=0;for(let X=0;X<w;X++)if(on(X,y)){if(a<0)a=X;b=X;n++}return[a,b,n]};
 for(let y=0;y<h*.3;y++){if(row(y)[2]>w*(low?.05:.09))break;top=y+1}if(top>h*.012){for(let i=0;i<top*w;i++)off(i);hit=true}else top=0;
 // 首の所に残ったハンガーや壁は、服の色と見くらべて消す。広がりすぎたら(色ちがいの襟など)、服なのでやめる
 if(up){let y=top;while(y<h*.1&&!row(y)[2])y++;const[a,b]=row(y),m=(a+b)/2/w;if(a>=0&&b-a<w*.4&&m>.28&&m<.72){const B=new Map();let t=0,area=0;for(let i=3;i<d.length;i+=4)if(d[i]>110)area++;for(let Y=y+(h-y)*.3|0;Y<h*.75;Y+=3)for(let X=0;X<w;X+=3){const i=(Y*w+X)*4;if(d[i+3]>240){const k=d[i]>>4<<8|d[i+1]>>4<<4|d[i+2]>>4;B.set(k,(B.get(k)||0)+1);t++}}
   const pal=[...B].filter(e=>e[1]>t*.004).map(([k])=>[(k>>8)*16+8,(k>>4&15)*16+8,(k&15)*16+8]),memo=new Map(),other=i=>{const k=d[i*4]>>3<<10|d[i*4+1]>>3<<5|d[i*4+2]>>3;let v=memo.get(k);if(v===undefined)memo.set(k,v=!pal.some(c=>Math.hypot(c[0]-d[i*4],c[1]-d[i*4+1],c[2]-d[i*4+2])<62));return v};
   const Y1=Math.min(h-1,y+h*.15|0),R=new Uint8Array(w*h),q=[],add=i=>{if(!R[i]&&d[i*4+3]>60&&other(i)){R[i]=1;q.push(i)}};for(let k=0;k<h*.02;k++)for(let X=a;X<=b;X++)add((y+k)*w+X);let full=!pal.length;
   for(let e=0;e<q.length&&!full;e++){const i=q[e],X=i%w,Y=i/w|0;if(Y>=Y1||q.length>area*.03)full=true;else{if(X)add(i-1);if(X<w-1)add(i+1);if(Y>y)add(i-w);add(i+w)}}
   if(!full&&q.length){const r=Math.max(2,w*.004|0);for(const i of q){const X=i%w,Y=i/w|0;for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(Y+v>=0&&X+u>=0&&X+u<w)off((Y+v)*w+X+u)}hit=true}}}
 // 裾より下に、急に細く突き出たもの
 if(up){const m=w>>1,run=y=>{let a=-1;for(let k=0;k<w*.12;k++){if(on(m-k,y)){a=m-k;break}if(on(m+k,y)){a=m+k;break}}if(a<0)return null;let l=a,r=a;while(l>0&&on(l-1,y))l--;while(r<w-1&&on(r+1,y))r++;return[l,r]},D=Math.max(4,h*.018|0),W=[];for(let y=h*.55|0;y<h;y++)W[y]=run(y);const len=y=>W[y]?W[y][1]-W[y][0]+1:0;
  for(let y=h-1-D*2;y>h*.6;y--){const n=len(y+D);if(!n||n>w*.34||len(y-D)<n*2.4||len(y-D)<w*.34)continue;const[l,r]=W[y+D],L=Math.max(0,l-w*.03|0),Q=Math.min(w-1,r+w*.03|0),end=X=>{let v=y-D*2;while(v<h-1&&on(X,v+1))v++;return Math.min(v,y+D)},p=end(L),t=end(Q);for(let X=L;X<=Q;X++)for(let v=Math.round(p+(t-p)*(X-L)/(Q-L||1))+1;v<h;v++)off(v*w+X);hit=true;break}}
 // ちぎれて浮いた点を落とす(左右の靴のように、大きいものは残す)
 {const id=new Uint8Array(w*h),z=[];let all=0;for(let i=0;i<w*h;i++){if(id[i]||d[i*4+3]<=60)continue;const k=[i];id[i]=1;for(let e=0;e<k.length;e++){const j=k[e],X=j%w;for(const n of[X?j-1:-1,X<w-1?j+1:-1,j-w,j+w])if(n>=0&&n<w*h&&!id[n]&&d[n*4+3]>60){id[n]=1;k.push(n)}}all+=k.length;z.push(k)}for(const k of z)if(k.length<all*.02){for(const j of k)off(j);hit=true}}
 if(!hit)return c;x.putImageData(im,0,0);return crop(c)}
function crop(c){const w=c.width,h=c.height,d=px(c);let a=w,b=-1,t=h,e=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>90){if(x<a)a=x;if(x>b)b=x;if(y<t)t=y;if(y>e)e=y}if(b<a)throw Error('empty');const o=cnv(b-a+1,e-t+1);g2(o).drawImage(c,-a,-t);return o}
// 色と形の覚え書き。前と後ろの写真を見つけるのに使う
function sign(c){const s=shrink(c,24,24),d=px(s),H=new Array(64).fill(0);let n=0;for(let i=0;i<576;i++)if(d[i*4+3]>200){n++;H[(d[i*4]>>6)*16+(d[i*4+1]>>6)*4+(d[i*4+2]>>6)]++}let r=0,g=0,b=0;for(let i=0;i<576;i++)if(d[i*4+3]>200){r+=d[i*4];g+=d[i*4+1];b+=d[i*4+2]}n||=1;return{a:c.height/c.width,c:[r/n,g/n,b/n].map(Math.round),h:H.map(v=>+(v/n).toFixed(3))}}
// 掛ける画像(前と横)を作る
async function dress(c,cat,color){const S=self.STUDIO,low=cat==='bottoms',flat=cat==='shoes'||cat==='goods';if(flat)return{front:await webp(shrink(c,...fitIn(c,1000)),.9),color};const A=S.place(c,S.len(c,cat),low);let side=null;try{side=await webp(S.side(A,null,cat),.88)}catch(e){console.warn('side',e)}return{front:await webp(A,.9),side,hem:low?0:S.hem(A),color}}
const fitIn=(c,m)=>{const k=Math.min(1,m/Math.max(c.width,c.height));return[Math.max(1,Math.round(c.width*k)),Math.max(1,Math.round(c.height*k))]};
const tick=()=>new Promise(r=>setTimeout(r,0));
const run=async(job,ai)=>{const S=self.STUDIO;
 // 切り抜きずみの服の、種類や向きだけを変える
 if(job.cut){const c0=await open(job.cut,MAX),c=trim(turned(c0,job.turn||0),job.cat);return{...await dress(c,job.cat,job.color),cat:job.cat,turn:job.turn||0,sig:sign(c)}}
 const cv=await open(job.file,MAX),w=cv.width,h=cv.height;if(job.size&&(job.size[0]>job.size[1])!==(w>h)&&job.size[0]!==job.size[1])throw Error('orient');
 // 手で直すときの下書き
 if(job.draft)return{w,h,A:Uint8ClampedArray.from(byColor(cv),v=>v*255)};
 const p={cv,m:cnv(w,h)};let soft=0,area=0;/* 無地の背景や、もう切り抜いてある画像は、AIの迷いを見ない */await tick();
 if(job.mask){g2(p.m).drawImage(job.mask,0,0,w,h);job.mask.close?.()}
 else{const d=px(cv);let n=0;for(let i=3;i<d.length;i+=4)if(d[i]<20)n++;if(n>w*h*.03)g2(p.m).drawImage(cv,0,0);
  else{let s=S.plain(p),r=null;await tick();try{r=await see(cv,ai)}catch(e){if(!s||e.message==='no garment'&&!s)throw e}
   // 小さく写っている服は、そのまわりだけをもう一度見る
   if(r&&!s&&r.area<.2){const m=.1*Math.max(r.box[2]-r.box[0],r.box[3]-r.box[1]),X=Math.max(0,r.box[0]-m)|0,Y=Math.max(0,r.box[1]-m)|0,W=Math.min(w-X,r.box[2]+m-X)|0,H=Math.min(h-Y,r.box[3]+m-Y)|0,q=await see(cv,ai,X,Y,W,H).catch(()=>null);if(q&&q.soft<=r.soft*1.2){const A=new Float32Array(w*h);for(let y=0;y<H;y++)A.set(q.A.subarray(y*W,y*W+W),(y+Y)*w+X);r={...q,A,area:q.area*W*H/w/h}}}
   // 白い服は無地の背景と一緒に消えやすい。AIが服と見た所が消えていたら、AIのほうを使う(index.html の qcut と同じ考え)
   if(s&&r){const g=new Uint8Array(w*h);let n=0,lost=0;for(let i=0;i<g.length;i++)if(r.A[i]>.92){g[i]=1;n++;if(s.A[i]<.5)lost++}lost/=n||1;if(lost>.04)s=null;else if(lost>.002)s=S.plain(p,g)||s}
   if(!s){soft=r.soft;area=r.area}S.put(p,s?s.A:r.A)}}
 await tick();const k=S.clean(p);await tick();
 // small = あとで切り抜きを直すための、小さくした元の写真(撮った場所などの情報は入らない)
 const g=job.cat?{cat:job.cat,turn:job.turn||0}:better(k.c),flat=cnv(w,h),fx=g2(flat);fx.fillStyle='#fff';fx.fillRect(0,0,w,h);fx.drawImage(cv,0,0);const small=await blobOf(flat,'image/jpeg',.86);
 // 迷った所が多い、または画面のほとんどが服になったものは、失敗とみなして掛けない
 const bad=!job.mask&&(soft>.14||area>.93);if(bad&&!job.force)return{bad:1,soft,area,small,...g};
 const cut=await webp(k.c,.92);await tick();const c=trim(turned(k.c,g.turn),g.cat);await tick();return{...await dress(c,g.cat,k.color),...g,small,cut,soft,area,sig:sign(c)}};
return Object.assign(run,{kind,sign})})();
// Workerとして動くとき。ai の計算は画面の側に頼む
if(typeof importScripts==='function'){self.document={createElement:()=>new OffscreenCanvas(1,1)};self.window=self;importScripts('studio.js','mise-net.js','mise.js');const W=new Map();let n=0;
 onmessage=async({data:d})=>{if(d.ans){const j=W.get(d.ans);W.delete(d.ans);return d.err?j?.[1](Error(d.err)):j?.[0](d.out)}const ai=x=>new Promise((ok,no)=>{W.set(++n,[ok,no]);postMessage({ask:n,x},[x.buffer])});try{postMessage({id:d.id,out:await self.hajimeteCut(d.job,ai)})}catch(e){postMessage({id:d.id,err:String(e?.message||e)})}}}
