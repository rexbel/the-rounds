// Reusable deadline/late-disposal primitive, adapted from the V27 startup helper.
function abortIfNeeded(signal){if(signal?.aborted)throw new Error(String(signal.reason||'Aborted'))}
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

// Generic preferred-then-fallback pattern; validation is supplied by the caller.
export async function selectPreferred({preferred,fallback,validate=()=>true,dispose=()=>{},signal,preferredMs=6000,fallbackMs=55000,onFailure=()=>{}}){
 const candidate=await boundedStartupAsset(preferred,{timeoutMs:preferredMs,signal,dispose,onFailure});
 if(candidate){if(!signal?.aborted&&validate(candidate))return candidate;dispose(candidate)}
 if(signal?.aborted)return null;
 const backup=await boundedStartupAsset(fallback,{timeoutMs:fallbackMs,signal,dispose,onFailure});
 if(backup&&signal?.aborted){dispose(backup);return null}return backup;
}
