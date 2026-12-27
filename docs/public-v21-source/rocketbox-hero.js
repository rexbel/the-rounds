/** Optional full-rig hero. Select exactly once before intro/world mount; the
 * accepted previous playable doctor remains a compatible fallback. */
import {Box3,Vector3} from 'three';
import {analyzeRocketbox,createRocketboxRig,neutralRocketbox} from './rocketbox-motion.js';
import {disposeUnusedHero,selectPlayableHero} from './playable-doctor.js';
export const ROCKETBOX_URL='/models/playable-doctor-rocketbox.glb',ROCKETBOX_TIMEOUT_MS=6000;
export function loadOptionalRocketbox(loader,{timeoutMs=ROCKETBOX_TIMEOUT_MS,onFallback=()=>{}}={}){
 return new Promise(resolve=>{let done=false;const finish=(asset,reason)=>{if(done){if(asset)disposeUnusedHero(asset);return}done=true;clearTimeout(timer);if(reason)onFallback(reason);resolve(asset)};
 const timer=setTimeout(()=>finish(null,'optional Rocketbox hero timed out'),timeoutMs);
 Promise.resolve().then(()=>loader.loadAsync(ROCKETBOX_URL)).then(a=>finish(a,null),e=>finish(null,'optional Rocketbox unavailable: '+(e?.message||e)));});
}
const DONOR_DIELECTRICS=Object.freeze(["Rocketbox authored white coat teal textile skin","Rocketbox 04 teal V-neck scrub cloth","Rocketbox stethoscope","Rocketbox shoe sole","Rocketbox leather shoes"]);
function validateDonorMaterials(root){
 const found=new Set();root?.traverse(o=>{if(!o.isSkinnedMesh)return;for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(DONOR_DIELECTRICS.includes(m?.name)){if(!Number.isFinite(m.metalness)||m.metalness<0||m.metalness>=.05||m.metalnessMap)throw Error("invalid donor dielectric PBR: "+m.name);found.add(m.name)}});if(found.size!==DONOR_DIELECTRICS.length)throw Error("missing donor dielectric materials");
}
export function validateRocketboxHero(asset){
 try{
 const root=asset?.scene;validateDonorMaterials(root);const anatomy=analyzeRocketbox(root),rig=createRocketboxRig(root,anatomy);
 neutralRocketbox(rig,0);
 const box=new Box3().setFromObject(root,true),size=box.getSize(new Vector3());
 if(size.x>.90||size.y<1.85||size.y>2.22||size.z>.62||box.min.y<-.008||box.min.y>.016)throw Error('actual neutral donor pose outside safe envelope');
 return {ok:true,root,rig,stats:{...anatomy.stats,neutralSize:size.toArray(),neutralBounds:[box.min.toArray(),box.max.toArray()]}};
 }catch(e){return{ok:false,reason:e?.message||'incompatible Rocketbox hero'}}
}
export function selectRocketboxHero(legacy,premium,candidate,onFallback=()=>{}){
 if(candidate){
  const v=validateRocketboxHero(candidate);
  if(v.ok){if(premium)disposeUnusedHero(premium);return{root:v.root,rig:v.rig,asset:candidate,variant:'rocketbox-hero',stats:v.stats}}
  onFallback('optional Rocketbox hero rejected: '+v.reason);disposeUnusedHero(candidate);
 }
 return selectPlayableHero(legacy,premium,onFallback);
}
