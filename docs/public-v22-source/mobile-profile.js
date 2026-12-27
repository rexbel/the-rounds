/** Phone/compact landscape resources; desktop URLs never change. */
import {assembleMobileModel,abortIfNeeded,MOBILE_MODEL_LIMIT} from './mobile-model-stream.js';
export const MOBILE_QUERY='(max-width:760px), (pointer:coarse) and (max-height:900px), (max-width:1100px) and (max-height:500px)';
export const MOBILE_ROOM_TIMEOUT=120000,MOBILE_OPTIONAL_TIMEOUT=75000,MOBILE_ENTRY_OPTIONAL_TIMEOUT=60000;
// Keep high-impact startup/floor/primary-walk derivatives in the hosted bundle.
// Only selected mobile derivatives are deployed.
const STEMS=['arrival-machine-private','arrival-machine-authored-motion-private','hospital-completed-campus','playable-doctor-rocketbox','landscape','d3d-planter-oak','d3e-courtyard-oaks','d4-reception-seating','distant-woodland-source-trees','metric-basement','hidden-doctor-who-patrol-private'];
export const MOBILE_MODELS=Object.freeze(Object.fromEntries(STEMS.map(s=>['/models/'+s+'.glb','/models/'+s+'-mobile.glb'])));
export const mobileUrl=(url,enabled)=>enabled?(MOBILE_MODELS[url]||url):url;
export function mobileNetworkDeadline(path){if(path.includes('arrival-machine'))return 33000;if(path.includes('metric-basement.glb')||path.includes('metric-basement-mobile.glb')||path.includes('metric-basement-mobile-meshopt.glb')||path.includes('rooftop-bridge'))return 115000;if(path.includes('hidden-doctor')||path.includes('distant-')||path.includes('metric-basement-doom'))return 70000;return 55000;}
export function profileLoader(loader,enabled,{fetcher=globalThis.fetch,deadline=mobileNetworkDeadline}={}){
 if(!enabled)return loader;const load=loader.loadAsync.bind(loader);
 loader.loadAsync=async(url,onProgress,{signal:externalSignal}={})=>{const path=mobileUrl(url,true);if(!/^\/models\/[a-zA-Z0-9_.-]+\.glb$/.test(path))return load(url,onProgress);
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),deadline(path));
  const cancel=()=>controller.abort(externalSignal.reason);if(externalSignal?.aborted)cancel();else externalSignal?.addEventListener('abort',cancel,{once:true});
  try{abortIfNeeded(controller.signal);const response=await fetcher(path,{signal:controller.signal,credentials:'same-origin'});if(!response.ok)throw Error('Model HTTP '+response.status);abortIfNeeded(controller.signal);let data;
   if(onProgress&&response.body)data=await assembleMobileModel(response,{controller,onProgress});
   else data=await response.arrayBuffer();
   if(data.byteLength>MOBILE_MODEL_LIMIT)throw Error('Mobile model exceeds transfer budget');abortIfNeeded(controller.signal);return await loader.parseAsync(data,'/models/');
  }finally{clearTimeout(timer);externalSignal?.removeEventListener('abort',cancel)}
 };return loader;
}
export function renderProfile(enabled){return enabled?{antialias:false,powerPreference:'default',ratio:.72,activeInterval:50,highRatio:1}:{antialias:true,powerPreference:'high-performance',ratio:1.12,activeInterval:105,highRatio:1.12};}
function gather(root){const geometry=new Set(),textures=new Set();root?.traverse(o=>{if(o.geometry)geometry.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)for(const v of Object.values(m))if(v?.isTexture)textures.add(v)});return{geometry,textures};}
/** Free exclusive inactive scene GPU allocations. CPU meshes/maps remain usable
 * and are reuploaded on return; keep active hero, shared resources and scene
 * environment intact. This does not remove objects, physics, or actor state. */
export function releaseInactiveGpu(inactive,active,protectedTextures=[]){if(!inactive||inactive===active)return{geometry:0,textures:0};const a=gather(inactive),b=gather(active);for(const t of protectedTextures)if(t)b.textures.add(t);let geometry=0,textures=0;for(const g of a.geometry)if(!b.geometry.has(g)){g.dispose();geometry++}for(const t of a.textures)if(!b.textures.has(t)){t.dispose();textures++}return{geometry,textures};}
/** Optional visuals get a short grace after all essential geometry/player work.
 * A late asset is disposed instead of changing the playable campus mid-session. */
export function settleMobileOptional(promise,coreReady,dispose=()=>{},grace=4500){
 if(!coreReady)return promise;let finished=false,timer;
 return new Promise((resolve,reject)=>{Promise.resolve(promise).then(value=>{if(finished){if(value)dispose(value);return}finished=true;clearTimeout(timer);resolve(value)},error=>{if(!finished){finished=true;clearTimeout(timer);reject(error)}});Promise.resolve(coreReady).then(()=>{if(!finished)timer=setTimeout(()=>{finished=true;resolve(null)},grace)},()=>{});});
}
