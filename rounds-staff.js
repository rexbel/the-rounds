import {Box3,Vector3,Quaternion} from 'three';
export const ROUNDS_STAFF_URL='/models/rounds-staff.glb';
export const ROUNDS_STAFF_TIMEOUT_MS=6000;
export const ROUNDS_STAFF_CHEST='Rounds navy clinic cotton';
const REQUIRED=['Root','Spine','Head','Hip_L','Hip_R','Knee_L','Knee_R','Foot_L','Foot_R','UpperArm_L','UpperArm_R','Forearm_L','Forearm_R'];
const SHOES=['Leather shoes','Shoe sole'];
const disposedRoots=new WeakSet();
const materialNames=o=> (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean).map(m=>m.name);
const finite=v=>Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.z);
const bonesOf=root=>{const map=new Map();root.traverse(o=>{if(o.isBone){if(map.has(o.name))throw Error('duplicate bone '+o.name);map.set(o.name,o)}});return map};
function metrics(root){
 root.updateMatrixWorld(true);
 const inv=root.matrixWorld.clone().invert(),iq=root.getWorldQuaternion(new Quaternion()).invert(),bones=bonesOf(root);
 if(bones.size!==13||REQUIRED.some(n=>!bones.has(n)))throw Error('missing or extra motion joints');
 const joint=new Map();for(const [name,bone] of bones)joint.set(name,{position:bone.getWorldPosition(new Vector3()).applyMatrix4(inv),quaternion:iq.clone().multiply(bone.getWorldQuaternion(new Quaternion())),parent:bone.parent?.isBone?bone.parent.name:null});
 const eyes=new Vector3(),point=new Vector3(),sole=[{count:0,minY:Infinity,minZ:Infinity,maxZ:-Infinity},{count:0,minY:Infinity,minZ:Infinity,maxZ:-Infinity}];
 let eyeCount=0,skinCount=0,shoeVertices=0,jacketCount=0;
 root.traverse(o=>{
  if(!o.isSkinnedMesh){if(o.isMesh){let parent=o.parent;while(parent&&parent!==root&&!parent.isBone)parent=parent.parent;if(!parent?.isBone)throw Error('unbound visual mesh outside rig');}return;}
  const names=materialNames(o),a=o.geometry.attributes.position,i=o.geometry.attributes.skinIndex,w=o.geometry.attributes.skinWeight;
  if(!a||!i||!w||a.count!==i.count||a.count!==w.count)throw Error('missing skin attributes');
  if(!o.skeleton.bones.every(b=>bones.get(b.name)===b))throw Error('mesh uses a different skeleton');
  o.skeleton.update();skinCount+=a.count;if(names.includes(ROUNDS_STAFF_CHEST))jacketCount+=a.count;
  for(let j=0;j<a.count;j++){
   let sum=0,foot=null;
   for(let k=0;k<4;k++){
    const weight=w.getComponent(j,k),index=i.getComponent(j,k);
    if(!Number.isFinite(weight)||weight<0||index<0||index>=o.skeleton.bones.length)throw Error('invalid skin weights or joints');
    if(weight>1e-5&&names.some(n=>SHOES.includes(n))){
     const n=o.skeleton.bones[index].name;if(!/^Foot_[LR]$/.test(n)||foot&&foot!==n)throw Error('shoe must follow exactly one foot');foot=n;
    }sum+=weight;
   }
   if(Math.abs(sum-1)>.035)throw Error('skin weights do not sum to one');
   if(names.includes('Eye whites')||names.includes('Shoe sole')){
    o.getVertexPosition(j,point);point.applyMatrix4(o.matrixWorld).applyMatrix4(inv);if(!finite(point))throw Error('nonfinite anatomical vertex');
    if(names.includes('Eye whites')){eyes.add(point);eyeCount++}
    if(names.includes('Shoe sole')&&foot){const side=foot==='Foot_L'?0:1,s=sole[side],z=point.z-joint.get(foot).position.z;s.count++;s.minY=Math.min(s.minY,point.y);s.minZ=Math.min(s.minZ,z);s.maxZ=Math.max(s.maxZ,z)}
   }
   if(foot)shoeVertices++;
  }
 });
 if(skinCount<1000||eyeCount<100||shoeVertices<100||sole.some(s=>s.count<100))throw Error('missing measured anatomy/sole geometry');
 const forward=eyes.divideScalar(eyeCount).sub(joint.get('Head').position).setY(0).normalize();
 if(!finite(forward)||forward.z<.90)throw Error('anatomical face must point +Z');
 const bounds=new Box3().setFromObject(root,true),size=bounds.getSize(new Vector3());
 if(!finite(size)||size.y<1.86||size.y>2.20||size.x>.90||size.z>.56)throw Error('avatar footprint outside motion envelope');
 for(const s of sole)if(s.minY<-.004||s.minY>.023||s.minZ<-.142||s.minZ>-.075||s.maxZ<.190||s.maxZ>.258)throw Error('sole support incompatible with gait');
 return {joint,sole,size,forward,skinCount,shoeVertices,eyeCount,jacketCount};
}
/** Fail closed on actual skin and bind compatibility, before adding asset to scene.
 * Validation runs once, not in the render loop. Hero stays the reference. */
export function validateRoundsStaff(root,hero){
 if(!root||!hero)return {ok:false,reason:'optional model absent'};
 try{
  const a=metrics(root),b=metrics(hero);if(a.jacketCount<100)throw Error('missing distinct rounds jacket geometry');if(Math.abs(a.size.x-b.size.x)>.12||Math.abs(a.size.z-b.size.z)>.10||Math.abs(a.size.y-b.size.y)>.10)throw Error('rounds model size differs from safe reference');
  for(const name of REQUIRED){const pa=a.joint.get(name),pb=b.joint.get(name);if(pa.parent!==pb.parent||pa.position.distanceTo(pb.position)>.018||Math.abs(pa.quaternion.dot(pb.quaternion))<.998)throw Error('bind mismatch '+name)}
  for(let n=0;n<2;n++)for(const k of ['minY','minZ','maxZ'])if(Math.abs(a.sole[n][k]-b.sole[n][k])>.012)throw Error('sole differs from existing gait '+k);
  return {ok:true,stats:{size:a.size.toArray(),forward:a.forward.toArray(),skinCount:a.skinCount,shoeVertices:a.shoeVertices,eyeCount:a.eyeCount,sole:a.sole}}
 }catch(e){return {ok:false,reason:e.message||'unsupported optional rig'}}
}
/** Dispose only an independent optional GLB which was never mounted.
 * Never dispose the legacy hero/shared clones. */
export function disposeUnusedRounds(asset){
 const root=asset?.scene;if(!root||disposedRoots.has(root))return;disposedRoots.add(root);const geometries=new Set(),materials=new Set(),textures=new Set();root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v)}});
 for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();
}
/** A real optional preparation deadline. Late completion is discarded, never
 * replaces a live walking actor. Mandatory hero/world loading is independent. */
export function loadOptionalRoundsStaff(loader,{timeoutMs=ROUNDS_STAFF_TIMEOUT_MS,onFallback=()=>{}}={}){
 return new Promise(resolve=>{
  let done=false;const finish=(asset,reason)=>{if(done){if(asset)disposeUnusedRounds(asset);return}done=true;clearTimeout(timer);if(reason)onFallback(reason);resolve(asset)};
  const timer=setTimeout(()=>finish(null,'optional rounds model timed out'),timeoutMs);
  Promise.resolve().then(()=>loader.loadAsync(ROUNDS_STAFF_URL)).then(asset=>finish(asset,null),error=>finish(null,'optional rounds model unavailable: '+(error?.message||error)));
 });
}
