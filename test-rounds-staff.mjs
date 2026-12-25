import assert from 'node:assert/strict';import fs from 'node:fs';
import {Vector3} from 'three';import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {loadGeometry} from './test-gltf-loader.mjs';
import {createMotionRig,updateMotionRig} from './locomotion.js';
import {validateRoundsStaff,loadOptionalRoundsStaff,ROUNDS_STAFF_CHEST,ROUNDS_STAFF_URL,ROUNDS_STAFF_TIMEOUT_MS} from './rounds-staff.js';
const hero=(await loadGeometry('public/models/doctor.glb')).scene;
const candidate=()=>{const a=clone(hero);a.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='White lab cotton'){o.material=o.material.clone();o.material.name=ROUNDS_STAFF_CHEST}});return a};
assert(validateRoundsStaff(candidate(),hero).ok,'Same exact 13-joint rig and measured sole must pass');
assert(!validateRoundsStaff(null,hero).ok,'Missing optional rig falls back');
assert(!validateRoundsStaff(clone(hero),hero).ok,'Legacy clone must not masquerade as distinct new model');
let negative=candidate();negative.getObjectByName('Foot_L').name='Foot_X';assert(!validateRoundsStaff(negative,hero).ok,'Unknown joint rejected');
negative=candidate();negative.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='Shoe sole'){o.geometry=o.geometry.clone();const a=o.geometry.attributes.position;for(let j=0;j<a.count;j++)a.setZ(j,a.getZ(j)+.08)}});assert(!validateRoundsStaff(negative,hero).ok,'Incompatible sole rejected');
negative=candidate();negative.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='Eye whites'){o.geometry=o.geometry.clone();const a=o.geometry.attributes.position;for(let j=0;j<a.count;j++)a.setZ(j,-Math.abs(a.getZ(j))-.05)}});assert(!validateRoundsStaff(negative,hero).ok,'Anatomically backward face rejected');
let reasons=[];assert.equal(await loadOptionalRoundsStaff({loadAsync:async url=>{assert.equal(url,ROUNDS_STAFF_URL);throw Error('404')}},{timeoutMs:30,onFallback:s=>reasons.push(s)}),null);
let disposed=0;const late={scene:{traverse(fn){fn({geometry:{dispose(){disposed++}},material:{dispose(){disposed++}}})}}};
assert.equal(await loadOptionalRoundsStaff({loadAsync:()=>new Promise(r=>setTimeout(()=>r(late),70))},{timeoutMs:10,onFallback:s=>reasons.push(s)}),null);
await new Promise(r=>setTimeout(r,85));assert.equal(disposed,2,'Late optional asset must be discarded, not remounted');assert.equal(reasons.length,2);assert.equal(ROUNDS_STAFF_TIMEOUT_MS,6000);
assert.equal(await loadOptionalRoundsStaff({loadAsync:async()=>({scene:hero})},{timeoutMs:30}).then(v=>v.scene),hero);
const measure=(source,hz)=>{
 const dt=1/hz,root=clone(source);root.position.set(0,.08,0);root.rotation.set(0,.35,0);root.scale.setScalar(.94);const rig=createMotionRig(root);
 const groups=[[],[]],eye=[];root.traverse(o=>{if(!o.isSkinnedMesh)return;const p=o.geometry.attributes.position,i=o.geometry.attributes.skinIndex;if(o.material.name==='Shoe sole'){for(let j=0;j<p.count;j++){const n=o.skeleton.bones[i.getX(j)]?.name;groups[n==='Foot_L'?0:1].push({o,j})}}else if(o.material.name==='Eye whites'){for(let j=0;j<p.count;j++)eye.push({o,j})}});
 assert(groups.every(a=>a.length>=100)&&eye.length>=100);
 const v=new Vector3(),center=new Vector3(),anatomy=new Vector3();let minY=Infinity,maxGap=0,minFaceDot=1,maxPlantError=0,prior=[null,null],movingSamples=0;
 for(let i=0;i<Math.ceil(7.8*hz);i++){
  const t=i*dt,speed=t<1?t*.91:t<3.8?.91:t<4.8?(4.8-t)*.91:t<5.6?0:t<6.5?(t-5.6):t<7.2?.9:Math.max(0,(7.8-t)*1.5);
  const yaw=.35+(t<1.8?0:t<3.5?(t-1.8)*.36:.612)+(t>4.8&&t<5.6?(t-4.8)*1.20:t>=5.6?.96:0),previousYaw=root.rotation.y;
  root.rotation.set(0,yaw,0);root.position.x+=Math.sin(yaw)*speed*dt;root.position.z+=Math.cos(yaw)*speed*dt;
  updateMotionRig(rig,speed,dt,{groundY:.08,turnDelta:yaw-previousYaw,style:'staff'});
  root.updateMatrixWorld(true);for(const arr of groups){for(const item of arr)item.o.skeleton.update()}
  for(let j=0;j<2;j++){
   center.set(0,0,0);for(const {o,j:idx} of groups[j]){o.getVertexPosition(idx,v);v.applyMatrix4(o.matrixWorld);minY=Math.min(minY,v.y);center.add(v)}center.divideScalar(groups[j].length);
   if(prior[j]&&speed<.35&&t>.1)maxGap=Math.max(maxGap,prior[j].distanceTo(center));prior[j]=center.clone();
  }
  maxPlantError=Math.max(maxPlantError,rig.metrics.maxPlantError);
  if(speed>.45){anatomy.set(0,0,0);eye[0].o.skeleton.update();for(const {o,j} of eye){o.getVertexPosition(j,v);v.applyMatrix4(o.matrixWorld);anatomy.add(v)}anatomy.divideScalar(eye.length).sub(rig.bones.Head.getWorldPosition(v)).setY(0).normalize();minFaceDot=Math.min(minFaceDot,anatomy.dot(new Vector3(Math.sin(yaw),0,Math.cos(yaw))));movingSamples++}
 }
 assert(minY>.065,'Actual sole penetrates floor');assert(minFaceDot>.75,'Actual anatomical face not aligned');assert(maxPlantError<.03,'Planted gait contact drift');assert(movingSamples>50);return {hz,minY,maxGap,minFaceDot,maxPlantError,movingSamples};
};
const assetPath='public/models/rounds-staff.glb';
if(!fs.existsSync(assetPath)){if(process.argv.includes('--require-asset'))throw Error('New rounds asset required for release');console.log('Optional missing/malformed/timeout and guard tests passed; artist asset not present yet.');process.exit(0)}
const staff=(await loadGeometry(assetPath)).scene;const validation=validateRoundsStaff(staff,hero);assert(validation.ok,validation.reason);
const results=[];for(const hz of [30,60,120]){const old=measure(hero,hz),current=measure(staff,hz);assert(Math.abs(old.minY-current.minY)<.012,'New actual sole floor support differs from old rig');assert(current.maxGap<old.maxGap+.025,'New low-speed sole discontinuity');results.push({old,current})}
console.log(JSON.stringify({validation:validation.stats,actualDeformedSolesAndFace:results,missingMalformedTimeoutAndLateDisposal:'pass'},null,2));
