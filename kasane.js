// 重ね着。ニットの下にハイネックやレースなど、上の服の下にもう1着を着せる
// 服の写真は描き直さない。見えるのは2か所だけ: 上の服のえりの中と、すその下。丈(cm)の長いほうが、すそから出る
// ジップパーカーやジャケットは、前を開けて中の服を見せる。下に重ねるのは2着まで(上の服と合わせて3枚)
(()=>{
const U=14,R=2,cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return[c,c.getContext('2d',{willReadFrequently:w<400})]};
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
// 1着の形を調べる(1枚につき1回)。cmは写真の横幅。返す数字は、写真の左上からのcm
const memo=new Map();function form(g){const{m,cm}=g,key=m.src+'|'+cm.toFixed(2);if(m.shape)return m.shape;let r=memo.get(key);if(r)return r;
 const h=cm*m.naturalHeight/m.naturalWidth,[c,x]=cv(cm*R,h*R),W=c.width,H=c.height;x.drawImage(m,0,0,W,H);const d=x.getImageData(0,0,W,H).data,on=(a,b)=>d[(b*W+a)*4+3]>128;
 const row=y=>{let a=0,b=W-1;while(a<W&&!on(a,y))a++;while(b>a&&!on(b,y))b--;return a<b?[a,b]:null};
 let top=0;while(top<H-1&&!row(top))top++;
 // 胴の真ん中: 高さの4割から8割の、左右の端のまんなか(袖が片方だけ広がっていても、肩の真ん中とならす)
 const n=STUDIO.neck(m,cm/m.naturalWidth*U,g.raw),k=cm/m.naturalWidth,cx=cm/2,mid=Math.round(cx*R);
 // 肩の高さ: 胸から上へ見ていき、幅が24cmより細くなる所(フードは、その上でまた広がる)。キャミソールのように細くならない服は、ひもの上の端
 const span=y=>{const q=row(y);return q?q[1]-q[0]:0};let ch=top;while(ch<H-1&&span(ch)<34*R)ch++;if(ch<H-1&&ch-top<36*R)ch=Math.min(H-1,Math.max(ch,top+9*R));let sh=ch;while(sh>top&&span(sh)>=24*R)sh--;
 // 首まわりがいちばん細い所(幅の広いフード)
 let pinch=false;if(sh<=top+R){let big=0,m=0,v=1e9;for(let y=top;y<Math.min(H,top+36*R);y++){big=Math.max(big,span(y));if(y>top+10*R&&span(y)<Math.min(v,big*.86)&&big>24*R){v=span(y);m=y}}if(m&&span(Math.min(H-1,m+8*R))>v*1.2){sh=m;pinch=true}else while(sh<H-1&&span(sh)<24*R)sh++}
 const solid=(()=>{let k=0,t=0;for(let y=top+2*R;y<sh;y+=2){t++;k+=on(Math.min(W-1,Math.max(0,mid)),y)}return t?k/t:0})();if(sh-top>15*R&&solid<.5)sh=top+R;const good=v=>!!v?.pts&&v.e>.7&&v.f>.7&&v.sure>.6&&v.yb-v.yt>4*U/(cm/m.naturalWidth*U),hood=pinch||sh-top>15*R||!!n?.hood&&good(n);
 // 首が筒になって立つ服(ハイネック)
 const u=row(Math.min(H-1,top+3*R)),hi=!hood&&sh-top>4*R&&!!u&&u[1]-u[0]<17.5*R;
 // えりの線。はっきりしなければ、ふつうの丸首の深さと幅だけで探し直す(胸の柄や編み目を、えりと間違えないように)
 const crew=hi?null:good(n)?n:hood?null:STUDIO.neck(m,cm/m.naturalWidth*U,0,0,1),sure=!!crew?.pts;
 // すそ: 真ん中あたりの、いちばん下
 const col=a=>{let y=H-1;while(y>0&&!on(a,y))y--;return y+1},hem=[...Array.from({length:33},(_,i)=>col(Math.max(0,Math.min(W-1,mid+i-16))))].sort((p,q)=>p-q)[20];
 // 胴の幅: すその少し上で、真ん中から袖とのすき間まで。袖がくっついて写っていれば、いちばん細い所を使う
 const L=[],Z=[];for(let y=Math.max(0,hem-14*R);y<hem-R;y++){const go=d=>{let v=mid,e=0;for(let u=mid;u>0&&u<W-1;u+=d){if(on(u,y)){v=u;e=0}else if(++e>(Math.abs(u-mid)<6*R?6*R:0))break}return v},a=go(-1),b=go(1);if(b-a>16*R){L.push(mid-a);Z.push(b-mid)}}
 // l,r = すそのすぐ上のいちばん細い所(外の服)、il,ir = すその上の胴の幅(下の服)
 const lim=(v,o,g)=>{const q=v.length?g(v):22*R;return Math.min(q,(o.length?g(o):22*R)+3*R,33*R)},thin=v=>Math.min(...v.slice(-4*R)),body=v=>med(v.slice(0,-3*R).length?v.slice(0,-3*R):v),l=lim(L,Z,thin),z=lim(Z,L,thin),il=lim(L,Z,body),ir=lim(Z,L,body);
 r={h,top:top/R,sh:sh/R,hem:hem/R,cx,l:cx-l/R,r:cx+z/R,il:cx-il/R,ir:cx+ir/R,hi,hood,n:sure?{...crew,k}:null,base:(hi||hood?sh-1.5*R:top)/R,len:(hem-(hi||hood?sh-1.5*R:top))/R};memo.set(key,r);if(memo.size>80)memo.delete(memo.keys().next().value);return r}
// 影だけを落とす。Safariはfilterが使えないので影の機能を使う。ぼけた物なので、4分の1の大きさで作って広げる(iPhoneで待たせない)
const cast=(x,im,dy,bl,a,op,p)=>{const k=im.width>500?4:2,[c,z]=cv(im.width/k,im.height/k);z.shadowColor=`rgba(12,9,6,${a})`;z.shadowBlur=bl*p*2/k;z.shadowOffsetX=c.width*2;z.shadowOffsetY=dy*p/k;z.imageSmoothingQuality='high';z.drawImage(im,-c.width*2,0,c.width,c.height);x.save();x.globalCompositeOperation=op;x.imageSmoothingQuality='high';x.drawImage(c,0,0,im.width,im.height);x.restore();c.width=0};
const shade=(c,b)=>{if(b===1)return;const x=c.getContext('2d');x.save();if(b<1){x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(0,0,0,${1-b})`;x.fillRect(0,0,c.width,c.height)}else{const[q,z]=cv(c.width,c.height);z.drawImage(c,0,0);x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,b-1);x.drawImage(q,0,0);q.width=0}x.restore()};
// 前の合わせ目(ジッパーやボタンの列)。真ん中の近くで、上から下までまわりと明るさが違う線を探す。無ければ真ん中
const ss=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a||1)));return t*t*(3-2*t)};
const seams=new Map();function seam(g,f){const key=g.m.src;let r=seams.get(key);if(r)return r;const k=4,[c,x]=cv(g.cm*k,f.h*k),W=c.width;x.drawImage(g.m,0,0,W,c.height);const d=x.getImageData(0,0,W,c.height).data,y0=Math.round((f.n?f.n.yb*f.n.k:f.sh)*k+3*k),y1=Math.min(c.height-1,Math.round((f.hem-3)*k)),lit=(a,b)=>{const i=(b*W+Math.round(a))*4;return d[i]*.3+d[i+1]*.59+d[i+2]*.11};
 let B={v:0,a:f.cx,b:f.cx},base=[];const sc=(a,b)=>{const V=[];for(let y=y0;y<=y1;y+=3){const X=(a+(b-a)*(y-y0)/(y1-y0||1))*k,q=lit(X,y);V.push(Math.min(Math.abs(q-lit(X-k*1.1,y)),Math.abs(q-lit(X+k*1.1,y))))}return V.length?med(V):0};
 for(let a=-5;a<=5;a+=.25)for(let b=-5;b<=5;b+=.25)if(Math.abs(a-b)<=4){const v=sc(f.cx+a,f.cx+b)-Math.abs(a)*.15-Math.abs(b)*.15;base.push(v);if(v>B.v)B={v,a:f.cx+a,b:f.cx+b}}
 if(B.v<Math.max(4,med(base)*2.5+2))B={a:f.cx,b:f.cx};r={at:y=>B.a+(B.b-B.a)*Math.max(0,Math.min(1,(y*k-y0)/(y1-y0||1))),y0:y0/k-3};seams.set(key,r);return r}
// 前を gap cm 開けた、手前の布だけの絵。前のはしは写真のまま外へ動かし、わきに近いほど細く見せる(布が横を向くため)
function part2(F,o,sm,gap,p,up){const W=F.width,H=F.height,x=F.getContext('2d'),im=x.getImageData(0,0,W,H),s=im.data,out=x.createImageData(W,H),t=out.data,n=o.n,yb=sm.y0,ya=n?.hood||o.hi||o.hood||!n?yb-6:n.pts[0][1]*n.k,G=y=>gap/2*ss(y,ya,yb+7)*(.82+.18*ss(y,yb,o.hem)),half=y=>Math.min(G(y),.4*Math.min(sm.at(y)-o.il,o.ir-sm.at(y)));
 for(let j=0;j<H;j++){const y=(j-up)/p,g=Math.max(0,half(y))*p,c=sm.at(y)*p,D=[(c/p-o.il)*p,(o.ir-c/p)*p];for(let i=0;i<W;i++){const e1=Math.abs(i+.5-c),sd=i+.5<c?0:1,q=D[sd],k=(j*W+i)*4;let X=i;if(g>.3&&e1<q){if(e1<g)continue;const e=(1-Math.sqrt(Math.max(0,1-4*g*(e1-g)/q/q)))*q*q/(2*g);X=c+(sd?e:-e)-.5}
   const a=Math.max(0,Math.min(W-2,X|0)),u=X-a,l=(j*W+a)*4,al=s[l+3]*(1-u)+s[l+7]*u;if(!al)continue;const w1=s[l+3]*(1-u)/al,w2=s[l+7]*u/al;t[k]=s[l]*w1+s[l+4]*w2;t[k+1]=s[l+1]*w1+s[l+5]*w2;t[k+2]=s[l+2]*w1+s[l+6]*w2;t[k+3]=al}}
 const[c,z]=cv(W,H);z.putImageData(out,0,0);return{c,half}}
// 開ける服の、えりの中。線が見つかればそれを、立ったえりやフードは、首の太さの穴にする
const jm=new Map();function collarOf(g,f){if(f.n)return f.n;const key=g.m.src;if(jm.has(key))return jm.get(key);const u=g.m.naturalWidth/g.cm;let n=null;if(!f.hood){n=STUDIO.neck(g.m,g.cm/g.m.naturalWidth*U,0,0,1);if(!n?.pts||n.sure<.5)n=null}
 if(!n){const w=f.hood?7.5:7,yb=(f.hood?f.sh+4:f.top+7)*u,d=(f.hood?11:6.5)*u,cx=f.cx*u;n={hood:false,p:1.8,w:w*u,cx,yb,yt:yb-d,pts:Array.from({length:41},(_,i)=>{const t=i/20-1;return[cx+w*u*t,yb-d*Math.abs(t)**1.8]})}}
 n={...n,k:1/u};jm.set(key,n);return n}
// O = 外の服、I = 下の服(重ねた絵でもよい)。len = 下の服の丈(cm)。無ければ写真のまま。O.gap = 前を開ける幅(cm)
// 返す絵は、外の服の写真と同じ左右・同じ大きさで、上に up、下に dn だけ広げたもの(どれも外の服の写真のドット)
const kept=new Map();
function make(O,I,len,Q=1){const gap=O.gap>0?O.gap:0,key=[O.m.src,O.cm.toFixed(2),O.b,gap,I.m.src,I.cm.toFixed(2),I.b,len||0,Q].join('|');let r=kept.get(key);if(r){kept.delete(key);kept.set(key,r);return r}
 const o0=form(O),o=gap?{...o0,n:collarOf(O,o0)}:o0,i=form(I),W=Math.round(O.m.naturalWidth*Q),p=W/O.cm,h0=O.m.naturalHeight*Q;
 const y0=o.sh-i.sh-.3,L=len>0?len:i.len,peek=y0+i.base+L-o.hem,tail=Math.max(0,i.h-i.hem),rise=!o.hi||gap,up=Math.max(0,rise?Math.ceil(-(y0+i.top)*p)+4:0),dn=Math.max(0,Math.ceil((peek+3+tail+o.hem-o.h)*p)),H=Math.ceil(h0)+up+dn;
 const X=v=>v*p,Y=v=>v*p+up;
 const[c,g]=cv(W,H);g.imageSmoothingQuality='high';g.drawImage(O.m,0,up,W,h0);shade(c,O.b);
 const P=o.n?.pts?.map(([a,b])=>[a*Q,b*Q+up]),hole=x=>{x.beginPath();x.moveTo(P[0][0],0);for(const[a,b]of P)x.lineTo(a,b);x.lineTo(P.at(-1)[0],0);x.closePath()};
 // 外の服の、手前の布だけ
 let[f,z]=cv(W,H);z.drawImage(c,0,0);if(P){z.save();z.globalCompositeOperation='destination-out';hole(z);z.fill();z.restore()}
 // 下の服。首と肩は上の服の肩に合わせ、すそは丈に合わせる。前が開いていれば間も見えるので、胸から下を丈に合わせてのばす
 const[n,a]=cv(W,H);a.imageSmoothingQuality='high';const iw=X(I.cm),ix=X(o.cx-i.cx),ks=I.m.naturalHeight/i.h,mid=Math.min(i.sh+20,i.hem-12),hy=o.hem+peek,sy=(hy-(y0+mid))/(i.hem-mid);
 const sx=Math.min(1,(o.r-o.l-.8)/(i.ir-i.il)),ic=(i.il+i.ir)/2,oc=(o.l+o.r)/2,hw=(i.ir-i.il)*sx/2;
 const nk=i.hood?17:11;let seamAt=null;
 if(gap){const sm=seam(O,o);seamAt=part2(f,o,sm,gap,p,up);f.width=0;f=seamAt.c;
  // 開いた前の奥に見える、背中の裏地。下の服が短い時や、首の横で見える
  const[k,e]=cv(W,H),col=(()=>{const[t,w]=cv(1,1);w.drawImage(c,X(o.il+3),Y(o.sh+18),X(o.ir-o.il-6),X(Math.max(4,o.hem-o.sh-22)),0,0,1,1);return w.getImageData(0,0,1,1).data})();
  e.drawImage(c,0,0);e.globalCompositeOperation='source-atop';e.fillStyle=`rgb(${[0,1,2].map(v=>col[v]*.42|0)})`;const ye=P?Math.max(...P.map(v=>v[1])):Y(o.sh+3);if(P){e.save();e.beginPath();e.rect(0,0,W,H);e.moveTo(P[0][0],0);for(const v of P)e.lineTo(...v);e.lineTo(P.at(-1)[0],0);e.closePath();e.clip('evenodd');e.fillRect(0,0,W,H);e.restore()}else e.fillRect(0,0,W,H);e.globalCompositeOperation='destination-over';e.fillRect(X(sm.at(o.hem)-3),Y(o.sh+15),X(6),H);
  g.clearRect(0,0,W,H);g.save();g.beginPath();g.rect(X(o.il+1),0,X(o.ir-o.il-2),Y(o.hem-1.2));g.clip();g.drawImage(k,0,0);g.restore();k.width=0;
  // 下の服をまるごと。わきから外は手前の布に隠れるので、胴の幅だけ。すそに向かって、上の服の幅まで細くする
  a.save();a.beginPath();a.rect(X(o.cx-nk),0,X(nk*2),Y(o.sh+3));a.rect(X(o.il+1.5),Y(o.sh+1.5),X(o.ir-o.il-3),H);a.clip();const st=3;for(let yy=Math.floor(Y(y0));yy<H;yy+=st){const v=(yy-up)/p-y0,src=v<mid?v:mid+(v-mid)/sy,sh=st/p/(v<mid?1:sy);if(src<0||src>=i.h)continue;const q=1+(sx-1)*ss(v,i.sh+6,mid),cx=o.cx+(oc-o.cx)*ss(v,i.sh+6,mid),sc=i.cx+(ic-i.cx)*ss(v,i.sh+6,mid);a.drawImage(I.m,0,src*ks,I.m.naturalWidth,Math.min(sh,i.h-src)*ks,X(cx-sc*q),yy,iw*q,st)}
  a.restore();
  // 見えるのは、上の服の形の中と、えりの上と、すその下(胴の幅だけ)
  const[k2,w]=cv(W,H);w.save();w.beginPath();w.rect(0,0,W,Y(o.hem-4));w.clip();w.drawImage(c,0,0);w.restore();hole(w);w.fill();if(i.hood){const q=v=>X(o.cx+v),y=Y(o.sh-9),z=Y(o.sh+1);w.beginPath();w.moveTo(q(-17),0);w.lineTo(q(-17),y);w.quadraticCurveTo(q(-15),z-X(2),q(-8),z);w.lineTo(q(8),z);w.quadraticCurveTo(q(15),z-X(2),q(17),y);w.lineTo(q(17),0);w.fill()}w.fillRect(X(oc-hw),Y(o.hem-9),X(hw*2),H);const sm2=sm.at(o.hem);w.fillRect(X(sm2-gap/2),Y(o.sh+4),X(gap),H);a.globalCompositeOperation='destination-in';a.drawImage(k2,0,0);a.globalCompositeOperation='source-over';k2.width=0}
 else{if(P){a.save();hole(a);a.clip();a.drawImage(I.m,ix,Y(y0),iw,X(i.h));a.restore()}}
 shade(n,I.b);
 if(P||gap){// 手前の布が、下の服に落とす影
  cast(n.getContext('2d'),f,.1,.5,.34,'source-atop',p);cast(n.getContext('2d'),f,.2,1.8,.26,'source-atop',p);
  // 下の服が、えりの奥に落とす影
  const[s,e]=cv(W,H);cast(e,n,.2,.8,.4,'source-over',p);e.save();e.globalCompositeOperation='destination-in';e.drawImage(c,0,0);e.restore();if(!gap){e.save();e.globalCompositeOperation='destination-in';hole(e);e.fill();e.restore()}g.drawImage(s,0,0);s.width=0;g.drawImage(n,0,0);if(gap)g.drawImage(f,0,0)}
 if(!gap){// 首の後ろから上に出る分(えりの線が見つからない服も、ここは見える)
  if(!o.hi){const[t,b]=cv(W,H);b.imageSmoothingQuality='high';b.save();b.beginPath();b.rect(X(o.cx-nk),0,X(nk*2),Y(o.sh+2));b.clip();b.drawImage(I.m,ix,Y(y0),iw,X(i.h));b.restore();shade(t,I.b);g.save();g.globalCompositeOperation='destination-over';g.drawImage(t,0,0);g.restore();t.width=0}
  // すその下。袖は入れず、胴だけ。外の服のすそより広い分は、布が寄ったものとして縮める
  if(peek+tail>-8){const[s,e]=cv(W,H),[t,b]=cv(W,H);b.drawImage(O.m,0,up,W,h0);
   e.save();e.beginPath();e.rect(X(oc-hw),Y(o.hem-9),X(hw*2),H);e.clip();e.imageSmoothingQuality='high';e.drawImage(I.m,X(oc-ic*sx),Y(hy-i.hem),X(I.cm*sx),X(i.h));e.restore();shade(s,I.b);
   cast(e,t,.3,.5,.34,'source-atop',p);cast(e,t,.9,1.7,.3,'source-atop',p);g.save();g.globalCompositeOperation='destination-over';g.drawImage(s,0,0);g.restore();s.width=t.width=0}}
 // いちばん内側のえりの線(マネキンの首と、もう1枚外に着る服のため)
 const low=v=>Math.max(...v.map(q=>q[1])),inn=i.n?.pts?.map(([x,y])=>[X(o.cx-i.cx)+x*i.n.k*p,y*i.n.k*p+y0*p+up]),use=inn&&(!P||gap||low(inn)<low(P))?{...i.n,pts:inn,cx:X(o.cx),yb:low(inn),yt:inn[0][1]}:P&&!i.hi?{...o.n,pts:P,yb:low(P),yt:P[0][1]}:null,uc=up/p;
 r=Object.assign(c,{naturalWidth:W,naturalHeight:H,src:'kasane:'+key,up,dn,peek:+peek.toFixed(1),len:+L.toFixed(1),len0:+i.len.toFixed(1),neck:!!P,use,on:o.n&&{...o.n},an:gap&&o.hood&&!o.n.hood?o.sh-1:null,
  shape:{...o,h:H/p,top:Math.min(o.top,rise?y0+i.top:o.top)+uc,sh:o.sh+uc,hem:o.hem+uc,base:o.base+uc,hi:o.hi||i.hi,hood:o.hood||i.hood,n:use&&{...use,k:1/p}}});
 n.width=f.width=0;kept.set(key,r);
 // 古い絵は手ばなす。いま作っている重ねの途中の絵は消さない
 if(kept.size>7){const k=kept.keys().next().value,v=kept.get(k);kept.delete(k);if(v!==I.m)v.width=0}return r}

// 画面の中の絵。もとの写真の上に、同じ場所・同じ大きさで重ねる。m = もとの写真(1:1の枠に、上をそろえて入っている)
function cover(m,c,fit){const w=Math.min(1,m.naturalWidth/m.naturalHeight)*100,d=document.createElement('div');d.className='ks';const v=document.createElement('canvas');v.width=c.width;v.height=c.height;v.getContext('2d').drawImage(c,0,0);
 v.style.cssText=`position:absolute;width:${w}%;left:${50-w/2}%;top:${-c.up/c.width*w}%`;d.style.transform=fit;d.append(v);d.dataset.k=c.src+fit;return d}

// ---- 画面 ----
const T_CM=88.4,GAP=12,SL=['in','in2'],LO=3,HI=7; // すそから出す長さの目安(cm)。レイヤードの店の案内(5cm前後、3〜7cm)から
window.KASANE={make,form,cover,start(G){
 const{el,rows,pick}=G,$=i=>document.getElementById(i),pics=new Map(),dirty=new Set();let wait=0,near=0,drag=false;
 document.head.append(el('style','',{textContent:`
.ln li{position:relative}.ln li.kon img,.fig img.kon{opacity:0}.ks{position:absolute;inset:0;pointer-events:none;transform-origin:50% 0}.fig .ks{top:0;left:0;right:auto;bottom:auto;width:100cqw;height:100cqw;z-index:3}.ln li.me .ks canvas{filter:drop-shadow(0 1px 2px #0003) drop-shadow(0 14px 14px #0004)}
#mc .pill{padding:0 clamp(9px,3.6vw,18px)!important;white-space:nowrap}@media(max-width:350px){#mc>div:not(#hit){gap:4px!important}#mc .pill{letter-spacing:.02em}}#bd{transition:translate .25s}.mix.kson #mc{visibility:hidden}
.mix#app{overflow:clip}
#kss{position:absolute;left:0;right:0;bottom:0;z-index:4;background:var(--sheet);padding:12px 18px;display:grid;gap:8px;max-width:560px;margin:auto;box-shadow:0 -8px 24px #0002}#kss[hidden]{display:none}#ksh{display:flex;align-items:center;justify-content:space-between}#ksh b{font:500 16px/1.4 var(--name);letter-spacing:.06em}
#ksl{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;margin:0 -18px;padding:0 14px}#ksl button{flex:none;width:76px;height:84px;padding:6px 4px;display:grid;place-items:center;font-size:13px;border-bottom:1.5px solid transparent}#ksl button[aria-pressed=true]{border-color:var(--ink)}#ksl img{width:64px;height:70px;object-fit:contain}
#ksl button{position:relative}#ksl button[data-n]:not([data-n=''])::after{content:attr(data-n);position:absolute;right:4px;top:4px;width:18px;height:18px;border-radius:50%;background:var(--ink);color:var(--on);font:500 12px/18px var(--body)}#ksw{display:flex;gap:16px;overflow-x:auto;scrollbar-width:none}#ksw button{flex:none;min-height:40px;padding:0;font-size:13px;color:var(--dim);max-width:46%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ksw button[aria-pressed=true]{color:var(--ink);text-decoration:underline;text-underline-offset:7px;text-decoration-thickness:1px}#ksc{display:grid;gap:4px}#ksn[hidden],#ksg[hidden]{display:none}.kson.adj #mix{bottom:var(--ks,236px)}#ksz{min-width:3.4em;text-align:right}
#ksn,#ksg{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;font-size:14px;margin:0}#ksn input[type=number]{width:62px;min-height:44px;font-size:16px;text-align:center;padding:0 4px}#ksn span{white-space:nowrap}#kst{margin:0;min-height:1.6em;font-size:13px;color:var(--dim);text-align:center}`}));
 const sheet=el('div','',{id:'kss',hidden:true}),head=el('div','',{id:'ksh'}),done=el('button','pill fill',{id:'ksd',type:'button',textContent:'完了'}),strip=el('div','',{id:'ksl'}),len=el('label','',{id:'ksn'}),rg=el('input','',{type:'range',id:'ksr',step:.5}),nb=el('input','',{type:'number',id:'ksv',inputMode:'decimal',step:.5}),cm=el('span'),who=el('div','',{id:'ksw'}),ctl=el('div','',{id:'ksc'}),gp=el('label','',{id:'ksg'}),gr=el('input','',{type:'range',id:'kso',min:0,max:24,step:1}),gt=el('span','',{id:'ksz'}),say=el('p','',{id:'kst'}),btn=el('button','pill',{id:'ksb',type:'button',textContent:'重ねる'});
 strip.setAttribute('role','group');strip.setAttribute('aria-label','下に重ねる服');say.setAttribute('aria-live','polite');rg.setAttribute('aria-label','下の服の丈');nb.setAttribute('aria-label','下の服の丈 センチ');cm.append(nb,' cm');len.append('丈',rg,cm);head.append(el('b','',{textContent:'下に重ねる'}),done);gp.append('前の開き',gr,gt);gr.setAttribute('aria-label','前の開き');who.setAttribute('role','group');who.setAttribute('aria-label','丈や前の開きを変える服');ctl.append(len,gp);sheet.append(head,strip,who,ctl,say);$('adj').after(sheet);$('shuf').after(btn);
 const up=()=>{const r=rows.up;return r?.u?r.e[r.i]:null},tops=()=>G.entries(['tops','outer']);
 // いま下に重ねている服(外から順に2着まで)。上の服と同じ服は、重ねない
 const inner=o=>{o=o||up();const T=tops();return SL.map(k=>pick[k]&&T.find(x=>G.isV(x.v,pick[k]))).filter((x,i,a)=>x&&x.v!==o?.v&&a.indexOf(x)===i)};
 const load=x=>{const s=G.src(x.v.front);let m=pics.get(s);if(!m){m=new Image;pics.set(s,m);m.onload=()=>{G.wear();paint()};m.src=s;if(pics.size>12)pics.delete(pics.keys().next().value)}return m.complete&&m.naturalWidth?m:null};
 // 前の開き(cm)。本人が決めていなければ、アウターと、名前で前開きと分かる服だけ開ける
 const gapOf=it=>Number.isFinite(it.open)?it.open:it.cat==='outer'||/ジップ|ジャケット|カーディガン|コート|ブルゾン|ブレザー|スタジャン|ベスト|zip|jacket|cardigan/i.test(it.name)&&!/ハーフジップ|ジャケット風/.test(it.name)?GAP:0;
 const part=(m,it)=>{const f=it.fit||{},s=f.s>.3&&f.s<3?f.s:1;return{m,cm:T_CM*G.size(m,it).k*Math.min(1,m.naturalWidth/m.naturalHeight)*s,b:f.b>.3?f.b:1,raw:it.raw,gap:gapOf(it)}};
 // 内側から順に重ねる。返す絵の info は、下の服それぞれの丈と、いちばん外から見えている長さ
 const build=(O,L,q)=>{const P=L.map(([m,x])=>part(m,x.it));let c;if(P.length>1){const n=make(P[0],P[1],L[1][1].it.len,q);c=make(O,{m:n,cm:P[0].cm,b:1},L[0][1].it.len,q);c.info=[{len:c.len,len0:c.len0,peek:c.peek},{len:n.len,len0:n.len0,peek:Math.min(n.peek,c.peek+n.peek)}]}else{c=make(O,P[0],L[0][1].it.len,q);c.info=[{len:c.len,len0:c.len0,peek:c.peek}]}return c};
 const join=(m,o,L,q)=>{const I=L.map(x=>[load(x),x]);if(!m?.naturalWidth||I.some(i=>!i[0]))return null;try{return build(part(m,o.it),I,q)}catch(e){console.warn('kasane',e);return null}};
 const strip0=l=>{l.classList.remove('kon');l.querySelector('.ks')?.remove()};
 function put(j){const r=rows.up,l=r?.u?.children[j],o=r?.e[j];if(!l)return;const x=inner(o);if(!x.length)return strip0(l);const m=l.firstChild,c=join(m,o,x,drag?.35:.7);if(!c)return strip0(l);const old=l.querySelector('.ks');if(old?.dataset.k===c.src+m.style.transform)return;const d=cover(m,c,m.style.transform);if(old)old.replaceWith(d);else l.append(d);l.classList.add('kon');return c}
 // 指で送っている間は止めない。止まってから重ね、となりの服は、ひまな時に先に作る
 // 高いえりが上の文字にかかる時だけ、その分コーデを下げる
 function room(){const r=rows.up,c=r?.u?.children[r.i]?.querySelector('.ks canvas'),bd=$('bd');if(!c){bd.style.translate='';return}if(!$('app').classList.contains('mix'))return;const at=parseFloat((bd.style.translate||'0 0').split(' ')[1])||0,now=new DOMMatrix(getComputedStyle(bd).translate==='none'?'':`translate(${getComputedStyle(bd).translate.split(' ').map(v=>parseFloat(v)+'px').join()})`).f||0,over=$('top').getBoundingClientRect().bottom+2-(c.getBoundingClientRect().top-now),y=Math.max(0,Math.min(28,Math.round(over)));if(y!==at)bd.style.translate=y?`0 ${y}px`:''}
 function wear(){const r=rows.up;btn.disabled=!r?.u;clearTimeout(wait);clearTimeout(near);if(!r?.u)return;const x=inner();if(!pick.in&&!pick.in2){for(const l of r.u.children)strip0(l);room();return tell()}
  if(drag)put(r.i);else wait=setTimeout(()=>{put(r.i);room();tell();near=setTimeout(()=>{for(const[j,l]of[...r.u.children].entries())if(Math.abs(j-r.i)>1)strip0(l);if(rows.up===r){put(r.i-1);near=setTimeout(()=>rows.up===r&&put(r.i+1),60)}},260)},x.length&&r.u.children[r.i].classList.contains('kon')?0:60)}
 // foc = いま丈や開きを変えている服。0 が上の服、1 と 2 が下の服
 let foc=1;
 function tell(){if(sheet.hidden)return;const L=inner(),r=rows.up,o=up(),W=[o,...L],on=L.length>0;foc=Math.min(foc,L.length);who.style.visibility=on?'':'hidden';ctl.style.visibility=on?'':'hidden';
  if(!on){say.textContent=tops().length<2?'トップスがもう1着あると、重ねられます。':pick.in?'上の服と同じ服です。別の服を選んでください。':'下に着る服を選んでください。2着まで重ねられます。';return}
  const sig=W.map(x=>x.v.front).join()+foc;if(who.dataset.s!==sig){who.dataset.s=sig;who.replaceChildren(...W.map((x,i)=>{const b=el('button','',{type:'button',textContent:G.label(x),onclick(){foc=i;tell()}});b.setAttribute('aria-pressed',i===foc);return b}))}
  const x=W[foc],c=join(r.u.children[r.i].firstChild,o,L,drag?.35:.7),q=foc?c?.info[foc-1]:null;len.hidden=!foc;gp.hidden=foc===L.length;
  if(!drag){gr.value=gapOf(x.it);if(q){rg.min=Math.round(q.len0-15);rg.max=Math.round(q.len0+25);rg.value=q.len}}if(q&&document.activeElement!==nb)nb.value=q.len;gt.textContent=gapOf(x.it)?gapOf(x.it)+' cm':'閉じる';
  if(!q){say.textContent=foc?'':gapOf(x.it)?'前を開けて、中の服を見せています。':'右に動かすと、前が開きます。';return}const p=Math.round(q.peek*2)/2;
  say.textContent=p<=0?'上の服のほうが長いので、すそからは見えません。':`すそから ${p}cm 見えます${p>=LO&&p<=HI?'。ちょうどいい長さです':''}`}
 // 押した順に、1着目がすぐ下、2着目がいちばん内側。もう一度押すと脱ぐ
 function tap(x){const L=inner(),i=L.findIndex(q=>q.v===x.v);if(i>=0)L.splice(i,1);else{if(L.length>1)L.pop();L.push(x);load(x)}SL.forEach((k,j)=>pick[k]=L[j]?.v.front||null);foc=Math.max(1,L.length);mark();G.wear();tell()}
 const mark=()=>{const L=inner();for(const b of strip.children){const i=b.x?L.findIndex(q=>q.v===b.x.v):-1;b.setAttribute('aria-pressed',b.x?i>=0:!L.length);b.dataset.n=i>=0&&L.length>1?i+1:''}};
 function paint(){if(sheet.hidden)return;const o=up(),L=inner(),A=tops().filter(x=>x.v!==o?.v);const at=x=>{const i=L.findIndex(q=>q.v===x.v);return i<0?9:i};A.sort((a,b)=>at(a)-at(b));
  const sig=[...A.map(x=>x.v.front)].sort().join();if(strip.dataset.s!==sig||!strip.children.length){strip.dataset.s=sig;strip.replaceChildren(el('button','',{type:'button',textContent:'なし',onclick(){for(const k of SL)pick[k]=null;mark();G.wear();tell()}}),...A.map(x=>{const b=el('button','',{type:'button',onclick:()=>tap(x)});b.x=x;b.append(G.pic(x.v.front));b.setAttribute('aria-label',G.label(x));return b}));strip.scrollLeft=0}mark();tell()}
 const put2=(k,v)=>{const x=[up(),...inner()][foc];if(!x)return;x.it[k]=v;dirty.add(x.it);G.wear();tell()},set=v=>{if(foc&&v>=20&&v<=160)put2('len',v)};
 let raf=0;rg.oninput=()=>{drag=true;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>set(+rg.value))};rg.onchange=()=>{cancelAnimationFrame(raf);drag=false;set(+rg.value)};gr.oninput=()=>{drag=true;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>put2('open',+gr.value))};gr.onchange=()=>{cancelAnimationFrame(raf);drag=false;put2('open',+gr.value)};nb.onchange=()=>set(+nb.value);nb.onkeydown=e=>{if(e.key==='Enter')nb.blur()};
 btn.onclick=()=>{sheet.hidden=false;$('app').classList.add('adj','kson');strip.dataset.s=who.dataset.s='';foc=Math.max(1,inner().length);strip.replaceChildren();paint();$('app').style.setProperty('--ks',sheet.offsetHeight+'px');room()};
 async function close(){if(sheet.hidden)return;sheet.hidden=true;drag=false;$('app').classList.remove('adj','kson');const D=[...dirty].filter(i=>!i.sample&&!i.miseai&&!G.pend.includes(i));dirty.clear();if(!D.length)return;try{const[db]=await G.stores();for(const{id,...d}of D)await db.doc('items/'+id).set(d)}catch{$('ms').textContent='丈を保存できませんでした。もう一度「重ねる」から直してください。'}}
 done.onclick=close;
 return{inner,wear,close,redraw:paint,
  // マネキンに着せる絵。O = 外の服(avatar.js の part と同じ形)
  dress(O){const L=inner(),o=up();if(!L.length)return O;const I=L.map(x=>[load(x),x]);if(I.some(i=>!i[0]))return'wait';return build({...O,gap:gapOf(o.it)},I,1)},
  // 保存したコーデ。写真がそろってから、もとの写真の場所に重ねる
  fig(w,m,o,L){const go=()=>{if(!m.naturalWidth)return;Promise.all(L.map(x=>new Promise((yes,no)=>{const i=new Image;i.onload=()=>yes([i,x]);i.onerror=no;i.src=G.src(x.v.front)}))).then(I=>{const c=build(part(m,o.it),I,1);w.querySelector('.ks')?.remove();w.append(cover(m,c,m.style.transform));m.classList.add('kon')}).catch(()=>{})};if(m.complete&&m.naturalWidth)go();else m.addEventListener('load',go,{once:true})}}
}};
})();
