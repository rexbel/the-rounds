// Explicit public mobile B1 transport opt-in. No startup preload, credentials or
// alternate object keys. Keep the existing identical model as first fallback.
import {assembleMobileModel,abortIfNeeded} from './mobile-model-stream.js';
export const R2_B1_PATH='/models/metric-basement-mobile-meshopt.glb';
export const R2_B1_URL='https://rounds-assets-pilot.nextrex.health/sha256-06c6cae43d8545aab17f6e6bebf321c8946eb189cc13c9f619c518a70bfddb8a/metric-basement-mobile-meshopt.glb';
export const R2_B1_SIZE=9370156;
const SHA='06c6cae43d8545aab17f6e6bebf321c8946eb189cc13c9f619c518a70bfddb8a';
export function r2B1OptIn(location=globalThis.location){
 const flag=new URLSearchParams(location?.search||'').getAll('r2B1');
 if(flag.length!==1||flag[0]!=='1')return false;
 const publicSite=location.protocol==='https:'&&(!location.port||location.port==='443')&&['rounds.nextrex.health','the-rounds-portfolio.rexbelgarde.chatgpt.site'].includes(location.hostname);
 const nativeQa=location.protocol==='http:'&&location.hostname==='127.0.0.1'&&location.port==='52998';
 return publicSite||nativeQa;
}
function validateGlb(data){
 const v=new DataView(data),n=data.byteLength;
 if(n!==R2_B1_SIZE||v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==n)throw Error('Pilot GLB header invalid');
 const jlen=v.getUint32(12,true),end=20+jlen;
 if(!jlen||jlen%4||end+8>n||v.getUint32(16,true)!==0x4e4f534a||v.getUint32(end+4,true)!==0x004e4942||end+8+v.getUint32(end,true)!==n)throw Error('Pilot GLB chunks invalid');
 const json=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,jlen)));
 if(!json.extensionsRequired?.includes('EXT_meshopt_compression')||[...(json.buffers||[]),...(json.images||[])].some(x=>x.uri))throw Error('Pilot GLB resource contract invalid');
}
function withAbort(promise,signal){
 abortIfNeeded(signal);
 return new Promise((resolve,reject)=>{
  const abort=()=>reject(signal.reason??Error('Pilot aborted'));
  signal.addEventListener('abort',abort,{once:true});
  Promise.resolve(promise).then(resolve,reject).finally(()=>signal.removeEventListener('abort',abort));
 });
}
export async function fetchVerifiedR2B1({signal,fetcher=globalThis.fetch,subtle=globalThis.crypto?.subtle,onProgress=()=>{},timeouts={ttfb:3000,stall:8000,total:30000}}={}){
 if(!subtle?.digest)throw Error('Pilot integrity unavailable');
 const controller=new AbortController(),child=controller.signal;
 const fail=message=>controller.abort(Error(message));
 const cancel=()=>controller.abort(signal.reason);
 if(signal?.aborted)cancel();else signal?.addEventListener('abort',cancel,{once:true});
 let first=null,stall=null,total=setTimeout(()=>fail('Pilot total timeout'),timeouts.total),loaded=0;
 const bump=()=>{clearTimeout(stall);stall=setTimeout(()=>fail('Pilot progress stalled'),timeouts.stall)};
 try{
  abortIfNeeded(child);first=setTimeout(()=>fail('Pilot response timeout'),timeouts.ttfb);
  const pending=Promise.resolve().then(()=>{abortIfNeeded(child);return fetcher(R2_B1_URL,{signal:child,mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})}).then(response=>{if(child.aborted){try{Promise.resolve(response.body?.cancel(child.reason)).catch(()=>{})}catch{}abortIfNeeded(child)}return response});
  const response=await withAbort(pending,child);clearTimeout(first);
  if(response.status!==200||response.redirected||response.url!==R2_B1_URL||!response.body){try{Promise.resolve(response.body?.cancel()).catch(()=>{})}catch{}fail('Pilot response invalid');abortIfNeeded(child)}
  const type=response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  const length=response.headers.get('content-length'),encoding=response.headers.get('content-encoding');
  if(!['model/gltf-binary','application/octet-stream'].includes(type)||(length!==null&&length!==String(R2_B1_SIZE))||(encoding&&encoding.toLowerCase()!=='identity')){try{Promise.resolve(response.body.cancel()).catch(()=>{})}catch{}fail('Pilot response metadata invalid');abortIfNeeded(child)}
  bump();
  const data=await assembleMobileModel(response,{controller,limit:R2_B1_SIZE,onProgress:e=>{if(e.loaded>loaded){loaded=e.loaded;bump()}onProgress({...e,total:R2_B1_SIZE,lengthComputable:true})}});
  clearTimeout(stall);abortIfNeeded(child);validateGlb(data);
  const digest=await withAbort(subtle.digest('SHA-256',data),child);
  abortIfNeeded(child);
  const hex=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
  if(hex!==SHA)throw Error('Pilot integrity mismatch');
  return data;
 }finally{clearTimeout(first);clearTimeout(stall);clearTimeout(total);signal?.removeEventListener('abort',cancel)}
}
