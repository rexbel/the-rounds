import assert from 'node:assert/strict';
import {Vector3,Box3} from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {loadGeometry} from './test-gltf-loader.mjs';
import {createRocketboxRig,neutralRocketbox,updateRocketboxRig} from './rocketbox-motion.js';
import {WALK_CAPTURE} from './rocketbox-walk-capture.js';
const path=process.env.ROCKETBOX_TEST_ASSET||'public/models/playable-doctor-rocketbox.glb';
assert.equal(WALK_CAPTURE.sourceSha256,'5acbd06ab7f5f0dcaa5b70c1caeba3e972e1472050ab92f9b8846ac1c8cd034e');
assert.equal(WALK_CAPTURE.strideMetres>1.4&&WALK_CAPTURE.strideMetres<1.6,true);
assert.equal(WALK_CAPTURE.frames[1]-WALK_CAPTURE.frames[0]+1,35);
for(const track of Object.values(WALK_CAPTURE.rotationVectors)){
 assert.equal(track.length,35);assert.deepEqual(track[0],track.at(-1));assert(track.every(r=>r.length===3&&r.every(Number.isFinite)));assert(track.some(r=>Math.hypot(...r)>.02));
}
const raw=(await loadGeometry(path)).scene;
function actor(enable){const root=clone(raw),rig=createRocketboxRig(root);rig.captureEnabled=enable;root.position.set(0,.08,0);neutralRocketbox(rig,.08);return{root,rig}}
function forward(a){let v=new Vector3(),sum=new Vector3(),n=0;a.root.traverse(o=>{if(!o.isSkinnedMesh||o.material.name!=='Eye whites')return;for(let i=0;i<o.geometry.attributes.position.count;i++){o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld);sum.add(v);n++}});assert(n>100);return sum.divideScalar(n).sub(a.rig.bones.Head.getWorldPosition(v)).setY(0).normalize()}
function sole(leg){const v=new Vector3(),heel=new Vector3(),toe=new Vector3();let nh=0,nt=0,min=Infinity;for(const s of leg.sole){s.mesh.getVertexPosition(s.index,v).applyMatrix4(s.mesh.matrixWorld);min=Math.min(min,v.y);if(s.offset.z<-.05){heel.add(v);nh++}else if(s.offset.z>.10){toe.add(v);nt++}}return{min,heading:toe.divideScalar(nt).sub(heel.divideScalar(nh)).setY(0).normalize()}}
function assertAuthority(a,pos,q,scale){assert(a.root.position.equals(pos)&&a.root.quaternion.equals(q)&&a.root.scale.equals(scale),'pose modified actor transform')}
function apply(a,pos,yaw,hint,dt,reduced=false,style='default'){a.root.position.copy(pos);a.root.rotation.set(0,yaw,0);const p=a.root.position.clone(),q=a.root.quaternion.clone(),s=a.root.scale.clone();updateRocketboxRig(a.rig,hint,dt,{groundY:.08,reduced,style});assertAuthority(a,p,q,s)}
const report=[];
for(const hz of [30,60,120]){
 const dt=1/hz,a=actor(true),b=actor(false),p=new Vector3(0,.08,0),f=new Vector3();let upperMax=0,footPen=0,plant=0,minFace=1,minToe=1,phaseDelta=0,maxWidth=0,maxHandDelta=0,seamJump=0;
 for(let i=0;i<Math.round(hz*8);i++){
  let t=i/hz,speed=t<.5?t*2.9:t<2.8?1.45:t<3.9?1.72:t<4.7?1.8:t<5.2?(5.2-t)*3.6:0;
  const yaw=t<5.2?0:Math.min(1,(t-5.5)/.75)*Math.PI;
  p.addScaledVector(f.set(Math.sin(yaw),0,Math.cos(yaw)),speed*dt);
  // Deliberate nonzero speed hint after blocking/stopping, no physical travel.
  apply(a,p,yaw,speed>0?speed:1.45,dt);apply(b,p,yaw,speed>0?speed:1.45,dt);
  phaseDelta=Math.max(phaseDelta,Math.abs(a.rig.phase-b.rig.phase));assert.equal(a.rig.mode,b.rig.mode);
  footPen=Math.max(footPen,...a.rig.legs.map(l=>.08-sole(l).min));plant=Math.max(plant,a.rig.metrics.maxPlantError);
  if(t>1&&t<4.65){minFace=Math.min(minFace,forward(a).dot(f));minToe=Math.min(minToe,...a.rig.legs.map(l=>sole(l).heading.dot(f)));for(const n of Object.keys(WALK_CAPTURE.rotationVectors))upperMax=Math.max(upperMax,a.rig.bones[n].quaternion.angleTo(b.rig.bones[n].quaternion));
   const ap=a.rig.bones.Hand_L.getWorldPosition(new Vector3()),bp=b.rig.bones.Hand_L.getWorldPosition(new Vector3());maxHandDelta=Math.max(maxHandDelta,ap.distanceTo(bp));
  }
  if(i%Math.round(hz/5)===0){const box=new Box3().setFromObject(a.root,true);let width=box.max.x-box.min.x;if(Math.abs(yaw)<.001)maxWidth=Math.max(maxWidth,width)}
 }
 assert(phaseDelta<1e-10,'capture altered same-distance gait clock');assert(footPen<.015&&plant<.03&&minFace>.97&&minToe>.88,'actual contact/facing');
 assert(upperMax>.10&&maxHandDelta>.015,'new source pose has no visible actual skeletal effect');
 assert(maxWidth<.93);assert.equal(a.rig.mode,'idle');assert(a.rig.speed<.02);assert.equal(a.rig.phase,0);
 // Disabled baseline and active candidate exactly match in reduced neutral.
 apply(a,p,Math.PI,1.45,dt,true);apply(b,p,Math.PI,1.45,dt,true);
 for(const [n,ab] of a.rig.all){const other=b.rig.all.get(n);assert(ab.quaternion.clone().normalize().angleTo(other.quaternion.clone().normalize())<1e-6,'reduced fallback mismatch '+n);assert(ab.position.distanceTo(other.position)<1e-6);}
 // Negative controls: actual backwards anatomical direction and controller mutation produce rejected metrics.
 assert(forward(a).dot(new Vector3(0,0,1))<-.97);const pos=a.root.position.clone(),q=a.root.quaternion.clone(),scale=a.root.scale.clone();a.root.position.x+=.05;assert.throws(()=>assertAuthority(a,pos,q,scale));
 report.push({hz,upperMaxRad:upperMax,handWorldDeltaM:maxHandDelta,footPenM:footPen,plantErrorM:plant,minFace,minToe,phaseDelta,maxWidth});
}
console.log(JSON.stringify({path,source:WALK_CAPTURE.source,phase:'same measured distance clock',tests:report},null,2));
