/** Conditional startup alternatives: one preferred asset, one bounded fallback.
 * A deadline/cancellation reserves authority before aborting transport; a parser
 * that cannot be interrupted may finish later, but cannot mount. */
import {assembleMobileModel,abortIfNeeded} from './mobile-model-stream.js';
import {fetchStartupBytes} from './startup-gzip.js';
export function boundedStartupAsset(load,{timeoutMs,signal,dispose=()=>{},onFailure=()=>{}}){
 return new Promise(resolve=>{
  const controller=new AbortController();let settled=false,timer;
  const finish=(value,reason)=>{
   if(settled){if(value)dispose(value);return}
   settled=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);
   if(reason){controller.abort(reason);onFailure(reason)}
   resolve(value);
  };
  const cancel=()=>finish(null,'Startup request cancelled');
  if(signal?.aborted){cancel();return}
  signal?.addEventListener('abort',cancel,{once:true});
  timer=setTimeout(()=>finish(null,'Startup asset timed out'),Math.max(0,timeoutMs));
  Promise.resolve().then(()=>{abortIfNeeded(controller.signal);return load(controller.signal)}).then(v=>finish(v),e=>finish(null,e?.message||'Startup asset unavailable'));
 });
}
/** Only the selected embedded GLB startup alternatives use this desktop path.
 * The normal mobile profile and all other GLTFLoader calls remain unchanged. */
export function desktopStartupLoader(loader,{fetcher=globalThis.fetch}={}){
 return {async loadAsync(url,onProgress,{signal}={}){
  if(!/^\/models\/[a-zA-Z0-9_.-]+\.glb$/.test(url)||!signal)throw Error('Invalid startup model request');
  const controller=new AbortController(),cancel=()=>controller.abort(signal.reason);
  if(signal.aborted)cancel();else signal.addEventListener('abort',cancel,{once:true});
  try{abortIfNeeded(controller.signal);const response=await fetcher(url,{signal:controller.signal,credentials:'same-origin'});if(!response.ok)throw Error('Model HTTP '+response.status);
   const data=await assembleMobileModel(response,{controller,onProgress});abortIfNeeded(controller.signal);return await loader.parseAsync(data,'/models/');
  }finally{signal.removeEventListener('abort',cancel)}
 }};
}
export async function selectDesktopHospital({loader,url,validate,dispose,signal,preferredMs=6000,fallbackMs=55000,onFallback=()=>{}}){
 const candidate=await boundedStartupAsset(s=>loader.loadAsync(url,undefined,{signal:s}),{timeoutMs:preferredMs,signal,dispose,onFailure:onFallback});
 if(candidate){if(!signal?.aborted){const result=validate(candidate);if(result.ok)return {asset:candidate,markers:result.markers};onFallback(result.reason)}dispose(candidate)}
 if(signal?.aborted)return null;
 const base=await boundedStartupAsset(s=>loader.loadAsync('/models/hospital.glb',undefined,{signal:s}),{timeoutMs:fallbackMs,signal,dispose,onFailure:onFallback});
 if(base&&signal?.aborted){dispose(base);return null}return base?{asset:base,markers:null}:null;
}
/** Preserve the preferred animated/static machine order; legacy only on failure.
 * Reserve time for legacy inside the total startup budget. */
export async function selectArrivalArt({loadMachine,loader,signal,disposeMachine,disposeLegacy,totalMs,now=()=>performance.now(),onFallback=()=>{}}){
 const start=now(),machine=await loadMachine();
 if(signal?.aborted){if(machine)disposeMachine(machine);return null}
 if(machine)return {machine,legacy:null};
 const remaining=Math.max(0,totalMs-(now()-start));
 if(!remaining){onFallback('Arrival fallback deadline exhausted');return null}
 const legacy=await boundedStartupAsset(s=>loader.loadAsync('/models/b1-arrival.glb',undefined,{signal:s}),{timeoutMs:remaining,signal,dispose:disposeLegacy,onFailure:onFallback});
 if(legacy&&signal?.aborted){disposeLegacy(legacy);return null}return legacy?{legacy,machine:null}:null;
}

/** Startup-only bounded model transport. Receipt of actual new bytes renews
 * the idle deadline; a fixed absolute deadline is never extended. Parsing
 * has no network idle timer, but remains under the absolute deadline. A late
 * non-interruptible parse can only be disposed. Floor/background profile
 * selection remains independent. */
export const STARTUP_IDLE_MS=15000,STARTUP_REQUEST_MS=90000,STARTUP_QUEUE_MS=125000;
export function progressStartupLoader(loader,{fetcher=globalThis.fetch,mapUrl=u=>u,signal:parent,dispose=()=>{},idleMs=STARTUP_IDLE_MS,absoluteMs=STARTUP_REQUEST_MS,compressionOptions={}}={}){
 return {loadAsync(url,onProgress,{signal:external}={}){
  const path=mapUrl(url);
  if(!/^\/models\/[a-zA-Z0-9_.-]+\.glb$/.test(url)||!/^\/models\/[a-zA-Z0-9_.-]+\.glb$/.test(path))return Promise.reject(Error('Invalid startup model request'));
  let drain;
  const request=new Promise((resolve,reject)=>{
   const controller=new AbortController();let idle,absolute,done=false,loaded=0;
   const stopIdle=()=>clearTimeout(idle);
   const cleanup=()=>{stopIdle();clearTimeout(absolute);parent?.removeEventListener('abort',parentAbort);external?.removeEventListener('abort',externalAbort)};
   function fail(reason){if(done)return;done=true;cleanup();controller.abort(reason);reject(reason instanceof Error?reason:Error(String(reason||'Startup request cancelled')))}
   const parentAbort=()=>fail(parent.reason),externalAbort=()=>fail(external.reason);
   function startIdle(){stopIdle();idle=setTimeout(()=>fail(Error('Startup model transfer stalled')),idleMs)}
   if(parent?.aborted)return parentAbort();if(external?.aborted)return externalAbort();
   parent?.addEventListener('abort',parentAbort,{once:true});external?.addEventListener('abort',externalAbort,{once:true});
   startIdle();absolute=setTimeout(()=>fail(Error('Startup model absolute deadline exceeded')),absoluteMs);
   drain=Promise.resolve().then(async()=>{
    abortIfNeeded(controller.signal);
    const data=await fetchStartupBytes(path,{...compressionOptions,fetcher,signal:controller.signal,onAttempt:()=>{loaded=0;startIdle()},onHeaders:startIdle,onDecode:stopIdle,onProgress:event=>{if(event.loaded>loaded){loaded=event.loaded;startIdle()}onProgress?.(event)}});
    abortIfNeeded(controller.signal);stopIdle();return loader.parseAsync(data,'/models/');
   }).then(asset=>{if(done){if(asset)try{dispose(asset)}catch(error){console.warn('Late startup asset disposal failed',error)}return}done=true;cleanup();resolve(asset)},fail);
  });
  // The usable promise rejects immediately on cancellation. The raw drain
  // remains observable for the bounded post-entry serial decode lane.
  request.drain=drain||Promise.resolve();return request;
 }};
}
