/** Independent skinned anatomy vs measured world displacement regression.
 * Usage: node anatomy-regression.mjs [absolute candidate dir] [--invert-visual]
 * Test actual geometry, not the actor's declared forward vector or gait debug data.
 */
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const root=path.resolve(process.argv.slice(2).find(a=>a.startsWith('/'))||'../rounds-phase-a2-candidate');
const M=p=>import(pathToFileURL(path.join(root,p)).href);
const T=await M('node_modules/three/build/three.module.js');
const {Vector3}=T;
const {GLTFLoader}=await M('node_modules/three/examples/jsm/loaders/GLTFLoader.js');
const {clone}=await M('node_modules/three/examples/jsm/utils/SkeletonUtils.js');
const {createMotionRig,updateMotionRig}=await M('locomotion.js');
const {stepPlanarVelocity,stepFacingMotion}=await M('player-motion.js');
const {resolvedForward,headingYaw}=stepFacingMotion?await M('facing.js'):{};
const {createNpcBehavior,advanceNpc,STAFF_ROLES}=await M('npc-behavior.js');
const RAPIER=(await M('node_modules/@dimforge/rapier3d-compat/rapier.mjs')).default;
globalThis.self=globalThis;globalThis.createImageBitmap??=async()=>({width:64,height:64,close(){}});
globalThis.ProgressEvent??=class ProgressEvent{};
const asset=fs.readFileSync(path.join(root,'public/models/doctor.glb'));
const gltf=await new GLTFLoader().parseAsync(asset.buffer.slice(asset.byteOffset,asset.byteOffset+asset.byteLength),'');
const source=fs.readFileSync(path.join(root,'main.js'),'utf8');
const rotate=source.match(/let face=Math\.atan2\(delta\.x,delta\.z\);if\(delta\.length\(\)>.002\)\{([^}]+)\}/);
if(!rotate&&!stepFacingMotion)throw Error('Production facing logic changed; reconnect this test to runtime facing helper, do not silently simulate a different implementation');
const faceMove=rotate?new Function('doctor','delta','dt','reduced','let face=Math.atan2(delta.x,delta.z);if(delta.length()>.002){'+rotate[1]+'}'):null;
function actor(scale=1){const a=clone(gltf.scene);a.scale.setScalar(scale);a.position.y=.08;return {root:a,rig:createMotionRig(a)};}
const mean=(mesh,filter=()=>true)=>{const v=new Vector3(),sum=new Vector3();let n=0;mesh.skeleton.update();for(let i=0;i<mesh.geometry.attributes.position.count;i++){if(!filter(i))continue;mesh.getVertexPosition(i,v);mesh.localToWorld(v);sum.add(v);n++;}assert(n>0);return sum.divideScalar(n);};
const flatten=v=>v.setY(0).normalize();
function anatomy(a){
 const eyes=[],soles=[];a.root.updateMatrixWorld(true);
 a.root.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='Eye whites')eyes.push(o);if(o.isSkinnedMesh&&o.material.name==='Shoe sole')soles.push(o);});
 assert(eyes.length===1&&soles.length===1,'anatomical material markers missing; update fixture against audited new asset');
 const head=a.rig.bones.Head.getWorldPosition(new Vector3()),eye=mean(eyes[0]).sub(head);
 const shoe=soles[0],index=shoe.geometry.attributes.skinIndex,weights=shoe.geometry.attributes.skinWeight;
 const toes=['L','R'].map(s=>{const bone=a.rig.bones['Foot_'+s],q=bone.getWorldPosition(new Vector3());const center=mean(shoe,i=>{for(let c=0;c<4;c++)if(weights.getComponent(i,c)>.99&&shoe.skeleton.bones[index.getComponent(i,c)].name==='Foot_'+s)return true;return false});return center.sub(q)});
 return {face:flatten(eye),toes:toes.map(flatten)};
}
const bind=anatomy(actor());console.log('Bind anatomical directions',bind.face.toArray(),bind.toes.map(v=>v.toArray()));
assert(bind.toes.every(v=>v.dot(bind.face)>.85),'GLB anatomical foot and face disagree');
const invert=process.argv.includes('--invert-visual'),invertRounds=process.argv.includes('--invert-rounds-visual');
function measure(a,delta){
 const invertThis=invert||(invertRounds&&a.role==='rounds');
 if(invertThis){a.root.rotation.y+=Math.PI;a.root.updateMatrixWorld(true);}
 const d=anatomy(a),v=flatten(delta.clone()),values={face:d.face.dot(v),feet:d.toes.map(q=>q.dot(v))};
 if(invertThis){a.root.rotation.y-=Math.PI;a.root.updateMatrixWorld(true);}
 return values;
}
const report=[];
function record(label,frames){assert(frames.length>15,'insufficient actual moving samples '+label);const quantile=(xs,q)=>[...xs].sort((a,b)=>a-b)[Math.floor((xs.length-1)*q)];const bad=frames.filter(x=>x.face<0).length;let run=0,maxBad=0,priorTime=-Infinity;for(const f of frames){if(f.t-priorTime>f.dt*1.5)run=0;run=f.face<0?run+f.dt:0;maxBad=Math.max(maxBad,run);priorTime=f.t}let p10=quantile(frames.map(f=>f.face),.1),toeMedian=quantile(frames.map(f=>Math.max(...f.feet)),.5);const pass=p10>=.75&&bad/frames.length<.04&&maxBad<.20&&toeMedian>=.7;report.push({label,samples:frames.length,p10Face:p10,negativeSamples:bad,negativeFraction:bad/frames.length,maxBackwardRunS:maxBad,toeMedian,pass});}
for(const [label,heading] of [['north',Math.PI],['south',0],['east',Math.PI/2],['west',-Math.PI/2]]){
 const a=actor();a.root.rotation.y=Math.PI;let frames=[],velocity=new Vector3();const dt=1/60;
 for(let i=0;i<180;i++){
  let former=a.root.position.clone(),v=new Vector3(Math.sin(heading),0,Math.cos(heading)).multiplyScalar(1.45*dt);
  if(stepFacingMotion){stepFacingMotion(a.root,velocity,v.clone().multiplyScalar(1/dt),dt,false);v.copy(velocity).multiplyScalar(dt);}a.root.position.add(v);if(faceMove)faceMove(a.root,v,dt,false);updateMotionRig(a.rig,v.length()/dt,dt);if(i%3===0&&i>30&&v.length()/dt>.15)frames.push({...measure(a,a.root.position.clone().sub(former)),dt:dt*3,t:i*dt});
 }
 record('player '+label,frames);
}
// Direction changes include the real acceleration/braking helper and all
// transient samples at actual effective motion speeds, not only steady walking.
for(const [name,angle] of [['right angle',Math.PI/2],['reverse',0]])for(const hz of [10,30,60]){
 const a=actor();a.root.rotation.y=Math.PI;const v=new Vector3();let frames=[],dt=1/hz;
 for(let i=0;i<5*hz;i++){
  let hd=i<2*hz?Math.PI:angle;const desired=new Vector3(Math.sin(hd),0,Math.cos(hd)).multiplyScalar(1.45);
  if(stepFacingMotion)stepFacingMotion(a.root,v,desired,dt,false);else stepPlanarVelocity(v,desired,dt);let prev=a.root.position.clone();a.root.position.addScaledVector(v,dt);let delta=a.root.position.clone().sub(prev);
  if(faceMove)faceMove(a.root,delta,dt,false);updateMotionRig(a.rig,v.length(),dt);
  if(delta.length()/dt>.15)frames.push({...measure(a,delta),dt,t:i*dt});
 }
 record('player '+name+' '+hz+'Hz',frames);
}
// Actual NPC steering and real shared Rapier KCC, matching production geometry.
await RAPIER.init();
const {interiorPhysicsBoxes,retiredPhysicsBoxes}=await M('interior-layout.js');
const DIRECTORY=fs.existsSync(path.join(root,'campus-map.js'))?(await M('campus-map.js')).DIRECTORY:undefined;
let world,controller,playerBody,playerCollider,doorCollider,pos={x:0,y:.08,z:9.8},npcs=[];
const setup=source.slice(source.indexOf('function collider('),source.indexOf('function move(desired'));
// Match actual setupPeople ordering: the *same already-rotated player*
// is cloned, not a neutral GLB actor. Three quaternion→Euler decomposition
// can represent pi yaw as simultaneous pi X/Z; assigning only .y is unsafe.
const doctor=gltf.scene;doctor.position.set(0,.08,9.8);
const doctorPose=source.match(/doctor\.position\.copy\(pos\);([^;]+);(?:rig=rigParts\(doctor\))/);
if(!doctorPose)throw Error('Runtime player setup changed; update independent fixture explicitly');
eval(doctorPose[1]);createMotionRig(doctor);
// Indoor staff should visibly face their actual counter/worktop, not merely
// have a declared yaw of zero. Parse exact authoring initialization and use
// model geometry + physical desk coordinates independently.
for(const [name,variable,deskX,deskZ] of [['reception','npc',-5.4,-5.45],['nurse','npc2',9.8,-6.73]]){
 const item=source.match(new RegExp('let '+variable+'=clone\\(doctor\\);([^\\n]+)'));
 if(!item)throw Error('Runtime desk spawn changed: '+variable);
 const posExpr=item[1].match(new RegExp(variable+'\\.position\\.set\\(([^)]+)\\)'));
 const rotExpr=item[1].match(new RegExp(variable+'\\.rotation\\.(?:set\\([^;]+|y=[^;]+)'));
 if(!posExpr||!rotExpr)throw Error('Runtime desk pose changed: '+variable);
 const staff=clone(doctor);staff.position.set(...posExpr[1].split(',').map(Number));
 const statement=rotExpr[0].replace(variable+'.rotation','staff.rotation');
 eval(statement);
 const a={root:staff,rig:createMotionRig(staff)};
 if(process.argv.includes('--normalize-clone'))staff.rotation.set(0,0,0);
 if(invert)staff.rotation.y+=Math.PI;
 updateMotionRig(a.rig,0,1/60,{style:'staff'});
 const h=anatomy(a),target=new Vector3(deskX-staff.position.x,0,deskZ-staff.position.z).normalize(),dot=h.face.dot(target);
 report.push({label:'desk '+name,samples:1,faceToPhysicalWorktop:dot,pass:dot>.8});
}
// Execute the production outdoor actor construction (not a neutral substitute
// clone). In B2 the optional GLB must be the actual validated model, not the
// fallback. The only stubs are a local scene and a harmless shadow geometry.
if(fs.existsSync(path.join(root,'rounds-staff.js'))){
 const {validateRoundsStaff,disposeUnusedRounds}=await M('rounds-staff.js');
 const bytes=fs.readFileSync(path.join(root,'public/models/rounds-staff.glb'));
 const roundsAsset=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const heroNeutral=await new GLTFLoader().parseAsync(asset.buffer.slice(asset.byteOffset,asset.byteOffset+asset.byteLength),'');
 const valid=validateRoundsStaff(roundsAsset.scene,heroNeutral.scene);assert(valid.ok,'actual new rounds asset failed runtime validation: '+valid.reason);
 let roundsCandidate=roundsAsset.scene;
 const scene=new T.Scene(),contactShadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial()),rigParts=createMotionRig;
 const from=source.indexOf('function addOutdoorStaff('),to=source.indexOf('installPlayerVisibility(doctor);',from);
 assert(from>=0&&to>from,'Runtime NPC initialization changed; reconnect fixture to actual construction');
 const outdoor=source.slice(from,to);
 assert(outdoor.includes("addOutdoorStaff('rounds'")&&outdoor.includes("addOutdoorStaff('consultant'"),'Missing actual role construction');
 eval(outdoor);
 assert(npcs.length===2,'expected exactly two outdoor roles');
 for(const n of npcs){
  const role=n.behavior.role,staff=n.rig.root,expected=role==='rounds'?'rounds-staff':'legacy-doctor';
  assert.equal(n.modelVariant,expected,'model variant must not silently fall back');
  const names=new Set();staff.traverse(o=>{if(o.isSkinnedMesh)names.add(o.material.name);});
  assert.equal(names.has('Rounds navy clinic cotton'),role==='rounds','verify actual distinctive skinned jacket, not variant label alone');
  assert.equal(names.has('White lab cotton'),role!=='rounds','verify retained actual consultant');
  assert(Math.abs(staff.scale.x-(role==='rounds'?.94:.98))<1e-6,'actual production actor scale changed');
  if(process.argv.includes('--normalize-clone'))staff.rotation.set(0,n.behavior.yaw,0);
  n.a={root:staff,rig:n.rig,role};n.frames=[];
  console.log('Runtime model',role,n.modelVariant,staff.rotation.toArray(),anatomy(n.a).face.toArray());
 }
}else{
const buildStaff=source.match(/const staff=clone\(doctor\);staff\.scale\.multiplyScalar\(scale\);/);
const orientStaff=source.match(/staff\.position\.set\(behavior\.x,\.08,behavior\.z\);([^;]+);scene\.add\(staff\);/);
if(!buildStaff||!orientStaff)throw Error('Runtime NPC initialization changed; update independent fixture explicitly');
const normalize=process.argv.includes('--normalize-clone');
for(const role of Object.keys(STAFF_ROLES)){
 const behavior=createNpcBehavior(role),scale=role==='rounds'?.94:.98;
 const staff=eval(buildStaff[0]+'staff');
 staff.position.set(behavior.x,.08,behavior.z);eval(orientStaff[1]);
 if(normalize)staff.rotation.set(0,behavior.yaw,0);
 const a={root:staff,rig:createMotionRig(staff)};
 console.log('Runtime clone',role,staff.rotation.toArray(),anatomy(a).face.toArray());
 npcs.push({outdoor:true,behavior,rig:a.rig,a,frames:[]});
}
}
eval(setup+'\nsetupPhysics(); setupNpcPhysics();');const moveNpc=eval(setup+'\nmoveNpc');
const dt=1/60;
for(let i=0;i<180*60;i++){
 world.step();for(const n of npcs){const a=n.a,p=a.root.position,prior=p.clone(),priorYaw=a.root.rotation.y;
 const r=advanceNpc(a.root,n.behavior,dt,{visitor:pos,move:(dx,dz)=>moveNpc(n,dx,dz)});
 updateMotionRig(a.rig,r.speed,dt,{style:'staff',attentionYaw:r.attentionYaw,turnDelta:a.root.rotation.y-priorYaw});
 const delta=p.clone().sub(prior);if(i%3===0&&delta.length()/dt>.35)n.frames.push({...measure(a,delta),dt:dt*3,t:i*dt});
 }
}
for(const n of npcs)record('staff '+n.behavior.role,n.frames);
console.log(JSON.stringify({root,invertVisual:invert,invertRoundsVisual:invertRounds,report},null,2));
if(report.some(r=>!r.pass))process.exitCode=1;
