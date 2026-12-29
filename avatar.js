// トルソーに着せて見る。服の写真は描き直さず、実寸のままトルソー(3Dで描き出した店の人台)に重ねる
(()=>{
const U=14; // 服の画像は 14px = 1cm
// えりの前の線を探す。左右から中央へ下がる曲線をたくさん当てて、服の中の境目にいちばん長く乗るものを選ぶ。見つからなければ null
function neck(m,s=1){const W=287,k=m.naturalWidth/W,u=U/k,H=Math.min(Math.round(m.naturalHeight/k),Math.round(26*u)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0,W,m.naturalHeight/k);const d=x.getImageData(0,0,W,H).data,L=new Float32Array(W*H),A=new Uint8Array(W*H);
 for(let i=0;i<W*H;i++){L[i]=70*Math.log(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11+14);A[i]=d[i*4+3]>200?1:0}
 const top=q=>{q=Math.round(q);if(q<0||q>=W)return H;for(let y=0;y<H;y++)if(A[y*W+q])return y;return H};const T=Array.from({length:W},(_,q)=>top(q));
 const at=(a,b)=>{a=Math.round(a);b=Math.round(b);if(a<1||b<1||a>W-2||b>H-2||!A[b*W+a])return-1;const i=b*W+a;return(L[i]*2+L[i-1]+L[i+1]+L[i-W]+L[i+W])/6};
 const edge=(a,b,nx,ny,g)=>{const p=at(a-nx*g,b-ny*g),q=at(a+nx*g,b+ny*g);return p<0||q<0?null:q-p}; // 外側(前身ごろ)-内側(えりの中)
 // フード付きは、いちばん上が真ん中までつながっていて幅が広い。えりぐりより広く深い線を探す
 const row=Math.min(...T)+Math.round(u/s);let a=W>>1,z=a;while(a>0&&A[row*W+a-1])a--;while(z<W-1&&A[row*W+z+1])z++;const hood=A[row*W+(W>>1)]&&z-a>22*u/s;
 let best=null;for(let cx=W/2-2;cx<=W/2+2;cx+=2)for(let w=(hood?12.4:5.4)*u/s;w<=(hood?18:12.4)*u/s;w+=.5*u){const yt=Math.min(T[Math.round(cx-w)]??H,T[Math.round(cx+w)]??H);if(yt>H*.5)continue;
  for(let yb=yt+3*u;yb<Math.min(H-4,(hood?20:26)*u/s);yb+=.35*u)for(const p of[1.15,1.35,1.6,2,2.6,3.5,4.6]){let n=0,e=0,g=0;for(let t=-.94;t<=.95;t+=.09){const X=cx+w*t,D=yb-yt,Y=yb-D*Math.abs(t)**p,sl=-D*p*Math.abs(t)**(p-1)*Math.sign(t)/w,l=Math.hypot(sl,1),v=edge(X,Y,-sl/l,1/l,2);n++;if(v===null)continue;e+=Math.min(1,Math.abs(v)/9);g+=Math.max(-1,Math.min(1,v/9))}
   const f=e/n*.5+Math.abs(g)/n*.3+(g>0?g/n*.2:0)+.3*w/(18*u/s)+(hood?.035*(yb-yt)*s/u:0);if(!best||f>best.f)best={f,cx,w,yb,yt,p}}}
 if(!best||best.f<.5)return best?{...best,hood,pts:null}:null;
 // 選んだ曲線から±0.6cmの中で、境目にぴったり合わせる(となりの点と大きくずれないように)
 const b=best,N=41,R=Math.round(.6*u),P=[];for(let i=0;i<N;i++){const t=-1+2*i/(N-1),D=b.yb-b.yt,sl=t?-D*b.p*Math.abs(t)**(b.p-1)*Math.sign(t)/b.w:0,l=Math.hypot(sl,1);P.push([b.cx+b.w*t,b.yb-D*Math.abs(t)**b.p,-sl/l,1/l])}
 const M=2*R+1,S=[],B=[];P.forEach(([X,Y,nx,ny],i)=>{S[i]=[];B[i]=[];for(let j=0;j<M;j++){const o=j-R,v=edge(X+nx*o,Y+ny*o,nx,ny,1.5),g=(v===null?0:Math.min(14,Math.abs(v)))-Math.abs(o)*.25;let q=-1e9,z=0;if(!i)q=0;else for(let h=Math.max(0,j-1);h<=Math.min(M-1,j+1);h++){const r=S[i-1][h]-Math.abs(h-j)*2;if(r>q){q=r;z=h}}S[i][j]=q+g;B[i][j]=z}});
 let j=S[N-1].indexOf(Math.max(...S[N-1]));const O=[];for(let i=N-1;i>=0;i--){O[i]=j-R;j=B[i][j]}
 const pts=P.map(([X,Y,nx,ny],i)=>{let o=0,q=0;for(let h=-6;h<=6;h++){const e=O[i+h];if(e!==undefined){const z=Math.exp(-h*h/14);o+=e*z;q+=z}}o/=q;return[(X+nx*o)*k,(Y+ny*o)*k]});return{hood,f:b.f,w:b.w*k,yb:b.yb*k,yt:b.yt*k,p:b.p,cx:b.cx*k,pts}}

// 写真の中で服がある範囲(上端・下端)と、えりの線。1枚につき1回だけ調べる
const memo=new Map();function about(m,cat,s){const key=m.src+cat+s.toFixed(3);let r=memo.get(key);if(r)return r;const W=164,H=Math.max(1,Math.round(W*m.naturalHeight/m.naturalWidth)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0,W,H);const d=x.getImageData(0,0,W,H).data,k=m.naturalWidth/W,lit=(()=>{let n=0,t=0;for(let i=0;i<d.length;i+=16)if(d[i+3]>200){n++;t+=d[i]*.3+d[i+1]*.59+d[i+2]*.11}return n?t/n/255:.5})(),on=y=>{let n=0;for(let i=0;i<W;i++)n+=d[(y*W+i)*4+3]>128;return n>2};let a=0,b=H-1;while(a<b&&!on(a))a++;while(b>a&&!on(b))b--;
 let l=W,z=0;for(let i=0;i<W*H;i++)if(d[i*4+3]>128){l=Math.min(l,i%W);z=Math.max(z,i%W)}
 r={lit,l:l*k,r:(z+1)*k,top:a*k,bot:(b+1)*k,n:cat==='up'?neck(m,s):null};memo.set(key,r);return r}
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
// 高さは床からのcm。NB = 首のつけ根、WZ = 腰
const NB=149,WZ=105,TW=90,TH=180,T0=10,VIEW=166;let stand=null;
const load=()=>stand||=new Promise((ok,no)=>{const m=new Image;m.onload=()=>m.decode().catch(()=>{}).then(()=>ok(m));m.onerror=()=>{stand=null;no(Error('img'))};m.src='img/avatar-torso.webp'});
// p = 1cmが何ドットか、fy = 床の高さ(ドット)
function paint(c,g,T,L,F,p,fy){const w=c.width,h=c.height,cx=w/2,g_=(x,f)=>{x.save();f();x.restore()};
 const put=(x,G,y)=>{const{m,cm,b}=G,H=cm*m.naturalHeight/m.naturalWidth;x.imageSmoothingQuality='high';x.drawImage(m,cx-cm*p/2,y,cm*p,H*p)};
 // 影だけを落とす。絵そのものは画面の外に描く。Safariはfilterが使えないので影の機能を使う
 const cast=(x,im,dy,bl,a,op)=>g_(x,()=>{x.globalCompositeOperation=op;x.shadowColor=`rgba(12,9,6,${a})`;x.shadowBlur=bl*p*2;x.shadowOffsetX=w*2;x.shadowOffsetY=dy*p;x.drawImage(im,-w*2,0)});
 const layer=(G,y)=>{const[k,x]=cv(w,h);put(x,G,y);if(G.b<1)g_(x,()=>{x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(0,0,0,${1-G.b})`;x.fillRect(0,0,w,h)});if(G.b>1)g_(x,()=>{const[q,z]=cv(w,h);z.drawImage(k,0,0);x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,G.b-1);x.drawImage(q,0,0)});return k};
 const st=x=>{x.imageSmoothingQuality='high';x.drawImage(c.av,cx-TW*p/2,fy-(TH-T0)*p,TW*p,TH*p)};
 const wall=k=>cast(g,k,5,6,.13,'destination-over');g.clearRect(0,0,w,h);st(g);
 // 靴は店のように、台の横の床に置く
 if(F){const q=Math.min(F.cm/F.m.naturalWidth,30/(F.a.r-F.a.l)),[k,x]=cv(w,h);x.imageSmoothingQuality='high';x.drawImage(F.m,cx+(34-(F.a.l+F.a.r)/2*q)*p,fy+(3-F.a.bot*q)*p,F.m.naturalWidth*q*p,F.m.naturalHeight*q*p);cast(g,k,.5,.9,.4,'destination-over');g.drawImage(k,0,0)}
 if(L){const q=L.cm/L.m.naturalWidth,len=(L.a.bot-L.a.top)*q,y=fy-Math.max(WZ,len+2.5)*p-L.a.top*q*p,k=layer(L,y);cast(g,k,.7,1.1,.34,'source-atop');g.drawImage(k,0,0);wall(k)}
 // shut = 上まで閉めたフード(線の底が平ら)。フードが首を囲んで立つので、ジッパーの上端を首のつけ根より上に置く。フードの先が画面から出ない所まで
 if(T){const q=T.cm/T.m.naturalWidth,n=T.a.n,shut=n?.hood&&n.p>2.5,an=shut?Math.min((n.yb-U)*q+1,VIEW-NB-1.5+T.a.top*q):n?.hood?n.yb*q-4:T.a.top*q+(n?.p<1.3?2.4:1.6),y=fy-(NB+an)*p,k=layer(T,y);cast(g,k,1.2,1.3,.5,'source-atop');g.drawImage(k,0,0);wall(k);
  if(n?.pts){// 閉めたフードで見つかる線は、縁の下のぬい目。首が見えるのはその1cm上、ジッパーへ向かって下がる縁の内側だけ
   const N=shut?Array.from({length:41},(_,i)=>{const t=i/20-1;return[n.cx+n.w*t,n.yb-U-1.2*(n.yb-n.yt)*Math.abs(t)**1.85]}):n.pts,P=N.map(([a,b])=>[cx-T.cm*p/2+a*q*p,y+b*q*p]),A=P[0],Z=P.at(-1),hole=x=>{x.beginPath();x.moveTo(A[0],0);for(const[a,b]of P)x.lineTo(a,b);x.lineTo(Z[0],0);x.closePath()};
   // えりの中に見える首
   const[nk,x]=cv(w,h);g_(x,()=>{hole(x);x.clip();x.beginPath();x.rect(0,0,w,fy-120*p);x.clip();st(x)});
   const[fr,z]=cv(w,h);z.drawImage(k,0,0);g_(z,()=>{z.globalCompositeOperation='destination-out';hole(z);z.fill()});
   // 首が、えりの内側に落とす影
   const[sh,e]=cv(w,h);cast(e,nk,.3,.6,.42,'source-over');cast(e,nk,1.2,2.6,.5,'source-over');g_(e,()=>{e.globalCompositeOperation='destination-in';e.drawImage(k,0,0)});g_(e,()=>{e.globalCompositeOperation='destination-in';hole(e);e.fill()});g.drawImage(sh,0,0);
   // 前のえりが、首に落とす影。フードの中は少し暗い
   const v=1-T.a.lit*.75;cast(x,fr,-.1,.6,.3+.35*v,'source-atop');cast(x,fr,0,2.6,.15+.3*v,'source-atop');if(shut)cast(x,fr,-.4,1.6,.5,'source-atop');if(n.hood)cast(x,k,0,2,.04+.2*v,'source-atop');g.drawImage(nk,0,0)}}}

// 画面。コーデ画面の「並べて見る」はそのまま残し、押したときだけ、同じ場所にトルソーを出す。服の選び方・保存は同じものを使う
const $=i=>document.getElementById(i),app=$('app');document.head.append(Object.assign(document.createElement('style'),{textContent:`
#avBtn{display:none;font-size:13px;letter-spacing:.06em;text-decoration:underline;text-underline-offset:7px;text-decoration-thickness:1px;padding:0 12px;white-space:nowrap}.mix #avBtn:not([hidden]){display:block}.mix:has(#mc.mi) #avBtn{display:none!important}
#avBox{position:absolute;inset:0;pointer-events:none;display:none}.mix.avOn #avBox{display:block}#avBox canvas{position:absolute;left:0;top:0;opacity:0;transition:opacity .2s}#avBox canvas.in{opacity:1}#avBox canvas.out{transition-delay:.1s}
.avOn .vw{opacity:0}.avOn #adb{display:none}.mix.avOn #mc:has(#ms:not(:empty)){bottom:2px}.mix.avOn #mc>#ms{line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mix.avOn #mc:has(#ms:not(:empty))>div:not(#hit){margin-top:3px}`}));
const btn=Object.assign(document.createElement('button'),{id:'avBtn',textContent:'トルソーに着せる',hidden:true}),box=Object.assign(document.createElement('div'),{id:'avBox'});box.setAttribute('aria-hidden','true');$('try').after(btn);$('mix').before(box);
let on=false,vis=false,last='',R=null,size=null,q=0;
const piece=k=>{const r=R?.[k];if(!r?.u)return null;const m=r.u.children[r.i]?.firstChild,it=r.e[r.i].it;if(!m?.naturalWidth)return m?'wait':null;const f=it.fit||{},s=f.s>.3&&f.s<3?f.s:1,cm=88.4*size(m,it).k*Math.min(1,{up:1,low:1.12,foot:.51}[k]*m.naturalWidth/m.naturalHeight)*s;return{m,cm,b:f.b>.3?f.b:1,s}};
function show(){cancelAnimationFrame(q);q=requestAnimationFrame(async()=>{if(!vis||!app.classList.contains('mix'))return;let av;try{av=await load()}catch{off();$('ms').textContent='トルソーを読み込めませんでした。もう一度押してください。';return}
 const T=piece('up'),L=piece('low'),F=piece('foot');if([T,L,F].includes('wait'))return;const S=$('stage').getBoundingClientRect(),d=Math.min(3,devicePixelRatio||1),w=Math.round(S.width*d),h=Math.round(app.getBoundingClientRect().bottom-S.top)*d|0,fl=(app.getBoundingClientRect().bottom-parseFloat(getComputedStyle(app,'::after').height)-S.top+13)*d,p=Math.min((fl-4*d)/VIEW,w*.97/92),key=[T,L,F].flatMap(x=>x?[x.m.src,x.cm,x.b]:[0]).concat(w,h,p).join();if(!vis||key===last)return;last=key;
 const u=T?T.cm/T.m.naturalWidth*U:1;if(T)T.a=about(T.m,'up',u);if(L)L.a=about(L.m,'low',1);if(F)F.a=about(F.m,'foot',1);const c=document.createElement('canvas');c.width=w;c.height=h;c.style.width=w/d+'px';c.style.height=h/d+'px';c.av=av;paint(c,c.getContext('2d'),T,L,F,p,fl);
 for(const o of box.children){o.className='out';setTimeout(()=>{o.width=o.height=0;o.remove()},340)}box.append(c);c.offsetWidth;c.className='in'})}
// 仕上げた写真(実寸cmが分かる)の服だけを着せる。自分や店で撮ったままの写真(raw)は、ハンガーやゆがみが目立って着たように見えないので、今までの並べる画面で見せる
const fine=()=>['up','low'].every(k=>{const r=R?.[k];if(!r?.u)return true;const it=r.e[r.i].it;return it.cm>0&&!it.raw||it.sample});
function set(){vis=on&&fine()&&!!(R?.up?.u||R?.low?.u);app.classList.toggle('avOn',vis);btn.hidden=!(R?.up?.u||R?.low?.u)||!fine();btn.textContent=on?'並べて見る':'トルソーに着せる';if(vis)show();else{last='';box.replaceChildren()}}
const off=()=>{on=false;set()};btn.onclick=()=>{on=!on;set()};
new ResizeObserver(()=>vis&&show()).observe($('stage'));
// 本体のwear()から、選んだ服が変わるたびに呼ばれる
window.AVATAR={neck,off:()=>on&&off(),wear(rows,sz){R=rows;size=sz;set()}};
})();
