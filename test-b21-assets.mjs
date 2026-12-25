// Actual B2.1 standalone asset contract. Run in integrated project root, no renderer/FPS claims.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Box3,Vector3,Quaternion} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
globalThis.self=globalThis;globalThis.createImageBitmap??=async()=>({width:256,height:256,close(){}});globalThis.ProgressEvent??=class{};
const V=()=>new Vector3(),Q=()=>new Quaternion();
async function load(name){
 const b=fs.readFileSync(new URL('./public/models/'+name+'.glb',import.meta.url));
 const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n));
 assert(j.buffers.every(x=>!x.uri)&&j.images.every(x=>!x.uri),'No external GLB URI');
 const g=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 g.scene.updateMatrixWorld(true);let triangles=0,vertices=0,meshes=0,weights=0;const bones=new Map(),parts=new Map(),bounds=new Box3();
 g.scene.traverse(o=>{if(o.isBone)bones.set(o.name,o);if(o.isMesh){
  assert(o.isSkinnedMesh,o.name+' is not skinned');meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  const p=o.geometry.attributes.position,w=o.geometry.attributes.skinWeight,si=o.geometry.attributes.skinIndex;
  vertices+=p.count;assert(w&&si&&w.count===p.count&&si.count===p.count);
  const pts=[];o.skeleton.update();
  for(let i=0;i<p.count;i++){
   let total=0;
   for(let k=0;k<4;k++){const weight=w.getComponent(i,k);assert(Number.isFinite(weight)&&weight>=0);total+=weight;if(weight>1e-5)assert(o.skeleton.bones[si.getComponent(i,k)],'Missing bone');}
   assert(Math.abs(total-1)<1e-4,'Unnormalized skin weight');weights++;
   const v=V().fromBufferAttribute(p,i);o.applyBoneTransform(i,v);v.applyMatrix4(o.matrixWorld);bounds.expandByPoint(v);pts.push(v);
  }
  parts.set(o.material.name,{o,pts});
 }});
 return {g,j,bones,parts,bounds,triangles,vertices,meshes,weights,bytes:b.length};
}
const hero=await load('doctor'),staff=await load('rounds-staff');
const required=['Root','Spine','Head',...['Hip','Knee','Foot','UpperArm','Forearm'].flatMap(t=>[t+'_L',t+'_R'])];
assert.equal(staff.bones.size,13);
for(const name of required){
 const a=hero.bones.get(name),b=staff.bones.get(name);assert(a&&b,name);assert.equal(b.parent.name,a.parent.name,'Parent mismatch '+name);
 assert(a.getWorldPosition(V()).distanceTo(b.getWorldPosition(V()))<1e-6,'Bind world joint '+name);
 assert(a.getWorldQuaternion(Q()).normalize().angleTo(b.getWorldQuaternion(Q()).normalize())<1e-5,'Bind world orientation '+name);
 assert(a.position.distanceTo(b.position)<1e-6,'Bind local '+name);
}
const skin=staff.parts.get('Rounds skin PBR');assert(skin&&skin.o.geometry.attributes.color,'Missing portable skin color');assert(skin.o.material.normalMap,'Missing baked pore normal');
assert(staff.parts.has('Rounds navy clinic cotton')&&staff.parts.has('Eye whites'));
const toeParts=['Shoe sole','Leather shoes'];const soleReport=[];
for(const name of toeParts){
 const a=hero.parts.get(name),b=staff.parts.get(name);assert(a&&b&&a.pts.length===b.pts.length,'Shoe mesh count changed');
 const key=v=>[v.x,v.y,v.z].map(x=>Math.round(x*1e6)).join(',');
 const ap=a.pts.map(key).sort(),bp=b.pts.map(key).sort();assert.deepEqual(ap,bp,'Existing shoe geometry changed '+name);
 const si=b.o.geometry.attributes.skinIndex,w=b.o.geometry.attributes.skinWeight;
 for(let i=0;i<w.count;i++)for(let k=0;k<4;k++)if(w.getComponent(i,k)>1e-5)assert.match(b.o.skeleton.bones[si.getComponent(i,k)].name,/^Foot_[LR]$/);
 const bounds=new Box3().setFromPoints(b.pts);soleReport.push({name,vertices:b.pts.length,min:bounds.min.toArray(),max:bounds.max.toArray()});
}
const eyes=staff.parts.get('Eye whites').pts;const center=eyes.reduce((t,p)=>t.add(p),V()).multiplyScalar(1/eyes.length);
const front=center.clone().sub(staff.bones.get('Head').getWorldPosition(V())).setY(0).normalize();assert(front.z>.97,'Actual eyes face +Z');
assert(staff.bounds.min.y>=hero.bounds.min.y-1e-5&&staff.bounds.max.y<2.15,'Height/floor envelope');
assert(staff.bounds.getSize(V()).x<.80,'Width envelope');
assert(staff.bytes<1800000&&staff.triangles<42000&&staff.meshes<=20,'Practical B2 budget');
console.log(JSON.stringify({hero:{bytes:hero.bytes,triangles:hero.triangles,meshes:hero.meshes,bounds:[hero.bounds.min.toArray(),hero.bounds.max.toArray()]},staff:{bytes:staff.bytes,triangles:staff.triangles,meshes:staff.meshes,vertices:staff.vertices,weights:staff.weights,bounds:[staff.bounds.min.toArray(),staff.bounds.max.toArray()],eyes:eyes.length,front:front.toArray()},soleReport,skinTexture:true},null,2));
