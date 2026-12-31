// 仕上げ済みの商品写真(無地の背景)から、棚に掛ける前・後ろ・横の画像を作る。1cm = 14px、横幅 82cm = 1148px
self.STUDIO=(()=>{
const CM=14,W=1148,CX=574;
const canv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},g2=c=>c.getContext('2d',{willReadFrequently:true});
const clip=(v,a,b)=>v<a?a:v>b?b:v,lerp=(x,X,Y)=>{if(x<=X[0])return Y[0];for(let i=1;i<X.length;i++)if(x<=X[i])return Y[i-1]+(Y[i]-Y[i-1])*(x-X[i-1])/(X[i]-X[i-1]||1);return Y.at(-1)};
// 1列の数字をなめらかにする
function sm(v,s){const r=Math.ceil(s*3),k=[],n=v.length,o=new Float32Array(n);let t=0;for(let i=-r;i<=r;i++){const e=Math.exp(-i*i/2/s/s);k.push(e);t+=e}for(let i=0;i<n;i++){let a=0;for(let j=-r;j<=r;j++)a+=v[clip(i+j,0,n-1)]*k[j+r];o[i]=a/t}return o}
// 面をぼかす(箱ぼかし3回でガウスぼかしに近づける)
function blur(a,w,h,s){const r=Math.max(1,Math.round(s*1.0)),t=new Float32Array(w*h);let A=a;for(let k=0;k<3;k++){const o=new Float32Array(w*h),d=2*r+1;for(let y=0;y<h;y++){let q=0;const b=y*w;for(let x=-r;x<=r;x++)q+=A[b+clip(x,0,w-1)];for(let x=0;x<w;x++){t[b+x]=q/d;q+=A[b+Math.min(w-1,x+r+1)]-A[b+Math.max(0,x-r)]}}
 for(let x=0;x<w;x++){let q=0;for(let y=-r;y<=r;y++)q+=t[clip(y,0,h-1)*w+x];for(let y=0;y<h;y++){o[y*w+x]=q/d;q+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}A=o}return A}
const minf=(a,w,h)=>{const o=new Float32Array(a);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let m=a[i];if(x)m=Math.min(m,a[i-1]);if(x<w-1)m=Math.min(m,a[i+1]);if(y)m=Math.min(m,a[i-w]);if(y<h-1)m=Math.min(m,a[i+w]);o[i]=m}return o};
const put=(p,A)=>{const w=p.cv.width,h=p.cv.height,i=new ImageData(w,h);for(let j=0;j<w*h;j++)i.data[j*4+3]=A[j]*255;const x=g2(p.m);x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);x.putImageData(i,0,0)};
const get=c=>g2(c).getImageData(0,0,c.width,c.height).data;
// 背景が無地なら、端から背景と影だけをたどって消す。無地でなければ null、色が近くて危ないときは weak
function plain(p,guard){const w=p.cv.width,h=p.cv.height,N=w*h,d=get(p.cv),E=[];for(let x=0;x<w;x+=2)E.push(x,(h-1)*w+x);for(let y=0;y<h;y+=2)E.push(y*w,y*w+w-1);
 const med=c=>E.map(i=>d[i*4+c]).sort((a,b)=>a-b)[E.length>>1],m=[med(0),med(1),med(2)],lm=(m[0]+m[1]+m[2])/3;if(lm<50)return null;const far=i=>Math.max(Math.abs(d[i*4]-m[0]),Math.abs(d[i*4+1]-m[1]),Math.abs(d[i*4+2]-m[2]));if(E.filter(i=>far(i)>16).length>E.length*.06)return null;
 const L=new Float32Array(N);for(let i=0;i<N;i++)L[i]=(d[i*4]+d[i*4+1]+d[i*4+2])/3;const ok=i=>{const s=L[i]/lm;return s>.62&&s<1.1&&Math.abs(d[i*4]/m[0]-s)<.04&&Math.abs(d[i*4+1]/m[1]-s)<.04&&Math.abs(d[i*4+2]/m[2]-s)<.04};
 const bg=new Uint8Array(N),q=new Int32Array(N);let a=0,b=0;const run=()=>{while(a<b){const i=q[a++],x=i%w;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<N&&!bg[j]&&Math.abs(L[i]-L[j])<6.5&&ok(j)&&!guard?.[j]){bg[j]=1;q[b++]=j}}};
 for(const i of E)if(!bg[i]&&ok(i)){bg[i]=1;q[b++]=i}run();
 // 袖と胴のあいだなど、囲まれた背景
 const seen=new Uint8Array(N),st=new Int32Array(N);for(let i=0;i<N;i++){if(bg[i]||seen[i]||far(i)>9||guard?.[i])continue;let n=0,e=1;st[0]=i;seen[i]=1;for(;n<e;n++){const j=st[n],x=j%w;for(const k of[x?j-1:-1,x<w-1?j+1:-1,j-w,j+w])if(k>=0&&k<N&&!bg[k]&&!seen[k]&&far(k)<=9&&!guard?.[k]){seen[k]=1;st[e++]=k}}if(e>N*.0006){a=b=0;for(let k=0;k<e;k++){bg[st[k]]=1;q[b++]=st[k]}run()}}
 let n=0,s=0;const A=new Float32Array(N);for(let i=0;i<N;i++)if(!bg[i]){A[i]=1;n++;s+=far(i)}if(n<N*.02||n>N*.93)return null;
 const e=blur(minf(A,w,h),w,h,2);for(let i=0;i<N;i++)e[i]=clip((e[i]-.36)/.26,0,1);return{A:e,weak:s/n<70}}
// 服のかたまり。前と後ろが横に並んだ1枚なら2つに分ける
function split(p){const w=p.cv.width,h=p.cv.height,k=Math.max(1,Math.round(w/360)),sw=Math.floor(w/k),sh=Math.floor(h/k),d=get(p.m),id=new Int32Array(sw*sh),B=[];
 for(let i=0;i<sw*sh;i++){const on=j=>d[(((j/sw|0)*k)*w+(j%sw)*k)*4+3]>128;if(id[i]||!on(i))continue;const n=B.length+1,b={n,z:0,x0:1e9,x1:0,y0:1e9,y1:0},s=[i];id[i]=n;while(s.length){const j=s.pop(),x=j%sw,y=j/sw|0;b.z++;b.x0=Math.min(b.x0,x);b.x1=Math.max(b.x1,x);b.y0=Math.min(b.y0,y);b.y1=Math.max(b.y1,y);for(const e of[x?j-1:-1,x<sw-1?j+1:-1,j-sw,j+sw])if(e>=0&&e<sw*sh&&!id[e]&&on(e)){id[e]=n;s.push(e)}}B.push(b)}
 B.sort((a,b)=>b.z-a.z);const[a,b]=B;if(!a||!b||b.z<a.z*.55||(a.y1-a.y0)<(a.x1-a.x0)*.75)return[p];const[l,r]=a.x0<b.x0?[a,b]:[b,a];if(r.x0<l.x1-(l.x1-l.x0)*.05)return[p];
 const cut=Math.round((l.x1+r.x0)/2*k),part=(x,n)=>{const f=(c)=>{const o=canv(n,h);g2(o).drawImage(c,-x,0);return o};return{...p,cv:f(p.cv),m:f(p.m)}};return[part(0,cut),part(cut,w-cut)]}
// 切り抜いた服。ふちに残った背景の色は、内側の服の色に置き換える
function clean(p){const w=p.cv.width,h=p.cv.height,N=w*h,d=get(p.cv),md=get(p.m),a=new Float32Array(N);for(let i=0;i<N;i++)a[i]=md[i*4+3]/255;let c=Float32Array.from(a,v=>v>.97?1:0);c=minf(minf(c,w,h),w,h);const cb=blur(c,w,h,3),o=new ImageData(w,h),near=[];for(let i=0;i<N;i++){o.data[i*4+3]=a[i]*255;if(a[i]>0&&!c[i])near.push(i);else for(let k=0;k<3;k++)o.data[i*4+k]=d[i*4+k]}
 for(let k=0;k<3;k++){const f=new Float32Array(N);for(let i=0;i<N;i++)f[i]=d[i*4+k]*c[i];const g=blur(f,w,h,3);for(const i of near)o.data[i*4+k]=cb[i]>.02?g[i]/cb[i]:d[i*4+k]}
 let x0=w,x1=0,y0=h,y1=0,r=0,g=0,b=0,n=0;for(let i=0;i<N;i++)if(a[i]>.35){const x=i%w,y=i/w|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(i%7===0){r+=d[i*4];g+=d[i*4+1];b+=d[i*4+2];n++}}if(!n)throw Error('empty');
 const t=canv(w,h);g2(t).putImageData(o,0,0);const u=canv(x1-x0+1,y1-y0+1);g2(u).drawImage(t,-x0,-y0);return{c:u,color:'#'+[r,g,b].map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join('')}}
const hemRow=c=>{const w=c.width,h=c.height,d=get(c),m=w/2|0,r=Math.max(2,w*.03|0);for(let y=h-1;y>0;y--){let n=0;for(let x=m-r;x<=m+r;x++)n+=d[(y*w+x)*4+3]>128;if(n>r)return y+1}return h};
// 実寸に合わせて置く。トップスは裾まで、ボトムスは全体の丈が len cm
function place(c,len,low){const k=Math.min(len*CM/(low?c.height:hemRow(c)),1128/c.width),h=Math.round(c.height*k),w=Math.round(c.width*k);let s=c;while(s.width>w*2){const n=canv(s.width>>1,s.height>>1),x=g2(n);x.imageSmoothingQuality='high';x.drawImage(s,0,0,n.width,n.height);s=n}
 const o=canv(W,h+6),x=g2(o);x.imageSmoothingQuality='high';x.drawImage(s,CX-w/2,3,w,h);return o}
const premul=(c,h,flip)=>{const o=canv(W,h),x=g2(o);if(flip){x.translate(W,0);x.scale(-1,1)}x.drawImage(c,0,0);const d=x.getImageData(0,0,W,h).data,p=new Float32Array(W*h*4);for(let i=0;i<W*h;i++){const a=d[i*4+3]/255;p[i*4]=d[i*4]*a;p[i*4+1]=d[i*4+1]*a;p[i*4+2]=d[i*4+2]*a;p[i*4+3]=a}return p};
const S=[0,0,0,0];function samp(P,h,x,y){x=clip(x,0,W-1.01);y=clip(y,0,h-1.01);const a=x|0,b=y|0,u=x-a,v=y-b,i=(b*W+a)*4,j=i+W*4;for(let k=0;k<4;k++)S[k]=(P[i+k]*(1-u)+P[i+4+k]*u)*(1-v)+(P[j+k]*(1-u)+P[j+4+k]*u)*v;return S}
const firsts=(P,h,t,none)=>{const L=new Float32Array(h);for(let y=0;y<h;y++){let x=0;while(x<W&&P[(y*W+x)*4+3]<=t)x++;L[y]=x<W?x:none}return L};
function finish(out,h,n){const c=canv(W,h),i=new ImageData(2*n,h);for(let j=0;j<2*n*h;j++){const a=out[j*4+3];if(a>.004){for(let k=0;k<3;k++)i.data[j*4+k]=out[j*4+k]/a;i.data[j*4+3]=a*255}}g2(c).putImageData(i,CX-n,0);return c}
// 袖を見つける。外側の輪郭を肩先から袖口までたどり、袖の幅を袖口から上へ測る。袖のない服は null
function sleeve(P,h){const al=(x,y)=>x>=0&&x<W&&y>=0&&y<h&&P[((y|0)*W+(x|0))*4+3]>.4;let hem=h-1;while(hem>0&&!al(CX,hem))hem--;
 // 体の横の端: 中央から外へ進み、袖とのすき間に当たった所
 const e=[];for(let y=h*.2|0;y<hem-6;y+=2){let x=CX;while(x>0&&al(x,y))x--;let k=x;while(k>0&&!al(k,y))k--;if(k>4&&x-k>3&&CX-x>13*CM&&CX-x<38*CM)e.push(x)}
 // 袖のほうが短い服は、袖の下に見えている体の端も使う
 const Lr=firsts(P,h,.4,-1);let top=Lr.findIndex(v=>v>=0),bot=h-1;while(bot>0&&Lr[bot]<0)bot--; if(!e.length)for(let y=hem+CM*.6|0;y<Math.min(h,hem+CM*4);y+=2){let k=CX;while(k>0&&!al(k,y))k--;if(CX-k>13*CM&&CX-k<38*CM)e.push(k)}
 if(!e.length)return{hem,xb:null,L:Lr};
 const L=sm(Lr.map((v,y)=>v<0?Lr[y<top?top:bot]:v),4),ea=[...e].sort((a,b)=>a-b),xb=ea[ea.length>>1];
 // 袖口の外側の角: いちばん外に出た所から、向きが大きく変わるまで下る
 let m=top;for(let y=top;y<=bot;y++)if(L[y]<L[m]-.5)m=y;const dir=(a,b)=>Math.atan2(b-a,L[a]-L[b]);const y9=Math.min(top+3*CM,m),A0=dir(y9+Math.round((m-y9)*.45),m);let E=m;while(E+10<bot){const a=dir(E,E+10);if(Math.abs(a-A0)>.85||L[E+10]-L[E]>14)break;E+=2}
 // 肩先: 首の横と袖口を結ぶ線から、いちばん外に張り出した点
 const nx=L[top+4],vx=L[E]-nx,vy=E-top-4,vl=Math.hypot(vx,vy);let tip=top+4,bd=0;for(let y=top+4;y<E;y++){const d=((nx-L[y])*vy+(y-top-4)*vx)/vl;if(d>bd){bd=d;tip=y}}
 // 肩先から袖口へ、1pxごとの点と向き
 const pt=[];{let x=L[tip],y=tip,s=0;for(let k=tip+1;k<=E;k++){const dx=L[k]-L[k-1],d=Math.hypot(dx,1);for(;s<=d;s++)pt.push([L[k-1]+dx*s/d,k-1+s/d]);s-=d}}
 if(pt.length<6*CM)return{hem,xb:null,L};const n=pt.length,px=sm(pt.map(p=>p[0]),6),py=sm(pt.map(p=>p[1]),6);let a=sm(pt.map((_,i)=>{const p=Math.max(0,i-14),q=Math.min(n-1,i+14);return Math.atan2(py[q]-py[p],px[q]-px[p])}),2.6*CM);
 // 袖口の先まで少し延ばす
 const ex=5*CM,ae=a[Math.max(0,n-1-Math.round(1.5*CM))],X=[...px],Y=[...py],T=[...a];for(let i=n-Math.round(1.5*CM);i<n;i++)T[i]=ae;for(let i=1;i<=ex;i++){X.push(px[n-1]+Math.cos(ae)*i);Y.push(py[n-1]+Math.sin(ae)*i);T.push(ae)}
 const run=i=>{const ux=Math.sin(T[i]),uy=-Math.cos(T[i]);let k=4;while(k<34*CM&&al(X[i]+ux*k,Y[i]+uy*k))k++;return k};
 // 袖口から上へ幅を測り、急に広がったらそこで体とつながったとみなす
 const w=new Float32Array(X.length),i0=Math.max(0,n-1-Math.round(1.8*CM));let c=run(i0),j=i0;const ref=[];for(;j>=0;j--){const r=run(j);ref.push(r);if(r>c*1.22+6&&r>c+10)break;if(r>21*CM)break;c=c*.8+r*.2;w[j]=r}
 const jb=Math.max(0,j+1),w1=Math.min(j+1<i0?c:9*CM,20*CM),j1=Math.max(0,j+1+4),wt=clip(w1*1.08,11*CM,21*CM);for(let i=0;i<=j1;i++)w[i]=w1+(wt-w1)*(j1?1-i/j1:0);for(let i=i0+1;i<w.length;i++)w[i]=w[i0];
 // 袖の終わり: 幅の半分より多くが服でなくなる所
 let end=X.length-1;for(let i=i0;i<X.length;i++){let q=0;for(let k=1;k<10;k++)q+=al(X[i]+Math.sin(T[i])*w[i]*k/10,Y[i]-Math.cos(T[i])*w[i]*k/10);if(q<5){end=i;break}}
 return{hem,xb,L,tip,jb,X,Y,T,w:sm(w,8),end,top}}
// 透けた所に当たったら、まわりの服の色を拾う
const N4=[0,0,0,0];function near(P,h,x,y){for(let r=4;r<90;r*=1.5){let b=.9,f=0;for(let k=0;k<8;k++){const q=samp(P,h,x+Math.cos(k*.785)*r,y+Math.sin(k*.785)*r);if(q[3]>b){b=q[3];N4.splice(0,4,...q);f=1}}if(f)return N4}const q=samp(P,h,x,y);N4.splice(0,4,...q);return N4}
// ---- えりの線(トルソーに着せる画面 avatar.js でも使う) ----
const U=CM;
const inner=(all,b,u)=>{let r=b;for(const a of all){const d=b.yb-a.yb,v=b.w-a.w;if(d>.9*u&&d<3.6*u&&v>=0&&v<3.2*u&&Math.abs(a.cx-b.cx)<u&&a.e>.78&&a.f>b.f-.16&&(r===b||a.f>r.f))r=a}return r};
// 後ろえりの上のふちも、同じ形の線に見える。もっと深い所に、間があいて別のはっきりした線があれば、そちらが前のえり
const front=(all,b,u)=>{const D=[];for(const a of all){const q=(a.yb-a.yt)/u|0;if(!D[q]||a.f>D[q].f)D[q]=a}let r=b;if(b.yb-b.yt>3.7*u)return b;for(let q=((b.yb-b.yt)/u|0)+3;q<Math.min(12,D.length);q++){const a=D[q];if(!a||a.e<.7||a.f<.75||a.lo<.35||r!==b&&a.f<=r.f)continue;let v=9;for(let i=((b.yb-b.yt)/u|0)+1;i<q;i++)v=Math.min(v,D[i]?.f??0);if(v<a.f-.15)r=a}return r};
// えりの前の線を探す。左右から中央へ下がる曲線をたくさん当てて、服の中の境目にいちばん長く乗るものを選ぶ。見つからなければ null
function neck(m,s=1,raw,hp,crew){const W=287,mw=m.naturalWidth||m.width,mh=m.naturalHeight||m.height,k=mw/W,u=U/k,H=Math.min(Math.round(mh/k),Math.round(26*u)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0,W,mh/k);const d=x.getImageData(0,0,W,H).data,L=new Float32Array(W*H),A=new Uint8Array(W*H);
 for(let i=0;i<W*H;i++){L[i]=70*Math.log(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11+14);A[i]=d[i*4+3]>200?1:0}
 const top=q=>{q=Math.round(q);if(q<0||q>=W)return H;for(let y=0;y<H;y++)if(A[y*W+q])return y;return H};const T=Array.from({length:W},(_,q)=>top(q));
 const at=(a,b)=>{a=Math.round(a);b=Math.round(b);if(a<1||b<1||a>W-2||b>H-2||!A[b*W+a])return-1;const i=b*W+a;return(L[i]*2+L[i-1]+L[i+1]+L[i-W]+L[i+W])/6};
 const edge=(a,b,nx,ny,g)=>{const p=at(a-nx*g,b-ny*g),q=at(a+nx*g,b+ny*g);return q>=0&&p<0&&raw?14:p<0||q<0?null:q-p}; // 外側(前身ごろ)-内側(えりの中)
 // 白い服の白いえりのように、線がうすい写真もある。布のしわやざらつきの強さを測り、それよりはっきりしていれば線とみなす
 let K=hp?4:9;if(raw){const g=[];for(let y=Math.round(12*u);y<H-3;y+=2)for(let x=Math.round(W/2-13*u);x<W/2+13*u;x+=2){const v=edge(x,y,0,1,2);if(v!==null)g.push(Math.abs(v))}g.sort((a,b)=>a-b);K=Math.max(1.6,Math.min(9,(g[g.length*.75|0]||0)*2.2))}
 // フード付きは、いちばん上が真ん中までつながっていて幅が広い。えりぐりより広く深い線を探す
 const row=Math.min(...T)+Math.round(u/s);let a=W>>1,z=a;while(a>0&&A[row*W+a-1])a--;while(z<W-1&&A[row*W+z+1])z++;const hood=!crew&&A[row*W+(W>>1)]&&z-a>22*u/s;
 const C=raw?1.5*u:2,all=[];let best=null;for(let cx=W/2-C;cx<=W/2+C;cx+=raw?.5*u:2)for(let w=(hood?12.4:crew?6.6:5.4)*u/s;w<=(hood?18:crew?10.4:12.4)*u/s;w+=.5*u){const yt=Math.min(T[Math.round(cx-w)]??H,T[Math.round(cx+w)]??H);if(yt>H*.5)continue;
  for(let yb=hp?hp/k-2*u:yt+(crew?4.4:3)*u;yb<(hp?hp/k+.4*u:crew?Math.min(H-4,yt+12*u/s):Math.min(H-4,(hood?20:26)*u/s));yb+=.35*u)for(const p of hp?[1.15,1.3,1.5,1.7,1.9,2.1]:[1.15,1.35,1.6,2,2.6,3.5,4.6]){let n=0,e=0,g=0;const G=[0,0,0,0];for(let t=-.94;t<=.95;t+=.09){const X=cx+w*t,D=yb-yt,Y=yb-D*Math.abs(t)**p,sl=-D*p*Math.abs(t)**(p-1)*Math.sign(t)/w,l=Math.hypot(sl,1),v=edge(X,Y,-sl/l,1/l,2);n++;if(v===null)continue;const z=Math.min(1,Math.abs(v)/K);e+=z;G[Math.min(3,(t+1)*2|0)]+=z;g+=Math.max(-1,Math.min(1,v/K))}
   const f=e/n*.5+Math.abs(g)/n*.3+(g>0?g/n*.2:0)+(hp?0:.3*w/(18*u/s)+(hood?.035*(yb-yt)*s/u:0));if(raw&&e/n>.6)all.push({f,e:e/n,lo:Math.min(...G)/(n/4),cx,w,yb,yt,p});if(!best||f>best.f)best={f,e:e/n,cx,w,yb,yt,p}}}
 if(raw&&best&&!hood)best=inner(all,front(all,best,u),u);
 if(!best||best.f<(hp?.35:.5))return best?{...best,hood,pts:null}:null;
 // 選んだ曲線から±0.6cmの中で、境目にぴったり合わせる(となりの点と大きくずれないように)
 const b=best,N=41,R=Math.round((raw?.95:.6)*u),P=[];for(let i=0;i<N;i++){const t=-1+2*i/(N-1),D=b.yb-b.yt,sl=t?-D*b.p*Math.abs(t)**(b.p-1)*Math.sign(t)/b.w:0,l=Math.hypot(sl,1);P.push([b.cx+b.w*t,b.yb-D*Math.abs(t)**b.p,-sl/l,1/l])}
 const M=2*R+1,S=[],B=[];P.forEach(([X,Y,nx,ny],i)=>{S[i]=[];B[i]=[];for(let j=0;j<M;j++){const o=j-R,v=edge(X+nx*o,Y+ny*o,nx,ny,1.5),g=(v===null?0:Math.min(14,Math.abs(v)))-Math.abs(o)*.25;let q=-1e9,z=0;if(!i)q=0;else for(let h=Math.max(0,j-1);h<=Math.min(M-1,j+1);h++){const r=S[i-1][h]-Math.abs(h-j)*2;if(r>q){q=r;z=h}}S[i][j]=q+g;B[i][j]=z}});
 let j=S[N-1].indexOf(Math.max(...S[N-1]));const O=[];for(let i=N-1;i>=0;i--){O[i]=j-R;j=B[i][j]}
 let sure=0;const part=[0,0,0,0];const pts=P.map(([X,Y,nx,ny],i)=>{let o=0,q=0;for(let h=-6;h<=6;h++){const e=O[i+h];if(e!==undefined){const z=Math.exp(-h*h/14);o+=e*z;q+=z}}o/=q;const v=edge(X+nx*o,Y+ny*o,nx,ny,1.5);if(i>1&&i<N-2){const z=v===null?0:Math.min(1,Math.abs(v)/K);sure+=z;part[Math.min(3,(i-2)*4/(N-4)|0)]+=z/((N-4)/4)}return[(X+nx*o)*k,(Y+ny*o)*k]});return{hood,sure:sure/(N-4),lo:Math.min(...part),f:b.f,e:b.e,K,w:b.w*k,yb:b.yb*k,yt:b.yt*k,p:b.p,cx:b.cx*k,pts}}
// ---- 横向き ----
// ラックに掛けた服を斜め横から見た絵。正面と背中の写真を、つるした服の立体に写す。柄やしわは写真のままで、描き足さない
// トップス(62度から): 正面の写真と背中の写真を、それぞれ横の線からの遠さで丸くふくらませ、横の線でつなぐ。わきから下は、袖が1本の筒に分かれる。えりの中は、正面の写真に写っている奥の生地
// パンツ(73度から): 左右の脚を、それぞれ筒にする
const ss=(x,a,b)=>{x=clip((x-a)/(b-a||1),0,1);return x*x*(3-2*x)},PI=Math.PI;
const TH=73*PI/180,ct=Math.cos(TH),st=Math.sin(TH),FAR=640*CM;
// 三角の網を、奥行きを比べながら塗る。色はまだ塗らず、写真のどこを見るかだけを残す
const low=(P,h)=>{const q=14,w=Math.ceil(W/q),g=Math.ceil(h/q),a=new Float32Array(w*g),m=new Float32Array(w*g);for(let y=0;y<g;y++)for(let x=0;x<w;x++)for(let v=2;v<q;v+=4)for(let u=2;u<q;u+=4){const i=(Math.min(h-1,y*q+v)*W+Math.min(W-1,x*q+u))*4;if(P[i+3]>.9){a[y*w+x]+=P[i]*.3+P[i+1]*.59+P[i+2]*.11;m[y*w+x]++}}const A=blur(a,w,g,1),M=blur(m,w,g,1);return(x,y)=>{const i=clip(y/q|0,0,g-1)*w+clip(x/q|0,0,w-1);return M[i]>.02?A[i]/M[i]:0}};
function scene(n,H,Q,th=TH,sc=1){const ct=Math.cos(th),st=Math.sin(th);const w=2*n*Q,h=H*Q,N=w*h,z=new Float32Array(N).fill(-1e9),u=new Float32Array(N),v=new Float32Array(N),sh=new Float32Array(N),gn=new Float32Array(N),id=new Uint8Array(N);
 const see=(x,y,z,ey)=>{const d=-x*st+z*ct,p=FAR/(FAR-(d-19*CM));return[(n+(x*ct+z*st)*p*sc)*Q,(ey+(y-ey)*p)*Q,d]};
 const L=[.30,-.42,.86];
 return{w,h,z,u,v,sh,gn,id,
  // f(r,c)→[X,Y,Z, 写真のx, 写真のy]。rows×colsの網
  add(k,R,C,f,ey,flip){const S=C+1,P=new Float32Array((R+1)*S*7),G=[];for(let r=0;r<=R;r++)for(let c=0;c<=C;c++){const q=f(r/R,c/C);G.push(q)}
   for(let r=0;r<=R;r++)for(let c=0;c<=C;c++){const i=r*S+c,me=G[i],ok=q=>q[0]===q[0]?q:me,a=ok(G[r*S+Math.max(0,c-1)]),b=ok(G[r*S+Math.min(C,c+1)]),e=ok(G[Math.max(0,r-1)*S+c]),g=ok(G[Math.min(R,r+1)*S+c]),V=(p,q)=>{const X=q[0]-p[0],Y=q[1]-p[1],Z=q[2]-p[2];return[X*ct+Z*st,Y,-X*st+Z*ct]},A=V(a,b),B=V(e,g);
     let nx=A[1]*B[2]-A[2]*B[1],ny=A[2]*B[0]-A[0]*B[2],nz=A[0]*B[1]-A[1]*B[0];let l=Math.hypot(nx,ny,nz);if(l<1e-3){nz=1;nx=ny=0;l=1}const s=nz<0?-1:1;const o=see(G[i][0],G[i][1],G[i][2],ey);P.set([o[0],o[1],o[2]-(k.dz||0),G[i][3],G[i][4],s*(nx*L[0]+ny*L[1]+nz*L[2])/l*(1-(G[i][6]||0))+.66*(G[i][6]||0),G[i][5]??1],i*7)}
   const tri=(a,b,c)=>{a*=7;b*=7;c*=7;const x0=P[a],y0=P[a+1],x1=P[b],y1=P[b+1],x2=P[c],y2=P[c+1],D=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(!D||D!==D||k.face*D<0)return;const X0=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),X1=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)-.5)),Y0=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),Y1=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)-.5));
     for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const p=x+.5,q=y+.5,B=((p-x0)*(y2-y0)-(x2-x0)*(q-y0))/D,C=((x1-x0)*(q-y0)-(p-x0)*(y1-y0))/D,A=1-B-C;if(A<-1e-6||B<-1e-6||C<-1e-6)continue;const i=y*w+x,d=A*P[a+2]+B*P[b+2]+C*P[c+2];if(d<=z[i])continue;const U=A*P[a+3]+B*P[b+3]+C*P[c+3],V=A*P[a+4]+B*P[b+4]+C*P[c+4];if(k.cut(U,V))continue;z[i]=d;u[i]=U;v[i]=V;sh[i]=A*P[a+5]+B*P[b+5]+C*P[c+5];gn[i]=A*P[a+6]+B*P[b+6]+C*P[c+6];id[i]=k.id}};
   for(let r=0;r<R;r++)for(let c=0;c<C;c++){const i=r*S+c;tri(i,i+1,i+S);tri(i+1,i+S+1,i+S)}}}}
// 塗る: 写真の色 × 向きの明るさ × 重なりの影。縮めてふちをなめらかにする
function shade(S,n,H,Q,tex,o){const{w,h,z,u,v,sh,gn,id}=S,out=new Float32Array(2*n*H*4),N=w*h;
 // 重なりの影: まわりより奥にある所を暗くする(1/4の大きさで調べる)
 const q=4,lw=Math.ceil(w/q),lh=Math.ceil(h/q),Z=new Float32Array(lw*lh),M=new Float32Array(lw*lh);for(let y=0;y<lh;y++)for(let x=0;x<lw;x++){const i=Math.min(h-1,y*q+2)*w+Math.min(w-1,x*q+2);if(id[i]){Z[y*lw+x]=z[i];M[y*lw+x]=1}}
 const occ=(s,g,e0)=>{const a=blur(Z,lw,lh,s*Q/q),b=blur(M,lw,lh,s*Q/q);return(i,x,y)=>{const X=clip((x-1.5)/q,0,lw-1.01),Y=clip((y-1.5)/q,0,lh-1.01),e=X|0,f=Y|0,u=X-e,v=Y-f,j=f*lw+e,m=c=>(c[j]*(1-u)+c[j+1]*u)*(1-v)+(c[j+lw]*(1-u)+c[j+lw+1]*u)*v,B=m(b);return B>.05?clip((m(a)/B-z[i]-e0)/g,0,1)*Math.min(1,B*1.6):0}},O1=occ(.55*CM,2.4*CM,.9*CM),O2=occ(2*CM,8*CM,1.6*CM);
 const tone=(i,x,y)=>{const T=tex[id[i]];let s=samp(T.P,T.h,u[i],v[i]);if(s[3]<.97)s=near(T.P,T.h,u[i],v[i]);
  const g=(o.a+(1-o.a)*clip(sh[i],0,1)*1.12)*(1-.6*o.s*(T.in||1)*O1(i,x,y))*(1-.5*o.s*(T.in||1)*O2(i,x,y))*(T.k||1)*gn[i]/Math.max(s[3],.3)/Q/Q,c=T.c;return c?[s[0]*g*c[0],s[1]*g*c[1],s[2]*g*c[2]]:[s[0]*g,s[1]*g,s[2]*g]};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!id[i])continue;const t=tone(i,x,y),j=((y/Q|0)*2*n+(x/Q|0))*4;
  for(let k=0;k<3;k++)out[j+k]+=t[k];out[j+3]+=1/Q/Q}
 // ふちの段々をならす
 {const m=2*n,src=out.slice();for(let y=1;y<H-1;y++)for(let x=1;x<m-1;x++){const i=(y*m+x)*4,a=[-4,4,-m*4,m*4];let lo=src[i+3],hi=lo;for(const d of a){const v=src[i+d+3];if(v<lo)lo=v;if(v>hi)hi=v}if(hi<.05||lo>.95)continue;for(let k=0;k<4;k++)out[i+k]=src[i+k]*.5+(src[i-4+k]+src[i+4+k]+src[i-m*4+k]+src[i+m*4+k])*.125}}
 let e=H-1;for(;e>o.h;e--){let q=0;for(let x=0;x<2*n&&!q;x++)q=out[(e*2*n+x)*4+3];if(q)break}e=Math.min(H,e+1);return{o:out.subarray(0,e*2*n*4),H:e,n}}
function sideTops(f,b,cat){const h=Math.max(f.height,b?.height||0),F=premul(f,h),B=b?premul(b,h,true):F;
 // 袖口が体の線より外へ出ていなければ、袖の無い服。背中の写真で袖が見つからない時は、袖の後ろも前の写真で
 const arm=P=>{const K=sleeve(P,h);if(K.X&&K.xb-K.X.reduce((a,v)=>Math.min(a,v),1e9)<4*CM)K.X=null;return K},I=arm(F),J0=b?arm(B):I,own=!I.X||!!J0.X,J=own?J0:I,Bs=own?B:F;
 // 1枚の写真の目印: 上端、肩先、わき、裾。体の左の線と、袖の外の線・内の線
 const marks=(P,K)=>{const al=(x,y)=>P[((clip(y,0,h-1)|0)*W+(clip(x,0,W-1)|0))*4+3]>.4,L=K.L,top=Math.max(0,L.findIndex(v=>v>=0&&v<W)),xb=K.xb??L[K.hem*.7|0],hw=Math.min(21*CM,CX-xb+CM);let tip=top+4;while(tip<K.hem*.4&&CX-L[tip]<hw)tip++;let ar=K.hem*.42|0,j=0,gap=0;
  // 袖の無い服のわき: 上から見て、はじめて体の幅まで広がった高さ
  if(!K.X){let y=top+4;while(y<K.hem*.5&&CX-L[y]<CX-xb-CM)y++;ar=clip(y+CM,top+11*CM,Math.max(top+12*CM,K.hem*.55));tip=Math.round(top+(ar-top)*.35)}
  if(K.X&&!K.re){const pre=[];if(tip<K.tip){let s=0;for(let y=tip+1;y<=K.tip;y++){const dx=L[y]-L[y-1],d=Math.hypot(dx,1);for(;s<=d;s++)pre.push([L[y-1]+dx*s/d,y-1+s/d]);s-=d}}else{const q=K.Y.findIndex(y=>y>=tip);K.cutn=q}
   const c=K.cutn||0,f=(p,a)=>[...pre.map(p),...Array.from(a).slice(c)];K.re=1;K.bot=K.tip+K.end;const T0=K.T[c],w0=K.w[c];K.X=f(p=>p[0],K.X);K.Y=f(p=>p[1],K.Y);K.T=f(()=>T0,K.T);K.w=f(()=>w0,K.w);K.end+=pre.length-c;K.jb=Math.max(0,(K.jb||0)+pre.length-c)}
  if(K.X){for(let y=tip+4*CM|0;y<K.hem&&!gap;y++)for(let x=Math.round(xb-3*CM);x<xb+CM;x++)if(!al(x,y)&&x>L[y]+4*CM){gap=y;break}
   // わきの高さ: すき間が見えるより上で、服の丈の半分くらいまで
   ar=clip(Math.min(top+(K.hem-top)*.47,gap||1e9),tip+12*CM,tip+26*CM);const jb=K.jb||0;K.xa=Math.max(xb,Math.min(L[ar|0]+10.5*CM,xb+6*CM));
   // 袖の幅。すき間の無い所は、体の横の線まで
   const wd=K.X.map((x,i)=>{const s=Math.sin(K.T[i]),y=K.Y[i]-Math.cos(K.T[i])*K.w[i],xs=K.xa+(xb-K.xa)*ss(y,ar,ar+14*CM);return i<jb+6?Math.min((xs-x)/Math.max(.35,s),24*CM):K.w[i]});K.v=sm(wd,10);
   for(j=0;j<K.end-9&&K.Y[j]-Math.cos(K.T[j])*K.v[j]<ar;j++);}
  const Lb=sm(L.map(v=>v<0?xb:v),6); // 袖の無い服の横の線
  // 体の横の線: すき間の見える段はそのまま、ほかは xb
  const e=new Float32Array(h);for(let y=0;y<h;y++){let x=CX;while(x>2&&al(x,y))x--;e[y]=y>ar&&Math.abs(x-xb)<4*CM?x:xb}const E=sm(e,10);
  const side=y=>y<tip?L[clip(y,top+2,h-1)|0]:K.X?(y<ar?L[tip]+(K.xa-L[tip])*Math.pow((y-tip)/(ar-tip),.8):E[clip(y,0,h-1)|0]+(K.xa-xb)*(1-ss(y,ar,ar+14*CM))):Lb[clip(y,0,h-1)|0];
  const edge=y=>y<tip?side(y):K.X?L[tip]+(E[clip(y,0,h-1)|0]-L[tip])*ss(y,tip-(ar-tip)*.6,ar+4*CM):side(y);return{K,top,edge,tip,ar,j,hem:K.hem,xb,side}};
 const A=marks(F,I),Z=b?marks(B,J0):A,Zs=own?Z:A,R=v=>v*CM*(cat==='outer'?1.06:1);
 if(!I.X&&b){const t=y=>Z.top+(y-A.top)*(Z.hem-Z.top)/(A.hem-A.top);Z.tip=Math.round(t(A.tip));Z.ar=t(A.ar)}
 const len=I.X?I.end:0,H=Math.ceil(Math.max(h,I.X?I.bot:0)+5*CM),n=Math.ceil(17*CM),Q=2,V=62*PI/180,S=scene(n,H,Q,V,.67),ey=12*CM;
 // ---- えりの前の線と、奥の線(服の上のふち) ----
 let nk=neck(f);const hood=!!nk?.hood;if(hood&&nk.pts&&nk.p>2.2){const q=neck(f,1,0,nk.yb);if(q?.pts)nk=q}
 // 上のふち: 列ごとに、はじめて服になる高さ
 const T0=new Float32Array(W);for(let x=0;x<W;x++){let y=0;while(y<h-1&&F[(y*W+x)*4+3]<.6)y++;T0[x]=y+3}const TT=sm(T0,3);
 const nl=new Float32Array(W).fill(-1);let xl=CX,xr=CX;
 if(nk?.pts){const p=nk.pts,k=p.length;let X=p.map(q=>q[0]),Y=p.map(q=>q[1]);
  // 点の並びをならしてから、両はしを上のふちへ
  X=sm(X,1.2);Y=sm(Y,1.2);X[0]=p[0][0];X[k-1]=p[k-1][0];Y[0]=TT[clip(X[0]|0,0,W-1)]-1;Y[k-1]=TT[clip(X[k-1]|0,0,W-1)]-1;
  for(let i=1;i<k;i++)for(let x=Math.ceil(X[i-1]);x<=X[i];x++)nl[clip(x,0,W-1)]=Y[i-1]+(Y[i]-Y[i-1])*(x-X[i-1])/(X[i]-X[i-1]||1);xl=Math.round(X[0])+1;xr=Math.round(X[k-1])-1;
  const c=sm(nl.slice(xl,xr+1),4);for(let x=xl;x<=xr;x++)nl[x]=c[x-xl]+1}
 const at=(a,x)=>{x=clip(x,0,W-1.01);const i=x|0;return a[i]+(a[i+1]-a[i])*(x-i)};
 const rim=x=>x>xl&&x<xr?Math.max(at(TT,x),at(nl,x)):at(TT,x),wo=Math.max(4*CM,(xr-xl)/2),xm=(xl+xr)/2;
 // ---- 横の線: えりの角 → 肩 → 袖の外側(袖が無ければ体の横)。1pxごとの点と、内へ向く向き ----
 const track=(P,M,y0)=>{const K=M.K,al=(x,y)=>P[(clip(y|0,0,h-1)*W+clip(x|0,0,W-1))*4+3]>.6,q=[];let L=[];for(let y=0;y<=M.tip+3*CM;y++){let x=0;while(x<CX&&!al(x,y))x++;L.push(x)}
   L=sm(L,2);const pt=[];for(let y=y0;y<=M.tip;y++)pt.push([L[y],y]);const nt=pt.length;
   if(K.X)for(let i=2;i<K.X.length;i++)pt.push([K.X[i],K.Y[i]]);else for(let y=M.tip+1;y<Math.min(h,M.hem+2*CM);y++)pt.push([M.side(y),y]);
   const X=[],Y=[];let s=0,tip=0;for(let k=1;k<pt.length;k++){const[a,c]=pt[k-1],dx=pt[k][0]-a,dy=pt[k][1]-c,d=Math.hypot(dx,dy);if(k===nt)tip=X.length;for(;s<d;s++){X.push(a+dx*s/d);Y.push(c+dy*s/d)}s-=d}
   const x=sm(X,9),y=sm(Y,9);x[0]=X[0];y[0]=Y[0];for(let i=1;i<20;i++){const t=ss(i,0,20);x[i]=X[i]+(x[i]-X[i])*t;y[i]=Y[i]+(y[i]-Y[i])*t}
   const a=sm(x.map((_,i)=>{const p=Math.max(0,i-12),q=Math.min(x.length-1,i+12);return Math.atan2(y[q]-y[p],x[q]-x[p])}),1.3*CM),nx=a.map(Math.sin),ny=a.map(v=>-Math.cos(v));for(let i=0;i<x.length;i++){x[i]+=nx[i]*3.5;y[i]+=ny[i]*3.5}return{x,y,nx,ny,tip,n:x.length}};
 const y0=Math.max(A.top+1,Math.round(at(TT,xl))-2);const OF=track(F,A,y0),OB=b?track(B,Z,clip(Z.top+y0-A.top,Z.top+1,Z.tip-10)):OF;
 // 右(奥)の線
 const fd=(A.tip>2?(()=>{let x=W-1;while(x>0&&F[((A.tip|0)*W+x)*4+3]<.6)x--;return x})():0)-(2*CX-A.side(A.tip));
 const RR=new Float32Array(h);for(let y=0;y<h;y++){let x=W-1;while(x>CX&&F[(y*W+x)*4+3]<.6)x--;RR[y]=y<A.tip?x-3:2*CX-A.edge(y)-3+fd*(1-ss(y,A.tip,A.ar))}const R1=sm(RR,8),R2=sm(RR,3.6*CM),Rs=R1.map((v,y)=>{const g=ss(y,A.tip-7*CM,A.tip-1*CM);return v+(Math.min(v,R2[y])-v)*g}),yr=Math.round(at(TT,xr));
 const lineR=[];for(let y=yr;y<Math.min(h,A.ar+9*CM);y+=5)lineR.push([at(Rs,y),y]);const lineL=[];for(let i=0;i<OF.n&&OF.y[i]<A.ar+9*CM;i+=5)lineL.push([OF.x[i],OF.y[i],i]);
 const dist=(l,x,y)=>{let b=1e18,k=0,t=0;for(let i=1;i<l.length;i++){const[a,c]=l[i-1],dx=l[i][0]-a,dy=l[i][1]-c,u=clip(((x-a)*dx+(y-c)*dy)/(dx*dx+dy*dy||1),0,1),d=(x-a-dx*u)**2+(y-c-dy*u)**2;if(d<b){b=d;k=i;t=u}}return[Math.sqrt(b),(k-1+t)*5]};
 // 肩の上のふちは、横の線そのもの
 {let i=0;for(let x=xl;x>=0;x--){while(i<OF.n-1&&(OF.x[i]>x||i<2))i++;if(OF.x[i]>x)break;TT[x]=Math.max(OF.y[i],i<30?0:0)}let y=yr;for(let x=xr;x<W;x++){while(y<A.ar&&at(Rs,y)<x)y++;TT[x]=y}for(let x=xl-30;x<xl+14;x++)if(x>OF.x[0]-3)TT[x]=Math.max(TT[x],OF.y[0]-Math.max(0,x-xl));for(let x=xr-14;x<at(Rs,yr);x++)TT[x]=Math.max(TT[x],yr+2-Math.max(0,xr-x))}
 const PL=new Float32Array(h);for(let y=0,i=0;y<h;y++){while(i<OF.n-1&&OF.y[i]<y)i++;PL[y]=OF.x[i]}
 // ---- 厚み ----
 const u=y=>(y-A.top)/(A.hem-A.top),flat=a=>{const v=sm(Array.from({length:h},(_,y)=>a(y)),1.6*CM);return y=>v[clip(Math.round(y),0,h-1)]};
 const DF=flat(y=>R(hood?lerp(y,[A.top,A.tip,A.ar,A.hem],[4.2,5.2,5.4,5]):lerp(u(y),[0,.08,.3,1],[4.4,4.9,5.3,5.1]))),DB=flat(y=>R(hood?lerp(y,[A.top,A.tip*.35,A.tip*.8,A.tip*1.3,A.ar,A.hem],[5,6.6,6.6,5.2,4.6,4.4]):lerp(u(y),[0,.08,.3,1],[3.4,4.1,4.7,4.4])));
 const q0=(hood?7.5:6.5)*CM,qR=q0+3.5*CM,kap=k=>ss(k,.2,1),kn=y=>clip((y-A.tip)/(A.ar-A.tip),0,1);
 // 肩からえりまで: 横の線からの遠さ d で、丸くふくらむ面。[X,Y,Z]
 const wrap=(d,q)=>d<q?q*.8*(1-Math.cos(d/q*PI/2)):d-.2*q*(1-ss(d-q,0,9*CM));
 const c0=[OF.x[0],OF.y[0]],c1=[at(Rs,yr),yr],rc=(hood?1.3:.9)*CM;
 const over=(x,y,back)=>{const[d,i]=dist(lineL,x,y),k=Math.min(OF.n-1,Math.round(i)),g=i<=0?1:ss(d,3,14),e=Math.max(1,d),nx=OF.nx[k]*(1-g)+(x-OF.x[k])/e*g,ny=OF.ny[k]*(1-g)+(y-OF.y[k])/e*g,s=(wrap(d,q0)-d)*(1-ss(d,q0*.8,q0*1.8))*clip((CX-x)/(4*CM),0,1),D=back?-DB(y):DF(y);
  const r=Math.sin(clip(dist(lineR,x,y)[0]/(q0+3.5*CM*ss(y,A.top+3*CM,A.tip)),0,1)*PI/2);const a0=Math.hypot(x-c0[0],y-c0[1]),a1=Math.hypot(x-c1[0],y-c1[1]),dc=Math.min(a0,a1),yp=y-A.top-3-rc*.6,lo=hood?.55*(Math.hypot(dc,rc)-dc):.5*(Math.hypot(yp,rc)-yp)*(1-ss(dc,2*CM,6*CM));return[x-CX+nx*s,y+ny*s+lo,D*Math.sin(clip(d/q0,0,1)*PI/2)*r,d,i,nx,ny]};
 const wave=(X,y,s)=>{const k=ss(y,A.tip,A.hem)*CM;return k*(.35*Math.sin(X/CM*.23+s+y/CM*.018)+.1*Math.sin(X/CM*.61+s*2.3-y/CM*.03))};
 // 体。わきより上は、袖とのみぞが下へ行くほど深くなる
 const body=(x,y,back)=>{const sx=A.side(y),fx=at(Rs,y),k=y<A.tip?0:y<A.ar?(I.X?kap(kn(y)):0):1,D=(back?-DB(y):DF(y)),e=Math.max(0,x-sx-3.5),w=wave(x-CX,y,back?2:.6)*Math.min(1,e/q0);
  const own=[x-CX+wrap(e,q0)-e,y,D*Math.sin(clip(e/q0,0,1)*PI/2)*Math.sin(clip((fx-x)/qR,0,1)*PI/2)];let o=own;if(k<1){const m=over(x,y,back);o=m;for(let j=0;j<3;j++)o[j]=m[j]+(own[j]-m[j])*k}o[2]+=w;return o};
 // ---- 色を合わせる ----
 const alp=(P,x,y)=>{if(y>=h-1||y<0)return 0;x=clip(x,0,W-1.01);const a=x|0,b=y|0,u=x-a,v=y-b,i=(b*W+a)*4+3;return(P[i]*(1-u)+P[i+4]*u)*(1-v)+(P[i+W*4]*(1-u)+P[i+4+W*4]*u)*v};
 // 前と後ろの写真で明るさの違う所は、つなぎ目へ向かって少しずつそろえる
 const lF=low(F,h),lB=b?low(B,h):lF;
 const mean=(P,M)=>{const t=[[],[],[]];for(let y=M.tip;y<M.hem-9*CM;y+=7)for(let x=M.xb+20|0;x<2*CX-M.xb-20;x+=7){const i=(y*W+x)*4;if(P[i+3]>.98)for(let k=0;k<3;k++)t[k].push(P[i+k])}return t.map(v=>v.sort((p,q)=>p-q)[v.length>>1]||0)},m1=mean(F,A),m2=mean(B,Z),lum=(m1[0]+m1[1]+m1[2])/765,mc=b?[0,1,2].map(i=>clip((m1[i]+3)/(m2[i]+3),.8,1.7)):[1,1,1];
 const kb=i=>{const t=i<OF.tip?i/OF.tip*OB.tip:OB.tip+(i-OF.tip)/(OF.n-OF.tip)*(OB.n-OB.tip);return clip(t,0,OB.n-1)};
 // 写真のふちには、撮った時の明るい線や暗い線がある。横の線にそって平均し、ふちの近くだけ打ち消す
 const prof=(P,O)=>{const g=[];for(let d=0;d<64;d+=2){let s=0,k=0;for(let i=O.tip*.3|0;i<O.n-6*CM;i+=9){const q=samp(P,h,O.x[i]+O.nx[i]*d,O.y[i]+O.ny[i]*d);if(q[3]>.95){s+=q[0]*.3+q[1]*.59+q[2]*.11;k++}}g.push(k?s/k:0)}const e=(g[20]+g[22]+g[24]+g[26])/4+2,v=sm(g.map(x=>clip(e/(x+2),.6,1.8)),1);return d=>{const t=clip(d/2,0,30.9),a=t|0;return 1+(v[a]+(v[a+1]-v[a])*(t-a)-1)*(1-ss(d,30,62))}},pF=prof(F,OF),pB=b?prof(B,OB):pF;
 // つなぎ目の近くは、前と後ろの間の明るさへ
 const lit=(i,d,back)=>{const k=clip(Math.round(i),0,OF.n-1),j=Math.round(kb(i)),r=2.4*CM,a=lF(OF.x[k]+OF.nx[k]*r,OF.y[k]+OF.ny[k]*r)+3,e=lB(OB.x[j]+OB.nx[j]*r,OB.y[j]+OB.ny[j]*r)*mc[1]+3;return(back?pB:pF)(d)*Math.pow(clip(back?a/e:e/a,.5,2),.5*(1-ss(d,0,8*CM)))};
 // 背中の写真の、同じ所。横の線からの遠さをそろえる
 const bk=o=>{const j=clip(Math.round(kb(o[4])),0,OB.n-1);return[OB.x[j]+(OB.nx[j]+(o[5]-OF.nx[clip(Math.round(o[4]),0,OF.n-1)]))*o[3],OB.y[j]+(OB.ny[j]+(o[6]-OF.ny[clip(Math.round(o[4]),0,OF.n-1)]))*o[3]]};
 // えりの奥の内側。正面の写真に写っている奥の生地を、同じ大きさのまま続ける
 const tri=(v,m)=>{v=((v+m)%(4*m)+4*m)%(4*m);return v<2*m?v-m:3*m-v},cap=hood?7.5*CM:3*CM,hw=[];for(let v=0;v<cap;v++){let k=1;while(k<wo-2&&at(nl,xm+k)>at(TT,xm+k)+v+(hood?1.7:.6)*CM&&at(nl,xm-k)>at(TT,xm-k)+v+(hood?1.7:.6)*CM)k++;hw.push(k)}let vm=hw.findIndex(k=>k<4.6*CM);if(vm<0)vm=hw.length;vm=Math.max(4,vm-1);const m=hw[vm]||4*CM;
 const dk=lerp(lum,[.45,.85],[1,.35]);
 const inner=(x,y,far,Z)=>{const a=Math.atan2((x-xm)/Math.max(CM,at(Rs,y)-xm),Math.abs(Z)/(far?DF(y):DB(y))),s=wo*.9*(far?PI-a:a),xx=clip(x,xl,xr),v=Math.max(0,y-(far?rim(xx):at(TT,xx)));let w=v%(2*vm);if(w>vm)w=2*vm-w;const px=xm+tri(s,m);return[px,at(TT,px)+w,lerp(v/CM,[0,2,7,14],[1,.95,.78,.6].map((q,i)=>1-(1-q*(hood?1:[1,.6,.45,.45][i]))*dk))]};
 // 上の部分(えりから、わきまで)
 let xa0=A.side(A.tip),xz=at(Rs,A.tip);for(let y=A.tip;y<A.ar;y+=4){xa0=Math.min(xa0,A.side(y));xz=Math.max(xz,at(Rs,y))}
 const up=(back,ins)=>(r,c)=>{const x=xa0+(xz-xa0)*c,t=(back?at(TT,x):rim(x)),y=t+(A.ar+.5*CM-t)*Math.pow(r,1.25);if(off(x,y))return out;const o=body(x,y,back);
  if(ins){const q=inner(x,y,!back,o[2]);return[o[0],o[1],o[2]*.96,q[0],q[1],q[2],.85]}
  if(!back)return[o[0],o[1],o[2],x,y,o.length>3?lit(o[4],o[3],0,x,y):1,0];const p=o.length>3?bk(o):[x,y];return[o[0],o[1],o[2],p[0],p[1],o.length>3?lit(o[4],o[3],1,p[0],p[1]):1,0]};
 const no=()=>false,out=[NaN,0,0,0,0,1,0],off=(x,y)=>(I.X?y>A.tip&&x<A.side(y)-12:x<PL[clip(y|0,0,h-1)]-1.5)||y>yr+6&&x>at(Rs,y)+1.5;
 S.add({id:1,face:1,cut:no},120,150,up(0),ey);S.add({id:2,face:-1,cut:no},120,150,up(1),ey);
 if(xr>xl){S.add({id:3,dz:.35*CM,face:1,cut:no},90,150,up(1,1),ey);S.add({id:3,dz:.35*CM,face:-1,cut:no},90,150,up(0,1),ey)}
 // 肩の丸みは、横の線にそった細かい網で
 let it=OF.tip;if(!I.X)while(it<OF.n-1&&OF.y[it]<A.ar)it++;const edge=back=>(r,c)=>{const i=r*it,k=Math.round(i),d=c*(hood?2.4:3.6)*CM,x=OF.x[k]+OF.nx[k]*d,y2=OF.y[k]+OF.ny[k]*d,y=x>OF.x[0]+1?Math.max(y2,back?at(TT,x):rim(x)):y2;if(off(x,y))return out;const o=body(x,y,back);if(!back)return[o[0],o[1],o[2],x,y,lit(i,d,0,x,y),0];const j=Math.round(kb(i)),px=OB.x[j]+OB.nx[j]*d,py=OB.y[j]+OB.ny[j]*d;return[o[0],o[1],o[2],px,py,lit(i,d,1,px,py),0]};
 S.add({id:1,cut:()=>false},150,34,edge(0),ey);S.add({id:2,cut:()=>false},150,34,edge(1),ey);
 const yq=Math.min(h-2,A.ar),edgR=(back,ins)=>(r,c)=>{const y1=yr+(yq-yr)*r,x=at(Rs,y1)-c*2.5*CM,lm=x<at(Rs,yr)-1?(back?at(TT,x):rim(x)):0,y=Math.max(y1,lm);if(y1<lm-4)return out;const o=body(x,y,back);if(ins){const q=inner(x,y,!back,o[2]);return[o[0],o[1],o[2]*.96,q[0],q[1],q[2],.85]}return[o[0],o[1],o[2],x,y,1,0]};
 S.add({id:1,face:-1,cut:no},90,12,edgR(0),ey);S.add({id:3,dz:.35*CM,cut:no},90,12,edgR(0,1),ey);S.add({id:3,dz:.35*CM,cut:no},90,12,edgR(1,1),ey);
 // 体の下の部分
 const he=new Float32Array(W);let hm=A.hem;{const x0=A.side(A.hem-2*CM)+1.8*CM|0,x1=W-x0,v=[];for(let x=x0;x<x1;x++){let y=Math.min(h-1,A.hem+3*CM|0);while(y>A.hem-5*CM&&F[(y*W+x)*4+3]<.5)y--;v.push(y)}const m=hm=[...v].sort((a,b)=>a-b)[v.length>>1],c=sm(v.map(y=>clip(y,m-3*CM,m+3*CM)-m),1.5*CM);for(let x=0;x<W;x++)he[x]=c[clip(x-x0,0,c.length-1)]*.75}
 const lowr=back=>(r,c)=>{const y=A.ar+(A.hem+(back?-2.5:1.2)*CM-A.ar)*r,a=A.side(y),x=a+(at(Rs,y)-a)*c,o=body(x,y,back);if(!back)return[o[0],y-he[x|0]*ss(y,A.hem-11*CM,A.hem),o[2],x,y,1,0];const py=Z.ar+(Z.hem-4-Z.ar)*r,ye=hm-1+he[x|0]/3-7*ss(x-a,0,7*CM);return[o[0],A.ar+(ye-A.ar)*r,o[2],clip(Z.side(py)+4+(x-a),0,2*CX-Z.side(py)-4),py,1,0]};
 S.add({id:1,cut:(x,y)=>alp(F,x,y)<.5},130,70,lowr(0),ey);S.add({id:2,cut:no},130,70,lowr(1),ey);
 if(I.X){const m=I.X.length-1,j=A.j,yk=clip(Math.min((I.bot-A.tip)/len,((h-3-ey)/1.014+ey-A.tip)/(len+1.7*CM)),.8,1.05),q9=v=>clip(Math.round(v),0,m),ot=i=>clip(Math.round(OF.tip+i*(OF.n-1-OF.tip)/m),0,OF.n-1),wa=sm(Array.from({length:m+1},(_,i)=>{if(i>=j)return I.v[i];const y=A.tip+(A.ar-A.tip)*i/j;const o=ot(i);return Math.hypot(A.side(y)-OF.x[o],y-OF.y[o])}),14),Yj=OF.y[ot(j)],sl=(A.tip+len*yk-Yj)/(len-j);
  // 袖口の終わる所を、横に並べて測ってならす
  const ends=(P,K)=>{const e=[];for(let s=0;s<13;s++){const c=.1+s*.8/12;let i=Math.max(0,Math.round(K.end-7*CM)),b=i;for(;i<K.X.length+3*CM;i++){const q=Math.min(i,K.X.length-1),o=i-q;if(alp(P,K.X[q]+Math.cos(K.T[q])*o+Math.sin(K.T[q])*K.v[q]*c,K.Y[q]+Math.sin(K.T[q])*o-Math.cos(K.T[q])*K.v[q]*c)>.6)b=i}e.push(b-3)}const m=[...e].sort((a,b)=>a-b)[6];return sm(e.map(v=>clip(v,m-1.6*CM,m+1.6*CM)),2)},eF=ends(F,I),eB=ends(Bs,J),en=(back,c)=>{const e=back?eB:eF,t=c*12,a=Math.min(11,t|0),v=e[a]+(e[a+1]-e[a])*(t-a)-(back?J.end:I.end),sd=q=>(eF[q]-I.end+eB[q]-J.end)/2,z=sd(0)+(sd(12)-sd(0))*ss(c,.15,.85),g=1-ss(Math.min(c,1-c),0,.22);return z+(v-z)*(1-g)*.35};
  const tube=back=>(r,c)=>{const i=r*(len+en(back,c)),K=back?J:I,M=back?Zs:A,ip=back?(i<j?i*M.j/j:M.j+(i-j)*(K.end-M.j)/(len-j)):i,q=clip(Math.round(ip),0,K.X.length-1),k=i<j?i/j:1,w=wa[q9(i)],ax=.24*w,az=.36*w;
   // 写真の中の外の線と内の線
   const ov=Math.max(0,ip-K.X.length+1),Ex=K.X[q]+Math.cos(K.T[q])*ov,Ey=K.Y[q]+Math.sin(K.T[q])*ov;let Ix,Iy;if(ip<M.j){Iy=M.tip+(M.ar-M.tip)*k;Ix=M.side(Iy)}else{Ix=Ex+Math.sin(K.T[q])*K.v[q];Iy=Ey-Math.cos(K.T[q])*K.v[q]}
   const cc=.02+c*.96;let px=Ex+(Ix-Ex)*cc,py=Ey+(Iy-Ey)*cc;
   // 立体。肩からなめらかに続き、わきへ近づくほど1本の筒になって、まっすぐ下がる
   const e=OF.x[ot(i)]-CX,xm=I.xa+(A.xb-I.xa)*ss(i,j,j+14*CM)-CX,s=ss(i,.25*j,j+7*CM),ox=e*(1-s)+(xm-2*ax)*s,hy=A.tip+(A.ar-A.tip)*k,hx=i<j?A.side(hy)-CX+6*(1-ss(k,0,.4)):xm,an=(back?-1:1)*PI*c-ss(i,j,j+26*CM)*62*PI/180,ht=(1-Math.cos(an))/2,dn=Math.max(0,i-j)*sl,ey0=i<j?OF.y[ot(i)]:Yj,lev=ss(i,j,j+12*CM);
   let X=ox+(hx-ox)*ht,Y=ey0+(hy-ey0)*(ht*(1-lev)+.5*lev)+dn,Zz=az*Math.sin(an)*(1+.02*Math.sin(i/CM*.55+c*4)*lev)+lev*CM*(.9*Math.sin(PI*clip((i-j)/(len-j),0,1)*.9)+.2*Math.sin(i/CM*.11));
   if(i<j){const g=kap(k);if(g<1){const gx=e+CX+(hx-e)*c,gy=ey0+(hy-ey0)*c,o=over(gx,gy,back);if(!back){px=gx+(px-gx)*k;py=gy+(py-gy)*k}X=o[0]+(X-o[0])*g;Y=o[1]+(Y-o[1])*g;Zz=o[2]+(Zz-o[2])*g}}
   return[X,Y,Zz,px,py,lit(OF.tip+i*(OF.n-1-OF.tip)/m,c*w,back,px,py),0]};
  S.add({id:4,cut:no},240,44,tube(0),ey);S.add({id:5,cut:no},240,44,tube(1),ey)}
 // 面の合わせ目の、1点だけの穴をうめる
 for(let y=1;y<S.h-1;y++)for(let x=1;x<S.w-1;x++){const i=y*S.w+x;if(!S.id[i]){const j=S.id[i-1]&&S.id[i+1]?i-1:S.id[i-S.w]&&S.id[i+S.w]?i-S.w:0;if(j)for(const k of['id','z','u','v','sh','gn'])S[k][i]=S[k][j]}}
 const ki=lerp(lum,[.1,.45,.85],[.92,.92,1.1]),ni=lerp(lum,[.1,.45,.85],[.45,.45,.25]),tf={P:F,h},tb={P:B,h,c:mc};return shade(S,n,H,Q,[0,tf,tb,{P:F,h,k:ki,in:ni},tf,own?tb:tf],{a:.54,s:lerp(lum,[.1,.85],[.9,.5]),h:f.height})}
function sideLow(f,b){const h=f.height,F=premul(f,h);let B=F;if(b){const c=canv(W,h);g2(c).drawImage(b,0,0,W,h);B=premul(c,h,true)}
 const legs=P=>{const al=(x,y)=>P[(y*W+x)*4+3]>.43,L=firsts(P,h,.43,-1);let t=0,e=h-1;while(L[t]<0)t++;while(L[e]<0)e--;for(let y=0;y<h;y++)if(L[y]<0)L[y]=L[y<t?t:y>e?e:y-1];
  // 股の高さと、内またの線
  const N=new Float32Array(h);let cr=0;for(let y=0;y<h;y++){let x=Math.round(L[y])+5*CM;while(x<CX+3*CM&&al(Math.min(W-1,x),y))x++;N[y]=Math.min(x,CX+3*CM)}for(let y=h*.12|0;y<h*.9;y++)if(N[y]<CX+2.5*CM&&N[y+8]<CX+2.5*CM){cr=y;break}
  if(!cr)cr=h*.42|0;for(let y=0;y<h;y++){if(y<cr)N[y]=CX;if(y>e)N[y]=N[e]}
  // 裾の近くは、角の丸みで線が内へ入らないように、上からの流れで延ばす
  const y1=e-3*CM|0,y0=e-12*CM|0,k1=(L[y1]-L[y0])/(y1-y0),k2=(N[y1]-N[y0])/(y1-y0);for(let y=y1;y<h;y++){L[y]=L[y1]+k1*(y-y1);if(y1>cr)N[y]=N[y1]+k2*(y-y1)}
  const Ls=sm(L,5),col=(d,y0)=>{const x=Math.round(Ls[y0]+2*CM);let y=y0;while(y>0&&y<h-1&&al(x,y+d))y+=d;return y};
  const y9=e-8*CM|0,hc=new Float32Array(W);let c0=-1;for(let x=0;x<W;x++){if(al(x,y9)){let y=y9;while(y<h-1&&al(x,y+1))y++;hc[x]=Math.max(y,e-5*CM);if(c0<0)for(let i=0;i<x;i++)hc[i]=y;c0=x}else hc[x]=c0<0?e:hc[c0]}const hs=sm(hc,4),e9=clip(col(1,y9),e-5*CM,e),hem=(x,y)=>(hs[clip(Math.round(x),0,W-1)]-e9)*ss(y,e9-9*CM,e9);
  return{L:Ls,N:sm(N,7),cr,t:clip(col(-1,t+8*CM),t,t+4*CM),e:e9,hem}};
 const A=legs(F),Z=b?legs(B):A,R=1,H=h+Math.ceil(4*CM),n=Math.ceil(15*CM),Q=2,S=scene(n,H,Q),ey=20*CM;
 const alp=(P,x,y)=>{if(y>=h-1||y<0)return 0;x=clip(x,0,W-1.01);const a=x|0,b=y|0,u=x-a,v=y-b,i=(b*W+a)*4+3;return(P[i]*(1-u)+P[i+4]*u)*(1-v)+(P[i+W*4]*(1-u)+P[i+4+W*4]*u)*v};
 const row=(M,t)=>lerp(t,[0,1,2,2.03],[M.t,M.cr,M.e,M.e+CM]),lF=low(F,h),lB=b?low(B,h):lF;
 const dz=(y,back)=>CM*lerp((y-A.t)/(A.e-A.t),[0,.05,.16,.3,.5,.75,1],back?[1.6,2.2,4.6,5.2,4.6,4.6,5.2]:[1.6,2.1,3.6,4.6,4.4,4.5,5]);
 // 1本ずつの筒。side=-1 が手前の脚、1 が奥の脚
 const leg=(back,sd)=>(r,c)=>{const t=r*(back?2:2.03),M=back?Z:A,y=row(A,t),py=row(M,t),q=clip(Math.round(y),0,h-1),pq=clip(Math.round(py),0,h-1),w=A.N[q]-A.L[q],k=ss(y,A.cr-9*CM,A.cr+7*CM);
  const D=dz(y,back)*(back?-1:1),a=c*w,wv=ss(y,A.cr*.5,A.e)*CM;
  // 上は半分だけ(真ん中へ続く)、下は閉じた筒
  const rr=Math.min(w*.5,7*CM);let X,z;if(a<rr){const g=a/rr*PI/2;X=rr*(1-Math.cos(g));z=D*Math.sin(g)}else if(a>w-rr){const g=(w-a)/rr*PI/2;X=(w-rr*(1-Math.cos(g)))*k+a*(1-k);z=D*(Math.sin(g)*k+1-k)}else{X=a;z=D}
  z+=wv*(.5*Math.sin(y/CM*.075+(back?.4:1.1)+sd)+.22*Math.sin(X/CM*.5+y/CM*.05+sd*2+(back?2:0)))*Math.min(1,a/rr);
  X+=A.L[q]-CX;const e=5,p0=M.L[pq]+e,pw=M.N[pq]-M.L[pq]-e*(M.cr>pq?1:2);let px=p0+c*pw;const dy=M.hem(px,py)*.85;if(sd>0){X=-X;px=2*CX-px}
  const f=lF(A.L[q]+2*CM,y)+3,g=lB(Z.L[clip(Math.round(row(Z,t)),0,h-1)]+2*CM,row(Z,t))+3;return[X,y,z-(sd>0?.6*CM*k:0),px,py+dy,Math.pow(clip(back?f/g:g/f,.4,2.5),.5*(1-ss(a,0,6*CM)))]};
 const cF=(x,y)=>alp(F,x,y)<.5,cB=(x,y)=>alp(B,x,y)<.5;
 for(const sd of[1,-1]){S.add({id:1,cut:cF},200,44,leg(0,sd),ey);S.add({id:2,cut:cB},200,44,leg(1,sd),ey)}
 const tf={P:F,h},tb={P:B,h};return{...shade(S,n,H,Q,[0,tf,tb],{a:.54,s:.9,h})}}
// 丈の初期値(cm)。写真に実寸は写らないので、ふつうの丈を入れる。パンツは腰幅との比で短いものを見分ける
function len(c,cat){if(cat!=='bottoms')return cat==='outer'?70:68;const w=c.width,h=c.height,d=get(c),y=Math.round(h*.03);let a=0,b=w-1;while(a<w&&d[(y*w+a)*4+3]<128)a++;while(b>a&&d[(y*w+b)*4+3]<128)b--;const r=h/Math.max(1,b-a);return r>2.3?99:Math.round(clip(r*36,32,99))}
const guess=c=>c.height/c.width>1.5?'bottoms':c.height/c.width<.7?'shoes':'tops';
return{plain,put,len,split,clean,place,guess,hem:c=>+(hemRow(c)/CM).toFixed(1),neck,SIDE:4,side:(f,b,cat)=>{const r=cat==='bottoms'?sideLow(f,b):sideTops(f,b,cat);return finish(r.o,r.H,r.n)}}})();
