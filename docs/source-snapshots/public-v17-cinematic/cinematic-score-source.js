/** Exact, bounded same-origin compressed score lease. No fetch before load().
 * A blob URL allows seek on static hosts that return HTTP 200 to Range. */
export const SCORE_BYTES=265447;
export const SCORE_SHA='5dc5cc78d6693c179a3c284937254aa6dbfb15693d59d197e08e155a0a5a4cc0';
export const SCORE_SECONDS=33.149388;
export function loopTarget(offset,duration=SCORE_SECONDS){const d=Number.isFinite(duration)&&duration>0?duration:SCORE_SECONDS;return ((offset%d)+d)%d}
export function loopDrift(time,target,duration=SCORE_SECONDS){const d=Number.isFinite(duration)&&duration>0?duration:SCORE_SECONDS;const a=Math.abs(loopTarget(time,d)-loopTarget(target,d));return Math.min(a,d-a)}
export const SCORE_PATH='/audio/campus-tour-score.mp3';
export function createCinematicScoreSource({fetchImpl=globalThis.fetch,URLImpl=globalThis.URL,cryptoImpl=globalThis.crypto,timeoutMs=15000}={}){
 let generation=0,controller=null,url=null,pending=null;
 async function read(signal){
  const response=await fetchImpl(SCORE_PATH,{signal,credentials:'same-origin',redirect:'error',cache:'default'});
  if(!response.ok||!/^audio\/(mpeg|mp3)(?:;|$)/i.test(response.headers.get('content-type')||''))throw Error('Invalid soundtrack response');
  const len=response.headers.get('content-length');
  if(len!==null&&Number(len)!==SCORE_BYTES)throw Error('Invalid soundtrack length');
  const reader=response.body?.getReader();
  if(!reader)throw Error('Streaming soundtrack unavailable');
  const bytes=new Uint8Array(SCORE_BYTES);let offset=0;
  try{while(true){const {done,value}=await reader.read();if(signal.aborted)throw Error('Cancelled');if(done)break;if(!value||offset+value.length>SCORE_BYTES)throw Error('Soundtrack too large');bytes.set(value,offset);offset+=value.length}}
  finally{try{await reader.cancel()}catch{}reader.releaseLock()}
  if(offset!==SCORE_BYTES||signal.aborted)throw Error('Soundtrack incomplete');
  const digest=await cryptoImpl.subtle.digest('SHA-256',bytes);
  if(Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')!==SCORE_SHA)throw Error('Soundtrack integrity mismatch');
  return new Blob([bytes],{type:'audio/mpeg'});
 }
 function release(){generation++;controller?.abort();controller=null;pending=null;if(url){URLImpl.revokeObjectURL(url);url=null}}
 function load(){if(url)return Promise.resolve(url);if(pending)return pending;const token=++generation,c=new AbortController();controller=c;
  let timer;const stop=new Promise(resolve=>{c.signal.addEventListener('abort',()=>resolve(null),{once:true});timer=setTimeout(()=>c.abort(),timeoutMs)});
  const task=read(c.signal).then(blob=>{if(token!==generation||c.signal.aborted)return null;url=URLImpl.createObjectURL(blob);return url}).catch(()=>null);
  const job=Promise.race([task,stop]).finally(()=>{clearTimeout(timer);if(token===generation){controller=null;pending=null}});pending=job;return job;
 }
 return {load,release,get url(){return url},get loading(){return !!pending}};
}
