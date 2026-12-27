import {Box3,Frustum,Matrix4,Sphere,Vector3} from 'three';
import certifiedEnvelopes from './actor-envelope-data.js';
// Body render-only culling. Exact conservative linear skin bounds: union of
// all influenced bind-local bone boxes after the current bone matrices.
// Nonnegative normalized skin weights make each vertex a convex combination
// of points inside that union; expand small numeric tolerances at world scale.
const scratch=new Vector3(),matrix=new Matrix4(),transform=new Matrix4(),workBox=new Box3();
const finiteBox=b=>!b.isEmpty()&&[...b.min.toArray(),...b.max.toArray()].every(Number.isFinite);
const supported=o=>o.isMesh&&!o.castShadow&&(o.layers.mask&(1<<2))===0;
const preparedGeometry=new WeakMap();
const fnv=(h,v)=>Math.imul(h^v,16777619)>>>0;
export function actorEnvelopeKey(mesh){
 const g=mesh.geometry,a=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,s=mesh.skeleton;if(!a||!si||!sw||!s)return null;
 // Known immutable local source identity + sample fingerprint of actual
 // positions/indices/weights and every bind inverse. Unexpected signatures
 // fail open (render), never hide the actor.
 let h=2166136261;const add=x=>{h=fnv(h,Math.round(x*1e6))};for(const v of mesh.bindMatrix.elements)add(v);for(const m of s.boneInverses)for(const v of m.elements)add(v);
 for(let i=0;i<33;i++){const v=Math.floor(i*(a.count-1)/32);for(const att of [a,si,sw])for(let c=0;c<att.itemSize;c++)add(att.getComponent(v,c))}
 return mesh.name+'|'+a.count+'|'+s.bones.length+'|'+h.toString(16).padStart(8,'0');
}
// Only called by the offline source verifier/generator. Live rendering never
// performs a whole-mesh vertex walk or expensive first-frame preparation.
export function buildSkinLocalBoxes(mesh){
 const g=mesh.geometry,a=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,s=mesh.skeleton;
 if(!a||!si||!sw||!s||si.itemSize!==4||sw.itemSize!==4||a.count!==si.count||a.count!==sw.count||s.bones.length!==s.boneInverses.length||mesh.bindMode!=='attached')return null;
 const signature=mesh.bindMatrix.elements.join(',')+'|'+s.boneInverses.map(m=>m.elements.join(',')).join(';'),cached=preparedGeometry.get(g);if(cached?.signature===signature)return cached.boxes;
 const boxes=s.bones.map(()=>new Box3()),bind=s.boneInverses.map(m=>new Matrix4().multiplyMatrices(m,mesh.bindMatrix)),indices=[0,1,2,3];
 for(let v=0;v<a.count;v++){const point=new Vector3().fromBufferAttribute(a,v),w=[sw.getX(v),sw.getY(v),sw.getZ(v),sw.getW(v)],i=[si.getX(v),si.getY(v),si.getZ(v),si.getW(v)];if(!point.toArray().every(Number.isFinite)||w.some(x=>!Number.isFinite(x)||x<0)||Math.abs(w.reduce((n,x)=>n+x,0)-1)>.0002)return null;for(const k of indices)if(w[k]>0){if(!Number.isInteger(i[k])||i[k]<0||i[k]>=boxes.length)return null;boxes[i[k]].expandByPoint(scratch.copy(point).applyMatrix4(bind[i[k]]))}}
 preparedGeometry.set(g,{signature,boxes});return boxes;
}
export function createActorEnvelope(root,{derive=false}={}){
 if(!root?.isObject3D)return null;const skins=[],statics=[];let eligible=true,triangles=0,meshes=0;
 root.traverse(o=>{if(o.isLight||o.isCamera){eligible=false;return}if(!o.isMesh)return;if(!supported(o)||o.isInstancedMesh||!o.geometry?.attributes.position||o.geometry.morphAttributes?.position?.length){eligible=false;return}
  triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;meshes++;
  if(o.isSkinnedMesh){const key=actorEnvelopeKey(o),data=certifiedEnvelopes[key],boxes=derive?buildSkinLocalBoxes(o):data?.length===o.skeleton.bones.length?data.map(b=>b?new Box3(new Vector3(...b.slice(0,3)),new Vector3(...b.slice(3))):new Box3()):null;if(!boxes){eligible=false;return}skins.push({mesh:o,boxes})}
  else{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(!finiteBox(o.geometry.boundingBox)){eligible=false;return}statics.push(o)}
 });
 if(!eligible||!meshes)return null;
 // Attached skinned pieces share actual Bone objects. Union their certified
 // bind-local influence boxes once; the per-frame transform is identical,
 // so this is conservative and avoids repeating a bone for each garment.
 const boneBoxes=new Map();for(const {mesh,boxes} of skins)for(let i=0;i<boxes.length;i++)if(!boxes[i].isEmpty()){const bone=mesh.skeleton.bones[i],prior=boneBoxes.get(bone);if(prior)prior.union(boxes[i]);else boneBoxes.set(bone,boxes[i].clone())}
 return{root,skins,statics,triangles,meshes,boneBoxes,bounds(out=new Box3()){
  out.makeEmpty();root.updateMatrixWorld(true);
  for(const {mesh,boxes} of skins){
   if(mesh.morphTargetInfluences?.some(x=>Math.abs(x)>.00001)||!supported(mesh))return null;
   // Attached mode's current inverse is maintained by updateMatrixWorld.
   // Compute the exact world * bindInverse directly from current mesh world;
   // for attached skin it cancels to identity, leaving bone world matrices.
   if(mesh.bindMode!=='attached')return null;
   const bones=mesh.skeleton.bones;if(bones.length!==boxes.length)return null;
  }
  for(const [bone,box] of boneBoxes){workBox.copy(box).applyMatrix4(bone.matrixWorld);if(!finiteBox(workBox))return null;out.union(workBox)}
  for(const mesh of statics){if(mesh.morphTargetInfluences?.some(x=>Math.abs(x)>.00001)||!supported(mesh))return null;workBox.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);if(!finiteBox(workBox))return null;out.union(workBox)}
  if(!finiteBox(out))return null;return out.expandByScalar(.06)
 }};
}
/** Apply only during one top-level world render; restore all visibility states
 * even if rendering throws. Never used by physics, motion, discovery or tour. */
export function createActorRenderCull(){
 const cache=new WeakMap(),frustum=new Frustum(),projection=new Matrix4(),sphere=new Sphere(),bound=new Box3(),center=new Vector3();
 return{render(camera,roots,draw,measure=false){const started=measure?performance.now():0;camera.updateMatrixWorld();frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));const hidden=[],stats={considered:0,culled:0,potentialTriangles:0,potentialMeshes:0};
  try{for(const root of new Set(roots)){if(!root?.visible)continue;stats.considered++;
   // Coarse rejection only avoids expensive envelope preparation near the
   // view; it never hides an actor. Exact posed envelope is authoritative.
   root.getWorldPosition(center);sphere.center.copy(center);sphere.center.y+=1.0;sphere.radius=2.6;if(frustum.intersectsSphere(sphere))continue;
   if(!cache.has(root))cache.set(root,createActorEnvelope(root));const envelope=cache.get(root);if(!envelope)continue;const b=envelope.bounds(bound);if(!b||frustum.intersectsBox(b))continue;
   hidden.push(root);root.visible=false;stats.culled++;stats.potentialTriangles+=envelope.triangles;stats.potentialMeshes+=envelope.meshes;
  }const before=measure?performance.now():0;draw();if(measure){stats.prepareMs=Number((before-started).toFixed(2));stats.drawMs=Number((performance.now()-before).toFixed(2))}return stats}finally{for(const root of hidden)root.visible=true}
 }}
}
