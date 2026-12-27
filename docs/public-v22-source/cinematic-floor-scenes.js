import {loadBasement as basementLoad,makeBasementScene as basementMake,disposeBasement} from './basement-level.js';
import {loadRooftop as rooftopLoad,makeRooftopScene as rooftopMake} from './rooftop-level.js';

const IDS=new Set(['metric-lab','rooftop-ideas']);
// A new director using the same real loader must also wait for stale parsing.
const loaderTails=new WeakMap();

/**
 * Read-only cinematic ownership. Never use gameplay requestFloor/mountFloor:
 * they change readiness, colliders, discovery and guide state. Only this lease's
 * newly loaded assets may be disposed. The shared environment is not owned.
 * Superseded work is serialized until underlying loadAsync promises drain.
 * The UI promise is independently bounded; cancellation never waits on parsing.
 */
export function createCinematicFloorLease({
 loader,environment,mobile=false,
 loadBasement=basementLoad,loadRooftop=rooftopLoad,
 makeBasementScene=basementMake,makeRooftopScene=rooftopMake,
 dispose=disposeBasement,timeoutMs=30000
}={}){
 if(!Number.isFinite(timeoutMs)||timeoutMs<=0)throw new TypeError('Invalid floor timeout');
 let serial=Promise.resolve(),generation=0,current=null,owned=null;
 const cleanup=asset=>{if(asset){try{asset.scene?.removeFromParent?.()}finally{dispose(asset)}}};
 const release=()=>{
  generation++;
  const prior=current;current=null;
  prior?.controller.abort();
  const asset=owned;owned=null;
  if(asset)cleanup(asset);
 };
 const acquire=(id,{onProgress}={})=>{
  if(!IDS.has(id))return Promise.resolve(null);
  if(current?.id===id&&(current.state==='loading'||current.state==='ready'))return current.promise;
  release();
  const job={id,controller:new AbortController(),state:'loading',scene:null,promise:null};
  current=job;
  const token=generation,signal=job.controller.signal;
  const valid=()=>current===job&&generation===token&&!signal.aborted;
  const report=e=>{if(valid()&&job.state==='loading')onProgress?.(e)};
  const abortResult=new Promise(resolve=>signal.addEventListener('abort',()=>{if(current===job&&job.state==='loading')job.state='error';resolve(null)},{once:true}));
  const timer=setTimeout(()=>job.controller.abort(),timeoutMs);
  const trackable=loader!==null&&(typeof loader==='object'||typeof loader==='function');
  const previous=trackable?(loaderTails.get(loader)||serial):serial;
  const rawPending=[];
  // Preserve the actual loader receiver and track promises before the source
  // loaders can race them against their own deadlines.
  const tracked=trackable?{loadAsync(...args){
   const raw=Promise.resolve().then(()=>loader.loadAsync(...args));
   rawPending.push(raw.then(()=>null,()=>null));return raw;
  }}:loader;
  if(trackable&&typeof loader.setMeshoptDecoder==='function')tracked.setMeshoptDecoder=loader.setMeshoptDecoder.bind(loader);
  const start=previous.then(async()=>{
   if(!valid())return null;
   let asset=null;
   try{
    // The implementations validate actual source mesh roles and dispose late
    // loader results on abort/deadline. No roof nav or optional actors loaded.
    const isRoof=id==='rooftop-ideas';
    asset=await (isRoof?loadRooftop(tracked,timeoutMs,{mobile,signal,onProgress:report}):loadBasement(tracked,timeoutMs,{mobile,signal,onProgress:report}));
    if(!valid()||!asset)return null;
    const built=isRoof?makeRooftopScene(asset,environment):makeBasementScene(asset,null,environment);
    if(!built?.scene?.isScene||!valid())return null;
    owned=asset;asset=null;job.scene=built.scene;job.state='ready';
    return job.scene;
   }catch{return null}
   finally{
    if(asset)cleanup(asset);
    if(current===job&&job.state!=='ready'){job.state='error';job.controller.abort()}
   }
  });
  // Only a real underlying load can retain decoded data beyond a wrapper
  // deadline. Do not let a new lease or new chapter overlap that work.
  serial=start.catch(()=>null).then(()=>Promise.allSettled(rawPending)).then(()=>null);
  if(trackable)loaderTails.set(loader,serial);
  job.promise=Promise.race([start.catch(()=>null),abortResult]).finally(()=>clearTimeout(timer));
  return job.promise;
 };
 return Object.freeze({acquire,release,get id(){return current?.id??null},get state(){return current?.state??'idle'},get scene(){return current?.state==='ready'?current.scene:null}});
}
