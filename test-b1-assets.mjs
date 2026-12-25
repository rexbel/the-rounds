// Geometry-only validation for the exact original B1 GLB exports. Run from
// integrated repo root after npm ci. Renderer/browser collision remain separate.
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {Box3,Vector3,Quaternion,Raycaster,Matrix3,PerspectiveCamera,Group} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
globalThis.self=globalThis;
globalThis.createImageBitmap??=async()=>({width:64,height:64,close(){}});
globalThis.ProgressEvent??=class {};
const V=(x=0,y=0,z=0)=>new Vector3(x,y,z);
async function model(name) {
 const path=new URL('./public/models/'+name+'.glb',import.meta.url),bytes=fs.readFileSync(path);
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 scene.updateMatrixWorld(true);let triangles=0,meshes=0;const materials=new Set();
 scene.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;materials.add(o.material.name);assert(!o.geometry.attributes.uv,'Untextured asset should not carry unused UVs');}assert(!o.isCamera&&!o.isLight,'Export excludes review cameras and lights');});
 return {scene,bytes:bytes.length,triangles,meshes,materials,bounds:new Box3().setFromObject(scene)};
}
const a=await model('b1-arrival'),d=await model('b1-directory');
const sha=crypto.createHash('sha256').update(fs.readFileSync(new URL('./public/models/b1-directory.glb',import.meta.url))).digest('hex');
assert.equal(sha,'e6ec8d394c90a2c8f28430a905d0bd03c03364fb670939d1460dd99123c671f2','World directory stays byte-identical');
assert([...a.materials].every(n=>!/miniature|relief/i.test(n)),'No hidden miniature relief materials');
a.scene.traverse(o=>assert(!/miniature|relief/i.test(o.name),'No hidden miniature relief nodes'));
assert(a.bytes+d.bytes<1800000,'incremental 1.8MB budget');
assert(a.triangles+d.triangles<40000,'incremental static triangle budget');
assert(a.scene.getObjectByName('refIntroDoctor').getWorldPosition(V()).distanceTo(V(0,.08,0))<.00001);
assert(a.scene.getObjectByName('refIntroRing').getWorldPosition(V()).distanceTo(V(0,.083,0))<.00001);
assert(a.materials.has('B1 loading ring'),'runtime progress ring separate warm material');
assert(a.bounds.min.y>=-.31&&a.bounds.max.y<2.05);
assert(a.bounds.min.x>=-2.36&&a.bounds.max.x<=2.36&&a.bounds.min.z>=-2.36&&a.bounds.max.z<=2.36);
assert(d.scene.getObjectByName('refMapFace').getWorldPosition(V()).distanceTo(V(0,1.25,.20))<.00001);
assert(d.bounds.min.x>=-.601&&d.bounds.max.x<=.601&&d.bounds.min.y>=-.001&&d.bounds.max.y<=1.801&&d.bounds.min.z>=-.231&&d.bounds.max.z<=.231,'directory conservative footprint');
const ray=new Raycaster();
let mapSamples=0;
for(let i=0;i<11;i++)for(let j=0;j<11;j++){
 const x=(i/10-.5)*.94,y=1.25+(j/10-.5)*.78;
 ray.set(V(x,y,.5),V(0,0,-1));
 const hit=ray.intersectObject(d.scene,true)[0];
 assert(hit&&hit.object.material.name==='Deep blue canvas backing','dynamic map face blocked by geometry at '+x+','+y);
 assert(Math.abs(hit.point.z-.197)<.00025,'map plane not at exported z=.197');mapSamples++;
}
let clearSpawn=0;
for(let x=-.4;x<=.4;x+=.1)for(let z=-.4;z<=.4;z+=.1){
 ray.set(V(x,3,z),V(0,-1,0));
 const hit=ray.intersectObject(a.scene,true)[0];assert(hit&&hit.point.y<=.081&&hit.point.y>=.052,'intro doctor stand zone not clear');
 assert(hit.face.normal.clone().applyNormalMatrix(new Matrix3().getNormalMatrix(hit.object.matrixWorld)).y>.8,'Paving upward surface normal');clearSpawn++;
}
// Exact reused Directory transform and projected click anchor in the intro stage.
const placement=a.scene.getObjectByName('refArrivalDirectory'),click=a.scene.getObjectByName('refIntroMapFace');
assert(placement&&click,'Missing physical kiosk or click anchor');
const pivot=placement.getWorldPosition(V()),orientation=placement.getWorldQuaternion(new Quaternion());
assert(pivot.distanceTo(V(-1.35,.08,-.45))<1e-5);
const right=V(1,0,0).applyQuaternion(orientation),up=V(0,1,0),normal=V(0,0,1).applyQuaternion(orientation);
assert(normal.distanceTo(V(Math.sin(.35),0,Math.cos(.35)))<1e-5);
const center=click.getWorldPosition(V()),expected=V(0,1.25,.203).applyQuaternion(orientation).add(pivot);
assert(center.distanceTo(expected)<1e-5,'Click anchor diverges from physical map face');
assert(V(0,0,1).applyQuaternion(click.getWorldQuaternion(new Quaternion())).distanceTo(normal)<1e-5);
for(const x of [-.60,.60])for(const z of [-.23,.23]){
 const corner=V(x,0,z).applyQuaternion(orientation).add(pivot);
 assert(Math.hypot(corner.x,corner.z)<2.30,'Kiosk foundation off platform');
}
const rawDoctor=fs.readFileSync(new URL('./public/models/doctor.glb',import.meta.url));
const doc=(await new GLTFLoader().parseAsync(rawDoctor.buffer.slice(rawDoctor.byteOffset,rawDoctor.byteOffset+rawDoctor.byteLength),'')).scene;
doc.position.set(0,.08,0);doc.rotation.y=.28;
const combined=new Group();combined.add(a.scene,d.scene,doc);d.scene.position.copy(pivot);d.scene.quaternion.copy(orientation);combined.updateMatrixWorld(true);
doc.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});
const cameraReports=[];
for(const [w,h,fov,z] of [[1440,810,43,5.5],[390,700,58,Math.max(7.5,4.9/(2*Math.tan(29*Math.PI/180)*(390/700)))],[390,844,58,Math.max(7.5,4.9/(2*Math.tan(29*Math.PI/180)*(390/844)))]]) {
 const camera=new PerspectiveCamera(fov,w/h,.1,40);camera.position.set(3,2.8,z);camera.lookAt(0,.85,0);camera.updateMatrixWorld(true);
 let visible=0,minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(let i=0;i<11;i++)for(let j=0;j<11;j++){
   const point=center.clone().addScaledVector(right,(i/10-.5)*.94).addScaledVector(up,(j/10-.5)*.78);
   const panel=point.clone().addScaledVector(normal,-.006),aim=panel.clone().sub(camera.position).normalize();
   ray.set(camera.position,aim);const hit=ray.intersectObject(combined,true)[0];
   assert(hit&&hit.object.material.name==='Deep blue canvas backing'&&hit.point.distanceTo(panel)<.002,'Physical map obscured by stage/doctor at '+w+'x'+h+' '+i+','+j);
   const screen=point.clone().project(camera);assert(Math.abs(screen.x)<1&&Math.abs(screen.y)<1,'Map cropped from camera');
   minX=Math.min(minX,screen.x);maxX=Math.max(maxX,screen.x);minY=Math.min(minY,screen.y);maxY=Math.max(maxY,screen.y);visible++;
 }
 cameraReports.push({width:w,height:h,visible,minX,maxX,minY,maxY});
}
const compact=m=>({bytes:m.bytes,triangles:m.triangles,meshes:m.meshes,materials:m.materials.size,min:m.bounds.min.toArray(),max:m.bounds.max.toArray()});
console.log(JSON.stringify({arrival:compact(a),directory:compact(d),totalBytes:a.bytes+d.bytes,totalTriangles:a.triangles+d.triangles,clearMapFaceRays:mapSamples,clearIntroSpawnRays:clearSpawn,physicalDirectoryCameraRays:cameraReports},null,2));
