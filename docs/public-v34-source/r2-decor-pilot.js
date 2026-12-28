// Wave 2 public cosmetic-only transport policy. Do not use in startup or room loaders.
import {assembleMobileModel,abortIfNeeded} from './mobile-model-stream.js';
import {fetchStartupBytes} from './startup-gzip.js';
const rows=[
 ['/models/d4-reception-seating.glb',2698528,'d11159a3f8c01372eda75c342cf4338be0fc5530716077c923fff6dadb36fffb','https://rounds-assets-pilot.nextrex.health/sha256-d11159a3f8c01372eda75c342cf4338be0fc5530716077c923fff6dadb36fffb/d4-reception-seating.glb'],
 ['/models/d4-reception-seating-mobile.glb',515664,'4c399f95a936cb31dcc876bd55bc6e13e10a11067250302f8ccd4d461060652d','https://rounds-assets-pilot.nextrex.health/sha256-4c399f95a936cb31dcc876bd55bc6e13e10a11067250302f8ccd4d461060652d/d4-reception-seating-mobile.glb'],
 ['/models/atrium-suspended-ceiling-lod.glb',1229684,'eea2b6abb07f5f6817054c246b901f11da2947bd8f41a5dc82ebcf8728a3d133','https://rounds-assets-pilot.nextrex.health/sha256-eea2b6abb07f5f6817054c246b901f11da2947bd8f41a5dc82ebcf8728a3d133/atrium-suspended-ceiling-lod.glb']
];
export const R2_DECOR=Object.freeze(Object.fromEntries(rows.map(([path,bytes,sha,url])=>[path,Object.freeze({bytes,sha,url})])));
export const R2_DECOR_TIMEOUTS=Object.freeze({ttfb:3000,stall:8000,total:20000});
export function r2DecorOptIn(location=globalThis.location){
 if(!location)return false;
 const flag=new URLSearchParams(location.search||'').getAll('r2Decor');
 // Missing selector defaults only on approved public sites. Any supplied invalid,
 // empty or duplicate selector keeps the original local transport.
 if(flag.length>1||(flag.length===1&&flag[0]!=='1'))return false;
 const publicSite=location.protocol==='https:'&&(!location.port||location.port==='443')&&['rounds.nextrex.health','the-rounds-portfolio.rexbelgarde.chatgpt.site'].includes(location.hostname);
 const nativeQa=location.protocol==='http:'&&location.hostname==='127.0.0.1'&&location.port==='52998';
 return publicSite||(nativeQa&&flag.length===1);
}
function validateGlb(data,row){
 const n=data.byteLength,v=new DataView(data);
 if(n!==row.bytes||v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==n)throw Error('Decor GLB header invalid');
 const jlen=v.getUint32(12,true),end=20+jlen;
 if(!jlen||jlen%4||end+8>n||v.getUint32(16,true)!==0x4e4f534a||v.getUint32(end+4,true)!==0x004e4942||end+8+v.getUint32(end,true)!==n)throw Error('Decor GLB chunks invalid');
 const json=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,jlen)));
 if((json.buffers||[]).length!==1||[...(json.buffers||[]),...(json.images||[])].some(x=>Object.hasOwn(x,'uri')))throw Error('Decor GLB resource contract invalid');
}
function withAbort(promise,signal){
 abortIfNeeded(signal);
 return new Promise((resolve,reject)=>{
  const abort=()=>reject(signal.reason??Error('Decor aborted'));
  signal.addEventListener('abort',abort,{once:true});
  Promise.resolve(promise).then(resolve,reject).finally(()=>signal.removeEventListener('abort',abort));
 });
}
export async function fetchVerifiedR2Decor(path,{signal,fetcher=globalThis.fetch,subtle=globalThis.crypto?.subtle,onProgress=()=>{},timeouts=R2_DECOR_TIMEOUTS}={}){
 const row=Object.hasOwn(R2_DECOR,path)?R2_DECOR[path]:null;
 if(!row||!subtle?.digest)throw Error('Decor integrity unavailable');
 const controller=new AbortController(),child=controller.signal;
 const fail=message=>controller.abort(Error(message)),cancel=()=>controller.abort(signal.reason);
 if(signal?.aborted)cancel();else signal?.addEventListener('abort',cancel,{once:true});
 let first=null,stall=null,total=setTimeout(()=>fail('Decor total timeout'),timeouts.total),loaded=0;
 const bump=()=>{clearTimeout(stall);stall=setTimeout(()=>fail('Decor progress stalled'),timeouts.stall)};
 try{
  abortIfNeeded(child);first=setTimeout(()=>fail('Decor response timeout'),timeouts.ttfb);
  const pending=Promise.resolve().then(()=>{abortIfNeeded(child);return fetcher(row.url,{signal:child,mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})}).then(response=>{if(child.aborted){try{Promise.resolve(response.body?.cancel(child.reason)).catch(()=>{})}catch{}abortIfNeeded(child)}return response});
  const response=await withAbort(pending,child);clearTimeout(first);
  if(response.status!==200||response.redirected||response.url!==row.url||!response.body){try{Promise.resolve(response.body?.cancel()).catch(()=>{})}catch{}fail('Decor response invalid');abortIfNeeded(child)}
  const type=response.headers.get('content-type')?.split(';')[0].trim().toLowerCase(),length=response.headers.get('content-length'),encoding=response.headers.get('content-encoding');
  if(!['model/gltf-binary','application/octet-stream'].includes(type)||(length!==null&&length!==String(row.bytes))||(encoding&&encoding.toLowerCase()!=='identity')){try{Promise.resolve(response.body.cancel()).catch(()=>{})}catch{}fail('Decor response metadata invalid');abortIfNeeded(child)}
  bump();
  const data=await assembleMobileModel(response,{controller,limit:row.bytes,onProgress:e=>{if(e.loaded>loaded){loaded=e.loaded;bump()}onProgress({...e,total:row.bytes,lengthComputable:true})}});
  clearTimeout(stall);abortIfNeeded(child);validateGlb(data,row);
  const digest=await withAbort(subtle.digest('SHA-256',data),child);abortIfNeeded(child);
  const hex=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
  if(hex!==row.sha)throw Error('Decor integrity mismatch');
  return data;
 }finally{clearTimeout(first);clearTimeout(stall);clearTimeout(total);signal?.removeEventListener('abort',cancel)}
}
// This callback belongs ONLY to the already-serialized optional post-Begin lane.
// The outer progressStartupLoader retains its absolute deadline and drain ownership.
export async function fetchDecorBytes(path,options){
 if(!Object.hasOwn(R2_DECOR,path))return fetchStartupBytes(path,options);
 try{return await fetchVerifiedR2Decor(path,options)}catch{
  abortIfNeeded(options.signal);
  options.onProgress?.({loaded:0,total:0,lengthComputable:false});
  return fetchStartupBytes(path,options);
 }
}
