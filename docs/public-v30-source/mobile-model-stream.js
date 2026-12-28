/** Assemble only decoded bytes from a mobile GLB response. A trustworthy
 * identity Content-Length permits one destination allocation; all other
 * responses retain the original bounded chunk assembly behavior. */
export const MOBILE_MODEL_LIMIT=32*1024*1024;
export function abortIfNeeded(signal){if(signal.aborted){const e=signal.reason??new Error('Model transfer aborted');throw e}}
function declaredSize(headers,limit){
 const encoding=headers?.get('Content-Encoding')?.trim().toLowerCase();
 const length=headers?.get('Content-Length')?.trim();
 if((encoding&&encoding!=='identity')||!length||! /^[1-9][0-9]*$/.test(length))return null;
 const n=Number(length);return Number.isSafeInteger(n)&&n<=limit?n:null
}
export async function assembleMobileModel(response,{controller,onProgress=()=>{},limit=MOBILE_MODEL_LIMIT,allocate=n=>new Uint8Array(n)}={}){
 const signal=controller.signal;
 abortIfNeeded(signal);
 const reader=response.body.getReader();
 let complete=false,cancelled=false,bytes=null,loaded=0,declared=declaredSize(response.headers,limit),chunks=[];
 // Cancel best-effort without waiting for a possibly failing remote stream.
 const cancel=()=>{if(cancelled)return;cancelled=true;try{Promise.resolve(reader.cancel(signal.reason)).catch(()=>{})}catch{}};
 const notify=()=>onProgress({loaded,total:declared??0,lengthComputable:declared!==null});
 signal.addEventListener('abort',cancel,{once:true});
 try{
  abortIfNeeded(signal);
  if(declared!==null)bytes=allocate(declared);
  while(true){
   abortIfNeeded(signal);
   const {done,value}=await reader.read();
   abortIfNeeded(signal);
   if(done)break;
   if(!(value instanceof Uint8Array))throw Error('Malformed mobile model stream');
   if(value.byteLength>limit-loaded){controller.abort();throw Error('Mobile model exceeds transfer budget')}
   const next=loaded+value.byteLength;
   // A too-small declaration is no longer credible. Preserve the exact
   // already-written prefix and continue in bounded chunk mode.
   if(bytes&&next>bytes.byteLength){if(loaded)chunks.push(bytes.subarray(0,loaded));bytes=null;declared=null}
   if(bytes)bytes.set(value,loaded);else if(value.byteLength)chunks.push(value);
   loaded=next;notify();
  }
  if(bytes&&loaded===bytes.byteLength){complete=true;return bytes.buffer;}
  if(bytes){ // Declared too large; never submit zero-filled tail to GLTF.
   declared=null;notify();abortIfNeeded(signal);const exact=allocate(loaded);exact.set(bytes.subarray(0,loaded));complete=true;return exact.buffer;
  }
  const exact=allocate(loaded);let offset=0;
  for(const chunk of chunks){exact.set(chunk,offset);offset+=chunk.byteLength}
  abortIfNeeded(signal);complete=true;return exact.buffer;
 }finally{
  signal.removeEventListener('abort',cancel);
  if(!complete)cancel();
  try{reader.releaseLock()}catch{}
 }
}
