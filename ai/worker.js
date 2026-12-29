// 写真から服だけを見分ける (U^2-Net p, Apache-2.0 / onnxruntime-web 1.17.3, MIT)
let s;
onmessage=async({data:d})=>{try{
 if(d.wasm){// 実行ファイルは受け取り済みのものを渡し、通信させない
  self.fetch=async()=>new Response(d.wasm.slice(0),{headers:{'content-type':'application/wasm'}});importScripts('ort.wasm.min.js');Object.assign(ort.env.wasm,{numThreads:1,proxy:false});s=await ort.InferenceSession.create(new Uint8Array(d.model),{executionProviders:['wasm']});return postMessage({id:d.id})}
 const r=await s.run({[s.inputNames[0]]:new ort.Tensor('float32',d.x,[1,3,320,320])});const o=r[s.outputNames[0]].data;postMessage({id:d.id,out:new Float32Array(o)})
}catch(e){postMessage({id:d.id,err:String(e&&e.message||e)})}};
