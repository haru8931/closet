// トルソーに着せて見る。服の写真は描き直さず、実寸のままトルソー(3Dで描き出した店の人台)に重ねる
(()=>{
const U=14; // 服の画像は 14px = 1cm
// 撮ったままの写真では、えりのふち(リブ)の下のぬい目のほうが目立つことがある。すぐ内側に、同じ形のはっきりした線があれば、そちらが本当のえりぐり
const inner=(all,b,u)=>{let r=b;for(const a of all){const d=b.yb-a.yb,v=b.w-a.w;if(d>.9*u&&d<3.6*u&&v>=0&&v<3.2*u&&Math.abs(a.cx-b.cx)<u&&a.e>.78&&a.f>b.f-.16&&(r===b||a.f>r.f))r=a}return r};
// 後ろえりの上のふちも、同じ形の線に見える。もっと深い所に、間があいて別のはっきりした線があれば、そちらが前のえり
const front=(all,b,u)=>{const D=[];for(const a of all){const q=(a.yb-a.yt)/u|0;if(!D[q]||a.f>D[q].f)D[q]=a}let r=b;if(b.yb-b.yt>3.7*u)return b;for(let q=((b.yb-b.yt)/u|0)+3;q<Math.min(12,D.length);q++){const a=D[q];if(!a||a.e<.7||a.f<.75||a.lo<.35||r!==b&&a.f<=r.f)continue;let v=9;for(let i=((b.yb-b.yt)/u|0)+1;i<q;i++)v=Math.min(v,D[i]?.f??0);if(v<a.f-.15)r=a}return r};
// えりの前の線を探す。左右から中央へ下がる曲線をたくさん当てて、服の中の境目にいちばん長く乗るものを選ぶ。見つからなければ null
function neck(m,s=1,raw){const W=287,k=m.naturalWidth/W,u=U/k,H=Math.min(Math.round(m.naturalHeight/k),Math.round(26*u)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0,W,m.naturalHeight/k);const d=x.getImageData(0,0,W,H).data,L=new Float32Array(W*H),A=new Uint8Array(W*H);
 for(let i=0;i<W*H;i++){L[i]=70*Math.log(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11+14);A[i]=d[i*4+3]>200?1:0}
 const top=q=>{q=Math.round(q);if(q<0||q>=W)return H;for(let y=0;y<H;y++)if(A[y*W+q])return y;return H};const T=Array.from({length:W},(_,q)=>top(q));
 const at=(a,b)=>{a=Math.round(a);b=Math.round(b);if(a<1||b<1||a>W-2||b>H-2||!A[b*W+a])return-1;const i=b*W+a;return(L[i]*2+L[i-1]+L[i+1]+L[i-W]+L[i+W])/6};
 const edge=(a,b,nx,ny,g)=>{const p=at(a-nx*g,b-ny*g),q=at(a+nx*g,b+ny*g);return q>=0&&p<0&&raw?14:p<0||q<0?null:q-p}; // 外側(前身ごろ)-内側(えりの中)
 // 白い服の白いえりのように、線がうすい写真もある。布のしわやざらつきの強さを測り、それよりはっきりしていれば線とみなす
 let K=9;if(raw){const g=[];for(let y=Math.round(12*u);y<H-3;y+=2)for(let x=Math.round(W/2-13*u);x<W/2+13*u;x+=2){const v=edge(x,y,0,1,2);if(v!==null)g.push(Math.abs(v))}g.sort((a,b)=>a-b);K=Math.max(1.6,Math.min(9,(g[g.length*.75|0]||0)*2.2))}
 // フード付きは、いちばん上が真ん中までつながっていて幅が広い。えりぐりより広く深い線を探す
 const row=Math.min(...T)+Math.round(u/s);let a=W>>1,z=a;while(a>0&&A[row*W+a-1])a--;while(z<W-1&&A[row*W+z+1])z++;const hood=A[row*W+(W>>1)]&&z-a>22*u/s;
 const C=raw?1.5*u:2,all=[];let best=null;for(let cx=W/2-C;cx<=W/2+C;cx+=raw?.5*u:2)for(let w=(hood?12.4:5.4)*u/s;w<=(hood?18:12.4)*u/s;w+=.5*u){const yt=Math.min(T[Math.round(cx-w)]??H,T[Math.round(cx+w)]??H);if(yt>H*.5)continue;
  for(let yb=yt+3*u;yb<Math.min(H-4,(hood?20:26)*u/s);yb+=.35*u)for(const p of[1.15,1.35,1.6,2,2.6,3.5,4.6]){let n=0,e=0,g=0;const G=[0,0,0,0];for(let t=-.94;t<=.95;t+=.09){const X=cx+w*t,D=yb-yt,Y=yb-D*Math.abs(t)**p,sl=-D*p*Math.abs(t)**(p-1)*Math.sign(t)/w,l=Math.hypot(sl,1),v=edge(X,Y,-sl/l,1/l,2);n++;if(v===null)continue;const z=Math.min(1,Math.abs(v)/K);e+=z;G[Math.min(3,(t+1)*2|0)]+=z;g+=Math.max(-1,Math.min(1,v/K))}
   const f=e/n*.5+Math.abs(g)/n*.3+(g>0?g/n*.2:0)+.3*w/(18*u/s)+(hood?.035*(yb-yt)*s/u:0);if(raw&&e/n>.6)all.push({f,e:e/n,lo:Math.min(...G)/(n/4),cx,w,yb,yt,p});if(!best||f>best.f)best={f,e:e/n,cx,w,yb,yt,p}}}
 if(raw&&best&&!hood)best=inner(all,front(all,best,u),u);
 if(!best||best.f<.5)return best?{...best,hood,pts:null}:null;
 // 選んだ曲線から±0.6cmの中で、境目にぴったり合わせる(となりの点と大きくずれないように)
 const b=best,N=41,R=Math.round((raw?.95:.6)*u),P=[];for(let i=0;i<N;i++){const t=-1+2*i/(N-1),D=b.yb-b.yt,sl=t?-D*b.p*Math.abs(t)**(b.p-1)*Math.sign(t)/b.w:0,l=Math.hypot(sl,1);P.push([b.cx+b.w*t,b.yb-D*Math.abs(t)**b.p,-sl/l,1/l])}
 const M=2*R+1,S=[],B=[];P.forEach(([X,Y,nx,ny],i)=>{S[i]=[];B[i]=[];for(let j=0;j<M;j++){const o=j-R,v=edge(X+nx*o,Y+ny*o,nx,ny,1.5),g=(v===null?0:Math.min(14,Math.abs(v)))-Math.abs(o)*.25;let q=-1e9,z=0;if(!i)q=0;else for(let h=Math.max(0,j-1);h<=Math.min(M-1,j+1);h++){const r=S[i-1][h]-Math.abs(h-j)*2;if(r>q){q=r;z=h}}S[i][j]=q+g;B[i][j]=z}});
 let j=S[N-1].indexOf(Math.max(...S[N-1]));const O=[];for(let i=N-1;i>=0;i--){O[i]=j-R;j=B[i][j]}
 let sure=0;const part=[0,0,0,0];const pts=P.map(([X,Y,nx,ny],i)=>{let o=0,q=0;for(let h=-6;h<=6;h++){const e=O[i+h];if(e!==undefined){const z=Math.exp(-h*h/14);o+=e*z;q+=z}}o/=q;const v=edge(X+nx*o,Y+ny*o,nx,ny,1.5);if(i>1&&i<N-2){const z=v===null?0:Math.min(1,Math.abs(v)/K);sure+=z;part[Math.min(3,(i-2)*4/(N-4)|0)]+=z/((N-4)/4)}return[(X+nx*o)*k,(Y+ny*o)*k]});return{hood,sure:sure/(N-4),lo:Math.min(...part),f:b.f,e:b.e,K,w:b.w*k,yb:b.yb*k,yt:b.yt*k,p:b.p,cx:b.cx*k,pts}}

// 写真の中で服がある範囲(上端・下端)と、えりの線。1枚につき1回だけ調べる
const memo=new Map();function about(m,cat,s,raw){const key=m.src+cat+s.toFixed(3);let r=memo.get(key);if(r)return r;const W=164,H=Math.max(1,Math.round(W*m.naturalHeight/m.naturalWidth)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0,W,H);const d=x.getImageData(0,0,W,H).data,k=m.naturalWidth/W,lit=(()=>{let n=0,t=0;for(let i=0;i<d.length;i+=16)if(d[i+3]>200){n++;t+=d[i]*.3+d[i+1]*.59+d[i+2]*.11}return n?t/n/255:.5})(),on=y=>{let n=0;for(let i=0;i<W;i++)n+=d[(y*W+i)*4+3]>128;return n>2};let a=0,b=H-1;while(a<b&&!on(a))a++;while(b>a&&!on(b))b--;
 let l=W,z=0;for(let i=0;i<W*H;i++)if(d[i*4+3]>128){l=Math.min(l,i%W);z=Math.max(z,i%W)}
 r={lit,l:l*k,r:(z+1)*k,top:a*k,bot:(b+1)*k,hem:(()=>{let y=b;while(y>a&&d[(y*W+(W>>1))*4+3]<=128)y--;return(y+1)*k})(),n:cat==='up'?neck(m,s,raw):null};memo.set(key,r);return r}
// 撮ったままの写真は、服が傾いたり、首が真ん中からずれたりしている。左右がいちばんよく重なる軸を探し、まっすぐ真ん中に置き直す。ハンガーの端も落とす
const PAD=140;
function pose(m){const w0=m.naturalWidth,h0=m.naturalHeight,k=w0/82,W=82,H=Math.ceil(h0/k),[c,x]=cv(W,H);x.drawImage(m,0,0,W,h0/k);const d=x.getImageData(0,0,W,H).data,A=new Float32Array(W*H);let sx=0,sy=0,n=0,top=H,bot=0;for(let i=0;i<W*H;i++){const a=A[i]=d[i*4+3]/255;if(a>.5){const X=i%W,Y=i/W|0;n++;sx+=X;sy+=Y;top=Math.min(top,Y);bot=Math.max(bot,Y)}}if(!n)return null;
 const px=sx/n+.5,py=sy/n+.5,al=(a,b)=>{a-=.5;b-=.5;const X=Math.floor(a),Y=Math.floor(b);if(X<0||Y<0||X>=W-1||Y>=H-1)return 0;const u=a-X,v=b-Y,i=Y*W+X;return(A[i]*(1-u)+A[i+1]*u)*(1-v)+(A[i+W]*(1-u)+A[i+W+1]*u)*v};
 const sc=(t,o)=>{const cs=Math.cos(t),sn=Math.sin(t);let a=0,b=0;for(let v=top-py;v<=bot-py;v+=1.5)for(let u=1;u<42;u+=1.5){const X=px+o*cs-v*sn,Y=py+o*sn+v*cs,l=al(X-u*cs,Y-u*sn),r=al(X+u*cs,Y+u*sn),g=u<23?1:.3;a+=g*Math.min(l,r);b+=g*Math.max(l,r)}return a/(b||1)};
 let B=[-1,0,0];const go=(t0,t1,dt,o0,o1,d0)=>{for(let t=t0;t<=t1+1e-9;t+=dt)for(let o=o0;o<=o1+1e-9;o+=d0){const q=sc(t,o)-Math.abs(t)*.02;if(q>B[0])B=[q,t,o]}};const D=Math.PI/180;go(-14*D,14*D,2*D,-5,5,1);{const[,t,o]=B;go(t-1.5*D,t+1.5*D,.5*D,o-.75,o+.75,.25)}
 const[f,t,o]=B;return{f,t,x:(px+o*Math.cos(t))*k,y:(py+o*Math.sin(t))*k}}
// 軸をまっすぐ真ん中に置いた写真。肩の上に残ったハンガーの端は、服の色と見くらべて、薄いときだけ消す
function upright(m,P,up){const W=m.naturalWidth+PAD*2,H=m.naturalHeight+PAD*2,lay=(x,k,dy)=>{x.setTransform(k,0,0,k,0,0);x.translate(W/2,P.y+dy);x.rotate(-P.t);x.drawImage(m,-P.x,-P.y);x.setTransform(1,0,0,1,0,0)};
 // 仕上げた服の画像と同じように、服の上の端を画像の上の端にそろえる
 const[s,t]=cv(W/7|0,H/7|0);lay(t,1/7,PAD);const e=t.getImageData(0,0,s.width,s.height).data;let up0=3;while(up0<e.length&&e[up0]<=128)up0+=4;const[q,z]=cv(W,H);z.imageSmoothingQuality='high';lay(z,1,PAD-((up0>>2)/s.width|0)*7+4);
 if(up){const im=z.getImageData(0,0,W,H*.45|0),d=im.data,h=im.height,B=new Map();let n=0,top=0;while(top<h-1){let a=0;for(let x=0;x<W;x+=4)a+=d[(top*W+x)*4+3]>128;if(a>2)break;top++}
  for(let y=top+14*U;y<h;y+=4)for(let x=0;x<W;x+=4){const i=(y*W+x)*4;if(d[i+3]>240){const k=d[i]>>4<<8|d[i+1]>>4<<4|d[i+2]>>4;B.set(k,(B.get(k)||0)+1);n++}}
  const pal=[...B].filter(e=>e[1]>n*.01).map(([k])=>[(k>>8)*16+8,(k>>4&15)*16+8,(k&15)*16+8]),own=i=>pal.some(c=>Math.hypot(c[0]-d[i],c[1]-d[i+1],c[2]-d[i+2])<50),run=new Int16Array(W),at=new Int32Array(W);
  if(pal.length)for(let x=0;x<W;x++){if(Math.abs(x-W/2)<7*U)continue;let y=top;while(y<h&&d[(y*W+x)*4+3]<=60)y++;const a=y;if(a>top+8*U)continue;while(y<h&&y-a<3*U&&(d[(y*W+x)*4+3]<=200||!own((y*W+x)*4)))y++;if(y<h&&y-a>4&&y-a<3*U){run[x]=y-a+2;at[x]=a}}
  // 続いて見つかった所だけ(ふちの影や、柄の点は消さない)
  let hit=false;for(let x=0;x<W;){if(!run[x]){x++;continue}let e=x,big=0;while(e<W&&run[e])big=Math.max(big,run[e++]);if(e-x>1.5*U&&big>.7*U){hit=true;for(let c=x;c<e;c++){// となりの列とそろえて、消したあとの肩の線をなめらかにする
     const v=[];for(let i=Math.max(x,c-9);i<=Math.min(e-1,c+9);i++)v.push(at[i]+run[i]);v.sort((a,b)=>a-b);const z=Math.max(at[c]+run[c],v[v.length>>1]);for(let y=0;y<z;y++)d[(y*W+c)*4+3]=0}}x=e}if(hit)z.putImageData(im,0,0)}
 return Object.assign(q,{naturalWidth:W,naturalHeight:H,src:m.src+'#'})}
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
// マネキンの首と胸を、本人の肌の色にした絵を作る。布の織り目は消して、丸みの影だけを使う。body = 胸まで、neck = 首だけ(下は布へなじませる)
function dress(K,av){if(K.body)return;const R=10,w=TW*R,h=(SKT-SKB)*R,r=av.naturalWidth/w,off=(TH-T0-SKT)*R,cutY=(SKT-CUT)*R;
 const base=()=>{const[c,x]=cv(w,h);x.imageSmoothingQuality='high';x.drawImage(av,0,(off+cutY)*r,w*r,(h-cutY)*r,0,cutY,w,h-cutY);x.drawImage(av,0,(off+cutY)*r,w*r,4*r,0,cutY-12,w,13);return[c,x]};
 const[b,x]=base(),[s,y]=cv(w/15,h/15);y.imageSmoothingQuality='high';y.drawImage(b,0,0,s.width,s.height);const im=y.getImageData(0,0,s.width,s.height),d=im.data,V=[];for(let i=0;i<d.length;i+=4)if(d[i+3]>240)V.push(d[i]);V.sort((a,b)=>a-b);const m=V[V.length>>1]||200;
 for(let i=0;i<d.length;i+=4){const f=d[i+3]>30?Math.max(.55,Math.min(1.12,(d[i]/m-1)*1.2+1)):.8;for(let j=0;j<3;j++)d[i+j]=K.skin[j]*f;d[i+3]=255}y.putImageData(im,0,0);
 x.globalCompositeOperation='source-in';x.drawImage(s,0,0,w,h);x.globalCompositeOperation='source-atop';
 // 首の丸みと、あごが首に落とす影
 const e=x.createLinearGradient(w/2-62,0,w/2+62,0);for(const[t,a]of[[0,.34],[.2,.1],[.42,0],[.66,0],[.85,.12],[1,.36]])e.addColorStop(t,`rgba(40,18,8,${a})`);const nh=cutY+42;x.fillStyle=e;x.fillRect(0,0,w,nh-30);
 const f=x.createLinearGradient(0,cutY-10,0,cutY+60);f.addColorStop(0,'rgba(30,14,8,.36)');f.addColorStop(1,'rgba(30,14,8,0)');x.fillStyle=f;x.fillRect(0,0,w,h);
 // 首の上の角は、あごの横からはみ出さないように丸く落とす
 x.globalCompositeOperation='destination-out';x.fillStyle='#000';for(const s of[-1,1]){const X=v=>w/2+s*v;x.beginPath();x.moveTo(X(36),cutY-14);x.quadraticCurveTo(X(50),cutY+16,X(66),cutY+58);x.lineTo(X(110),cutY+58);x.lineTo(X(110),cutY-14);x.closePath();x.fill()}
 const[n,z]=cv(w,h);z.drawImage(b,0,0);z.globalCompositeOperation='destination-in';const g=z.createLinearGradient(0,cutY+60,0,cutY+100);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');z.fillStyle=g;z.fillRect(0,0,w,h);K.body=b;K.neck=n}
// 高さは床からのcm。NB = 首のつけ根、WZ = 腰
const CHIN=153,CUT=155,LIN=149,SKT=170,SKB=116,NB=149,WZ=105,TW=90,TH=180,T0=10,VIEW=166;let stand=null;
const load=()=>stand||=new Promise((ok,no)=>{const m=new Image;m.onload=()=>m.decode().catch(()=>{}).then(()=>ok(m));m.onerror=()=>{stand=null;no(Error('img'))};m.src='img/avatar-torso.webp'});
// p = 1cmが何ドットか、fy = 床の高さ(ドット)
// K = 自分の顔(kao.js)。あるときは、木のふたの代わりに頭をのせ、首を本人の肌の色にする。ないときの絵は、今までと1ドットも変わらない
function paint(c,g,T,L,F,p,fy,K){const w=c.width,h=c.height,cx=w/2,g_=(x,f)=>{x.save();f();x.restore()};
 const put=(x,G,y)=>{const{m,cm,b}=G,H=cm*m.naturalHeight/m.naturalWidth;x.imageSmoothingQuality='high';x.drawImage(m,cx-cm*p/2,y,cm*p,H*p)};
 // 影だけを落とす。絵そのものは画面の外に描く。Safariはfilterが使えないので影の機能を使う
 const cast=(x,im,dy,bl,a,op)=>g_(x,()=>{x.globalCompositeOperation=op;x.shadowColor=`rgba(12,9,6,${a})`;x.shadowBlur=bl*p*2;x.shadowOffsetX=w*2;x.shadowOffsetY=dy*p;x.drawImage(im,-w*2,0)});
 const layer=(G,y)=>{const[k,x]=cv(w,h);put(x,G,y);if(G.b<1)g_(x,()=>{x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(0,0,0,${1-G.b})`;x.fillRect(0,0,w,h)});if(G.b>1)g_(x,()=>{const[q,z]=cv(w,h);z.drawImage(k,0,0);x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,G.b-1);x.drawImage(q,0,0)});return k};
 const st=x=>{x.imageSmoothingQuality='high';if(!K)return x.drawImage(c.av,cx-TW*p/2,fy-(TH-T0)*p,TW*p,TH*p);
  // 首より下のマネキン(えりの中では肌の色が上に重なる)
  const r=c.av.naturalHeight/TH,t=TH-T0-LIN;x.drawImage(c.av,0,t*r,c.av.naturalWidth,(TH-t)*r,cx-TW*p/2,fy-LIN*p,TW*p,(TH-t)*p)};
 // 肌の色の首と頭。full = 胸元まで肌の色(えりの中に見える分)
 const me=(x,full)=>{x.imageSmoothingQuality='high';x.drawImage(full?K.body:K.neck,cx-TW*p/2,fy-SKT*p,TW*p,(SKT-SKB)*p);const q=p*K.s/KAO.S;x.drawImage(K.c,cx+K.x*p-KAO.CX*q,fy-(CHIN+K.y)*p-KAO.CY*q,K.c.width*q,K.c.height*q)};
 const wall=k=>cast(g,k,5,6,.13,'destination-over');g.clearRect(0,0,w,h);st(g);if(K&&!T)me(g);
 // 撮ったままの服は、胴がトルソーより細く写ることがある。着ていれば見えないはずの、服の横からのぞく胴は描かない
 if(T?.raw){const q=T.cm/T.m.naturalWidth,y=fy-(NB+T.a.top*q+1.6)*p;g.clearRect(0,y+(T.a.top*q+10)*p,w,(T.a.hem-T.a.top)*q*p-11*p)}
 if(K&&T){const[k,x]=cv(w,h);me(x);g.drawImage(k,0,0);wall(k)}
 // 靴は店のように、台の横の床に置く
 if(F){const q=Math.min(F.cm/F.m.naturalWidth,30/(F.a.r-F.a.l)),[k,x]=cv(w,h);x.imageSmoothingQuality='high';x.drawImage(F.m,cx+(34-(F.a.l+F.a.r)/2*q)*p,fy+(3-F.a.bot*q)*p,F.m.naturalWidth*q*p,F.m.naturalHeight*q*p);cast(g,k,.5,.9,.4,'destination-over');g.drawImage(k,0,0)}
 if(L){const q=L.cm/L.m.naturalWidth,len=(L.a.bot-L.a.top)*q,y=fy-Math.max(WZ,len+2.5)*p-L.a.top*q*p,k=layer(L,y);cast(g,k,.7,1.1,.34,'source-atop');g.drawImage(k,0,0);wall(k)}
 // shut = 上まで閉めたフード(線の底が平ら)。フードが首を囲んで立つので、ジッパーの上端を首のつけ根より上に置く。フードの先が画面から出ない所まで
 if(T){const q=T.cm/T.m.naturalWidth,n=T.a.n,shut=n?.hood&&n.p>2.5,an=shut?Math.min((n.yb-U)*q+1,VIEW-NB-1.5+T.a.top*q):n?.hood?n.yb*q-4:T.a.top*q+(n?.p<1.3?2.4:1.6),y=fy-(NB+an)*p,k=layer(T,y);cast(g,k,1.2,1.3,.5,'source-atop');g.drawImage(k,0,0);wall(k);
  if(n?.pts){// 閉めたフードで見つかる線は、縁の下のぬい目。首が見えるのはその1cm上、ジッパーへ向かって下がる縁の内側だけ
   const N=shut?Array.from({length:41},(_,i)=>{const t=i/20-1;return[n.cx+n.w*t,n.yb-U-1.2*(n.yb-n.yt)*Math.abs(t)**1.85]}):n.pts,P=N.map(([a,b])=>[cx-T.cm*p/2+a*q*p,y+b*q*p]),A=P[0],Z=P.at(-1),hole=x=>{x.beginPath();x.moveTo(A[0],0);for(const[a,b]of P)x.lineTo(a,b);x.lineTo(Z[0],0);x.closePath()};
   // えりの中に見える首
   const[nk,x]=cv(w,h);g_(x,()=>{hole(x);x.clip();x.beginPath();x.rect(0,0,w,fy-120*p);x.clip();K?me(x,1):st(x)});
   const[fr,z]=cv(w,h);z.drawImage(k,0,0);g_(z,()=>{z.globalCompositeOperation='destination-out';hole(z);z.fill()});
   // 首が、えりの内側に落とす影
   const[sh,e]=cv(w,h);cast(e,nk,.3,.6,.42,'source-over');cast(e,nk,1.2,2.6,.5,'source-over');g_(e,()=>{e.globalCompositeOperation='destination-in';e.drawImage(k,0,0)});g_(e,()=>{e.globalCompositeOperation='destination-in';hole(e);e.fill()});g.drawImage(sh,0,0);
   // 前のえりが、首に落とす影。フードの中は少し暗い
   const v=1-T.a.lit*.75;cast(x,fr,-.1,.6,.3+.35*v,'source-atop');cast(x,fr,0,2.6,.15+.3*v,'source-atop');if(shut)cast(x,fr,-.4,1.6,.5,'source-atop');if(n.hood)cast(x,k,0,2,.04+.2*v,'source-atop');g.drawImage(nk,0,0)}}}

// 画面。コーデ画面の「並べて見る」はそのまま残し、押したときだけ、同じ場所にトルソーを出す。服の選び方・保存は同じものを使う
const $=i=>document.getElementById(i),app=$('app');document.head.append(Object.assign(document.createElement('style'),{textContent:`
#avWho{display:none}.mix.avOn #avWho:not([hidden]){display:block}#avBtn,#avWho{font-size:13px;letter-spacing:.06em;text-decoration:underline;text-underline-offset:7px;text-decoration-thickness:1px;padding:0 12px;white-space:nowrap}#avBtn{display:none}.mix #avBtn:not([hidden]){display:block}.mix:has(#mc.mi) :is(#avBtn,#avWho){display:none!important}
#avBox{position:absolute;inset:0;pointer-events:none;display:none}.mix.avOn #avBox{display:block}#avBox canvas{position:absolute;left:0;top:0;opacity:0;transition:opacity .2s}#avBox canvas.in{opacity:1}#avBox canvas.out{transition-delay:.1s}
.avOn .vw{opacity:0}.avOn #adb{display:none}.mix.avOn #mc:has(#ms:not(:empty)){bottom:2px}.mix.avOn #mc>#ms{line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mix.avOn #mc:has(#ms:not(:empty))>div:not(#hit){margin-top:3px}`}));
const btn=Object.assign(document.createElement('button'),{id:'avBtn',textContent:'マネキンに着せる',hidden:true}),box=Object.assign(document.createElement('div'),{id:'avBox'});box.setAttribute('aria-hidden','true');who=Object.assign(document.createElement('button'),{id:'avWho',type:'button',hidden:true});$('try').after(btn,who);$('mix').before(box);
const M=window.KAO_M={on:false,me:null};M.ready=(async()=>{try{M.on=localStorage.getItem('closet-model')==='kao'}catch{}const v=await KAO.store.read();if(v)M.me=await KAO.open(v).catch(()=>null);if(!M.me)M.on=false})();M.ready.then(()=>R&&set());
who.onclick=()=>KAO.sheet(M,()=>{last='';set()});
let on=false,vis=false,last='',R=null,size=null,q=0;
const piece=k=>{const r=R?.[k];if(!r?.u)return null;const m=r.u.children[r.i]?.firstChild,it=r.e[r.i].it;if(!m?.naturalWidth)return m?'wait':null;const f=it.fit||{},s=f.s>.3&&f.s<3?f.s:1,cm=88.4*size(m,it).k*Math.min(1,{up:1,low:1.12,foot:.51}[k]*m.naturalWidth/m.naturalHeight)*s;return it.raw?tidy(k,m,cm,f.b>.3?f.b:1,s):{m,cm,b:f.b>.3?f.b:1,s}};
function show(){cancelAnimationFrame(q);q=requestAnimationFrame(async()=>{if(!vis||!app.classList.contains('mix'))return;let av;try{av=await load();await M.ready}catch{off();$('ms').textContent='マネキンを読み込めませんでした。もう一度押してください。';return}
 const T=piece('up'),L=piece('low'),F=piece('foot');if([T,L,F].includes('wait'))return;const K=M.on?M.me:null,view=K?180:VIEW;if(K)dress(K,av);const S=$('stage').getBoundingClientRect(),d=Math.min(3,devicePixelRatio||1),w=Math.round(S.width*d),h=Math.round(app.getBoundingClientRect().bottom-S.top)*d|0,fl=(app.getBoundingClientRect().bottom-parseFloat(getComputedStyle(app,'::after').height)-S.top+13)*d,p=Math.min((fl-4*d)/view,w*.97/92),key=[T,L,F].flatMap(x=>x?[x.m.src,x.cm,x.b]:[0]).concat(w,h,p,K?[K.id,K.x,K.y,K.s]:0).join();if(!vis||key===last)return;last=key;
 const u=T?T.cm/T.m.naturalWidth*U:1;if(T)T.a=about(T.m,'up',u,T.raw);if(L)L.a=about(L.m,'low',1);if(F)F.a=about(F.m,'foot',1);const c=document.createElement('canvas');c.width=w;c.height=h;c.style.width=w/d+'px';c.style.height=h/d+'px';c.av=av;paint(c,c.getContext('2d'),T,L,F,p,fl,K);
 for(const o of box.children){o.className='out';setTimeout(()=>{o.width=o.height=0;o.remove()},340)}box.append(c);c.offsetWidth;c.className='in'})}
// 実寸cmの分かる服だけを着せる。撮ったままの写真(raw)は、まっすぐに直してえりの線がはっきり見つかったものだけ。だめな服は、今までの並べる画面で見せる
const seen=new Map(),kept=new Map();
function tidy(k,m,cm,b,s){const v=seen.get(m.src);if(!v?.ok)return null;let c=kept.get(m.src);if(!c){c=upright(m,v.P,k==='up');kept.set(m.src,c);if(kept.size>4)kept.delete(kept.keys().next().value)}return{m:c,cm:cm*c.naturalWidth/m.naturalWidth,b,s,raw:1}}
function judge(k,m,cm){const P=pose(m);if(!P||P.f<.9)return{ok:false,P};const c=upright(m,P,k==='up'),w=cm*c.naturalWidth/m.naturalWidth;if(k==='low')return{ok:true,P};const q=about(c,'up',w/c.naturalWidth*U,1),n=q.n;
 // 上のほうが肩の幅まで広がらないものは、人が着て写っているなど、服だけの写真ではない
 const[a,x]=cv(c.naturalWidth/4|0,1);x.drawImage(c,0,q.top+7*U,c.naturalWidth,1,0,0,a.width,1);const d=x.getImageData(0,0,a.width,1).data;let g=0;for(let i=3;i<d.length;i+=4)g+=d[i]>128;return{ok:!!n?.pts&&n.e>.7&&n.f>.8&&n.sure>.65&&g*4*w/c.naturalWidth>27,P,n,sh:g*4*w/c.naturalWidth}}
let wait=0;const rough=k=>{const r=R?.[k],it=r?.u&&r.e[r.i].it;return it&&!it.sample&&it.raw?r:null};
const fine=()=>['up','low'].every(k=>{const r=R?.[k];if(!r?.u)return true;const it=r.e[r.i].it;return it.sample||it.cm>0&&(!it.raw||!!seen.get(r.u.children[r.i]?.firstChild?.src)?.ok)});
// 調べるのは、指が止まってから。1枚につき1回だけ
function look(){clearTimeout(wait);if(!['up','low'].some(k=>{const r=rough(k);return r&&!seen.has(r.u.children[r.i]?.firstChild?.src)}))return;wait=setTimeout(()=>{for(const k of['up','low']){const r=rough(k),m=r?.u.children[r.i]?.firstChild,it=r?.e[r.i].it;if(!m||!(it.cm>0)||seen.has(m.src))continue;if(!m.naturalWidth){m.addEventListener('load',look,{once:true});continue}const f=it.fit||{},s=f.s>.3&&f.s<3?f.s:1;let v;try{v=judge(k,m,88.4*size(m,it).k*Math.min(1,{up:1,low:1.12}[k]*m.naturalWidth/m.naturalHeight)*s)}catch(e){console.warn('avatar',e);v={ok:false}}seen.set(m.src,v)}set()},on?150:400)}
function set(){vis=on&&fine()&&!!(R?.up?.u||R?.low?.u);app.classList.toggle('avOn',vis);btn.hidden=!(R?.up?.u||R?.low?.u)||!fine();btn.textContent=on?'並べて見る':'マネキンに着せる';who.hidden=!vis;who.textContent='モデル：'+(M.me&&M.on?'自分':'マネキン');if(vis)show();else{last='';box.replaceChildren()}look()}
const off=()=>{on=false;set()};btn.onclick=()=>{on=!on;set()};
new ResizeObserver(()=>vis&&show()).observe($('stage'));
// 本体のwear()から、選んだ服が変わるたびに呼ばれる
window.AVATAR={neck,paint:async(c,K,p,fy)=>{c.av=await load();dress(K,c.av);const T=vis&&piece('up');if(T&&T!=='wait')T.a=about(T.m,'up',T.cm/T.m.naturalWidth*U,T.raw);paint(c,c.getContext('2d'),T&&T!=='wait'?T:null,null,null,p,fy,K)},judge:(m,cm=82)=>judge('up',m,cm),off:()=>on&&off(),wear(rows,sz){R=rows;size=sz;set()}};
})();
