// 部屋(着せ替え)。「基本」は今の白いラックのまま。部屋を選ぶと、全体が見えて、服、靴、かばんを押すと近づく
// 服に近づいた画面は、今のラック(#rack)をそのまま使い、うしろの部屋と金具の色だけを替える。背景は3Dで描き出した画像(img/heya-*)で、置き場所の座標(POS)も同じ3Dから出した
// 選んだ部屋は、端末の localStorage の closet-heya だけに覚える
window.HEYA=G=>{
const POS={"B":{"shoe":[[[66.7,527.8],[104.3,527.8],[109.2,494.0],[73.6,494.0]],[[121.4,527.8],[159.1,527.8],[161.0,494.0],[125.4,494.0]],[[176.2,527.8],[213.8,527.8],[212.8,494.0],[177.2,494.0]],[[230.9,527.8],[268.6,527.8],[264.6,494.0],[229.0,494.0]],[[285.7,527.8],[323.3,527.8],[316.4,494.0],[280.8,494.0]],[[74.9,488.0],[110.1,488.0],[114.4,458.3],[81.0,458.3]],[[126.1,488.0],[161.4,488.0],[163.1,458.3],[129.6,458.3]],[[177.4,488.0],[212.6,488.0],[211.7,458.3],[178.3,458.3]],[[228.6,488.0],[263.9,488.0],[260.4,458.3],[226.9,458.3]],[[279.9,488.0],[315.1,488.0],[309.0,458.3],[275.6,458.3]]],"table":[[294.2,607.4],[195.0,576.1],[95.8,607.4],[195.0,647.8]],"up":[508.4,488.3,508.4,534.3],"rail":[[75.0,282.2],[315.0,282.2]],"u":1.5032},"B1":{"shoe":[[[3.2,497.9],[59.5,497.9],[66.4,433.9],[13.0,433.9]],[[85.0,497.9],[141.3,497.9],[144.0,433.9],[90.7,433.9]],[[166.9,497.9],[223.1,497.9],[221.7,433.9],[168.3,433.9]],[[248.7,497.9],[305.0,497.9],[299.3,433.9],[246.0,433.9]],[[330.5,497.9],[386.8,497.9],[377.0,433.9],[323.6,433.9]],[[14.8,422.4],[67.7,422.4],[73.8,365.7],[23.5,365.7]],[[91.7,422.4],[144.5,422.4],[147.0,365.7],[96.7,365.7]],[[168.6,422.4],[221.4,422.4],[220.2,365.7],[169.8,365.7]],[[245.5,422.4],[298.3,422.4],[293.3,365.7],[243.0,365.7]],[[322.3,422.4],[375.2,422.4],[366.5,365.7],[316.2,365.7]]],"table":[[466.7,1369.2],[195.0,1043.2],[-76.7,1369.2],[195.0,2002.7]],"up":[1287.6,932.1,1287.6,2101.6],"rail":[[-22.9,66.0],[412.9,66.0]],"u":2.2806},"B2":{"shoe":[[[58.6,407.1],[98.6,407.1],[103.1,373.0],[65.0,373.0]],[[116.8,407.1],[156.8,407.1],[158.6,373.0],[120.5,373.0]],[[175.0,407.1],[215.0,407.1],[214.1,373.0],[175.9,373.0]],[[233.2,407.1],[273.2,407.1],[269.5,373.0],[231.4,373.0]],[[291.4,407.1],[331.4,407.1],[325.0,373.0],[286.9,373.0]],[[66.1,366.9],[103.9,366.9],[108.0,336.3],[71.8,336.3]],[[121.1,366.9],[158.9,366.9],[160.5,336.3],[124.4,336.3]],[[176.1,366.9],[213.9,366.9],[213.1,336.3],[176.9,336.3]],[[231.1,366.9],[268.9,366.9],[265.6,336.3],[229.5,336.3]],[[286.1,366.9],[323.9,366.9],[318.2,336.3],[282.0,336.3]]],"table":[[304.4,472.1],[195.0,443.1],[85.6,472.1],[195.0,509.9]],"up":[364.1,347.2,364.1,386.3],"rail":[[57.4,135.2],[332.6,135.2]],"u":1.629}};
const ROOMS=[['nuno','白い大理石','g','#efe8dd'],['steel','黒い石','s','#171615'],['rose','ローズ','g','#dcbcab'],['oak','木','g','#dcc4a6']];
const KEY='closet-heya',LAST='closet-heya-last',{el,flat}=G,$=i=>document.getElementById(i),app=$('app'),still=G.still;
const get=k=>{try{return localStorage.getItem(k)||''}catch{return''}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const ui=(t,c,p,o)=>{const e=document.createElement(t);if(c)e.className=c;Object.assign(e,o||{});p?.append(e);return e},wrap=(n,l)=>l?((n%l)+l)%l:0;
ui('style','',document.head,{textContent:`
#heya{position:absolute;inset:0;z-index:0;overflow:hidden;background:var(--hyC)}#heya img{pointer-events:none;-webkit-user-drag:none;user-select:none}
#hyK{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 40%}#hyK.far{filter:blur(26px);scale:1.15}
#hyS{position:absolute;left:0;top:0;width:390px;height:844px;transform-origin:0 0;user-select:none;-webkit-user-select:none}#hyS.side{-webkit-mask:linear-gradient(90deg,#0000,#000 9% 91%,#0000);mask:linear-gradient(90deg,#0000,#000 9% 91%,#0000)}
.hyV{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .45s,transform .6s cubic-bezier(.3,.7,.2,1),visibility 0s .6s}.hyV.on{opacity:1;visibility:visible;transition:opacity .45s,transform .6s cubic-bezier(.3,.7,.2,1)}
.hyV img,.hyV .hyL{position:absolute;left:0;top:0;transform-origin:0 0}.hyG{width:390px;height:844px}
#hyP{position:absolute;inset:0;transform-origin:0 0;transition:transform .5s cubic-bezier(.2,.8,.2,1)}#hyP .hyO{transition:translate .25s}
.hyZ{position:absolute;min-height:0;z-index:900;border-radius:0}
.hyD,.hyR,.hyH,.hyI{position:absolute;left:0;top:0;pointer-events:none}.hyD img{position:static!important;display:block;width:100%;height:100%;transform-origin:50% 50%!important;will-change:transform}
:is(.hyR,.hyH,.hyI)::before{content:"";position:absolute;inset:.7%;border-radius:50%;background:linear-gradient(90deg,#8a6434,#e8cf9c 22%,#a87c45 45%,#f0dcb0 62%,#94703f)}[data-hy=steel] .hyR::before{background:linear-gradient(90deg,#55585b,#c9ccce 22%,#74777a 45%,#e2e4e5 62%,#5b5e61)}
#heya .hyH::before{inset:-1%;background:radial-gradient(closest-side,#000a 90%,#0000)}#heya .hyI::before{background:radial-gradient(60% 34% at 50% 30%,#fff5,#fff0),linear-gradient(#0000 55%,#0002)}#heya[data-hy=steel] .hyI::before{background:radial-gradient(56% 26% at 50% 34%,#fff4,#fff0),linear-gradient(#0000 55%,#0003)}
.hyB{position:absolute;left:0;top:0;transform-origin:50% 100%;pointer-events:none;will-change:transform}.hyB img{position:relative!important;display:block;width:100%;transform-origin:50% 50%!important;will-change:transform}.hyB i{position:absolute;left:-7%;right:-7%;bottom:-5%;height:15%;background:radial-gradient(closest-side,#000b,#0006 55%,#0000);will-change:transform}
#hySp{position:absolute;inset:0;z-index:150;pointer-events:none;opacity:0;background:radial-gradient(210px 230px at 50% 430px,#0b07040d,#0b0704a0);-webkit-mask:linear-gradient(#0000 90px,#000 230px 540px,#0000 740px);mask:linear-gradient(#0000 90px,#000 230px 540px,#0000 740px)}
#hyT{position:absolute;inset:0;z-index:940;touch-action:pan-y;cursor:grab}
#hyU{position:absolute;inset:0;pointer-events:none;background:linear-gradient(var(--hyC),color-mix(in srgb,var(--hyC) 62%,#0000) 96px,#0000 190px),linear-gradient(0deg,color-mix(in srgb,var(--hyC) 88%,#0000) 70px,#0000 210px)}
.hyDk{position:absolute;inset:0;z-index:4;pointer-events:none;opacity:0}#hyD1{background:radial-gradient(60vw 26vh at 50% 32%,#0b070400,#0b0704d9);transition:opacity 1.5s cubic-bezier(.4,0,.3,1) .45s}#hyD2{background:#0b0704eb;transition:opacity .8s ease-out .1s}.hyOff .hyDk{opacity:1;transition:opacity .22s}
.hyV.walk{animation:hyW 2.6s cubic-bezier(.16,.8,.3,1)}@keyframes hyW{from{transform:scale(.95)}}
#hyCap{position:absolute;left:16px;right:16px;bottom:calc(54px + env(safe-area-inset-bottom));z-index:2;text-align:center;pointer-events:none}#hyCap b{display:block;font:500 16px/1.6 var(--name);letter-spacing:.08em;text-wrap:balance}#hyCap div{display:flex;gap:18px;justify-content:center}#hyCap button{pointer-events:auto}#hyCap .pill{border:0;text-decoration:underline;text-underline-offset:7px;text-decoration-thickness:1px}
#hyGo,#hyBk{flex:none;font-size:13px;letter-spacing:.06em;white-space:nowrap;padding:0 10px}#hyRs{flex:1;display:none;overflow-x:auto;scrollbar-width:none;justify-content:safe center}#hyRs::-webkit-scrollbar{display:none}#hyRs button{flex:none;padding:0 9px;font-size:13px;letter-spacing:.04em}#hyRs [aria-pressed=true]{text-decoration:underline;text-underline-offset:7px;text-decoration-thickness:1px}
#hyBk{display:none}.mix #hyGo,.hyOn #hyGo,.miseaiOn #hyGo,#app.mix #hyRs,#app.mix #hyBk{display:none}
#app:not(.hyOn) #heya,.mix #heya,#app:not(.hyOn) .hyDk,.mix .hyDk{display:none}
.hyOn:not(.mix){--hy:1}.hyOn:not(.mix) #hyRs{display:flex}.hyOn:is(.hyB1,.hyB2,.hyB3) #hyRs{display:none!important}.hyOn:not(.mix):is(.hyB1,.hyB2,.hyB3) #hyBk{display:block}.hyOn:not(.mix):is(.hyB1,.hyB2) #hyBk{margin-right:auto}
.hyOn:not(.hyB3):not(.mix) #cats{display:none}.hyOn:not(.hyB3):not(.mix):not(.hyNo) #stage{visibility:hidden}.hyOn.hyNo:not(.mix) :is(.bar,#rack){display:none}
.hyOn.hyDark:not(.mix){--ink:#f4f0e9;--dim:#cfc7bb;--line:#ffffff3d;--on:#1b1815;color:var(--ink)}.hyOn.open #hyK{filter:blur(16px);scale:1.08}.hyOn.open :is(#hyS,#hyCap){display:none}
.hyOn:not(.mix) .bar{background:linear-gradient(90deg,#0003,#0000 25% 75%,#0003),url(img/heya-hw-g-rail.webp) 0 0/16px 100%}.hyOn[data-hw=s]:not(.mix) .bar{background-image:linear-gradient(90deg,#0004,#0000 25% 75%,#0004),url(img/heya-hw-s-rail.webp)}
${['hook','wood','rod','clip','clips','q'].map(n=>['g','s'].map(c=>`.hyOn[data-hw=${c}]:not(.mix) img[src="img/hw-${n}.webp"]{content:url(img/heya-hw-${c}-${n}.webp)}`).join('')).join('\n')}
@media(prefers-reduced-motion:reduce){#heya *,.hyDk{transition:none!important;animation:none!important}}`});

// 絵の4すみを、部屋の中の4点に合わせる
const solve=(s,q)=>{const A=[],B=[];s.forEach(([x,y],i)=>{const[X,Y]=q[i];A.push([x,y,1,0,0,0,-x*X,-y*X],[0,0,0,x,y,1,-x*Y,-y*Y]);B.push(X,Y)});for(let i=0;i<8;i++){let p=i;for(let r=i;r<8;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[B[i],B[p]]=[B[p],B[i]];for(let r=0;r<8;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let k=i;k<8;k++)A[r][k]-=f*A[i][k];B[r]-=f*B[i]}}return B.map((b,i)=>b/A[i][i])};
const lay=(m,w,h,s,q)=>{const t=solve(s,q);m.style.width=w+'px';m.style.height=h+'px';m.style.transformOrigin='0 0';m.style.transform=`matrix3d(${[t[0],t[3],0,t[6],t[1],t[4],0,t[7],0,0,1,0,t[2],t[5],0,1]})`};

// 小さい写真を作って使い回す。服の写真は大きいので、そのまま何十枚も並べると重い。trim = まわりの透明を落とす(靴、かばん)
const TH=new Map();
const thumb=(id,trim)=>{const k=(trim?'t':'g')+id;if(!TH.has(k)){const p=make(id,trim);TH.set(k,p);p.then(r=>{if(!r)TH.delete(k)})}return TH.get(k)};
async function make(id,trim){const m=new Image;m.src=G.src(id);try{for(let n=0;n<8;n++){await m.decode();const N=trim?1000:460,r=Math.min(1,N/(trim?Math.max(m.naturalWidth,m.naturalHeight):m.naturalWidth)),w=Math.max(1,Math.round(m.naturalWidth*r)),h=Math.max(1,Math.round(m.naturalHeight*r)),c=ui('canvas','',null,{width:w,height:h}),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(m,0,0,w,h);
 const d=x.getImageData(0,0,w,h).data;let x0=w,x1=-1,y0=h,y1=-1;for(let y=0;y<h;y++)for(let i=0;i<w;i++)if(d[(y*w+i)*4+3]>40){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;y1=y}
 // Safariは読み込み直後の写真を空で描くことがある。少し待って描き直す
 if(x1<0){await new Promise(r=>setTimeout(r,120*(n+1)));continue}
 let o=c;if(trim){const W=x1-x0+1,H=y1-y0+1,s=Math.min(1,560/Math.max(W,H));o=ui('canvas','',null,{width:Math.max(1,Math.round(W*s)),height:Math.max(1,Math.round(H*s))});const q=o.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,x0,y0,W,H,0,0,o.width,o.height)}
 const b=await new Promise(r=>o.toBlob(r,'image/webp',.9));return{u:URL.createObjectURL(b),w:o.width,h:o.height,id}}}catch(e){console.warn('部屋の写真',e?.name)}return null}
const sweep=ids=>{for(const[k,p]of TH)if(!ids.has(k.slice(1))){TH.delete(k);p.then(r=>r&&setTimeout(()=>URL.revokeObjectURL(r.u),3000))}};

const box=ui('section','',null,{id:'heya'});box.setAttribute('aria-label','部屋');app.prepend(box);
const back=ui('img','',box,{id:'hyK',alt:''}),S=ui('div','',box,{id:'hyS'}),V={},bgs={};for(const v of['B','B1','B2']){V[v]=ui('div','hyV',S);bgs[v]=ui('img','hyG',v==='B1'?ui('div','',V.B1,{id:'hyP'}):V[v],{alt:''})}
const pan=$('hyP'),spot=ui('div','',V.B2,{id:'hySp'});ui('div','',box,{id:'hyU'});ui('div','hyDk',app,{id:'hyD1'});ui('div','hyDk',app,{id:'hyD2'});
const cap=ui('div','',box,{id:'hyCap',hidden:true}),capT=ui('b','',cap),capB=ui('div','',cap),arrow=(d,l,f)=>{const b=ui('button','rd',capB,{onclick:f});b.setAttribute('aria-label',l);b.innerHTML=`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;return b};capT.setAttribute('aria-live','polite');
const bl=arrow('M15 5l-7 7 7 7','前',()=>step(-1)),see=ui('button','pill',capB,{textContent:'くわしく見る',onclick(){const it=now();it?G.open(it):$('add').click()}}),br=arrow('M9 5l7 7-7 7','次',()=>step(1));
const goB=ui('button','',$('top'),{id:'hyGo',textContent:'部屋',onclick(){choose(get(LAST)||'nuno')}}),bkB=ui('button','',null,{id:'hyBk',textContent:'← 部屋',onclick(){go('B')}});$('top').prepend(bkB);
const rs=ui('div','',$('top'),{id:'hyRs'});rs.setAttribute('role','group');rs.setAttribute('aria-label','部屋を選ぶ');for(const[k,t]of[['','基本'],...ROOMS])ui('button','',rs,{textContent:t,onclick(){choose(k)}}).dataset.r=k;

let room=get(KEY),view='B',on=false,wear=[],shoes=[],bags=[],si=0,page=-1,ang=-Math.PI/2,vel=0,dir=1,drag=null,aim=null,next=-1,held=-1,lift=0,lv=0,until=0,known=null,sig='';if(!ROOMS.some(r=>r[0]===room))room='';
const theme=document.querySelector('meta[name=theme-color]'),base=theme?.content;

/* 回る台。台の板も、かばんも、同じ角度 ang から位置を出す。動かすのは transform だけ(位置や大きさを変えると、毎回画面を作り直して、かくつく)
   5個までは台に全部のる。それより多い時は、奥を通る間に次のかばんと入れ替わる(回転寿司と同じ) */
const RING=[[1,0],[0,1],[-1,0],[0,-1]],cam={},T={},ST=()=>2*Math.PI/Math.max(1,Math.min(5,bags.length));
for(const v of['B','B2']){const{table:q,up}=POS[v],t=solve(RING,q),W=(x,y)=>t[6]*x+t[7]*y+1,K=q.reduce((a,p,i)=>a+(p[1]-up[i])/30*W(...RING[i]),0)/4;
 cam[v]=a=>{const x=Math.cos(a),y=Math.sin(a),w=W(x,y);return{x:(t[0]*x+t[1]*y+t[2])/w,y:(t[3]*x+t[4]*y+t[5])/w,k:K/w}};const u=cam[v].k0=cam[v](-Math.PI/2).k;
 const D=360,c=D/2,r=c*30/37.1,s=[[c+r,c],[c,c-r],[c-r,c],[c,c+r]],p=(n,dy,z)=>{const m=ui('div',n,V[v]);lay(m,D,D,s,q.map(([x,y])=>[x,y+dy]));m.style.zIndex=z;return m};p('hyH',u*1.5,4);p('hyR',u*.8,5);T[v]={d:ui('img','',p('hyD',0,6),{alt:'',draggable:false}),b:[]};p('hyI',0,7)}
// i番目のかばんが、正面から何ラジアンずれているか。多い時は、見えている1周の外に出る
const from=i=>{const L=ST()*Math.max(1,bags.length),d=ang+i*ST()+Math.PI/2;return d-L*Math.round(d/L)},front=()=>{let b=-1,m=99;bags.forEach((_,i)=>{const d=Math.abs(from(i));if(d<m)m=d,b=i});return b};
const spin=v=>{const{d,b}=T[v];d.style.transform=`rotate(${-ang}rad)`;const o=[];b.forEach((g,i)=>{if(!g)return;const f=from(i),far=bags.length>5&&Math.abs(f)>Math.PI,a=f-Math.PI/2;if(g.far!==far)g.b.style.visibility=(g.far=far)?'hidden':'';if(far)return;
  const p=cam[v](a),up=v==='B2'&&i===held?lift:0,s=p.k/cam[v].k0*(1+.24*up);g.x=p.x+(195-p.x)*up;g.y=p.y+1.4*p.k-up*34;g.s=s;if(bags.length>5)g.b.style.opacity=Math.min(1,(Math.PI-Math.abs(f))/.35);
  g.b.style.transform=`translate3d(${g.x}px,${g.y}px,0) translate(-50%,-100%) scale(${s})`;g.m.style.transform=`perspective(700px) rotateY(${Math.cos(a)*24}deg)`;g.h.style.opacity=1-up*.75;g.h.style.transform=`translateY(${up*30}px) scale(${1-up*.2})`;o.push(i)});
 o.sort((x,y)=>b[x].y-b[y].y).forEach((i,n)=>{const z=i===held&&lift>.02&&v==='B2'?200:100+n;if(b[i].z!==z)b[i].b.style.zIndex=b[i].z=z});if(v==='B2')spot.style.opacity=lift};
const drop=()=>{next=-1;until=0},pick=i=>{if(!bags[i])return;aim=ang-from(i);if(held!==i)drop();next=i;if(still()){ang=aim;aim=null;held=i;lift=1;until=1/0;spin('B2')}say()};

// 並べる。k = いちばん新しい並べ直しの番号。写真ができる前に次が来たら、古いほうは捨てる
let turn=0;const kids=(v,c)=>(v==='B1'?pan:V[v]).querySelectorAll('.'+c);
function row(v,n){const{rail:[a,b],u}=POS[v],W=b[0]-a[0],g=Math.min(W/10,W*1.04/Math.max(1,n-1)),x0=(a[0]+b[0])/2-g*(n-1)/2;return{u,y:a[1],x:i=>x0+g*i}}
async function clothes(k){const L=wear.slice(0,30),P=await Promise.all(L.map(it=>{const v=it.variants[0];return thumb(v.side||v.front)}));if(k!==turn)return;
 for(const v of['B','B1','B2']){const r=row(v,L.length),e=v==='B1'?pan:V[v],N=[];L.forEach((it,i)=>{const p=P[i];if(!p)return;const low=it.cat==='bottoms',c=it.hung?0:low?10.6:7.8,w=82*r.u,f=it.fit?.s,s=(f>.5&&f<1.6?f:1)*Math.min(1,(it.hung?102.6:95.4)*p.w/p.h/82),q=it.variants[0].side?1:.26,m=ui('img','hyO hyW',null,{src:p.u,alt:'',draggable:false});
   m.style.cssText=`width:${w}px;z-index:2;filter:drop-shadow(${8*r.u/1.5}px 10px 9px #0005);transform:translate(${r.x(i)-w*s*q/2}px,${r.y+(c-.5)*r.u}px) scale(${s*q},${s})`;N.push(m);
   if(!it.hung){const h=ui('img','hyO hyW',null,{src:`img/heya-hw-${hw()}-hook.webp`,alt:''});h.style.cssText=`left:${r.x(i)-1.2*r.u}px;top:${r.y-2*r.u}px;width:${2.4*r.u}px;z-index:1`;N.push(h)}});kids(v,'hyW').forEach(m=>m.remove());e.append(...N)}}
// 靴の台は10足ぶん(0〜4 手前、5〜9 奥)。奥の真ん中から置く。11足めからは、次へ送ると台ごと入れ替わる
const place=n=>{const c=(m,o)=>Array.from({length:m},(_,i)=>i+(5-m)/2+o);return n<1?[]:n<=5?c(n,5):[...c(5,5),...c(n-5,0)]},shelf=(v,a)=>{const i=Math.floor(a),A=POS[v].shoe,t=a-i;return t?A[i].map((p,k)=>p.map((x,d)=>x*(1-t)+A[i+1][k][d]*t)):A[i]};
async function feet(k){const pg=Math.floor(si/10),L=shoes.slice(pg*10,pg*10+10),P=await Promise.all(L.map(it=>thumb(it.variants[0].front,1))),at=place(L.length);if(k!==turn)return;page=pg;
 for(const v of['B','B1','B2']){const e=v==='B1'?pan:V[v],N=[];L.forEach((it,i)=>{const p=P[i],q=shelf(v,at[i]??7);if(!p)return;const m=ui('img','hyO hyF',null,{src:p.u,alt:'',draggable:false}),r=p.h/p.w;
   // 真上から撮った縦長の靴は、台に寝かせる。横やななめから撮った靴は、立てて置く
   if(r>.95){const s=Math.min(220/p.w,300/p.h),w=p.w*s,h=p.h*s,x=(220-w)/2,y=(300-h)/2;lay(m,w,h,[[-x,300-y],[220-x,300-y],[220-x,-y],[-x,-y]],q)}
   else{const x=(q[0][0]+q[1][0])/2,w=(q[1][0]-q[0][0])*Math.min(1.42,1.15/Math.sqrt(r)),y=q[0][1]*.72+q[3][1]*.28,h=w*r;m.style.cssText=`width:${w}px;transform:translate(${x-w/2}px,${y-h}px)`}
   m.style.zIndex=3;m.dataset.i=pg*10+i;m.style.filter='drop-shadow(0 10px 7px #0007)';N.push(m)});
  kids(v,'hyF').forEach(m=>m.remove());e.append(...N);if(v==='B1')L.forEach((it,i)=>{const q=shelf('B1',at[i]),b=ui('button','hyZ hyF',pan,{onclick(){if(moved)return;si=pg*10+i;focus()}});b.setAttribute('aria-label',it.name);b.style.cssText=`left:${q[3][0]}px;top:${q[2][1]-14}px;width:${q[2][0]-q[3][0]}px;height:${q[0][1]-q[2][1]+18}px`})}focus()}
const PZ=1.75;function focus(){const n=shoes.length;if(n&&Math.floor(si/10)!==page){feet(turn);return}const L=Math.min(10,n-page*10),q=shelf('B1',place(L)[si-page*10]??7),X=(q[0][0]+q[2][0])/2,Y=(q[0][1]+q[2][1])/2,lim=(v,m)=>Math.max(m-m*PZ,Math.min(0,v));pan.style.transform=`translate(${lim(195-X*PZ,390)}px,${lim(mid-Y*PZ,844)}px) scale(${PZ})`;
 for(const m of pan.querySelectorAll('img.hyF')){const y=+m.dataset.i===si;m.style.translate=y?'0 -7px':'0 0';m.style.filter=y?'drop-shadow(0 24px 13px #000a)':'drop-shadow(0 10px 7px #0007)'}say()}
// かばんの実寸は分からないので、広さがそろうように大きさを決める
async function hall(k){const P=await Promise.all(bags.map(it=>thumb(it.variants[0].front,1)));if(k!==turn)return;for(const v of['B','B2']){T[v].b.forEach(g=>g?.b.remove());T[v].b=P.map(p=>{if(!p)return null;const r=p.h/p.w,w=Math.min(33,38/r,Math.sqrt(600/r)),b=ui('div','hyB',V[v]);b.style.width=w*cam[v].k0+'px';return{b,h:ui('i','',b),m:ui('img','',b,{src:p.u,alt:'',draggable:false}),w,r}});spin(v)}}

const hw=()=>ROOMS.find(r=>r[0]===room)?.[2]||'g',now=()=>view==='B1'?shoes[si]:view==='B2'?bags[next<0?front():next]:null;
let said='';function say(){const v=view==='B1'||view==='B2',it=now(),t=!v?'':it?it.name:view==='B1'?'靴の写真を足すと、ここに並びます':'かばんの写真を足すと、ここで回ります';if(cap.hidden===v)cap.hidden=!v;if(t!==said){capT.textContent=said=t;see.textContent=it?'くわしく見る':'写真を足す';const n=(view==='B1'?shoes:bags).length;bl.style.visibility=br.style.visibility=n>1?'':'hidden'}}
const step=d=>{if(view==='B1'&&shoes.length){si=wrap(si+d,shoes.length);focus()}if(view==='B2'&&bags.length)pick(wrap((next<0?front():next)+d,bags.length))};

function go(v,quiet){if(!on)return;const z=Z[v==='B'?view:v];if(z)V.B.style.transformOrigin=`${z[0]+z[2]/2}px ${z[1]+z[3]/2}px`;view=v;for(const k in V){V[k].classList.toggle('on',k===v);V[k].style.transform=k===v?'':k==='B'?'scale(1.9)':'scale(.7)'}V.B.classList.remove('walk');
 for(const k of['B1','B2','B3'])app.classList.toggle('hy'+k,k===v);back.classList.toggle('far',v!=='B3');drop();aim=null;if(v!=='B2')held=-1,lift=lv=0;said='';say();window.heyaOn=v;if(v==='B1')focus();for(const k of['B','B2'])spin(k);if(!quiet)G.view(v)}
// 押すと近づく場所
const Z={B3:[POS.B.rail[0][0]-30,POS.B.rail[0][1]-10,POS.B.rail[1][0]-POS.B.rail[0][0]+60,166],B1:[55,452,280,66],B2:[48,519,294,190]};
for(const[v,l]of[['B3','服を見る'],['B1','靴を見る'],['B2','かばんを見る']]){const z=Z[v],b=ui('button','hyZ',V.B,{onclick(){go(v)}});b.setAttribute('aria-label',l);b.style.cssText=`left:${z[0]}px;top:${z[1]}px;width:${z[2]}px;height:${z[3]}px;z-index:${v==='B2'?902:v==='B1'?901:900}`}

// 画面の大きさに合わせる。横は切らず、服から台までが、上の文字と下のメニューの間に入るようにする
let k0=1,mid=430;function size(){const W=app.clientWidth,H=app.clientHeight;if(!W||!on)return;const a=$('top').getBoundingClientRect().bottom-app.getBoundingClientRect().top||96,b=$('nav').offsetHeight||50;k0=Math.min(Math.max(W/390,H/844),Math.max(.4,(H-a-b)/480));const x=(W-390*k0)/2,y0=a+(H-a-b)/2-492*k0,y=844*k0>=H?Math.max(H-844*k0,Math.min(0,y0)):(H-844*k0)/2;mid=((a+H-b-96)/2-y)/k0+20;S.style.transform=`translate(${x}px,${y}px) scale(${k0})`;S.classList.toggle('side',x>1);if(view==='B1')focus()}
new ResizeObserver(size).observe(app);

// 指で回す。離したあとも少し回って、ゆっくりに戻る
const TT=ui('div','',V.B2,{id:'hyT'});TT.onpointerdown=e=>{drag={x:e.clientX,x0:e.clientX,t:e.timeStamp,v:0,far:false};TT.setPointerCapture(e.pointerId)};
TT.onpointermove=e=>{if(!drag)return;if(!drag.far){if(Math.abs(e.clientX-drag.x0)<6)return;drag.far=true;aim=null;drop();drag.x=e.clientX;drag.t=e.timeStamp;return}const d=(e.clientX-drag.x)/k0/122,dt=Math.max(4,e.timeStamp-drag.t)/1000;ang+=d;drag.v+=(d/dt-drag.v)*(1-Math.exp(-dt/.04));drag.x=e.clientX;drag.t=e.timeStamp;if(still())spin('B2'),say()};
TT.onpointerup=TT.onpointercancel=e=>{if(!drag)return;const g=drag;drag=null;if(g.far){vel=e.timeStamp-g.t>90?0:Math.max(-9,Math.min(9,g.v));if(Math.abs(vel)>.3)dir=Math.sign(vel);return}if(e.type==='pointercancel')return;
 const r=S.getBoundingClientRect(),x=(e.clientX-r.left)/k0,y=(e.clientY-r.top)/k0,L=T.B2.b;let b=-1;L.forEach((o,i)=>{if(!o||o.far)return;const w=o.w*cam.B2.k0*o.s,h=w*o.r;if(Math.abs(x-o.x)<w/2+6&&y<o.y+8&&y>o.y-h-8&&(b<0||o.z>L[b].z))b=i});if(b<0)drop();else if(b===held&&lift>.5)G.open(bags[b]);else pick(b)};
// 靴は、横に送っても次へ
let sx=null,moved=false;V.B1.style.touchAction='pan-y';V.B1.addEventListener('pointerdown',e=>{sx=e.clientX;moved=false});V.B1.addEventListener('pointermove',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>40){step(e.clientX<sx?1:-1);sx=null;moved=true}});for(const t of['pointerup','pointercancel'])V.B1.addEventListener(t,()=>sx=null);
addEventListener('keydown',e=>{if(!on||app.classList.contains('open')||app.classList.contains('mix')||app.inert||document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(view!=='B3'&&d){e.preventDefault();e.stopImmediatePropagation();step(d)}if(e.key==='Escape'&&view!=='B')go('B')},true);

// ばね。行き過ぎずに止まる(かかる時間は、画面の速さに左右されない)
const ease=(x,v,to,w,dt)=>{const d=x-to,c=v+w*d,e=Math.exp(-w*dt);return[to+(d+c*dt)*e,(v-w*c*dt)*e]};
/* 速さは1つだけ(vel)。指をはなした勢いから、ふだんの速さへ、なめらかに戻る。見えていない間は止める */
let last=0,raf=0;const live=()=>on&&!still()&&(view==='B'||view==='B2')&&!document.hidden&&!app.classList.contains('mix')&&!app.classList.contains('open');
function tick(t){raf=0;if(!live())return;const dt=last?Math.min(.05,Math.max(0,(t-last)/1000)):0;last=t;
 if(aim!==null){[ang,vel]=ease(ang,vel,aim,5.2,dt);if(Math.abs(aim-ang)<.12&&held!==next&&lift<.02)held=next,until=t+6000;if(Math.abs(aim-ang)<.0005&&Math.abs(vel)<.002)ang=aim,aim=null,vel=0}
 else if(!drag||!drag.far){const to=drag||held>=0&&lift>.02?0:.2*dir;vel+=(to-vel)*(1-Math.exp(-dt/(drag?.12:.75)));ang+=vel*dt}
 if(held>=0){if(t>until&&next>=0)drop();[lift,lv]=ease(lift,lv,next===held?1:0,next===held?6:8,dt);if(next!==held&&lift<.02)lift=lv=0,held=-1}
 spin(view);if(view==='B2')say();raf=requestAnimationFrame(tick)}
const run=()=>{if(!raf&&live()){last=0;raf=requestAnimationFrame(tick)}};document.addEventListener('visibilitychange',run);new MutationObserver(run).observe(app,{attributes:true,attributeFilter:['class']});

function paint(){const r=ROOMS.find(x=>x[0]===room);if(!r)return;box.dataset.hy=room;app.dataset.hw=r[2];app.style.setProperty('--hyC',r[3]);app.classList.toggle('hyDark',room==='steel');for(const v in bgs)bgs[v].src=`img/heya-${room}-${v}.webp`;back.src=`img/heya-${room}-B3.webp`;for(const v in T)T[v].d.src=`img/heya-${room}-disc.webp`;for(const m of box.querySelectorAll('img[src*="-hook."]'))m.src=`img/heya-hw-${r[2]}-hook.webp`}
const tint=()=>{const r=ROOMS.find(x=>x[0]===room),c=on&&r&&!app.classList.contains('mix')?r[3]:'';if(theme)theme.content=c||base;document.documentElement.style.background=document.body.style.background=c;const b=document.querySelector('#mode [data-m=rack]'),t=on?'部屋':'ラック';if(b.textContent!==t)b.textContent=t};
// 明かり。開いた時と、部屋を替えた時に、棚の明かりから順にともる
let lt=0;const ready=()=>Promise.race([Promise.all([...Object.values(bgs),back,T.B.d].map(m=>m.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]);
async function light(f,first){if(still()){f();return}const n=++lt;app.classList.add('hyOff');if(!first)await new Promise(r=>setTimeout(r,240));if(n!==lt)return;f();await ready();if(n!==lt)return;V.B.classList.toggle('walk',view==='B');requestAnimationFrame(()=>requestAnimationFrame(()=>app.classList.remove('hyOff')))}
V.B.addEventListener('animationend',()=>V.B.classList.remove('walk'));
function choose(k){if(k===room&&on===!!k)return;const f=()=>{room=k;put(KEY,k);if(k)put(LAST,k);sync()};k?light(f):(lt++,app.classList.remove('hyOff'),f())}
// 使うかどうかを決める。もらった服を見ている間は、部屋を出さない
function sync(){const y=!!room&&!window.miseaiOn,was=on;on=y;app.classList.toggle('hyOn',y);rs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===room));if(y){paint();if(!was){sig='';go('B',true)}size()}else{window.heyaOn='';for(const k of['B1','B2','B3'])app.classList.remove('hy'+k)}tint();if(was!==y)G.draw();else if(y)fill();run()}
function fill(){const A=G.items().filter(i=>i.variants[0]?.front),mine=A.filter(i=>!i.trial);wear=mine.filter(i=>!flat(i.cat));shoes=mine.filter(i=>i.cat==='shoes');bags=mine.filter(i=>i.cat==='goods');app.classList.toggle('hyNo',!A.length);
 const s=JSON.stringify(mine.map(i=>[i.id,i.cat,i.hung,i.fit?.s,i.name,i.variants[0].front,i.variants[0].side]));if(s===sig)return;sig=s;said='';si=Math.min(si,Math.max(0,shoes.length-1));if(held>=bags.length||next>=bags.length)held=next=-1,lift=lv=0,aim=null;
 const k=++turn;clothes(k);feet(k);hall(k).then(()=>{if(k===turn)greet(A)});sweep(new Set(mine.flatMap(i=>[i.variants[0].front,i.variants[0].side]).filter(Boolean)));say()}
// 靴かかばんを1つ足したら、その置き場に近づいて見せる
function greet(A){const old=known;known=new Set(A.map(i=>i.id));if(!old||!old.size&&A.length>1)return;const n=A.filter(i=>!old.has(i.id)&&!i.trial);if(n.length!==1||!flat(n[0].cat)||app.classList.contains('open')||app.classList.contains('mix')||!on)return;const b=bags.indexOf(n[0]),s=shoes.indexOf(n[0]);if(b>=0){go('B2');pick(b)}else if(s>=0){si=s;go('B1')}}
return{draw(){if(!!room&&!window.miseaiOn!==on)return sync();if(on)fill()},mode(mix){if(on&&!mix)go('B');tint();run()},start(){if(room)light(sync,true)},go}};
