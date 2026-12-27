import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Vector3,Box3} from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {loadGeometry} from './test-gltf-loader.mjs';
import {analyzeRocketbox,createRocketboxRig,neutralRocketbox,updateRocketboxRig,ROCKETBOX_COAT,ROCKETBOX_SHOE_MATERIALS} from './rocketbox-motion.js';
import {ROCKETBOX_URL,ROCKETBOX_TIMEOUT_MS,selectRocketboxHero,validateRocketboxHero,loadOptionalRocketbox} from './rocketbox-hero.js';
const path=process.env.ROCKETBOX_TEST_ASSET||ROCKETBOX_URL.replace(/^\//,'public/');
const legacy=await loadGeometry('public/models/doctor.glb'),oldHero=await loadGeometry('public/models/playable-doctor.glb'),oldRounds=await loadGeometry('public/models/rounds-staff.glb');
assert.equal(ROCKETBOX_TIMEOUT_MS,6000);
assert(!validateRocketboxHero(legacy).ok);assert(!validateRocketboxHero(oldHero).ok);assert(!validateRocketboxHero(oldRounds).ok);
let selected=selectRocketboxHero(legacy,await loadGeometry('public/models/playable-doctor.glb'),null);assert.equal(selected.variant,'playable-doctor');
selected=selectRocketboxHero(legacy,null,null);assert.equal(selected.variant,'legacy-doctor');
let reasons=[],disposals=0;
for(const e of ['404','malformed'])assert.equal(await loadOptionalRocketbox({loadAsync:async u=>{assert.equal(u,ROCKETBOX_URL);throw Error(e)}},{timeoutMs:30,onFallback:r=>reasons.push(r)}),null);
assert.equal(await loadOptionalRocketbox({loadAsync:()=>new Promise(r=>setTimeout(()=>r({scene:{traverse(cb){cb({geometry:{dispose(){disposals++}},material:{dispose(){disposals++}}})}}}),55))},{timeoutMs:7,onFallback:r=>reasons.push(r)}),null);
await new Promise(r=>setTimeout(r,65));assert.equal(disposals,2);assert.equal(reasons.length,3);
if(!fs.existsSync(path)){if(process.argv.includes('--require-asset'))throw Error('actual Rocketbox GLB required');console.log('Optional fallback/fault/deadline pass');process.exit(0)}
const asset=await loadGeometry(path),raw=asset.scene;
const measured=analyzeRocketbox(raw);assert.equal(measured.stats.joints,80);assert.ok(measured.stats.soleCount>=100);
const verified=validateRocketboxHero({scene:clone(raw)});assert(verified.ok,verified.reason);assert.equal(verified.root,verified.rig.root);assert(verified.stats.neutralSize[0]<.90);
const metallic=clone(raw);metallic.traverse(o=>{if(o.isSkinnedMesh&&o.material.name===ROCKETBOX_COAT){o.material=o.material.clone();o.material.metalness=1}});assert(!validateRocketboxHero({scene:metallic}).ok,"metallic donor cloth must fail");
function actor(yaw=0){const root=clone(raw),rig=createRocketboxRig(root);root.position.set(0,.08,0);root.rotation.set(0,yaw,0);neutralRocketbox(rig,.08);return{root,rig}}
function anatomicalForward(a){const v=new Vector3(),sum=new Vector3();let n=0;a.root.traverse(o=>{if(!o.isSkinnedMesh||o.material.name!=='Eye whites')return;for(let i=0;i<o.geometry.attributes.position.count;i++){o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld);sum.add(v);n++}});assert(n>100);return sum.divideScalar(n).sub(a.rig.bones.Head.getWorldPosition(v)).setY(0).normalize()}
function measuredSupport(leg){const p=new Vector3(),heel=new Vector3(),toe=new Vector3();let nh=0,nt=0,low=Infinity,all=[];for(const sample of leg.sole){sample.mesh.getVertexPosition(sample.index,p).applyMatrix4(sample.mesh.matrixWorld);low=Math.min(low,p.y);all.push(p.clone());if(sample.offset.z<-.05){heel.add(p);nh++}else if(sample.offset.z>.10){toe.add(p);nt++}}return{minY:low,forward:toe.divideScalar(nt).sub(heel.divideScalar(nh)).setY(0).normalize(),actual:all}}
function step(a,speed,dt,yaw=a.root.rotation.y,reduced=false,hint=speed){
 const prevYaw=a.root.rotation.y;a.root.rotation.set(0,yaw,0);a.root.position.x+=Math.sin(yaw)*speed*dt;a.root.position.z+=Math.cos(yaw)*speed*dt;
 const pos=a.root.position.clone(),q=a.root.quaternion.clone(),scale=a.root.scale.clone();
 updateRocketboxRig(a.rig,hint,dt,{groundY:.08,reduced,turnDelta:Math.atan2(Math.sin(yaw-prevYaw),Math.cos(yaw-prevYaw))});
 assert(a.root.position.equals(pos)&&a.root.quaternion.equals(q)&&a.root.scale.equals(scale),'pose touches controller-owned root');
 for(const b of a.rig.all.values()){assert(Number.isFinite(b.position.x+b.position.y+b.position.z+b.quaternion.lengthSq()));assert(Math.abs(b.quaternion.lengthSq()-1)<.00005)}
 assert(a.rig.drop<=.17501);
}
const results=[];
for(const hz of [30,60,120])for(const speed of [.35,.55,1.13,1.45]){
 const a=actor(hz===30?Math.PI/2:hz===120?-Math.PI/2:0),dt=1/hz;let pen=0,err=0,face=1,toe=1,jump=0,unreach=0,prev=null,contactN=0,maxBodyWidth=0,anchorDrift=0;const f=new Vector3(Math.sin(a.root.rotation.y),0,Math.cos(a.root.rotation.y));
 for(let t=0,i=0;t<5.5;t+=dt,i++){
  const s=t<.45?speed*t/.45:t<4.4?speed:t<4.8?speed*(4.8-t)/.4:0;step(a,Math.max(0,s),dt);
  const actual=a.rig.legs.map(measuredSupport);
  pen=Math.max(pen,...actual.map(v=>.08-v.minY));err=Math.max(err,a.rig.metrics.maxPlantError);
  if(s>.26&&t>1&&t<4.3){face=Math.min(face,anatomicalForward(a).dot(f));toe=Math.min(toe,...actual.map(v=>v.forward.dot(f)));for(const l of a.rig.legs){const d=l.debug;if(d.planted){contactN++;if(!d.reachable)unreach++}}}
  if(prev)for(let j=0;j<2;j++){
   let l=a.rig.legs[j],r=prev[j];
   if(l.locked&&r.locked&&l.debug.phase>=r.phase)anchorDrift=Math.max(anchorDrift,l.anchor.distanceTo(r.anchor));
   if(l.stance!==r.stance||l.debug.phase<r.phase)for(let k=0;k<actual[j].actual.length;k++)jump=Math.max(jump,actual[j].actual[k].distanceTo(r.verts[k]));
  }
  prev=a.rig.legs.map((l,j)=>({locked:l.locked,anchor:l.anchor.clone(),phase:l.debug.phase,stance:l.stance,verts:actual[j].actual}));
  if(i%Math.max(1,Math.round(hz/5))===0){const inv=a.root.matrixWorld.clone().invert(),b=new Box3();a.root.traverse(o=>{if(o.isSkinnedMesh){const p=new Vector3();for(let k=0;k<o.geometry.attributes.position.count;k++){o.getVertexPosition(k,p).applyMatrix4(o.matrixWorld).applyMatrix4(inv);b.expandByPoint(p)}}});maxBodyWidth=Math.max(maxBodyWidth,b.max.x-b.min.x)}
 }
 assert(pen<.015,`actual floor penetration ${hz}/${speed} ${pen}`);assert(err<.03,`actual planted contact ${hz}/${speed} ${err}`);assert(face>.97,`actual eye facing ${face}`);assert(toe>.88,`actual sole facing ${toe}`);assert(unreach===0,`steady reach failures ${unreach}`);assert(anchorDrift<.001,`locked anchors slipped ${anchorDrift}`);assert(jump<.095,`real sole frame jump ${jump}`);assert(maxBodyWidth<.93,`actual actor width ${maxBodyWidth}`);assert.equal(a.rig.mode,'idle');
 results.push({hz,speed,pen,err,face,toe,jump,unreach,contactN,anchorDrift,maxBodyWidth});
}
const pivots=[];
for(const hz of [30,60,120])for(const angle of [Math.PI/2,Math.PI]){
 const a=actor(.31),dt=1/hz;step(a,0,dt);let pen=0,err=0,steps=0,last=-1;
 for(let t=0;t<2.1;t+=dt){step(a,0,dt,.31+Math.min(t/.65,1)*angle);let l=a.rig.legs;assert(l.some(x=>x.locked&&x.stance),'no pivot support');if(a.rig.settleLeg>=0&&a.rig.settleLeg!==last)steps++;last=a.rig.settleLeg;pen=Math.max(pen,...l.map(v=>.08-measuredSupport(v).minY));err=Math.max(err,a.rig.metrics.maxPlantError)}
 assert(steps>0&&pen<.015&&err<.03&&a.rig.mode==='idle');pivots.push({hz,angle,steps,pen,err});
}
const a=actor(Math.PI);
for(let i=0;i<130;i++)step(a,1.45,1/60);
for(let i=0;i<80;i++)step(a,0,1/60,Math.PI,false,1.45);
assert.equal(a.rig.mode,'idle');assert(a.rig.speed<.02);
a.root.position.set(6,.08,-6);step(a,0,1/60,Math.PI);assert.equal(a.rig.mode,'idle');
for(let i=0;i<35;i++)step(a,1.45,1/60,Math.PI,true);assert.equal(a.rig.mode,'reduced');assert.equal(a.rig.phase,0);assert(anatomicalForward(a).dot(new Vector3(0,0,-1))>.98);
const neutralA=actor();const q=neutralA.rig.bones.UpperArm_L.quaternion.clone();step(neutralA,0,1/60,0,true);assert(q.angleTo(neutralA.rig.bones.UpperArm_L.quaternion)<1e-6,'reduced should retain relaxed pose, not A bind');
const inverted=clone(raw);inverted.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='Eye whites'){const pos=o.geometry.attributes.position;for(let i=0;i<pos.count;i++)pos.setZ(i,-Math.abs(pos.getZ(i))-.30)}});assert(!validateRocketboxHero({scene:inverted}).ok,'actual anatomical face inversion must fail');
const mutation=clone(raw);mutation.getObjectByName('Bip01_L_Thigh').name='wrong';assert(!validateRocketboxHero({scene:mutation}).ok,'missing semantic joint must fail');
console.log(JSON.stringify({actual:verified.stats,walk:results,pivots,optionalFallbackAndNegative:'pass',reduced:'relaxed neutral not A bind'},null,2));
