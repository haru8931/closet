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
 const w1=Math.min(j+1<i0?c:9*CM,20*CM),j1=Math.max(0,j+1+4),wt=clip(w1*1.08,11*CM,21*CM);for(let i=0;i<=j1;i++)w[i]=w1+(wt-w1)*(j1?1-i/j1:0);for(let i=i0+1;i<w.length;i++)w[i]=w[i0];
 // 袖の終わり: 幅の半分より多くが服でなくなる所
 let end=X.length-1;for(let i=i0;i<X.length;i++){let q=0;for(let k=1;k<10;k++)q+=al(X[i]+Math.sin(T[i])*w[i]*k/10,Y[i]-Math.cos(T[i])*w[i]*k/10);if(q<5){end=i;break}}
 return{hem,xb,L,tip,X,Y,T,w:sm(w,8),end,top}}
// 前半分と後ろ半分を、中央で少し重ねてつなぐ
function join(o,half,n,h,r){for(let y=0;y<h;y++)for(let x=-n;x<n;x++){const a=x<0?-x-1:x,w=clip(.5+x/r/2,0,1),i=(y*n+a)*4,k=(y*2*n+x+n)*4;for(let j=0;j<4;j++)o[k+j]=half[0][i+j]*w+half[1][i+j]*(1-w)}}
const INS=34;
function sideTops(f,b,cat){const h=Math.max(f.height,b?.height||0),F=premul(f,h),B=premul(b||f,h,true),I=sleeve(F,h),J=b?sleeve(B,h):I,R=(cat==='outer'?12:10.5)*CM,n=Math.ceil(R*1.35),hem=I.hem;
 const len=I.X?I.end-3:0,H=Math.max(hem+4,I.X?I.tip+len+2:0,h)|0,o=new Float32Array(2*n*H*4),Y=[...Array(H).keys()];
 const top=I.L.findIndex(v=>v>=0),hood=I.L[top+4]-I.L[Math.min(h-1,top+Math.round(7*CM))]<4.2*CM;
 const base=sm(Y.map(y=>lerp(y/hem,[0,.05,.14,.32,.8,1],[.44,.54,.76,.95,1.03,.99])),16),half=[];
 for(const back of[0,1]){const P=back?B:F,K=back?J:I,al=(x,y)=>P[((y|0)*W+(x|0))*4+3],Lk=K.L,hk=K.hem,xb=K.xb??(I.xb??null);
  // 裾の線。列ごとに測ってならし、破れやゆがみを持ち込まない
  const hc=new Float32Array(W);for(let x=0;x<W;x++){let y=hk*.62|0;while(y<h-1&&al(x,y+1)>.5)y++;hc[x]=clip(y,hk-7*CM,hk+5*CM)}const x9=Math.round((xb??Lk[hk*.8|0])+2.5*CM);for(let x=0;x<x9;x++)hc[x]=hc[Math.min(CX,x9)];const hs=sm(hc,14);
  const st=sm(Y.map(y=>{const l=Lk[Math.min(y,h-1)]+INS*clip(y/60,.3,1);return Math.min(xb==null?l:Math.max(l,xb+INS),CX-60)}),5),nx=Lk[Math.min(h-1,top+6)],nk=hood?[0,CM,2*CM]:[0,5*CM,9*CM,16*CM];
  const pr=base.map((v,y)=>R*(v+(back&&hood?.26*Math.exp(-(((y-8.5*CM)/(8*CM))**2)):0)+(hood?.16*Math.exp(-((y/(7*CM))**2)):0))),q=new Float32Array(n*H*4),ya=hem*.5;
  for(let y=0;y<H;y++){const e=nx+(CX-nx)*lerp(y,nk,hood?[.16,.5,1]:[.1,.2,.45,1]);for(let x=0;x<n;x++){const E=clip((pr[y]-x)/1.6+.3,0,1);if(!E)break;const t=Math.min(1,(x+.5)/pr[y]),z=Math.sqrt(1-t*t),u=.5*(.35*t+.65*(1-z))+.5*t,sx=st[y]+(Math.max(e,st[y]+20)-st[y])*u,ho=hem+2-9*t*t,tp=hood?(back?52:40)*(1-z)+2:back?5*t*t:22*t*t+2;const c=E*clip(y-tp+1,0,1)*clip((ho-y)/1.5,0,1);if(!c)continue;
   const sy=y<ya?y:ya+(y-ya)*(hs[Math.round(sx)]-5-ya)/(ho-ya),s=samp(P,h,sx,sy),a=s[3];let r=s;if(a<.97){r=near(P,h,sx,sy)}const k=c/Math.max(r[3],.3),g=(.45+.55*Math.sqrt(1-(t*.93)**2))*(back?.95:1),i=(y*n+x)*4;for(let j=0;j<3;j++)q[i+j]=r[j]*k*g;q[i+3]=c}}
  half.push(q)}
 // 前半分と後ろ半分を、肩の線でなじませる
 const J2=1.1*CM;join(o,half,n,H,J2);
 if(!I.X)return finish(o,H,n);
 // 袖をまっすぐに伸ばして、肩先から下げる
 const s=new Float32Array(2*n*H*4),sa=new Float32Array(2*n*H),wd=sm(Y.map(y=>{const i=clip(y-I.tip,0,len);return Math.min(I.w[i]*.45,R*.76)*lerp(y-I.tip,[0,3*CM,8*CM],[.5,.82,1])}),3);
 for(let y=I.tip;y<=I.tip+len&&y<H;y++){const i=y-I.tip;for(let x=-n;x<n;x++){const e=clip((wd[y]-Math.abs(x))/1.6+.4,0,1);if(!e)continue;const t=clip(x/wd[y],-1,1),ed=clip((len-7*t*t-i)/1.5,0,1);if(!ed)continue;const v=5+(I.w[i]-11)*(Math.asin(t*.96)/2.6+.5),ux=Math.sin(I.T[i]),uy=-Math.cos(I.T[i]);let q=samp(F,h,I.X[i]+ux*v,I.Y[i]+uy*v);if(q[3]<.97)q=near(F,h,I.X[i]+ux*v,I.Y[i]+uy*v);
   const g=.58+.48*Math.sqrt(Math.max(0,1-(t*.95-.06)**2)),fd=clip(i/(4.5*CM),0,1),a=e*ed*fd*fd*(3-2*fd),k=a/Math.max(q[3],.3),z=y*2*n+x+n;for(let j=0;j<3;j++)s[z*4+j]=q[j]*k*g;s[z*4+3]=sa[z]=a}}
 const D=blur(sa,2*n,H,12);for(let y=0;y<H;y++){const ds=.55*clip((y-I.tip)/(6*CM),0,1);for(let x=0;x<2*n;x++){const i=y*2*n+x,k=1-ds*D[Math.max(0,y-6)*2*n+x],a=s[i*4+3];for(let j=0;j<3;j++)o[i*4+j]=o[i*4+j]*k*(1-a)+s[i*4+j];o[i*4+3]=o[i*4+3]*(1-a)+a}}
 return finish(o,H,n)}
// 透けた所に当たったら、まわりの服の色を拾う
const N4=[0,0,0,0];function near(P,h,x,y){for(let r=4;r<90;r*=1.5){let b=.9,f=0;for(let k=0;k<8;k++){const q=samp(P,h,x+Math.cos(k*.785)*r,y+Math.sin(k*.785)*r);if(q[3]>b){b=q[3];N4.splice(0,4,...q);f=1}}if(f)return N4}const q=samp(P,h,x,y);N4.splice(0,4,...q);return N4}
function sideLow(f,b){const h=f.height,F=premul(f,h);let B=F;if(b){const c=canv(W,h);g2(c).drawImage(b,0,0,W,h);B=premul(c,h,true)}const R=Math.round(8.2*CM),n=Math.ceil(R*1.25),o=new Float32Array(2*n*h*4),half=[new Float32Array(n*h*4),new Float32Array(n*h*4)],Y=[...Array(h).keys()],pr=sm(Y.map(y=>lerp(y/h,[0,.12,.3,.45,1],[.8,1,1,.94,1.12])*R),5);
 for(const back of[0,1]){const P=back?B:F,A=(x,y)=>P[(y*W+x)*4+3],L0=firsts(P,h,.43,-1);for(let y=1;y<h;y++)if(L0[y]<0)L0[y]=L0[y-1];for(let y=h-2;y>=0;y--)if(L0[y]<0)L0[y]=L0[y+1];const inn=L0.map((l,y)=>{for(let x=Math.round(l)+26;x<CX;x++)if(A(x,y)<=.43)return x;return CX}),L=sm(L0,3),end=L.map((l,y)=>l+(inn[y]-l)*lerp(y/h,[0,.35,.5,1],[.8,.74,.62,.55]));
  const yb=h-7*CM,yc=h*.7|0,k1=(L[yb]-L[yc])/(yb-yc),k2=(end[yb]-end[yc])/(yb-yc);
  // 裾と腰の線を列ごとに測ってならす。角が丸い写真でも、裾がまっすぐ下りる
  const lim=(f,lo,hi,d)=>{const c=new Float32Array(W).fill(d),ok=[];for(let x=0;x<=CX;x++){const v=f(x);if(v!=null&&v>=lo&&v<=hi){c[x]=v;ok.push(x)}}if(!ok.length)return c;for(let x=0;x<ok[0]+10;x++)c[x]=c[Math.min(CX,ok[0]+10)];for(let x=ok.at(-1)-10;x<W;x++)c[x]=c[Math.max(0,ok.at(-1)-10)];let q=ok[0]+10;for(const x of ok){for(let j=q+1;j<x;j++)c[j]=c[q];if(x>q)q=x}return sm(c,10)};
  const hc=lim(x=>{let y=h*.86|0;if(A(x,y)<.5)return null;while(y<h-1&&A(x,y+1)>.5)y++;return y},h-9*CM,h,h-4),tc=lim(x=>{let y=h*.06|0;if(A(x,y)<.5)return null;while(y>0&&A(x,y-1)>.5)y--;return y},0,6*CM,3),yt=12*CM;
  for(let y=0;y<h;y++){const l=y<yb?L[y]:L[yb]+k1*(y-yb),e2=y<yb?end[y]:end[yb]+k2*(y-yb);for(let x=0;x<n;x++){const t=Math.min(1,(x+.5)/pr[y]),z=Math.sqrt(1-t*t),a=clip((pr[y]-x)/1.6+.3,0,1)*clip(y-10+3*t+1,0,1)*clip((h-12+5*z-y)/1.5,0,1);if(!a)continue;const sx=l+6+(e2-l-7)*(.45*t+.55*(1-z)),c=clip(Math.round(sx),0,W-1),T0=tc[c]+4,H0=hc[c]-5,sy=y<yt?T0+(y-8)*(yt-T0)/(yt-8):y<yc?y:yc+(y-yc)*(H0-yc)/(h-10-yc);let s=samp(P,h,sx,clip(sy,T0,H0));if(s[3]<.97)s=near(P,h,sx,clip(sy,T0,H0));const g=(.42+.58*Math.sqrt(1-(t*.94)**2))*(back?1-.14*x/n:1)/Math.max(s[3],.3)*a,i=(y*n+x)*4,q=half[back];for(let j=0;j<3;j++)q[i+j]=s[j]*g;q[i+3]=a}}}
 join(o,half,n,h,.7*CM);return finish(o,h,n)}
// 丈の初期値(cm)。写真に実寸は写らないので、ふつうの丈を入れる。パンツは腰幅との比で短いものを見分ける
function len(c,cat){if(cat!=='bottoms')return cat==='outer'?70:68;const w=c.width,h=c.height,d=get(c),y=Math.round(h*.03);let a=0,b=w-1;while(a<w&&d[(y*w+a)*4+3]<128)a++;while(b>a&&d[(y*w+b)*4+3]<128)b--;const r=h/Math.max(1,b-a);return r>2.3?99:Math.round(clip(r*36,32,99))}
const guess=c=>c.height/c.width>1.5?'bottoms':c.height/c.width<.7?'shoes':'tops';
return{plain,put,len,split,clean,place,guess,hem:c=>+(hemRow(c)/CM).toFixed(1),side:(f,b,cat)=>cat==='bottoms'?sideLow(f,b):sideTops(f,b,cat)}})();
