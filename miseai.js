// 見せ合う: 選んだ服だけを1つのPDFにして渡し、もらったPDFを「○○さんのクローゼット」として見る。サーバーは使わない。アプリ版だけで動く
// PDFなのは、アプリを入れていない人もLINEなどでそのまま見られるから。アプリ用の服のデータは、同じPDFの先頭に入れておく
(()=>{
const C=window.CLOSET,H=window.miseaiHon;if(!C||!H)return;
const $=i=>document.getElementById(i),{el}=H,MAX=60,LIM=40*1048576,NK='miseai-name',CATS=['outer','tops','bottoms','shoes','goods'],MIME={webp:'image/webp',png:'image/png'};
const css=el('style');css.textContent=`
#nav button{min-width:78px;padding:0 10px;white-space:nowrap}@media(max-width:389px){#nav{gap:0}#nav button{min-width:0;padding:0 9px}}@media(max-width:350px){#nav{padding-left:4px;padding-right:4px}#nav button{padding:0 6px;letter-spacing:.04em}}
#miseaiGo{font-size:13px;letter-spacing:.08em;color:var(--dim)}
#miseaiDlg form{gap:14px}#miseaiDlg p{margin:0}#miseaiDlg .miseaiH{display:flex;justify-content:space-between;align-items:center}#miseaiDlg .miseaiH button{font-size:15px;font-weight:500;white-space:nowrap}
#miseaiDlg .pill{min-height:52px;font-size:15px;letter-spacing:.04em}#miseaiDlg .go{flex:none}#miseaiMsg:empty,#miseaiE:empty{display:none}#miseaiMsg.er{color:var(--err)}
.miseaiRow{display:flex;align-items:center;border-top:1px solid var(--line)}.miseaiRow>button:first-child{flex:1;display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;text-align:start;padding:10px 0}.miseaiRow span{display:flex}.miseaiRow img{width:32px;height:46px;object-fit:contain;object-position:top}.miseaiRow b{display:block;font:500 16px/1.5 var(--name);overflow-wrap:anywhere}.miseaiRow small{font-size:14px;color:var(--dim)}.miseaiRow .txt{flex:none}.miseaiRow .miseaiX{color:var(--err)}
#miseaiGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}#miseaiGrid button{position:relative;display:grid;grid-template-rows:112px auto auto;align-content:start;padding:10px 6px 8px;border:1px solid var(--line);text-align:center;font-size:13px;line-height:1.4;overflow-wrap:anywhere}#miseaiGrid img{width:100%;height:104px;object-fit:contain;object-position:top;opacity:.5}#miseaiGrid small{font-size:13px;color:var(--dim)}
#miseaiGrid [aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}#miseaiGrid [aria-pressed=true] img{opacity:1}#miseaiGrid i{position:absolute;right:5px;top:5px;width:24px;height:24px;border:1px solid var(--dim);border-radius:50%;background:var(--sheet)}#miseaiGrid i svg{display:none;fill:none;stroke:var(--on);stroke-width:2.4;width:100%;height:100%}#miseaiGrid [aria-pressed=true] i{background:var(--ink);border-color:var(--ink)}#miseaiGrid [aria-pressed=true] i svg{display:block}
#miseaiBr{display:grid;gap:8px;border-top:1px solid var(--line);padding-top:12px;font-size:14px}#miseaiOf{margin:-6px 0}#miseaiOf button{flex:1;padding:0 4px}#miseaiBr div{display:flex;gap:10px;align-items:center}#miseaiBr img{width:36px;height:46px;object-fit:contain}#miseaiBr input{flex:1}#miseaiDlg input{scroll-margin-bottom:96px}
#miseaiFt{position:sticky;bottom:0;background:var(--sheet);padding:8px 0 calc(16px + env(safe-area-inset-bottom));margin-bottom:calc(-20px - env(safe-area-inset-bottom));display:grid}
#miseaiT,#miseaiBack,#miseaiSay,#miseaiBar{display:none}.miseaiOn #add,.miseaiOn header h1,.miseaiOn #bkOpen,.miseaiOn #try,.miseaiOn #fav,.miseaiOn #miseaiGo,.miseaiOn #edit,.miseaiOn #adb,.miseaiOn #keep,.miseaiOn #add2,.miseaiOn #ld2,.miseaiOn .ln>p,.miseaiPre #cats,.miseaiPre #nav{display:none!important}
.miseaiOn header{grid-template-columns:auto minmax(0,1fr)}.miseaiOn #miseaiBack{display:block;font-size:13px;letter-spacing:.06em;white-space:nowrap}.miseaiOn #miseaiT{display:block;margin:0;padding-left:12px;text-align:right;font:500 16px/1.4 var(--name);letter-spacing:.04em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.miseaiOn header span{display:none}.miseaiOn.open header{visibility:hidden}
.miseaiPre #miseaiSay{display:block;flex:1;text-align:center;margin:0;font-size:14px}.miseaiPre #miseaiBar{display:grid;gap:6px;padding:0 18px calc(12px + env(safe-area-inset-bottom));z-index:3;width:min(560px,100%);margin:auto}#miseaiBar p{margin:0;font-size:13px;line-height:1.5;text-align:center;color:var(--ink)}#miseaiBar .er{color:var(--err)}.miseaiPre{--F:calc(218px + env(safe-area-inset-bottom))}.open #miseaiBar,.open #miseaiSay{visibility:hidden}
.miseaiOn #cap small{font-size:19px;color:var(--ink)}.miseaiOn #inf{font-size:20px;color:var(--ink)}`;document.head.append(css);
// 画面の部品
const go=el('button','',{id:'miseaiGo',textContent:'見せ合う'});$('nav').append(go);
const back=el('button','',{id:'miseaiBack'}),ttl=el('p','',{id:'miseaiT'});document.querySelector('header').prepend(back);document.querySelector('header').append(ttl);
$('top').append(el('p','',{id:'miseaiSay',textContent:''}));
const bar=el('div','',{id:'miseaiBar'}),note=el('p'),send=el('button','go');bar.append(note,send);$('nav').after(bar);
const D=el('dialog','',{id:'miseaiDlg'});D.setAttribute('aria-labelledby','miseaiTt');D.innerHTML=`<form novalidate><div class="miseaiH"><h2 id="miseaiTt"></h2><button type="button" id="miseaiZ"></button></div>
<div id="miseaiP1" style="display:grid;gap:14px"><p class="tip">選んだ服だけを1つのファイルにして、LINEやAirDropで渡せます。ネットには置きません。</p><button type="button" class="go" id="miseaiMine">見せる服を選ぶ</button><button type="button" class="pill" id="miseaiOpen">もらったファイルを開く</button><p class="tip" id="miseaiHow">LINEで届いたときは、先にLINEでファイルを開き、共有ボタンから「“ファイル”に保存」を押してから、ここで選びます。</p><p class="tip" id="miseaiMsg" role="status"></p><div id="miseaiL"></div><p class="tip" id="miseaiLn">もらったクローゼットは、バックアップには入りません。</p><input type="file" id="miseaiF" accept="application/pdf,.pdf" hidden></div>
<div id="miseaiP2" style="display:grid;gap:14px"><p class="tip" id="miseaiW"></p><div id="miseaiOf" class="seg" role="group" aria-label="写真が2つある服で渡すほう"><button type="button" data-o="1">自分で撮った写真</button><button type="button" data-o="">ブランドの写真</button></div>
<button type="button" class="txt" id="miseaiAll" style="justify-self:start;padding:0"></button><div id="miseaiGrid"></div>
<div id="miseaiBr"></div><label>あなたの名前（なくても渡せます）<input id="miseaiN" maxlength="12" autocomplete="off"></label>
<p class="er" id="miseaiE" role="alert"></p><div id="miseaiFt"><button class="go" id="miseaiMk"></button></div></div></form>`;document.body.append(D);

const TX=(x,n)=>typeof x==='string'?[...x.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g,' ').trim()].slice(0,n).join(''):'';
const san=n=>n?/(さん|ちゃん|くん|君|様)$/.test(n)?n:n+'さん':'',whose=n=>n?san(n)+'のクローゼット':'もらったクローゼット';
const E=(k,t)=>Object.assign(Error(t),{k}),BAD=()=>E('bad','ファイルの中身が欠けているようです。もう一度送ってもらってください。');
const img=async u=>{const i=new Image;i.src=u;await i.decode();return i},canv=(w,h)=>{const c=el('canvas');c.width=w;c.height=h;return c};
const nap=t=>new Promise(r=>setTimeout(r,t));

// もらった服の置き場所。自分の服(closet)とは別の入れ物なので、混ざらず、バックアップにも入らない
let dbP=null;const db=()=>dbP??=new Promise((ok,no)=>{const r=indexedDB.open('closet-miseai',1);r.onupgradeneeded=()=>r.result.createObjectStore('c',{keyPath:'id'});r.onsuccess=()=>{r.result.onclose=()=>dbP=null;ok(r.result)};r.onerror=()=>no(r.error)}).catch(e=>{dbP=null;throw e});
async function box(mode,f){for(let n=0;;n++)try{const d=await db();return await new Promise((ok,no)=>{const t=d.transaction('c',mode),q=f(t.objectStore('c'));t.oncomplete=()=>ok(q.result);t.onabort=()=>no(t.error||Error('abort'))})}catch(e){dbP=null;if(e?.name==='QuotaExceededError')throw E('full','この端末の空きが足りず、残せませんでした。写真などを減らしてから、もう一度開いてください。');if(n)throw E('db','開けませんでした。アプリを閉じて、開き直してください。')}}

// 渡す服を作る。ここに書いたものだけが入る(場所・店・値段・サイズ・メモ・リンク・日付は書かない)。画像は描き直すので、写真に埋まった情報も残らない
const small=(i,w)=>{const k=Math.min(1,w/i.naturalWidth),c=canv(Math.round(i.naturalWidth*k),Math.round(i.naturalHeight*k)),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);
 // 切り抜きのあとに薄く残った背景は、明るくすると部屋などが見えてしまうので、完全に消す
 const d=x.getImageData(0,0,c.width,c.height);for(let k=3;k<d.data.length;k+=4)if(d.data[k]<24)d.data[k-3]=d.data[k-2]=d.data[k-1]=d.data[k]=0;x.putImageData(d,0,0);return c};
const raw=async b=>{if(!b||!/^image\/(webp|png)$/.test(b.type))throw Error('encode');return{t:b.type.slice(6),b:new Uint8Array(await b.arrayBuffer())}};
const shop=it=>it.variants.some(v=>v.off&&v.alt&&v.front);let own=true,line=Promise.resolve();const made=new Map();
function prep(it){const k=JSON.stringify([it.id,own,it.variants]);if(!made.has(k)){const mine=own,p=line=line.catch(()=>{}).then(()=>pack(it,mine));made.set(k,p);p.catch(()=>made.delete(k))}return made.get(k)}
async function pack(it,mine){await nap(10);const V=[],flat=it.cat==='shoes'||it.cat==='goods';let hung=!!it.hung,real=it.cm===82,rough=!!it.raw;
 for(const v of it.variants.slice(0,6)){if(!v.front)continue;const a=mine&&v.off&&v.alt,o={name:TX(v.name,12),color:v.color,p:{}};if(a&&!V.length){hung=!!v.ah;real=v.acm?.cm===82;rough=!!v.acm?.raw}
  const f=await img(C.src(a?v.alt:v.front));o.p.front=await raw(await H.toWebp(small(f,1000),.82));
  if(!a)for(const[k,w]of[['back',900],['side',700]])if(v[k])o.p[k]=await raw(await H.toWebp(small(await img(C.src(v[k])),w),.8));
  // 自分で撮った写真には横向きがないので、その写真から作る
  if(a&&real&&!hung&&!flat)try{const c=canv(f.naturalWidth,f.naturalHeight);c.getContext('2d',{willReadFrequently:true}).drawImage(f,0,0);o.p.side=await raw(await H.toWebp(STUDIO.side(c,null,it.cat),.8))}catch{}
  V.push(o);await nap(0)}
 const f=it.fit||{},n=(v,d)=>Number.isFinite(v)?+v.toFixed(3):d;return{name:TX(it.name,60),brand:TX(it.brand,40),cat:CATS.includes(it.cat)?it.cat:'tops',...(hung&&{hung:1}),...(real&&{real:1}),...(real&&rough&&{raw:1}),fit:[n(f.s,1),n(f.y,0),n(f.b,1)],V}}

// PDF。1つ目の部品がアプリ用の服のデータで、残りがそのまま見るためのページ
const TE=new TextEncoder,HEAD='%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n',bin=s=>Uint8Array.from(s,c=>c.charCodeAt(0)),MARK='MISEAI1\n';
function pdf(name,P,pages){const blobs=[],J=TE.encode(JSON.stringify({v:1,name,items:P.map(({V,...o})=>({...o,vs:V.map(({p,...v})=>({...v,p:Object.fromEntries(Object.entries(p).map(([k,x])=>{blobs.push(x.b);return[k,[x.t,x.b.length]]}))}))}))})),L=new Uint8Array(4);new DataView(L.buffer).setUint32(0,J.length);
 const out=[],at=[];let n=0;const put=x=>{x=typeof x==='string'?bin(x):x;out.push(x);n+=x.length},obj=(d,...s)=>{at.push(n);put(`${at.length} 0 obj\n`);if(s.length){put(`<<${d}/Length ${s.reduce((a,x)=>a+x.length,0)}>>stream\n`);s.forEach(put);put('\nendstream')}else put(d);put('\nendobj\n');return at.length};
 put(HEAD);obj('',bin(MARK),L,J,...blobs);const K=pages.map((_,i)=>4+i*3);obj('<</Type/Catalog/Pages 3 0 R>>');obj(`<</Type/Pages/Count ${pages.length}/Kids[${K.map(k=>k+' 0 R').join(' ')}]>>`);
 pages.forEach((g,i)=>{const w=360,h=+(360*g.h/g.w).toFixed(2),k=K[i];obj(`<</Type/Page/Parent 3 0 R/MediaBox[0 0 ${w} ${h}]/Contents ${k+1} 0 R/Resources<</XObject<</I ${k+2} 0 R>>/Font<</F<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>>>>>>>`);obj('',bin(`q ${w} 0 0 ${h} 0 0 cm /I Do Q`+(g.s?` BT 3 Tr /F 18 Tf ${g.x.toFixed(1)} 23 Td (${g.s}) Tj ET`:'')));obj(`/Type/XObject/Subtype/Image/Width ${g.w}/Height ${g.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`,g.b)});
 const x=n;put(`xref\n0 ${at.length+1}\n0000000000 65535 f \n${at.map(a=>String(a).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${at.length+1}/Root 2 0 R>>\nstartxref\n${x}\n%%EOF\n`);return new Blob(out,{type:'application/pdf'})}
const jpg=async c=>{const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));return{w:c.width,h:c.height,b:new Uint8Array(await b.arrayBuffer())}};
const hw={},pic=n=>hw[n]??=img(`img/${n}.webp`).catch(e=>{delete hw[n];throw e});
const words=(x,t,y,s,f,c,w=960)=>{x.fillStyle=c;for(let z=s;;z-=2){x.font=`500 ${z}px ${f}`;if(z<24||x.measureText(t).width<=w)break}x.textAlign='center';x.fillText(t,540,y,w)};const MIN='"Zen Old Mincho","Hiragino Mincho ProN",serif',DSP='Cormorant,"Zen Old Mincho","Hiragino Mincho ProN",serif';
// 1着を、アプリのラックと同じ壁・バー・ハンガーで描く
async function sheet(it,p,title){const c=canv(1080,1560),x=c.getContext('2d'),g=850,X=115,Y=190,at=(n,l,t,w,h=w*n.naturalHeight/n.naturalWidth)=>x.drawImage(n,X+l*g,Y+t*g,w*g,h*g);
 const wall=await pic('wall-day'),wk=Math.max(1080/wall.naturalWidth,1560/wall.naturalHeight);x.fillStyle='#efeeec';x.fillRect(0,0,1080,1560);x.drawImage(wall,540-wall.naturalWidth*wk/2,1560-wall.naturalHeight*wk,wall.naturalWidth*wk,wall.naturalHeight*wk);
 const m=await img(p),G=H.tuck(H.hanger(it.cat),m,it),sh=(a,b,c)=>{x.shadowColor=a;x.shadowBlur=b;x.shadowOffsetY=c},low=it.cat==='bottoms',flat=it.cat==='shoes'||it.cat==='goods';
 // 靴とかばんは掛けずに、棚に置く
 const base=1180;sh('#0003',18,40);const rail=await pic('hw-rail');for(let i=0;i<1080;i+=44)x.drawImage(rail,i,flat?base:Y,44,g*(flat?.02:.039));sh('#0000',0,0);
 if(!it.hung&&!flat){const k=await pic('hw-hook');x.save();if(low){x.beginPath();x.rect(X+.4*g,0,.2*g,Y-.0072*g+.0293*g*k.naturalHeight/k.naturalWidth*.802);x.clip()}at(k,.4854,-.0072,.0293);x.restore()}
 const rack=async()=>{const s=G.querySelector(low?'.rod':'.sh');if(it.hung||!s||s.style.visibility==='hidden')return;const k=+(/scaleX\(([\d.]+)/.exec(s.style.transform)||[,1])[1],[l,t,w]=low?[.2488,.101,.5024]:[.23,.11,.54],n=await pic(low?'hw-rod':'hw-wood');x.drawImage(n,X+(l+w*(1-k)/2)*g,Y+t*g,w*k*g,w*g*n.naturalHeight/n.naturalWidth);if(low){const q=await pic('hw-clip');for(const[v,d]of[['--cl',33],['--cr',67]])at(q,(parseFloat(G.style.getPropertyValue(v))||d)/100-.0195,.101,.039)}};
 const t=it.hung?0:(low?.095:.07)*1.36,b=(it.hung?.92:.855)*1.36,k=Math.min(1/m.naturalWidth,b/m.naturalHeight)*(it.fit?.s||1),cloth=()=>{sh('#0004',44,36);at(m,.5-m.naturalWidth*k/2,t,m.naturalWidth*k);sh('#0000',0,0)};
 if(flat){const k=Math.min(600/m.naturalWidth,640/m.naturalHeight)*(it.fit?.s||1);sh('#0004',18,8);x.drawImage(m,540-m.naturalWidth*k/2,base-m.naturalHeight*k,m.naturalWidth*k,m.naturalHeight*k);sh('#0000',0,0)}else if(low){cloth();await rack()}else{await rack();cloth()}
 if(title)words(x,title,110,44,MIN,'#1b1815');words(x,it.name,1410,44,MIN,'#1b1815');words(x,it.brand||'ブランド名なし',1492,it.brand?56:34,it.brand?DSP:MIN,it.brand?'#1b1815':'#443d36');const J=await jpg(c);if(it.brand&&/^[\x20-\x7e]+$/.test(it.brand)){J.x=(540-Math.min(960,x.measureText(it.brand).width)/2)/3;J.s=it.brand.replace(/[\\()]/g,'\\$&')}return J}
async function last(){const c=canv(1080,330),x=c.getContext('2d');x.fillStyle='#efeeec';x.fillRect(0,0,1080,330);words(x,'「クローゼット」のアプリを使っている人へ',110,38,MIN,'#1b1815');words(x,'このファイルを保存して、アプリの「見せ合う」で開くと、',180,33,MIN,'#443d36');words(x,'自分の服と合わせて見られます。',232,33,MIN,'#443d36');return jpg(c)}

// 読む。知らない人のファイルかもしれないので、決まった形だけを1つずつ確かめて取り出す。文字は文字としてだけ使い、画像は中身を見て断る
function sizeOf(t,u){const d=new DataView(u.buffer,u.byteOffset,u.length),s=(o,x)=>[...x].every((c,i)=>u[o+i]===c.charCodeAt(0));if(u.length<40)return null;
 if(t==='png')return d.getUint32(0)===0x89504e47&&d.getUint32(4)===0x0d0a1a0a&&s(12,'IHDR')?[d.getUint32(16),d.getUint32(20)]:null;
 if(t!=='webp'||!s(0,'RIFF')||!s(8,'WEBP'))return null;const u24=o=>u[o]|u[o+1]<<8|u[o+2]<<16;if(s(12,'VP8X'))return u[20]&2?null:[u24(24)+1,u24(27)+1];if(s(12,'VP8L')){const b=d.getUint32(21,true);return[(b&16383)+1,(b>>14&16383)+1]}return s(12,'VP8 ')?[d.getUint16(26,true)&16383,d.getUint16(28,true)&16383]:null}
async function read(file){if(file.size>LIM)throw E('big','大きすぎて開けません。服の数を減らして、もう一度送ってもらってください。');const u=new Uint8Array(await file.arrayBuffer()),top=String.fromCharCode(...u.subarray(0,90)),m=/^<<\/Length (\d{1,8})>>stream\n/.exec(top.slice(HEAD.length+8));
 if(/^\s*\{\s*"app"\s*:\s*"closet"/.test(top))throw E('backup','これは「バックアップ」のファイルです。撮った場所なども入っているので、開かずに止めました。送ってくれた人に知らせて、「見せ合う」から送り直してもらってください。');
 let p=HEAD.length+8+(m?m[0].length:0);if(!m||!top.startsWith(HEAD+'1 0 obj\n')||top.slice(p,p+8)!==MARK)throw E('other','見せ合うためのファイルではないようです。「見せ合う」で作られたPDFを選んでください。');
 const end=p+ +m[1];p+=8;if(end>u.length||p+4>end)throw BAD();const n=new DataView(u.buffer).getUint32(p);p+=4;if(n>524288||p+n>end)throw BAD();let j;try{j=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(u.subarray(p,p+n)))}catch{throw BAD()}p+=n;
 if(j?.v!==1||!Array.isArray(j.items)||!j.items.length||j.items.length>MAX)throw BAD();
 const id='mai'+[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join(''),files={},num=(v,a,b,d)=>typeof v==='number'&&v>=a&&v<=b?v:d;let c=0;const items=[];
 for(const o of j.items){if(!o||typeof o!=='object'||!Array.isArray(o.vs)||!o.vs.length||o.vs.length>6||!CATS.includes(o.cat))throw BAD();const vs=[],fl=o.cat==='shoes'||o.cat==='goods';let hem=0;
  for(const v of o.vs){const w={name:TX(v?.name,12),color:/^#[0-9a-f]{6}$/i.test(v?.color)?v.color:'#888888'},q=v?.p;if(!q||typeof q!=='object')throw BAD();
   for(const k of Object.keys(q)){if(!['front','back','side'].includes(k)||!Array.isArray(q[k]))throw BAD();const[t,z]=q[k];if(!Object.hasOwn(MIME,t)||!Number.isInteger(z)||z<40||z>4194304||p+z>end)throw BAD();const b=u.slice(p,p+z),s=sizeOf(t,b);p+=z;if(!s||s[0]<8||s[1]<8||s[0]>1700||s[1]>2600)throw BAD();
    const url=URL.createObjectURL(new Blob([b],{type:MIME[t]}));try{const i=await img(url);if(k==='front'&&!vs.length&&o.real===1&&!fl&&o.cat!=='bottoms')hem=+(STUDIO.hem(small(i,574))*1148/574).toFixed(1)}catch{throw BAD()}finally{URL.revokeObjectURL(url)}
    const f=id+'-'+c++;files[f]={t:MIME[t],b:b.buffer};w[k]=f}
   if(!w.front)throw BAD();vs.push(w)}
  const F=Array.isArray(o.fit)?o.fit:[];items.push({id:id+'i'+items.length,miseai:1,name:TX(o.name,60)||'名前なし',brand:TX(o.brand,40),cat:o.cat,hung:o.hung===1,...(o.real===1&&{cm:82,...(o.raw===1&&{raw:true}),...(hem>0&&{hem})}),fit:{s:num(F[0],.5,1.6,1),y:num(F[1],-.3,.3,0),b:num(F[2],.5,1.6,1)},variants:vs})}
 if(p!==end)throw BAD();let sum='';try{sum=[...new Uint8Array(await crypto.subtle.digest('SHA-256',u))].map(x=>x.toString(16).padStart(2,'0')).join('')}catch{}
 return{id,name:TX(j.name,12),at:Date.now(),sum,items,files}}

// いつものラックに、もらった服だけを掛けて見せる。閉じれば自分の服に戻る
const U=new Map(),src0=C.src;C.src=x=>U.get(x)||src0(x);const app=$('app');let on=null,pickOld=null;
const link=c=>{for(const[k,f]of Object.entries(c.files))if(!U.has(k))U.set(k,URL.createObjectURL(new Blob([f.b],{type:f.t})))},cut=c=>{for(const k of Object.keys(c.files)){const u=U.get(k);U.delete(k);if(u)setTimeout(()=>URL.revokeObjectURL(u),9000)}};
function enter(c,pre){link(c);on={c,pre};pickOld={...H.pick};window.miseaiOn={items:c.items.map(i=>({...i,brand:i.brand||'ブランド名なし'})),say(ps){const a=ps.filter(i=>i.miseai).map(i=>i.name);return a.length?(c.name?san(c.name)+'の服：':'もらった服：')+a.join('、'):'自分の服だけの組み合わせです'}};
 app.classList.add('miseaiOn');app.classList.toggle('miseaiPre',!!pre);back.textContent=pre?'← 選び直す':'← 戻る';ttl.textContent=whose(c.name);$('miseaiSay').textContent=`相手には、こう見えます（${c.items.length}着）`;if(D.open)D.close();H.hungUp.own=H.hungUp.sample=0;setMode('rack');H.draw();back.focus({preventScroll:true})}
function leave(){if(!on)return;const c=on.c;on=null;window.miseaiOn=null;if(H.open())hide();app.classList.remove('miseaiOn','miseaiPre');for(const k in H.pick)delete H.pick[k];Object.assign(H.pick,pickOld);setMode('rack');H.draw();cut(c)}
back.onclick=()=>{const p=on?.pre;leave();p?choose(true):home()};
// 見ていた服を、そのまま自分の服と合わせる
$('mode').addEventListener('click',e=>{const it=on&&e.target.dataset.m==='mix'&&H.it();if(!it?.miseai)return;const r=H.ROWS.find(r=>r[1].includes(it.cat));if(r){H.pick[r[0]]=it.variants[0].front;H.draw(it.id)}},true);

// はじめの画面
let busy=false,got=[];const say=(t,bad)=>{$('miseaiMsg').textContent=t;$('miseaiMsg').classList.toggle('er',!!bad)};
const pane=(n,t,z)=>{$('miseaiP1').hidden=n!==1;$('miseaiP2').hidden=n!==2;$('miseaiTt').textContent=t;$('miseaiZ').textContent=z};
async function home(t='',bad){pane(1,'見せ合う','閉じる ×');say(t,bad);const n=H.own().length;$('miseaiMine').hidden=!n;$('miseaiOpen').className=n?'pill':'go';if(!D.open)D.showModal();D.scrollTop=0;try{got=(await box('readonly',s=>s.getAll())).sort((a,b)=>b.at-a.at)}catch(e){say(e.message,true)}rows()}
function rows(){$('miseaiLn').hidden=!got.length;$('miseaiL').replaceChildren(...got.map(c=>{link(c);const r=el('div','miseaiRow'),b=el('button','',{type:'button',onclick(){enter(c)}}),s=el('span'),d=el('div'),x=el('button','txt',{type:'button',textContent:'消す'});s.append(...c.items.slice(0,3).map(i=>H.pic(i.variants[0].front)));d.append(el('b','',{textContent:whose(c.name)}),el('small','',{textContent:`${c.items.length}着・${new Date(c.at).toLocaleDateString('ja-JP',{month:'long',day:'numeric'})}`}));b.append(s,d);
  x.setAttribute('aria-label',whose(c.name)+'を消す');x.onclick=async()=>{if(!x.classList.contains('miseaiX')){x.classList.add('miseaiX');x.textContent='本当に消す';return}try{await box('readwrite',s=>s.delete(c.id));got=got.filter(g=>g!==c);cut(c);say('消しました。');rows()}catch(e){say(e.message,true)}};r.append(b,x);return r}))}
go.onclick=()=>home();$('miseaiOpen').onclick=()=>{if(!busy){$('miseaiF').value='';$('miseaiF').click()}};
$('miseaiF').onchange=async()=>{const f=$('miseaiF').files[0];if(!f||busy)return;busy=true;say('開いています…');try{const c=await read(f),o=c.sum&&got.find(g=>g.sum===c.sum);if(!o){await box('readwrite',s=>s.put(c));navigator.storage?.persist?.().catch(()=>{})}enter(o||c)}catch(e){say(e.k?e.message:BAD().message,true)}busy=false};
const shut=()=>{if(busy)return;$('miseaiP2').hidden?D.close():home()};$('miseaiZ').onclick=shut;D.addEventListener('cancel',e=>{e.preventDefault();shut()});

// 見せる服を選ぶ。はじめは何も選ばれていない
D.addEventListener('close',()=>{for(const c of got)if(c!==on?.c)cut(c)});D.addEventListener('focusin',e=>{if(e.target.matches('#miseaiP2 input'))setTimeout(()=>e.target.scrollIntoView({block:'center'}),250)});
const sel=new Set(),yes=()=>H.own().filter(i=>sel.has(i.id));let brand=false;
function choose(again){if(!again){sel.clear();own=true;brand=false;try{$('miseaiN').value=localStorage.getItem(NK)||''}catch{}}pane(2,'見せる服を選ぶ','戻る');$('miseaiE').textContent='';paint();if(!D.open)D.showModal();if(!again)D.scrollTop=0}
const face=it=>{const v=it.variants[0];return own&&v.off&&v.alt?v.alt:v.front};
function paint(){const A=H.own().filter(i=>i.variants.some(v=>v.front)),Y=yes(),all=Y.length===A.length,N=Y.filter(i=>!i.brand);$('miseaiAll').textContent=all?'全部外す':'全部選ぶ';$('miseaiAll').onclick=()=>{sel.clear();if(!all)for(const i of A)sel.add(i.id);paint()};
 $('miseaiGrid').replaceChildren(...A.map(it=>{const b=el('button','',{type:'button',onclick(){sel.has(it.id)?sel.delete(it.id):sel.add(it.id);const y=D.scrollTop;paint();D.scrollTop=y;[...$('miseaiGrid').children].find(e=>e.dataset.id===it.id)?.focus({preventScroll:true})}}),i=el('i');i.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.500l4 4L18 8"/></svg>';b.dataset.id=it.id;b.setAttribute('aria-pressed',sel.has(it.id));b.append(H.pic(face(it)),el('span','',{textContent:it.name}),el('small','',{textContent:it.brand||'ブランド名なし'}),i);return b}));
 const two=A.filter(shop).length;$('miseaiOf').hidden=!two;$('miseaiW').textContent=two?`${two}着は、自分で撮った写真とブランドの写真の両方があります。ブランドの写真は、人に渡してよいか考えてから選んでください。ほかの服にネットで見つけた写真があれば、外してください。`:'ブランドや店の写真を使っている服があれば、人に渡してよいか考えてから選んでください。';for(const b of $('miseaiOf').children){b.setAttribute('aria-pressed',!!b.dataset.o===own);b.onclick=()=>{own=!!b.dataset.o;paint()}}
 $('miseaiBr').hidden=!N.length;if(N.length){const old=new Map([...$('miseaiBr').querySelectorAll('input')].map(e=>[e.dataset.id,e.value]));$('miseaiBr').replaceChildren(brand?el('p','',{textContent:'分かる服だけで大丈夫です。自分の服にも残ります。'}):el('button','txt',{type:'button',textContent:`ブランド名がない${N.length}着に書き足す`,style:'justify-self:start;padding:0',onclick(){brand=true;paint();$('miseaiBr').querySelector('input').focus()}}),...(brand?N.map(it=>{const d=el('div'),e=el('input','',{maxLength:40,value:old.get(it.id)||'',autocomplete:'off'});e.dataset.id=it.id;e.setAttribute('aria-label',it.name+'のブランド');d.append(H.pic(face(it)),e);return d}):[]))}else $('miseaiBr').replaceChildren();
 $('miseaiMk').disabled=!Y.length||busy;$('miseaiMk').textContent=Y.length?`${Y.length}着の見え方を確かめる`:'見せる服を押してください';for(const i of Y.slice(0,MAX))prep(i).catch(()=>{})}
$('miseaiMine').onclick=()=>choose();
let file=null;D.querySelector('form').onsubmit=async e=>{e.preventDefault();if(busy||$('miseaiP2').hidden||!sel.size)return;$('miseaiE').textContent='';if(sel.size>MAX){$('miseaiE').textContent=`一度に渡せるのは${MAX}着までです。少し減らしてください。`;return}busy=true;const b=$('miseaiMk'),name=TX($('miseaiN').value,12);b.disabled=true;b.textContent='用意しています…';$('miseaiGrid').inert=true;
 try{try{localStorage.setItem(NK,name)}catch{}const add=[...$('miseaiBr').querySelectorAll('input')].filter(e=>e.value.trim());if(add.length){const[d]=await H.stores();for(const e of add){const it=H.own().find(i=>i.id===e.dataset.id);if(it){const{id,...o}=it;await d.doc('items/'+id).set({...o,brand:e.value.trim()})}}}
  const Y=yes(),P=[],G=[];for(const it of Y){b.textContent=`用意しています… ${P.length+1}/${Y.length}`;P.push({...await prep(it),name:TX(it.name,60),brand:TX(it.brand,40)})}
  await Promise.race([Promise.all(['500 44px "Zen Old Mincho"','500 56px Cormorant'].map(f=>document.fonts.load(f,name+P.map(p=>p.name+p.brand).join('')+whose(name)))),nap(2500)]).catch(()=>{});
  for(const p of P)for(const v of p.V){const u=URL.createObjectURL(new Blob([v.p.front.b],{type:MIME[v.p.front.t]}));try{G.push(await sheet({cat:p.cat,hung:!!p.hung,fit:{s:p.fit[0]},name:p.name+(p.V.length>1&&v.name?`（${v.name}）`:''),brand:p.brand},u,G.length?'':name?whose(name):'クローゼット'))}finally{URL.revokeObjectURL(u)}}G.push(await last());
  const fn=(name?whose(name):'クローゼット').replace(/[\\/:*?"<>|.]/g,'')+'.pdf';file=new File([pdf(name,P,G)],fn,{type:'application/pdf'});if(file.size>LIM)throw E('big','写真が大きすぎて、1つのファイルに入りません。服を少し減らしてください。');
  // 作ったファイルを、受け取る側と同じ読み方で開いて見せる
  const c=await read(file);note.className='';note.textContent=`入っているのは、写真・服の名前・ブランド${name?'・あなたの名前':''}だけです。渡したあとは取り消せません。`;send.textContent=`このファイルを渡す（${(file.size/1048576).toFixed(1)}MB）`;busy=false;enter(c,true)}
 catch(x){console.warn('miseai',x);busy=false;paint();$('miseaiE').textContent=x.k&&x.k!=='bad'?x.message:'用意できませんでした。もう一度押してください。'}finally{busy=false;$('miseaiGrid').inert=false}};
send.onclick=async()=>{if(!file||busy)return;busy=true;let done='渡しました。相手は、届いたファイルを押すだけで見られます。';try{if(/iPhone|iPad|Mac|Android/.test(navigator.userAgent)&&navigator.maxTouchPoints&&navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});else{done='ファイルを保存しました。LINEなどで渡してください。';const a=el('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}leave();home(done)}catch(e){if(e?.name!=='AbortError'){note.className='er';note.textContent='渡せませんでした。もう一度押してください。'}}busy=false};
})();
