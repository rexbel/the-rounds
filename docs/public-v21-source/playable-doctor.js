/** Optional playable clinician only. Legacy doctor remains neutral reference for
 * consultant, desk staff and fallback. All validation is before intro/world mount. */
import {Box3,Vector3,Quaternion} from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {createMotionRig} from './locomotion.js';
export const HERO_URL='/models/playable-doctor.glb',HERO_TIMEOUT_MS=6000,HERO_COAT='Hero white tailored cotton';
const REQUIRED=['Root','Spine','Head','Hip_L','Hip_R','Knee_L','Knee_R','Foot_L','Foot_R','UpperArm_L','UpperArm_R','Forearm_L','Forearm_R'];
const SOLES=['Leather shoes','Shoe sole'];const disposed=new WeakSet();
const finite=v=>[v.x,v.y,v.z].every(Number.isFinite);
const namesOf=o=>(Array.isArray(o.material)?o.material:[o.material]).filter(Boolean).map(m=>m.name);
const key=v=>v.map(x=>typeof x==='number'?Math.round(x*100000):x).join(':');
function metrics(root){
 if(!root?.isObject3D)throw Error('optional model absent');root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),iq=root.getWorldQuaternion(new Quaternion()).invert(),bones=new Map();
 root.traverse(o=>{if(o.isBone){if(bones.has(o.name))throw Error('duplicate joint');bones.set(o.name,o)}if(o.isCamera||o.isLight)throw Error('unexpected camera or light')});
 if(bones.size!==13||REQUIRED.some(n=>!bones.has(n)))throw Error('exact 13 motion joints required');
 const joints=new Map();for(const [name,b] of bones)joints.set(name,{position:b.getWorldPosition(new Vector3()).applyMatrix4(inv),quaternion:iq.clone().multiply(b.getWorldQuaternion(new Quaternion())),parent:b.parent?.isBone?b.parent.name:null,local:b.position.clone(),localQ:b.quaternion.clone()});
 let vertices=0,eyeCount=0,coatCount=0;const eye=new Vector3(),p=new Vector3(),shoe=[],inverseByBone=new Map(),materials=new Set();
 root.traverse(o=>{if(!o.isMesh)return;if(!o.isSkinnedMesh){let parent=o.parent;while(parent&&parent!==root&&!parent.isBone)parent=parent.parent;if(!parent?.isBone)throw Error('unbound visual mesh outside rig');return}
  const names=namesOf(o),a=o.geometry.attributes.position,si=o.geometry.attributes.skinIndex,sw=o.geometry.attributes.skinWeight;names.forEach(n=>materials.add(n));
  if(!a||!si||!sw||a.count!==si.count||a.count!==sw.count||o.skeleton.bones.length!==13||!o.skeleton.bones.every(b=>bones.get(b.name)===b))throw Error('incompatible skin attributes or skeleton');
  for(let i=0;i<o.skeleton.bones.length;i++){const name=o.skeleton.bones[i].name,arr=o.skeleton.boneInverses[i]?.elements;if(!arr||!arr.every(Number.isFinite))throw Error('invalid inverse bind');const previous=inverseByBone.get(name);if(previous&&arr.some((v,j)=>Math.abs(v-previous[j])>1e-4))throw Error('inconsistent inverse bind '+name);inverseByBone.set(name,arr.slice());}
  const isShoe=names.some(n=>SOLES.includes(n)),isEye=names.includes('Eye whites');o.skeleton.update();vertices+=a.count;if(names.includes(HERO_COAT))coatCount+=a.count;
  for(let i=0;i<a.count;i++){
   let sum=0,foot=null;const influences=[];
   for(let c=0;c<4;c++){const weight=sw.getComponent(i,c),index=si.getComponent(i,c);if(!Number.isFinite(weight)||weight<0||!Number.isInteger(index)||index<0||index>=o.skeleton.bones.length)throw Error('invalid weights');sum+=weight;if(weight>1e-5){const name=o.skeleton.bones[index].name;influences.push([name,weight]);if(isShoe){if(!/^Foot_[LR]$/.test(name)||foot&&foot!==name)throw Error('shoe skin not tied to one foot');foot=name;}}}
   if(Math.abs(sum-1)>.025)throw Error('skin weights not normalized');
   if(isEye||isShoe){o.getVertexPosition(i,p);p.applyMatrix4(o.matrixWorld).applyMatrix4(inv);if(!finite(p))throw Error('nonfinite anatomy');if(isEye){eye.add(p);eyeCount++;}if(isShoe){if(!foot)throw Error('shoe without foot');const inf=influences.sort((x,y)=>x[0].localeCompare(y[0])).flat();shoe.push(key([names.find(n=>SOLES.includes(n)),foot,p.x,p.y,p.z,...inf]));}}
  }
 });
 if(vertices<1000||vertices>45000||eyeCount<100||shoe.length!==904||inverseByBone.size!==13)throw Error('missing anatomy or exact 904 shoe vertices');const forward=eye.divideScalar(eyeCount).sub(joints.get('Head').position).setY(0).normalize();if(!finite(forward)||forward.z<.94)throw Error('anatomical face must point +Z');
 const bounds=new Box3().setFromObject(root,true);const size=bounds.getSize(new Vector3());if(!finite(size)||size.y<1.86||size.y>2.20||size.x>.90||size.z>.56)throw Error('avatar outside safe motion envelope');
 return {vertices,eyeCount,coatCount,forward,size,bounds,joints,inverseByBone,shoe:shoe.sort(),materials};
}
export function validatePlayableDoctor(candidate,legacy){
 try{const a=metrics(candidate),b=metrics(legacy);if(a.coatCount<100||!a.materials.has('Hero skin PBR')||!a.materials.has('Hero dark curl groom'))throw Error('distinct playable hero identity not found');if(a.materials.has('Rounds navy clinic cotton')||a.materials.has('White lab cotton'))throw Error('wrong-role character');
 for(const n of REQUIRED){const x=a.joints.get(n),y=b.joints.get(n);if(x.parent!==y.parent||x.local.distanceTo(y.local)>.0001||x.position.distanceTo(y.position)>.0001||Math.abs(x.localQ.dot(y.localQ))<.99999||Math.abs(x.quaternion.dot(y.quaternion))<.99999||a.inverseByBone.get(n).some((v,i)=>Math.abs(v-b.inverseByBone.get(n)[i])>1e-4))throw Error('bind mismatch '+n)}
 if(a.shoe.some((v,i)=>v!==b.shoe[i]))throw Error('actual 904 shoe vertices or weights differ from accepted gait');
 if(Math.abs(a.size.x-b.size.x)>.06||Math.abs(a.size.y-b.size.y)>.055||Math.abs(a.size.z-b.size.z)>.065)throw Error('hero footprint differs from original');
 return{ok:true,stats:{vertices:a.vertices,eyeCount:a.eyeCount,shoeVertices:a.shoe.length,coatCount:a.coatCount,forward:a.forward.toArray(),size:a.size.toArray(),bounds:[a.bounds.min.toArray(),a.bounds.max.toArray()]}};
 }catch(e){return{ok:false,reason:e.message||'unsupported playable hero'}}
}
export function disposeUnusedHero(asset){const root=asset?.scene;if(!root||disposed.has(root))return;disposed.add(root);const resources=new Set();root.traverse(o=>{if(o.geometry)resources.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)){resources.add(m);for(const v of Object.values(m))if(v?.isTexture)resources.add(v)}});for(const x of resources)x.dispose?.()}
export function loadOptionalHero(loader,{timeoutMs=HERO_TIMEOUT_MS,onFallback=()=>{}}={}){return new Promise(resolve=>{let done=false;const finish=(asset,reason)=>{if(done){if(asset)disposeUnusedHero(asset);return}done=true;clearTimeout(timer);if(reason)onFallback(reason);resolve(asset)};const timer=setTimeout(()=>finish(null,'optional playable hero timed out'),timeoutMs);Promise.resolve().then(()=>loader.loadAsync(HERO_URL)).then(asset=>finish(asset,null),e=>finish(null,'optional playable hero unavailable: '+(e?.message||e)));});}
/** Never mount an unchecked hero. Legacy clone is also neutral until selecting
 * actual intro/world role; reference original itself is never transformed. */
export function selectPlayableHero(legacy,candidate,onFallback=()=>{}){const result=validatePlayableDoctor(candidate?.scene,legacy.scene);if(result.ok){try{createMotionRig(candidate.scene);return{root:candidate.scene,asset:candidate,variant:'playable-doctor',stats:result.stats}}catch(e){onFallback('playable motion rig rejected: '+e.message)}}else if(candidate)onFallback('optional playable hero rejected: '+result.reason);if(candidate)disposeUnusedHero(candidate);const root=clone(legacy.scene);createMotionRig(root);return{root,asset:null,variant:'legacy-doctor'};}
