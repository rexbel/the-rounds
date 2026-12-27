import assert from 'node:assert/strict';import * as T from 'three';import {loadGeometry} from './test-gltf-loader.mjs';
import {cameraCandidate,keepCameraClear} from './camera-rig.js';import {createBodyVisibilityCamera,entranceOpaqueBoxes,entranceStaticOpaqueBoxes,mainDoorCameraZone,keepEntranceCameraClear,smoothBodyCamera} from './camera-visibility.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),raw=(await loadGeometry('public/models/hospital-completed-campus-mobile.glb')).scene;raw.updateMatrixWorld(true);
// Independent actual opaque triangles within threshold, not solver's AABBs.
const region=new T.Box3(V(-5.4,-.01,-2.25),V(5.4,4.1,2.6)),triangles=[];
raw.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,a=g.attributes.position,i=g.index,m=o.material;if(!a||Array.isArray(m)||m.transparent||m.opacity<.86||/glass/i.test(m.name||''))return;if(!region.intersectsBox(new T.Box3().setFromObject(o)))return;for(let j=0;j<(i?.count??a.count);j+=3){const vs=[0,1,2].map(k=>V(0,0,0).fromBufferAttribute(a,i?i.getX(j+k):j+k).applyMatrix4(o.matrixWorld));const t=new T.Triangle(...vs);if(region.intersectsTriangle(t))triangles.push(t)}});
const ray=new T.Ray(),hit=V(0,0,0),d=V(0,0,0);
function hits(a,b,door){const l=d.subVectors(b,a).length();ray.set(a,d.divideScalar(l));for(const box of door){if(ray.intersectBox(box,hit)&&a.distanceTo(hit)<l-.035)return true}for(const t of triangles)if(ray.intersectTriangle(t.a,t.b,t.c,false,hit)&&a.distanceTo(hit)<l-.035)return true;return false}
let baseline=0,adjusted=0,total=0,improved=0,worse=0,changed=0,maxYaw=0;
const samples=[.25,.6,1.03,1.35,1.65,1.90,2.06];
for(const mobile of [true,false])for(const fraction of [.45,.75,1])for(const x of [-1.0,0,1.0])for(const z of [-1.5,-.8,-.3,.35,1.0,1.7])for(let i=0;i<24;i++){
 const p=V(x,.08,z),yaw=i*Math.PI/12,base=cameraCandidate(p,yaw,z<-.5,mobile),solver=createBodyVisibilityCamera(),next=solver.choose(p,base,z<-.5,mobile,fraction,yaw),door=entranceOpaqueBoxes(fraction);let a=0,b=0;for(const h of samples){const q=p.clone().add(V(0,h,0));if(hits(base.position,q,door))a++;if(hits(next.position,q,door))b++;total++}
 baseline+=a;adjusted+=b;if(b<a)improved++;if(b>a)worse++;if(next.bodyAdjusted){changed++;maxYaw=Math.max(maxYaw,Math.abs(Math.atan2(Math.sin(next.angle-base.angle),Math.cos(next.angle-base.angle))))}
}
console.log({triangles:triangles.length,total,baseline,adjusted,improved,worse,changed,maxYaw});assert(adjusted<baseline,'actual source geometry must improve');assert(maxYaw<=.641);

const exact=V(-.4158571959,.08,-2.2842686176),known=[.478,.582,.626,.684,.7450619152,.80,.85756,.91,.98,1.025],door=entranceOpaqueBoxes(1),solve=createBodyVisibilityCamera();let exactBase=0,exactNew=0;function bodyRays(p,eye){const a=Math.atan2(eye.x-p.x,eye.z-p.z),right=V(Math.cos(a),0,-Math.sin(a));return samples.flatMap(h=>[p.clone().add(V(0,h,0)),...([1.03,1.35,1.65,1.90].includes(h)?[-1,1].map(sign=>p.clone().add(V(0,h,0)).addScaledVector(right,.19*sign)):[])])}
for(const yaw of known){const b=cameraCandidate(exact,yaw,true,true),n=solve.choose(exact,b,true,true,1,yaw,1/30);for(const q of bodyRays(exact,b.position))if(hits(b.position,q,door))exactBase++;for(const q of bodyRays(exact,n.position))if(hits(n.position,q,door))exactNew++}
console.log({exactBase,exactNew});assert(exactNew<exactBase);
for(const hz of [30,60,120]){const dt=1/hz,solve=createBodyVisibilityCamera();let old=cameraCandidate(exact,.42,true,true).position.clone(),baseOld=old.clone(),oldYaw=Math.atan2(old.x-exact.x,old.z-exact.z),maxTurn=0,baseHits=0,newHits=0,frameCrop=0;
 for(let i=0;i<hz*5;i++){const yaw=.42+.65*(1-Math.cos(i/(hz*5)*Math.PI))*.5,b=cameraCandidate(exact,yaw,true,true),n=solve.choose(exact,b,true,true,1,yaw,dt);const baseNext=keepCameraClear(b.pivot,baseOld.clone().lerp(b.position,1-Math.exp(-dt*7)));if(baseNext.distanceTo(b.pivot)<2.45&&b.distance>baseNext.distanceTo(b.pivot)+.28)baseNext.copy(b.position);baseOld=baseNext;const next=smoothBodyCamera(exact,old,n,dt,false,1,true),a=Math.atan2(next.x-exact.x,next.z-exact.z);maxTurn=Math.max(maxTurn,Math.abs(Math.atan2(Math.sin(a-oldYaw),Math.cos(a-oldYaw))));oldYaw=a;old=next;
  for(const q of bodyRays(exact,baseNext))if(hits(baseNext,q,door))baseHits++;for(const q of bodyRays(exact,next))if(hits(next,q,door))newHits++
  const camera=new T.PerspectiveCamera(67,393/643,.08,160);camera.position.copy(next);const hor=Math.hypot(next.x-exact.x,next.z-exact.z),lead=Math.min(1.3,hor*.25);camera.lookAt(exact.clone().add(V(-Math.sin(a)*lead,1.37,-Math.cos(a)*lead)));camera.updateMatrixWorld();if([0,2.16].some(h=>{const v=exact.clone().add(V(0,h,0)).project(camera);return Math.abs(v.x)>1||Math.abs(v.y)>1}))frameCrop++;
 }
 console.log({hz,baseHits,newHits,maxTurn,frameCrop});assert(newHits<baseHits);assert(maxTurn<.22);assert.equal(frameCrop,0);
}

// All actual three source hospital variants contain exact fully modeled box
// components used by the localized camera; prove bounds and retained identity.
for(const name of ['hospital.glb','hospital-completed-campus.glb','hospital-completed-campus-mobile.glb']){
 const h=(await loadGeometry('public/models/'+name)).scene;h.updateMatrixWorld(true);const o=h.getObjectByName('Powder_coated_metal__merged_geometry'),a=o.geometry.attributes.position,i=o.geometry.index;
 for(const box of entranceStaticOpaqueBoxes()){const expanded=box.clone().expandByScalar(.0001),actual=new T.Box3();let count=0;for(let j=0;j<i.count;j+=3){const vs=[0,1,2].map(k=>V(0,0,0).fromBufferAttribute(a,i.getX(j+k)).applyMatrix4(o.matrixWorld));if(vs.every(p=>expanded.containsPoint(p))){count++;for(const p of vs)actual.expandByPoint(p)}}assert.equal(count,12,name+' actual closed jamb/rail');assert(actual.min.distanceTo(box.min)<.001&&actual.max.distanceTo(box.max)<.001)}
}
console.log('Actual 8 opaque entrance box components exact across 3 variants; no transparent glass proxy.');

// Negative control: a base target with no valid clear alternative points
// directly through an actual fixed central jamb. Emergency/reduced mode
// must never copy that unclamped pose.
{
 const p=V(0,.08,-1),pivot=p.clone().add(V(0,1.36,0)),obstructed=V(3.86,2.8,1.14),target={position:obstructed,pivot,distance:pivot.distanceTo(obstructed),angle:Math.atan2(3.86,2.14)},old=pivot.clone().add(V(0,.1,.1)),door=entranceOpaqueBoxes(1);
 for(const reduced of [false,true]){const next=smoothBodyCamera(p,old,target,1/60,reduced,1,true);assert(!hits(pivot,next,door),'emergency/reduced camera crossed opaque source');assert(next.distanceTo(obstructed)>.1,'unsafe target copy')}
}
console.log('No-candidate opaque-frame emergency/reduced clamp negative control PASS');
