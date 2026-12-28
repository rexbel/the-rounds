/** Exact, allowlisted same-origin startup GLB transport. No geometry/texture
 * change. Unsupported runtimes fetch original bytes without probing gzip. */
import {assembleMobileModel,abortIfNeeded,MOBILE_MODEL_LIMIT} from './mobile-model-stream.js';
import {STARTUP_GZIP} from './startup-gzip-manifest.js';
export {STARTUP_GZIP};
const validSize=n=>Number.isSafeInteger(n)&&n>0&&n<=MOBILE_MODEL_LIMIT;
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const glbMagic=b=>b.length>=12&&b[0]===0x67&&b[1]===0x6c&&b[2]===0x54&&b[3]===0x46;
export function startupGzipRow(path,{Decompress=globalThis.DecompressionStream,subtle=globalThis.crypto?.subtle}={}){
 const row=Object.hasOwn(STARTUP_GZIP,path)?STARTUP_GZIP[path]:null;
 if(!row||typeof Decompress!=='function'||typeof subtle?.digest!=='function'||!validSize(row.bytes)||!validSize(row.gzipBytes)||row.gzipBytes>=row.bytes||row.url!==path+'.gz')return null;
 try{new Decompress('gzip')}catch{return null}
 return row
}
async function exact(data,size,hash,subtle){if(data.byteLength!==size)throw Error('Startup gzip length mismatch');if(hex(await subtle.digest('SHA-256',data))!==hash)throw Error('Startup gzip integrity mismatch')}
export async function decodeStartupGzip(data,row,{signal,Decompress=globalThis.DecompressionStream,subtle=globalThis.crypto?.subtle}={}){
 abortIfNeeded(signal);const bytes=new Uint8Array(data);
 // If the host declared Content-Encoding gzip, fetch may already have
 // decoded it. Accept only the exact original length AND SHA.
 if(glbMagic(bytes)){await exact(data,row.bytes,row.sha256,subtle);abortIfNeeded(signal);return data}
 if(bytes[0]!==0x1f||bytes[1]!==0x8b)throw Error('Startup gzip magic mismatch');
 await exact(data,row.gzipBytes,row.gzipSha256,subtle);abortIfNeeded(signal);
 const controller=new AbortController(),cancel=()=>controller.abort(signal.reason);
 signal.addEventListener('abort',cancel,{once:true});
 try{
  abortIfNeeded(signal);
  const body=new Blob([data]).stream().pipeThrough(new Decompress('gzip'));
  // An independent attempt cap preserves the original fallback authority.
  const decoded=await assembleMobileModel(new Response(body),{controller,limit:row.bytes});
  abortIfNeeded(signal);if(!glbMagic(new Uint8Array(decoded)))throw Error('Inflated startup GLB magic mismatch');
  await exact(decoded,row.bytes,row.sha256,subtle);abortIfNeeded(signal);return decoded;
 }finally{signal.removeEventListener('abort',cancel)}
}
export async function fetchStartupBytes(path,{fetcher,signal,onProgress=()=>{},idleMs=15000,Decompress=globalThis.DecompressionStream,subtle=globalThis.crypto?.subtle}={}){
 const row=startupGzipRow(path,{Decompress,subtle});
 async function request(url,limit){
  abortIfNeeded(signal);
  const transport=new AbortController(),cancel=()=>transport.abort(signal.reason);
  signal.addEventListener('abort',cancel,{once:true});
  // Idle belongs to this wire attempt, not the absolute model deadline.
  let idle,loaded=0;const renew=()=>{clearTimeout(idle);idle=setTimeout(()=>transport.abort(Error('Startup model transfer stalled')),idleMs)};renew();
  try{
   const response=await fetcher(url,{signal:transport.signal,credentials:'same-origin'});
   if(transport.signal.aborted){try{Promise.resolve(response.body?.cancel()).catch(()=>{})}catch{}abortIfNeeded(transport.signal)}
   if(!response.ok){try{Promise.resolve(response.body?.cancel()).catch(()=>{})}catch{}throw Error('Model HTTP '+response.status)}
   abortIfNeeded(signal);renew();if(!response.body)throw Error('Missing startup model body');
   return await assembleMobileModel(response,{controller:transport,onProgress:event=>{if(event.loaded>loaded){loaded=event.loaded;renew()}onProgress(event)},limit});
  }finally{clearTimeout(idle);signal.removeEventListener('abort',cancel)}
 }
 if(row)try{const data=await request(row.url,row.bytes);return await decodeStartupGzip(data,row,{signal,Decompress,subtle})}catch(error){abortIfNeeded(signal)}
 abortIfNeeded(signal);const data=await request(path,row?.bytes??MOBILE_MODEL_LIMIT);
 if(row){await exact(data,row.bytes,row.sha256,subtle);if(!glbMagic(new Uint8Array(data)))throw Error('Original startup GLB magic mismatch')}
 abortIfNeeded(signal);return data
}
