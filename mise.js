// 店の服を試す: 撮ったらすぐ合わせた姿にする。向き・種類・切れはしは自動で直し、まちがいは1回押せば直る
// ほかからも使える関数(どれも端末の中だけで計算する):
//   MISE.upright(canvas) → {angle, sure, order}   背景を消した服の画像を、時計回りに何度まわすと起きるか(0/90/180/270)。orderは確からしい順
//   MISE.kind(canvas)    → {cat, sure}            'tops' 'bottoms' 'shoes' 'goods'。起こした画像を渡す
//   MISE.tilt(canvas)    → 度                      少しの傾き(時計回りにまわす角度。直さなくてよければ0)
//   MISE.turn(canvas, 度) → canvas
window.MISE=(()=>{
const $=i=>document.getElementById(i),mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));c.getContext('2d',{willReadFrequently:true});return c},g2=c=>c.getContext('2d',{willReadFrequently:true}),px=c=>g2(c).getImageData(0,0,c.width,c.height).data;
// ---- 向きと種類の判定。CC0の服の写真(clothing-dataset-small)で学習した小さな計算(mise-net.js)
const N=48,KIND=['tops','bottoms','shoes','goods'];let net=null;
function open(){if(net)return net;const T=window.MISE_NET;if(!T)return null;const b=Uint8Array.from(atob(T.w),c=>c.charCodeAt(0)),q=new Int8Array(b.buffer),L=[];let o=0;for(const l of T.l){const n=l.i*l.o*(l.k||1),w=new Float32Array(n);for(let j=0;j<n;j++)w[j]=q[o+j]*l.s;o+=n;L.push({...l,w,b:Float32Array.from(l.b)})}return net=L}
// 服のまわりを正方形にして、縮めた明るさと形を作る
function shrink(c){const S=160,k=S/Math.max(c.width,c.height),w=Math.max(1,c.width*k|0),h=Math.max(1,c.height*k|0),d=px(fitTo(c,w,h));let x0=w,x1=-1,y0=h,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>102){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1-x0<4||y1-y0<4)return null;
 const s=Math.max(x1-x0+1,y1-y0+1)*1.08,ox=(x0+x1+1)/2-s/2,oy=(y0+y1+1)/2-s/2,G=new Float32Array(N*N),M=new Float32Array(N*N),R=4;let sm=0;const sc=[0,0,0],C=[new Float32Array(N*N),new Float32Array(N*N),new Float32Array(N*N)];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let a=0,r=0,g=0,b=0;for(let v=0;v<R;v++)for(let u=0;u<R;u++){const X=Math.floor(ox+(x+(u+.5)/R)*s/N),Y=Math.floor(oy+(y+(v+.5)/R)*s/N);if(X<0||Y<0||X>=w||Y>=h)continue;const j=(Y*w+X)*4,A=d[j+3]/255;a+=A;r+=d[j]*A;g+=d[j+1]*A;b+=d[j+2]*A}const i=y*N+x,z=R*R;M[i]=a/z;C[0][i]=r/z/255;C[1][i]=g/z/255;C[2][i]=b/z/255;sm+=M[i];for(let q=0;q<3;q++)sc[q]+=C[q][i]}
 const mean=(sc[0]+sc[1]+sc[2])/3/sm;for(let i=0;i<N*N;i++)G[i]=((C[0][i]+C[1][i]+C[2][i])/3-mean*M[i])*2;const o=new Float32Array(2*N*N);o.set(G);for(let i=0;i<N*N;i++)o[N*N+i]=M[i]-.5;return o}
const rotCCW=x=>{const o=new Float32Array(x.length);for(let c=0;c<2;c++)for(let i=0;i<N;i++)for(let j=0;j<N;j++)o[c*N*N+i*N+j]=x[c*N*N+j*N+N-1-i];return o};
function run(x){let n=N,p=2,a=x;for(const l of open()){if(!l.k){const o=new Float32Array(l.o);for(let j=0;j<l.o;j++){let s=l.b[j];for(let i=0;i<l.i;i++)s+=a[i]*l.w[j*l.i+i];o[j]=s}return o}
  const m=n>>1,o=new Float32Array(l.o*m*m).fill(-1e9),t=new Float32Array(n*n);for(let q=0;q<l.o;q++){t.fill(l.b[q]);for(let c=0;c<l.i;c++){const W=(q*l.i+c)*9,A=c*n*n;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const f=l.w[W+(v+1)*3+u+1];if(!f)continue;const xa=Math.max(0,-u),xb=Math.min(n,n-u);for(let y=Math.max(0,-v),ye=Math.min(n,n-v);y<ye;y++){const T=y*n,I=A+(y+v)*n+u;for(let x=xa;x<xb;x++)t[T+x]+=f*a[I+x]}}}
   const O=q*m*m;for(let y=0;y<m*2;y++)for(let x=0;x<m*2;x++){const v=t[y*n+x],k=O+(y>>1)*m+(x>>1);if(v>o[k])o[k]=v}for(let k=O;k<O+m*m;k++)if(o[k]<0)o[k]=0}
  a=o;n=m;p=l.o}}
const lsm=(o,a)=>{const v=[...o.slice(a,a+4)],m=Math.max(...v),s=Math.log(v.reduce((t,x)=>t+Math.exp(x-m),0));return v.map(x=>x-m-s)};
// 4つの向きを全部見て、答えを合わせる
function read(c){const x0=open()&&shrink(c);if(!x0)return null;let x=x0;const R=[],K=[];for(let j=0;j<4;j++){const o=run(x);R.push(lsm(o,0));K.push(lsm(o,4));x=rotCCW(x)}
 const r=[0,1,2,3].map(a=>[0,1,2,3].reduce((s,j)=>s+R[j][(a+j)%4],0)/2),m=Math.max(...r),e=r.map(v=>Math.exp(v-m)),t=e.reduce((a,b)=>a+b),pr=e.map(v=>v/t);return{pr,K}}
// iPhoneの写真はだいたい起きている。床に置いて真上から撮ると逆さになることがあり、横倒しはまれ。その分だけひいきする
// 靴と小物は向きがいろいろなので、写真のまま
function upright(c,q=read(c)){if(!q||/shoes|goods/.test(kind(c,q).cat))return{angle:0,sure:!!q,order:[0,180,90,270]};const p=q.pr.map((v,a)=>v*[.85,.02,.12,.02][a]),t=p.reduce((a,b)=>a+b),o=[0,1,2,3].sort((a,b)=>p[b]-p[a]);return{angle:o[0]*90,sure:p[o[0]]/t>.9,order:o.map(a=>a*90)}}
function kind(c,q=read(c)){if(!q)return{cat:c.height/c.width>1.85?'bottoms':'tops',sure:false};const l=[0,1,2,3].map(i=>q.K.reduce((s,v)=>s+v[i],0)/1.3),m=Math.max(...l),e=l.map(v=>Math.exp(v-m)),t=e.reduce((a,b)=>a+b),k=e.map(v=>v/t),i=l.indexOf(m);return{cat:KIND[i],sure:k[i]>.75}}
function fitTo(c,w,h){let s=c;while(s.width>w*2&&s.height>h*2){const n=mk(s.width>>1,s.height>>1),x=g2(n);x.imageSmoothingQuality='high';x.drawImage(s,0,0,n.width,n.height);s=n}const o=mk(w,h),x=g2(o);x.imageSmoothingQuality='high';x.drawImage(s,0,0,o.width,o.height);return o}
function turn(c,deg){deg=((deg%360)+360)%360;if(!deg)return c;const a=deg*Math.PI/180,s=Math.abs(Math.sin(a)),k=Math.abs(Math.cos(a)),q=deg%90===0,o=q&&deg%180?mk(c.height,c.width):q?mk(c.width,c.height):mk(c.width*k+c.height*s,c.width*s+c.height*k),x=g2(o);x.imageSmoothingQuality='high';x.translate(o.width/2,o.height/2);x.rotate(a);x.drawImage(c,-c.width/2,-c.height/2);x.setTransform(1,0,0,1,0,0);return o}
// 少しの傾き: 左右がいちばん重なる角度をさがす
function tilt(c){const S=72,k=S/Math.max(c.width,c.height),w=Math.max(1,c.width*k|0),h=Math.max(1,c.height*k|0),d=px(fitTo(c,w,h)),P=[];let mx=0,my=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>128){P.push([x,y]);mx+=x;my+=y}if(P.length<60)return 0;mx/=P.length;my/=P.length;
 const D=S*2,score=deg=>{const a=deg*Math.PI/180,s=Math.sin(a),k=Math.cos(a),g=new Uint8Array(D*D),Q=P.map(([x,y])=>[(x-mx)*k-(y-my)*s,(x-mx)*s+(y-my)*k]);for(const[x,y]of Q)for(const[u,v]of[[0,0],[.5,0],[0,.5]])g[Math.round(y+v+S)*D+Math.round(x+u+S)]=1;let b=0;for(let c0=-3;c0<=3;c0++){let n=0;for(const[x,y]of Q)n+=g[Math.round(y+S)*D+Math.round(c0-x+S)]||0;b=Math.max(b,n)}return b/P.length};
 const z=score(0);let bs=z,ba=0;for(let a=-16;a<=16;a+=2){const s=score(a);if(s>bs){bs=s;ba=a}}return bs-z>.03?ba:0}

// ---- 切り抜きの後始末。離れた切れはしと、服の上に出たハンガーのフックや持った手(肩から上へたどって、いったん細くなる所より上)を消す
function tidy(m,cat){const k=Math.min(1,420/Math.max(m.width,m.height)),w=Math.max(1,m.width*k|0),h=Math.max(1,m.height*k|0),d=px(fitTo(m,w,h)),n=w*h,id=new Int32Array(n),sz=[0],on=i=>d[i*4+3]>128;
 for(let i=0;i<n;i++)if(on(i)&&!id[i]){const q=[i],t=sz.length;id[i]=t;let z=0;while(q.length){const j=q.pop();z++;for(const e of[j%w?j-1:-1,j%w<w-1?j+1:-1,j-w,j+w])if(e>=0&&e<n&&!id[e]&&on(e)){id[e]=t;q.push(e)}}sz.push(z)}
 const big=Math.max(...sz);if(!big)return;let K=new Uint8Array(n);for(let i=0;i<n;i++)K[i]=id[i]&&sz[id[i]]>=big*(cat==='shoes'?.12:.3)?1:0;
 if(cat!=='shoes'){const S=[];let mx=0,y0=-1,y1=0;for(let y=0;y<h;y++){let a=w,b=-1;for(let x=0;x<w;x++)if(K[y*w+x]){if(x<a)a=x;b=x}S[y]=b<0?0:b-a+1;if(S[y]){if(y0<0)y0=y;y1=y;mx=Math.max(mx,S[y])}}
  let y=y0;while(y<y1&&S[y]<mx*.5)y++;while(y>y0&&S[y]>=mx*.2)y--;if(S[y]<mx*.2)y++;if(y>y0&&y-y0<(y1-y0)*.4)for(let j=0;j<y*w;j++)K[j]=0}
 for(let t=0;t<2;t++){const o=new Uint8Array(K);for(let i=0;i<n;i++)if(!K[i]&&(i%w&&K[i-1]||i%w<w-1&&K[i+1]||i>=w&&K[i-w]||i+w<n&&K[i+w]))o[i]=1;K=o}
 const o=new ImageData(w,h);for(let i=0;i<n;i++)o.data[i*4+3]=K[i]*255;const c=mk(w,h);g2(c).putImageData(o,0,0);const x=g2(m);x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';x.imageSmoothingQuality='high';x.drawImage(c,0,0,m.width,m.height);x.restore()}
const copy=c=>{const o=mk(c.width,c.height);g2(o).drawImage(c,0,0);return o};
const box=m=>{const d=px(m),w=m.width,h=m.height;let a=w,b=0,c=h,e=0,n=0;for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(d[(y*w+x)*4+3]>128){n+=4;if(x<a)a=x;if(x>b)b=x;if(y<c)c=y;if(y>e)e=y}return{x:a,y:c,w:b-a+1,h:e-c+1,n}};

// ---- 店の服を試す流れ。G = 本体の道具。r = 試している1着 {id,p,src,ang,cat,...}
let G=null,cur=null,ui=null,wait=0;
const css=`#mc:not(.mi)>#mi,#mc:not(.mi) #miN{display:none!important}#mc.mi .pill{padding:0 14px}.mi>#mn,.mi>#ms{display:none!important}#mc.mi{bottom:0}#mc.mi>#mi{display:block!important;margin:0!important}#mc.mi>div:last-child{margin-top:0!important}#miT{font-size:13px;line-height:18px;min-height:18px;color:var(--dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#miB{display:flex;justify-content:center;align-items:center}#miB button{min-width:44px;min-height:44px;padding:0 10px;font-size:14px;letter-spacing:.04em;color:var(--ink)}#miK{display:flex;border-right:1px solid var(--line);margin-right:6px;padding-right:6px}#miK button{color:var(--dim)}#miK [aria-pressed=true]{color:var(--ink);background:linear-gradient(currentColor,currentColor) 50% calc(100% - 9px)/22px 1px no-repeat}
#miC{position:absolute;z-index:3;left:50%;transform:translateX(-50%);margin:0;padding:7px;background:var(--sheet);box-shadow:0 1px 2px #0003,0 14px 24px #0003;transition:opacity .4s}#miC img{display:block;max-width:64vw;object-fit:contain;transition:opacity .4s}#miC.out{opacity:0;pointer-events:none}.miw .ln.up{opacity:.1}.ln.up{transition:opacity .3s}@media(prefers-reduced-motion:reduce){#miC,.ln.up{transition:none}}`;
function build(){if(ui)return ui;const s=document.createElement('style');s.textContent=css;document.head.append(s);const el=G.el,d=el('div','',{id:'mi'}),b=(t,f,x={})=>el('button','',{type:'button',textContent:t,onclick:f,...x});
 ui={d,t:el('div','',{id:'miT'}),b:el('div','',{id:'miB'}),k:el('div','',{id:'miK'}),btn:b};ui.t.setAttribute('role','status');ui.k.setAttribute('role','group');ui.k.setAttribute('aria-label','どこに着る服か');for(const[c,t]of[['tops','上'],['bottoms','下'],['shoes','靴']]){const q=b(t,()=>setKind(c));q.dataset.c=c;ui.k.append(q)}d.append(ui.t,ui.b);$('mn').before(d);
 // 次の服も、片手の親指が届く下の段から撮れるように。試している間だけ出す
 $('shuf').before(el('button','pill',{id:'miN',type:'button',textContent:'次を撮る',onclick:()=>$('try').click()}));return ui}
const strip=(t,...b)=>{build();ui.t.textContent=t;ui.b.replaceChildren(...b);$('mc').classList.add('mi')};
const hush=()=>{if(ui)$('mc').classList.remove('mi')};
// 撮った写真をすぐに見せる。切り抜けたら、まわりだけが消えて服が残る
function card(r){const e=G.el('figure','',{id:'miC'}),i=G.el('img','',{alt:'撮った写真'}),R=$('bd').getBoundingClientRect(),S=$('mix').getBoundingClientRect();r.u=URL.createObjectURL(r.f);e.style.opacity=0;i.onload=()=>e.style.opacity='';i.src=r.u;i.style.maxHeight=Math.max(150,Math.min(S.height*.46,340))+'px';e.style.top=Math.max(4,R.top-S.top)+'px';e.append(i);$('mix').append(e);r.card=e;$('mix').classList.add('miw')}
function uncard(r){const e=r.card;if(!e)return;r.card=null;if(!document.querySelector('#miC:not(.out)')||cur===r)$('mix').classList.remove('miw');e.classList.add('out');setTimeout(()=>{e.remove();URL.revokeObjectURL(r.u)},450)}
// 試し終わり。消した服の画像も、ここで本当に消す
function end(){const r=cur;cur=null;hush();if(r?.gone)drop(r);if(r)uncard(r)}
const drop=r=>r.job?.then(async()=>{if(r.img){const[,as]=await G.stores();as.delete(r.img).catch(()=>{})}}).catch(()=>{});
const live=r=>cur===r;

async function go(f){end();window.AVATAR?.off();const r=cur={f,id:'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),was:{...G.pick},v:0};wait=0;build();card(r);const no=ui.btn('やめる',()=>{r.off=true;end()});strip('写真を読み込んでいます…',no);
 try{r.p=await G.load(f)}catch{if(live(r)){end();$('ms').textContent='この画像は読み込めませんでした。別の写真を選んでください。'}return}if(r.off)return;
 $('sh').value=$('pr').value='';$('shRow').hidden=true;$('shOpen').hidden=false;r.tp=G.plStart(f);
 try{await G.auto(r.p,v=>{if(live(r))ui.t.textContent=v===null?'服を切り抜いています…':'切り抜きの準備をしています（初回だけ）'+Math.round(v*100)+'%'});if(r.off)return;if(r.p.simple)throw 0;await lone(r.p);if(r.off)return;fix(r);if(r.off)return;put(r)}
 catch(e){if(r.off)return;if(e)console.warn('試着',e);if(live(r))byHand(r);return}
 finish(r)}
const nap=t=>new Promise(r=>setTimeout(r,t));
// 自動でできなかったときは、前からある切り抜きの画面で
function byHand(r){uncard(r);hush();const p=r.p;$('ed').addEventListener('close',()=>{if(!r.it&&live(r))end()},{once:true});G.openEd(p,'店の服を試す','合わせてみる',c=>{r.src={cv:p.cv,m:p.m};r.ang=0;r.order=[0,180,90,270];r.cat=c;r.set=true;dress(r);cur=r;put(r)},false,true)}
// となりの服まで切り抜いた(形が写真の左右の端に届いているか、大きく片寄っている)ときは、真ん中に寄って見分け直す。端から離れた1着が取れたときだけ使う
const side=(m,x0,x1)=>{const d=px(m),w=m.width,h=m.height;let n=0,t=0;for(let y=0;y<h;y+=2){let a=0;for(let x=x0;x<x1;x+=4)if(d[(y*w+x)*4+3]>128){a=1;break}t+=a;for(const x of[x0,x0+2,x1-3,x1-1])if(d[(y*w+x)*4+3]>128){n++;break}}return n/(t||1)};
async function lone(p){const w=p.cv.width,h=p.cv.height;if(p.alpha)return;const b=box(p.m);if(side(p.m,0,w)<.15&&Math.abs(b.x+b.w/2-w/2)<w*.09)return;const x=Math.round(w*.17),q={cv:p.cv,m:mk(w,h)};try{await G.aiCut(q,()=>{},x,0,w-x*2,h)}catch{return}if(side(q.m,x,w-x)<.05&&box(q.m).n>b.n*.2)p.m=q.m}
// 向き → 傾き → 種類 → 後始末
function fix(r){const p=r.p;G.compose(p,true);if(p.empty)throw Error('empty');r.src={cv:p.cv,m:p.m};const q=read(p.out)||undefined,u=upright(p.out,q);r.k=kind(p.out,q);r.order=u.order;r.ang=u.angle;r.sure=u.sure;aim(r)}
function aim(r){const p=r.p;const m=copy(turn(r.src.m,r.ang)),c=turn(r.src.cv,r.ang);p.cv=c;p.m=m;if(r.ang)G.compose(p,true);const t=tilt(p.out);if(t){p.cv=turn(c,t);p.m=turn(m,t)}if(!r.set){const k=r.k;r.cat=k.cat==='goods'?'tops':k.cat;r.ksure=k.sure&&k.cat!=='goods'}dress(r)}
// 持っている服と同じ縮尺にそろえる(丈はふつうの長さ)。cm = 画像の横幅、hem = 上から裾まで
function dress(r){const p=r.p,S=window.STUDIO;p.full=p.full&&p.full.of===p.m?p.full:{of:p.m,m:copy(p.m)};{const x=g2(p.m);x.globalCompositeOperation='source-over';x.clearRect(0,0,p.m.width,p.m.height);x.drawImage(p.full.m,0,0)}tidy(p.m,r.cat);r.color=G.compose(p,r.cat!=='shoes');r.x={hung:false,cm:undefined,hem:undefined,raw:undefined,fit:undefined};if(r.cat==='shoes')return;const low=r.cat==='bottoms';p.out=S.place(p.out,S.len(p.out,r.cat),low);p.url=p.out.toDataURL('image/webp',.9);r.x={hung:false,cm:82,raw:true,...(!low&&{hem:S.hem(p.out)}),...G.liked(r.cat)}}
// コーデに出して保存する。2回目からは同じ服を差しかえる
function put(r,ed){const p=r.p,c=r.cat,row=x=>G.ROWS.find(q=>q[1].includes(x))[0],nm='気になる'+G.CATS.find(x=>x[0]===c)[1],t='tmp-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),q=[...G.pend,...G.mine].find(i=>i.id===r.id),old=r.it&&{...r.it,...q};r.v++;
 const it={brand:'',size:'',memo:'',createdAt:Date.now(),...(old||{}),id:r.id,trial:true,cat:c,name:old&&!old.name.startsWith('気になる')?old.name:nm,shop:old&&!ed?old.shop:$('sh').value.trim(),price:old&&!ed?old.price:$('pr').value.trim(),...r.x,variants:[{name:'',color:r.color,front:t}]};
 if(!old||ed){const pl=G.plTake(r.id,r.tp);if(pl)it.place={...pl,...(old?.place?.name&&{name:old.place.name})};else delete it.place}
 r.it=it;G.TMP.set(t,p.url);const pick=G.pick;if(!old){pick[row(c)]=t}else if(!q&&live(r)||pick[row(old.cat)]===old.variants[0].front){pick[row(old.cat)]=r.was[row(old.cat)];pick[row(c)]=t}
 G.mine=G.mine.filter(i=>i.id!==r.id);G.pend=[...G.pend.filter(i=>i.id!==r.id),it];G.draw();uncard(r);if(live(r))ask(r);
 r.job=(r.job||Promise.resolve()).then(async()=>{if(r.it!==it||r.gone)return;const id0=r.img;delete p.id;await G.send(it,p,t);if(p.id){r.img=p.id;if(id0)await swap(id0,p.id)}if(live(r)&&!r.gone)ask(r)});if(!old)G.findShop(it,p)}
// 画像を差しかえたら、保存したコーデの中も新しい画像にする
async function swap(a,b){const[db,as]=await G.stores();for(const f of G.favs)for(const k of[...G.ROWS.map(r=>r[0]),'in','in2'])if(f[k]===a){const{id,...o}=f;await db.doc('outfits/'+id).set({...o,[k]:b})}as.delete(a).catch(()=>{})}
// 向き・種類・切り抜きのまちがいを、その場で直すボタン
async function ask(r){const bad=G.pend.some(i=>i.id===r.id)&&/まだ保存/.test(G.pmsg)?G.pmsg:'';for(const b of build().k.children)b.setAttribute('aria-pressed',b.dataset.c===r.cat);
 const say=n=>strip(bad||(r.set||r.sure&&r.ksure?'「気になる」に入れました'+(n?'・'+n:''):r.ksure===false?'上・下・靴がちがうときは、押すと直ります':'向きがちがうときは「回す」で直ります'),ui.k,ui.btn('回す',()=>spin(r)),ui.btn('直す',()=>edit(r)),ui.btn('消す',()=>gone(r)));
 say(r.near);if(!r.near&&r.tp){if(r.tp.run)await r.tp.run.catch(()=>{});const q=r.tp.place&&$('plOn').checked?await G.near(r.tp.place):'';if(q){r.near=q;if(live(r)&&!r.gone&&!bad)say(q)}}}
const quick=async f=>{ui.b.inert=true;await nap(20);try{f()}finally{ui.b.inert=false}};
function setKind(c){const r=cur;if(!r||c===r.cat)return;r.cat=c;r.set=true;quick(()=>{dress(r);put(r)})}
// 押すたびに、次に確からしい向きへ
function spin(r){quick(()=>{r.n=((r.n||0)+1)%4;r.ang=r.order[r.n];r.sure=true;r.p.full=null;if(!r.ang)r.p.cv=r.src.cv,r.p.m=r.src.m,G.compose(r.p,true);aim(r);put(r)})}
function edit(r){const p=r.p,q=[...G.pend,...G.mine].find(i=>i.id===r.id)||r.it;$('sh').value=q.shop||'';$('pr').value=q.price||'';$('shRow').hidden=!(q.shop||q.price);$('shOpen').hidden=!$('shRow').hidden;
 // 直している間は、うしろの仕上げで差しかえない。やめたら続きをする
 let done=false;r.v++;$('ed').addEventListener('close',()=>{if(!done&&!r.gone&&!r.fine)finish(r)},{once:true});G.openEd(p,'店の服を直す','これでOK',c=>{done=true;r.cat=c||r.cat;r.set=true;r.src={cv:p.cv,m:p.m};r.ang=0;r.order=[0,180,90,270];r.n=0;p.full=null;dress(r);put(r,true)},true,true);G.setCat(r.cat);$('ed').scrollTop=0}
async function gone(r){r.gone=true;const pick=G.pick;strip('消しました',ui.btn('元に戻す',()=>{r.gone=false;put(r)}),ui.btn('撮り直す',()=>$('try').click()));Object.assign(pick,r.was);G.pend=G.pend.filter(i=>i.id!==r.id);G.mine=G.mine.filter(i=>i.id!==r.id);G.draw();r.job=(r.job||Promise.resolve()).then(async()=>{if(!r.gone)return;const[db]=await G.stores();await db.doc('items/'+r.id).delete()}).catch(e=>console.warn(e))}
// 合わせた姿を見ている間に、服のまわりに寄ってもう一度見分ける。2回とも服だと言った所だけを残す
async function finish(r){const v=r.v,p=r.p,m=p.full.m,b=box(m),W=m.width,H=m.height,x=Math.max(0,b.x-b.w*.07|0),y=Math.max(0,b.y-b.h*.07|0),w=Math.min(W-x,b.w*1.14|0),h=Math.min(H-y,b.h*1.14|0),q={cv:mk(w,h),m:mk(w,h)};if(p.alpha||w<40||h<40)return;g2(q.cv).drawImage(p.cv,-x,-y);await nap(500);
 try{await G.aiCut(q,()=>{})}catch{return}if(r.v!==v||r.gone||r.off)return;r.fine=true;const o=mk(W,H),c=g2(o);c.drawImage(q.m,x,y);const M=copy(m);const e=g2(M);e.globalCompositeOperation='destination-in';e.drawImage(o,0,0);e.globalCompositeOperation='source-over';
 const t=box(M);if(t.n<b.n*.65||t.n>b.n*.997)return;const keep=p.m;p.full={of:keep,m:M};const c0=r.cat;try{dress(r);if(!r.set){const k=kind(p.out);r.ksure=k.sure&&k.cat!=='goods';if(k.cat!==r.cat&&r.ksure){r.cat=k.cat;dress(r)}}}catch{r.cat=c0;return}put(r)}

// 本体から道具を受け取る
function join(g){G=g;$('tfile').addEventListener('cancel',()=>wait=0);$('try').addEventListener('click',()=>wait=Date.now());$('keep').addEventListener('click',()=>cur&&!cur.gone&&end());$('mode').addEventListener('click',e=>{if(e.target.dataset.m==='rack'){clearTimeout(wm);end()}else warm()});$('fav').addEventListener('click',end);for(const k of['touchstart','touchend','pointerdown'])$('mix').addEventListener(k,()=>warm(),{passive:true});$('adb').addEventListener('click',()=>cur&&!cur.gone&&end())}
// コーデを開いたら、切り抜きの部品を先に用意しておく。店で電波が弱くても、家で一度開いてあれば動く
// スワイプと重なると動きがにぶるので、指が止まって3秒たってから
let wm=0,wd=false;function warm(){if(wd)return;clearTimeout(wm);wm=setTimeout(()=>{if(wd||navigator.onLine===false)return;wd=true;G.ai(null).catch(()=>{wd=false})},3000)}
// 撮っている間と切り抜いている間は、アプリを開き直さない
const busy=()=>!!cur&&!cur.gone||wait>Date.now()-6e5;
return{upright,kind,tilt,turn,tidy,join,go,busy,_read:read}})();
