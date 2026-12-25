// Deterministic pose contract tests against the actual exported 13-joint GLB.
// These are CPU tests in the build environment, NOT a browser FPS benchmark.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { performance } from 'node:perf_hooks';
import { Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { createMotionRig,updateMotionRig } from './locomotion.js';
globalThis.self=globalThis;
globalThis.createImageBitmap??=async()=>({width:64,height:64,close(){}});
globalThis.ProgressEvent??=class ProgressEvent{};
const buf=fs.readFileSync(new URL('./public/models/playable-doctor.glb',import.meta.url));
const gltf=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
const required=['Root','Spine','Head',...['Hip','Knee','Foot','UpperArm','Forearm'].flatMap(t=>[t+'_L',t+'_R'])];
const names=new Set();gltf.scene.traverse(o=>{if(o.isBone)names.add(o.name)});assert.equal(names.size,13);for(const n of required)assert.ok(names.has(n),n);
let shoeMeshes=0,shoeVertices=0;
gltf.scene.traverse(o=>{
  if(!o.isSkinnedMesh||!['Leather shoes','Shoe sole'].includes(o.material.name))return;
  shoeMeshes++;
  const ii=o.geometry.attributes.skinIndex,ww=o.geometry.attributes.skinWeight;
  for(let j=0;j<ii.count;j++){
    shoeVertices++;
    for(let c=0;c<4;c++){
      const w=ww.getComponent(j,c),index=ii.getComponent(j,c);
      if(w>1e-5)assert.match(o.skeleton.bones[index].name,/^Foot_[LR]$/,'shoe skin must belong to independent foot');
    }
  }
});
assert.ok(shoeMeshes>=2&&shoeVertices>100);
function actor(scale=1,yaw=0) {const root=clone(gltf.scene);root.position.set(0,.08,0);root.rotation.y=yaw;root.scale.setScalar(scale);return {root,rig:createMotionRig(root)};}
// Derive facing from actual deformed geometry, not an assumed +Z vector or
// quaternion alone. Eye whites and sole extremity are original anatomical
// landmarks; a model exported backwards must fail this regression.
function anatomicalForward(a) {
  const center=new Vector3(),v=new Vector3();let count=0;
  a.root.traverse(o=>{
    if(!o.isSkinnedMesh||o.material.name!=='Eye whites')return;
    o.skeleton.update();const p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);o.applyBoneTransform(i,v);v.applyMatrix4(o.matrixWorld);center.add(v);count++;}
  });
  assert.ok(count>100,'Expected real eye geometry');
  return center.divideScalar(count).sub(a.rig.bones.Head.getWorldPosition(v)).setY(0).normalize();
}
function anatomicalToe(a) {
  const v=new Vector3(),result=new Vector3();let max=-Infinity;
  a.root.traverse(o=>{
    if(!o.isSkinnedMesh||o.material.name!=='Shoe sole')return;
    const p=o.geometry.attributes.position,skin=o.geometry.attributes.skinIndex;
    o.skeleton.update();
    for(let i=0;i<p.count;i++){
      if(o.skeleton.bones[skin.getX(i)]?.name!=='Foot_L')continue;
      v.fromBufferAttribute(p,i);if(v.z>max){max=v.z;result.copy(v);o.applyBoneTransform(i,result);result.applyMatrix4(o.matrixWorld);}
    }
  });
  assert.ok(max>.18,'Toe geometry should extend ahead of ankle');
  return result.sub(a.rig.bones.Foot_L.getWorldPosition(v)).setY(0).normalize();
}
function step(a,v,dt,yaw=a.root.rotation.y,{reduced=false,hint=v,translate=true,attentionYaw=0,style='default'}={}) {
  const previousYaw=a.root.rotation.y;
  a.root.rotation.y=yaw;
  if(translate){a.root.position.x+=Math.sin(yaw)*v*dt;a.root.position.z+=Math.cos(yaw)*v*dt;}
  const position=a.root.position.clone(),rotation=a.root.quaternion.clone(),scale=a.root.scale.clone();
  updateMotionRig(a.rig,hint,dt,{reduced,turnDelta:Math.atan2(Math.sin(yaw-previousYaw),Math.cos(yaw-previousYaw)),groundY:.08,attentionYaw,style});
  assert.ok(position.equals(a.root.position),'motion modified gameplay actor position');
  assert.ok(rotation.equals(a.root.quaternion),'motion modified gameplay actor orientation');
  assert.ok(scale.equals(a.root.scale),'motion modified gameplay actor scale');
  for(const name of required){
    const o=a.rig.bones[name],q=o.quaternion,p=o.position;
    assert.ok(Number.isFinite(q.lengthSq())&&Math.abs(q.lengthSq()-1)<1e-5,name+': finite unit rotation');
    assert.ok(Number.isFinite(p.x+p.y+p.z),name+': finite local translation');
  }
  assert.ok(a.rig.drop<=.16501,'pelvis displacement bounded');
}
function walkTest(label,delta,iScale=1,yaw=0) {
  const a=actor(iScale,yaw);let now=0,i=0,maxDrift=0,maxPen=0,contactFrames=0,unreach=0,steadyReleaseStart=null,cycles=0,phaseAdvance=0,previousPhase=null,steadyTime=0;
  let positivePitch=0,negativePitch=0,maxLockedAnchorChange=0;const prev=[null,null];
  while(now<8.7){
    const dt=delta(i++),v=now<.30?1.45*now/.30:now<7.70?1.45:now<7.97?1.45*(7.97-now)/.27:0;
    step(a,Math.max(0,v),dt,yaw);
    if(now>1.30&&now<7.5){
      if(steadyReleaseStart===null)steadyReleaseStart=a.rig.metrics.plantReleases;
      maxPen=Math.max(maxPen,a.rig.metrics.floorPenetration);maxDrift=Math.max(maxDrift,a.rig.metrics.maxPlantError);
      assert.equal(a.rig.mode,'walk','settled gait state');
      const ph=a.rig.phase;
      if(previousPhase!==null){const d=(ph-previousPhase+1)%1;if(ph<previousPhase)cycles++;phaseAdvance+=d;steadyTime+=dt;}
      previousPhase=ph;
      for(const leg of a.rig.legs){
        const d=leg.debug;
        if(d.planted&&d.reachable){
          contactFrames++;
          positivePitch=Math.max(positivePitch,d.pitch);negativePitch=Math.min(negativePitch,d.pitch);
          if(prev[leg.i]&&d.phase>=prev[leg.i].p){maxLockedAnchorChange=Math.max(maxLockedAnchorChange,leg.anchor.distanceTo(prev[leg.i].v));}
          prev[leg.i]={p:d.phase,v:leg.anchor.clone()};
        } else {if(d.planted&&!d.reachable)unreach++;prev[leg.i]=null;}
      }
    }
    now+=dt;
  }
  const cadence=2*phaseAdvance/steadyTime*60;
  assert.ok(contactFrames>100);
  assert.ok(maxDrift<.03,label+': planted foot contact drift '+maxDrift);
  assert.ok(maxPen<.015,label+': floor penetration '+maxPen);
  assert.ok(maxLockedAnchorChange<.001,label+': locked world anchor moved '+maxLockedAnchorChange);
  assert.equal(unreach,0,label+': unreachable steady foot contacts');
  assert.ok(a.rig.metrics.plantReleases-(steadyReleaseStart??0)<5,label+': unexpected steady releases');
  assert.ok(cadence>=95&&cadence<=140,label+': cadence design band '+cadence);
  assert.ok(positivePitch>.10&&negativePitch<-.06,label+': independent ankle heel/toe rotation exercised');
  assert.equal(a.rig.mode,'idle');assert.ok(a.rig.motion<.015);
  return {label,cadence:Number(cadence.toFixed(1)),plantContactFrames:contactFrames,maxPlantErrorM:maxDrift,maxFloorPenetrationM:maxPen,lockedAnchorMovementM:maxLockedAnchorChange,cycles,steadyReachFailures:unreach};
}
const results=[
  walkTest('60 Hz straight',()=>1/60),
  walkTest('30 Hz straight',()=>1/30),
  walkTest('variable dt rotated NPC .965 scale',i=>[1/60,1/45,1/30,1/72][i%4],.965,Math.PI)
];
const turn=actor();let maxTurnPen=0,maxTurnError=0;
for(let i=0;i<360;i++){
 const yaw=i<90?0:i<115?(i-90)/25*Math.PI/2:i<180?Math.PI/2:i<205?Math.PI/2+(i-180)/25*Math.PI:2*Math.PI*3/4;
 const speed=i<20?1.4*i/20:i<290?1.4:0,dt=i%5===0?1/30:1/60;
 step(turn,speed,dt,yaw);
 maxTurnPen=Math.max(maxTurnPen,turn.rig.metrics.floorPenetration);maxTurnError=Math.max(maxTurnError,turn.rig.metrics.maxPlantError);
}
assert.ok(maxTurnPen<.015);assert.ok(maxTurnError<.03);assert.ok(turn.rig.metrics.plantReleases>0,'tight turn releases unsafe old world-locked anchors');
assert.equal(turn.rig.mode,'idle');
// Collision stop: hint can claim brisk movement but capsule does not advance.
for(let i=0;i<55;i++)step(turn,0,1/60,turn.root.rotation.y,{hint:1.8,translate:false});
assert.equal(turn.rig.mode,'idle');assert.equal(turn.rig.phase,0);
assert.ok(turn.rig.speed<.02);
// Stationary pivots deliberately drive 18-degree/s (below old per-frame
// threshold), then 90/180-degree turns; ensure one support stays fixed.
function pivotTest(label,angle,seconds,dt){
 const a=actor(.965,.31);let frames=0,steps=0,drift=0,pen=0,move=0,maxIdleGap=0;
 step(a,0,dt,.31,{translate:false});
 let prior=a.rig.legs.map(l=>({locked:l.locked,anchor:l.anchor.clone()}));
 let priorSwing=-1;
 for(let t=0;t<seconds+1.10;t+=dt){
   const yaw=.31+angle*Math.min(1,(t+dt)/seconds);
   step(a,0,dt,yaw,{translate:false});
   const rig=a.rig;
   pen=Math.max(pen,rig.metrics.floorPenetration);drift=Math.max(drift,rig.metrics.maxPlantError);
   if(rig.settleLeg>=0&&rig.settleLeg!==priorSwing)steps++;
   priorSwing=rig.settleLeg;
   assert.ok(rig.legs.some(l=>l.locked&&l.stance),label+': no grounded support');
   for(const l of rig.legs){
     if(l.locked&&prior[l.i].locked)move=Math.max(move,l.anchor.distanceTo(prior[l.i].anchor));
     if(rig.mode==='idle'&&t>seconds)maxIdleGap=Math.max(maxIdleGap,l.anchor.distanceTo(l.neutral));
   }
   prior=rig.legs.map(l=>({locked:l.locked,anchor:l.anchor.clone()}));frames++;
 }
 assert.equal(a.rig.mode,'idle');assert.ok(steps>=1,label+': turn never stepped');
 assert.ok(move<.0001,label+': planted anchor moved '+move);
 assert.ok(drift<.03,label+': contact error '+drift);
 assert.ok(pen<.015,label+': floor penetration '+pen);
 assert.ok(maxIdleGap<.05,label+': foot far from stable stance');
 return {label,frames,steps,maxLockedAnchorMovementM:move,maxPlantErrorM:drift,maxFloorPenetrationM:pen,maxIdleGapM:maxIdleGap};
}
const pivots=[pivotTest('60 Hz slow 18 degrees/s',Math.PI/2,5,1/60),pivotTest('30 Hz moderate 90 degrees',Math.PI/2,.80,1/30),pivotTest('60 Hz abrupt 180 degrees',Math.PI,.40,1/60)];
// Interrupted walk: retain at least one fixed support during settling. In
// particular a collision stop must not continuously drag both shoe anchors.
const stopped=actor();
for(let i=0;i<155;i++)step(stopped,1.45,1/60);
let stopSteps=0,lastSwing=-1,stopDrift=0,stopPen=0,stopMove=0;
let stopPrior=stopped.rig.legs.map(l=>({locked:l.locked,anchor:l.anchor.clone()}));
for(let i=0;i<65;i++){
 step(stopped,0,1/60,0,{hint:1.45,translate:false});
 const rig=stopped.rig;
 assert.ok(rig.legs.some(l=>l.locked&&l.stance));
 if(rig.settleLeg>=0&&rig.settleLeg!==lastSwing)stopSteps++;
 lastSwing=rig.settleLeg;stopDrift=Math.max(stopDrift,rig.metrics.maxPlantError);stopPen=Math.max(stopPen,rig.metrics.floorPenetration);
 for(const l of rig.legs)if(l.locked&&stopPrior[l.i].locked)stopMove=Math.max(stopMove,l.anchor.distanceTo(stopPrior[l.i].anchor));
 stopPrior=rig.legs.map(l=>({locked:l.locked,anchor:l.anchor.clone()}));
}
assert.equal(stopped.rig.mode,'idle');assert.ok(stopSteps>=1&&stopSteps<=3);
assert.ok(stopMove<.0001&&stopDrift<.03&&stopPen<.015);
const stopMetrics={steps:stopSteps,maxLockedAnchorMovementM:stopMove,maxPlantErrorM:stopDrift,maxFloorPenetrationM:stopPen};
// Reversal/turn in place while actor heading changes, no actor translation.
for(let i=0;i<24;i++)step(turn,0,1/60,turn.root.rotation.y+Math.PI/24,{translate:false});
for(let i=0;i<60;i++)step(turn,0,1/60,turn.root.rotation.y,{translate:false});
assert.equal(turn.rig.mode,'idle');
turn.root.position.set(3,.08,-8);step(turn,0,1/60,0,{translate:false});
assert.equal(turn.rig.mode,'idle','teleport/reset clears old contacts');
// Reduced motion honors the user's choice; actor can still move/turn.
for(let i=0;i<35;i++)step(turn,1.45,1/60,Math.PI*.25,{reduced:true});
assert.equal(turn.rig.mode,'reduced');assert.equal(turn.rig.phase,0);
for(const name of required)assert.ok(turn.rig.bones[name].quaternion.angleTo(turn.rig.rest[name])<.0001);
step(turn,0,1/60,0,{translate:false});assert.notEqual(turn.rig.mode,'reduced');
// Optional bounded actor-relative attention and staff posture are additive.
const attentive=actor();
for(let i=0;i<60;i++)step(attentive,0,1/60,0,{translate:false,attentionYaw:9,style:'staff'});
assert.ok(attentive.rig.attention>.45&&attentive.rig.attention<=.48);
assert.ok(attentive.rig.staffStyle>.95);
assert.equal(attentive.rig.mode,'idle');
for(let i=0;i<45;i++)step(attentive,0,1/60,0,{translate:false,reduced:true,attentionYaw:9,style:'staff'});
for(const name of required)assert.ok(attentive.rig.bones[name].quaternion.angleTo(attentive.rig.rest[name])<.0001);
// A settled world-space walk must physically face where it translates.
// Includes all cardinal headings, scaled NPC, reduced mode, and reset. This
// covers rig/asset convention; main and NPC controller regressions separately
// cover *transient* reversal or side-slide before the heading has caught up.
const facingTests=[];
for(const [yaw,scale] of [[0,1],[Math.PI/2,1],[Math.PI,1],[-Math.PI/2,.965]]) {
 const a=actor(scale,yaw),f=new Vector3(Math.sin(yaw),0,Math.cos(yaw));let minFace=1,minToe=1;
 for(let i=0;i<120;i++){
   const old=a.root.position.clone();step(a,1.45,1/60,yaw);
   if(i>30){const direction=a.root.position.clone().sub(old).setY(0).normalize();minFace=Math.min(minFace,anatomicalForward(a).dot(direction));minToe=Math.min(minToe,anatomicalToe(a).dot(direction));}
 }
 assert.ok(minFace>.97&&minToe>.9,'Skinned model/feet face away from travel');
 // Reduced pose and teleport/reset should keep anatomical facing intact.
 step(a,1.45,1/60,yaw,{reduced:true});
 assert.ok(anatomicalForward(a).dot(f)>.99&&anatomicalToe(a).dot(f)>.99);
 a.root.position.set(12,.08,-7);step(a,0,1/60,yaw,{translate:false});
 assert.ok(anatomicalForward(a).dot(f)>.98);
 facingTests.push({yaw,scale,minFaceTravelDot:minFace,minToeTravelDot:minToe});
}
// Slow staff walk: contact order and *direction through time* (not just
// facing), using actual skeleton's ankle, hip and knee plus sole probes.
const temporalStaff=[];
for(const speed of [.55,.91,1.13]){
 const a=actor(speed===.91?.935:.965,0);let prev=null,stanceN=0,swingN=0,swingBack=0,stanceForward=0,heelFirst=0,toeLast=0,kneeForwardMin=Infinity,maxGap=0,flatGap=0,maxSoleGap=0;
 const sole=[];a.root.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='Shoe sole'){const p=o.geometry.attributes.position,skin=o.geometry.attributes.skinIndex;for(let i=0;i<p.count;i++)if(o.skeleton.bones[skin.getX(i)]?.name==='Foot_L')sole.push({o,p,i});}});
 assert.ok(sole.length>100,'Expected actual sole geometry');
 for(let i=0;i<480;i++){
   step(a,speed,1/60,0,{style:'staff'});
   const l=a.rig.legs[0],p=l.debug.phase,z=l.debug.ankle.z-a.root.position.z,flat=l.flat.z-a.root.position.z;
   const solePositions=sole.map(({o,p,i})=>{o.skeleton.update();const v=new Vector3().fromBufferAttribute(p,i);o.applyBoneTransform(i,v);return v.applyMatrix4(o.matrixWorld).sub(a.root.position);});
   const vec=new Vector3(),knee=l.knee.getWorldPosition(vec).z,hip=l.hip.getWorldPosition(vec).z,ankle=l.foot.getWorldPosition(vec).z;
   if(i>110&&prev){
     const samePhase=p>=prev.p;
     if(l.stance&&prev.stance&&samePhase){stanceN++;if(flat-prev.flat>1e-5)stanceForward++;if(p<.09&&l.debug.heelY<l.debug.toeY)heelFirst++;if(p>.43&&l.debug.toeY<l.debug.heelY)toeLast++;}
     if(!l.stance&&!prev.stance&&samePhase){swingN++;if(flat-prev.flat<-.00001)swingBack++;}
     if(l.stance!==prev.stance||!samePhase){maxGap=Math.max(maxGap,Math.abs(z-prev.z));flatGap=Math.max(flatGap,Math.abs(flat-prev.flat));
       for(let j=0;j<solePositions.length;j++)maxSoleGap=Math.max(maxSoleGap,solePositions[j].distanceTo(prev.solePositions[j]));
     }
     kneeForwardMin=Math.min(kneeForwardMin,knee-(hip+ankle)/2);
   }
   prev={p,z,flat,solePositions,stance:l.stance};
 }
 assert.ok(stanceN>100&&swingN>100&&heelFirst>5&&toeLast>5);
 assert.equal(swingBack,0,'Reverse swing');assert.equal(stanceForward,0,'Wrong support progression');
 assert.ok(kneeForwardMin>.035,'Knees bent behind anatomical forward');
 assert.ok(maxGap<.026&&maxSoleGap<.038,'Ankle/sole phase transition jump '+maxGap+' / '+maxSoleGap+' @ '+speed);
 temporalStaff.push({speed,stanceN,swingN,swingBack,stanceForward,heelFirst,toeLast,kneeForwardMin,maxPhaseTransitionAnkleDeltaM:maxGap,maxFlatPhaseJumpM:flatGap,maxSkinnedSolePhaseJumpM:maxSoleGap});
}
// Independent QA caught startup-only toe-off discontinuity. Exercise ramps
// at three frame rates, both actual skin-bound sole centroids, and joints.
// The 4 m/s + 1cm tolerance is an engineering continuity gate, not a norm.
const rampStaff=[];
for(const speed of [.35,.55,.91])for(const hz of [30,60,120]){
 const a=actor(),dt=1/hz,groups=[[],[]],centers=[new Vector3(),new Vector3()];let maxAnkle=0,maxSole=0,prev=null,minY=Infinity;
 a.root.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='Shoe sole'){const p=o.geometry.attributes.position,si=o.geometry.attributes.skinIndex;for(let i=0;i<p.count;i++){const l=o.skeleton.bones[si.getX(i)]?.name;if(l==='Foot_L'||l==='Foot_R')groups[l==='Foot_L'?0:1].push({o,p,i});}}});
 for(let t=0;t<9;t+=dt){
   const v=t<.6?speed*t/.6:t<6.5?speed:t<6.9?speed*(6.9-t)/.4:0;
   step(a,v,dt,0,{style:'staff'});
   const now=groups.map((vertices,j)=>{centers[j].set(0,0,0);vertices[0].o.skeleton.update();const temp=new Vector3();for(const {o,p,i} of vertices){temp.fromBufferAttribute(p,i);o.applyBoneTransform(i,temp);temp.applyMatrix4(o.matrixWorld);centers[j].add(temp);minY=Math.min(minY,temp.y);}return {centroid:centers[j].clone().divideScalar(vertices.length),ankle:a.rig.legs[j].foot.getWorldPosition(new Vector3())};});
   if(prev)for(let j=0;j<2;j++){maxAnkle=Math.max(maxAnkle,now[j].ankle.distanceTo(prev[j].ankle));maxSole=Math.max(maxSole,now[j].centroid.distanceTo(prev[j].centroid));}
   prev=now;
 }
 assert.ok(maxAnkle<4*dt+.01&&maxSole<4*dt+.01,'Ramp discontinuity '+speed+' @ '+hz);
 assert.ok(minY>.065,'Ramp sole penetration');
 rampStaff.push({speed,hz,maxAnkle,maxSole,minY});
}
// CPU-only timing. Report measured build environment numbers, no brittle FPS assertion.
const actors=[actor(),actor(.965),actor(.935),actor(.985),actor(.97)];
for(let i=0;i<100;i++){for(const a of actors){a.root.position.z+=1.45/60;updateMotionRig(a.rig,1.45,1/60);}}
const durations=[];
for(let i=0;i<240;i++){
 const start=performance.now();for(const a of actors){a.root.position.z+=1.45/60;updateMotionRig(a.rig,1.45,1/60);}durations.push(performance.now()-start);
}
durations.sort((a,b)=>a-b);
console.log('Motion contract passed: 13 real joints, independent foot shoe weights',shoeVertices,'vertices');
console.log(JSON.stringify({walkResults:results,turns:{maxFloorPenetrationM:maxTurnPen,maxPlantErrorM:maxTurnError,safetyReleaseFrames:turn.rig.metrics.plantReleases},pivots,stopMetrics,facingTests,temporalStaff,rampStaff,collisionStop:'pass',turnInPlace:'pass',teleportReset:'pass',reducedMotion:'pass',cpuOnlyFiveActorsMs:{median:Number(durations[Math.floor(durations.length*.5)].toFixed(3)),p95:Number(durations[Math.floor(durations.length*.95)].toFixed(3))}},null,2));
