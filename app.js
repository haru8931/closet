// アプリ版の画面まわり: ホーム画面への追加の案内、バックアップ、電波なしで開くための準備
(()=>{
const $=i=>document.getElementById(i),C=window.CLOSET,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,app=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
const T='closet-backup-at',get=()=>{try{return+localStorage.getItem(T)||0}catch{return 0}},put=()=>{try{localStorage.setItem(T,Date.now())}catch{}};
// Safariとアプリは保存場所が別。Safariで服を入れてもアプリには出ないので、先にホーム画面へ追加してもらう
if(ios&&!app){$('ins').hidden=false;$('app').inert=true;$('inx').onclick=()=>{$('ins').hidden=true;$('app').inert=false}}
const where=ios?'このiPhone':'この端末';let file=null,busy=false,turn=0;
const say=(t,bad)=>{$('bkMsg').textContent=t;$('bkMsg').classList.toggle('er',!!bad)};
const info=()=>{const n=C.count(),t=get();$('bkInfo').textContent=n.items||n.outfits?`服${n.items}着とコーデ${n.outfits}つは、${where}の中だけに入っています。アプリを消すと服も消えるので、ときどきファイルに保存しておいてください。`+(n.places?'撮った場所も入るので、ファイルは人に渡さないでください。':''):'まだ服が入っていません。バックアップのファイルがあれば、ここで読み込めます。';$('bkLast').textContent=n.items||n.outfits?t?'前回の保存：'+new Date(t).toLocaleDateString('ja-JP',{month:'long',day:'numeric'}):'まだ一度も保存していません。':'';$('bkSave').hidden=!(n.items||n.outfits);$('bkLoad').className=n.items||n.outfits?'pill':'go'};
// 共有シートは押した直後にしか開けないので、ファイルは先に作っておく
async function prep(){const k=++turn;file=null;$('bkSave').disabled=true;$('bkSave').textContent='準備しています…';try{const f=await C.save();if(k===turn)file=f}catch(e){if(k===turn)say(e.message,true)}if(k===turn){$('bkSave').disabled=!file;$('bkSave').textContent='バックアップを保存'}}
const show=()=>{say('');info();$('bk').showModal();if(!$('bkSave').hidden)prep()};
$('bkOpen').onclick=show;$('bkClose').onclick=()=>{if(!busy)$('bk').close()};$('bk').addEventListener('cancel',e=>{if(busy)e.preventDefault()});
$('bkSave').onclick=async()=>{if(!file)return;try{if((ios||/Android/.test(navigator.userAgent))&&navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}put();info();say('保存しました。')}catch(e){if(e?.name!=='AbortError')say('保存できませんでした。もう一度押してください。',true)}};
const pick=()=>{if(busy)return;$('bkFile').value='';$('bkFile').click()};$('bkLoad').onclick=pick;$('ld2').onclick=()=>{show();pick()};
$('bkFile').onchange=async()=>{const f=$('bkFile').files[0];if(!f)return;busy=true;$('bkLoad').disabled=$('bkSave').disabled=true;say('読み込んでいます…');try{const n=await C.restore(f);info();$('bkLast').textContent='';say(`服${n.items}着${n.outfits?`とコーデ${n.outfits}つ`:''}を読み込みました。`)}catch(e){say(e.message,true)}busy=false;$('bkLoad').disabled=false;if(!$('bkSave').hidden)prep()};
// 中身が空のときだけ「バックアップを読み込む」を真ん中にも出す
const empty=()=>{$('ld2').hidden=C.count().items>0};C.on(()=>queueMicrotask(empty));C.load.then(empty,()=>{});

// スマホでは、ChatGPTをウェブではなくアプリで開く。アプリが開かなかったときだけ、ウェブ版へのリンクを出す
const gp=$('qg'),web=gp.href,droid=/Android/.test(navigator.userAgent);if(ios||droid){let t=0,a=null;gp.removeAttribute('target');gp.href=ios?'chatgpt://':`intent://chatgpt.com/#Intent;scheme=https;package=com.openai.chatgpt;S.browser_fallback_url=${encodeURIComponent(web)};end`;
 const clear=()=>{clearTimeout(t);if(a?.isConnected)$('qs').textContent='';a=null};
 gp.addEventListener('click',()=>{clear();t=setTimeout(()=>{if(document.visibilityState!=='visible')return;a=document.createElement('a');Object.assign(a,{href:web,target:'_blank',rel:'noopener noreferrer',textContent:'ウェブ版を開く'});a.style.color='inherit';$('qs').replaceChildren('ChatGPTのアプリが開かないときは、',a)},2500)});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')clear()})}

// 電波がなくても開けるようにする。新しい版は裏で受け取る。開くたび、戻るたびに見に行き、まだ何も触っていなければその場で、触っていれば「新しくする」を押した時に切り替える
// 切り替えは画面を開き直すだけ。服のデータ(IndexedDB)には触らない
const sw=navigator.serviceWorker;if(sw){let stale=false,had=!!sw.controller,at=0,reg=null,used=false,going=false,pick=false,n=0,tm=0;
 const bar=document.createElement('div');bar.id='upd';bar.hidden=true;bar.setAttribute('role','status');const ub=document.createElement('button');ub.className='pill fill';ub.textContent='新しくする';bar.append('アプリが新しくなりました',ub);document.body.append(bar);
 // 写真を選んでいる間、写しこんでいる間、服を直している間は切り替えない
 const hb=()=>{const b=$('hajimete-bar');return!!b&&!b.hidden&&b.disabled},free=()=>!pick&&!hb()&&!document.querySelector('dialog[open]')&&$('adj').hidden&&$('hit').hidden&&!window.MISE?.busy(),swap=()=>{if(going)return;going=true;location.reload()};ub.onclick=()=>free()&&swap();
 const tell=()=>{clearTimeout(tm);if(!stale||going||document.visibilityState!=='visible')return;const f=free();if(f&&!used)return swap();if(f)n++;bar.hidden=!f||n>12;if(n<=12)tm=setTimeout(tell,1000)};
 for(const t of['pointerdown','keydown'])addEventListener(t,()=>used=true,{capture:true,passive:true});
 addEventListener('click',e=>{if(e.target.type==='file')pick=true},true);for(const t of['change','cancel'])addEventListener(t,e=>{if(e.target.type==='file')setTimeout(()=>pick=false,1500)},true);
 const look=()=>{if(!reg||Date.now()-at<6e4)return;at=Date.now();reg.update().catch(()=>{at=0})};
 sw.addEventListener('controllerchange',()=>{if(had&&!stale){stale=true;tell()}had=true});
 sw.register('sw.js',{updateViaCache:'none'}).then(r=>{reg=r;look();const f=performance.getEntriesByType('resource').map(e=>e.name).filter(u=>/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u));sw.ready.then(r=>r.active?.postMessage({fonts:f}))}).catch(e=>console.warn('sw',e));
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;if(!pick)used=false;if(stale){n=0;return tell()}look()})}
})();
