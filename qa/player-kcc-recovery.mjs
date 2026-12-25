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
const {Vector3}=await M('node_modules/three/build/three.module.js');
const {GLTFLoader}=await M('node_modules/three/examples/jsm/loaders/GLTFLoader.js');
const {clone}=await M('node_modules/three/examples/jsm/utils/SkeletonUtils.js');
const {createMotionRig,updateMotionRig:oldMotion}=await M('locomotion.js');
const {makeActor,actualAnatomy,updatePose:updateMotionRig}=await M('qa/actual-player-fixture.mjs');
const {stepPlanarVelocity,stepFacingMotion}=await M('player-motion.js');
const facing=stepFacingMotion?await M('facing.js'):{};
const {headingYaw,turnTowards,resolvedForward}=facing;
const {createNpcBehavior,advanceNpc,STAFF_ROLES}=await M('npc-behavior.js');
const RAPIER=(await M('node_modules/@dimforge/rapier3d-compat/rapier.mjs')).default;
globalThis.self=globalThis;globalThis.createImageBitmap??=async()=>({width:64,height:64,close(){}});
globalThis.ProgressEvent??=class ProgressEvent{};
const asset=fs.readFileSync(path.join(root,fs.existsSync(path.join(root,'playable-doctor.js'))?'public/models/playable-doctor.glb':'public/models/doctor.glb'));
const gltf=await new GLTFLoader().parseAsync(asset.buffer.slice(asset.byteOffset,asset.byteOffset+asset.byteLength),'');
const source=fs.readFileSync(path.join(root,'main.js'),'utf8');
const rotate=source.match(/let face=Math\.atan2\(delta\.x,delta\.z\);if\(delta\.length\(\)>.002\)\{([^}]+)\}/);
if(!rotate&&!stepFacingMotion)throw Error('Production facing logic changed; reconnect test to runtime helper');
const faceMove=rotate?new Function('doctor','delta','dt','reduced','let face=Math.atan2(delta.x,delta.z);if(delta.length()>.002){'+rotate[1]+'}'):null;
function actor(scale=1){return makeActor(scale);}
const mean=(mesh,filter=()=>true)=>{const v=new Vector3(),sum=new Vector3();let n=0;mesh.skeleton.update();for(let i=0;i<mesh.geometry.attributes.position.count;i++){if(!filter(i))continue;mesh.getVertexPosition(i,v);mesh.localToWorld(v);sum.add(v);n++;}assert(n>0);return sum.divideScalar(n);};
const flatten=v=>v.setY(0).normalize();
function anatomy(a){
 if(a.rig.kind==='rocketbox')return actualAnatomy(a);
 const eyes=[],soles=[];a.root.updateMatrixWorld(true);
 a.root.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='Eye whites')eyes.push(o);if(o.isSkinnedMesh&&o.material.name==='Shoe sole')soles.push(o);});
 assert(eyes.length===1&&soles.length===1,'anatomical material markers missing; update fixture against audited new asset');
 const head=a.rig.bones.Head.getWorldPosition(new Vector3()),eye=mean(eyes[0]).sub(head);
 const shoe=soles[0],index=shoe.geometry.attributes.skinIndex,weights=shoe.geometry.attributes.skinWeight;
 const toes=['L','R'].map(s=>{const bone=a.rig.bones['Foot_'+s],q=bone.getWorldPosition(new Vector3());const center=mean(shoe,i=>{for(let c=0;c<4;c++)if(weights.getComponent(i,c)>.99&&shoe.skeleton.bones[index.getComponent(i,c)].name==='Foot_'+s)return true;return false});return center.sub(q)});
 return {face:flatten(eye),toes:toes.map(flatten)};
}

await RAPIER.init();
const {interiorPhysicsBoxes,retiredPhysicsBoxes}=await M('interior-layout.js');
const DIRECTORY=fs.existsSync(path.join(root,'campus-map.js'))?(await M('campus-map.js')).DIRECTORY:undefined;
let world,controller,playerBody,playerCollider,doorCollider,pos=new Vector3(0,.08,9.8),npcs=[];
const setup=source.slice(source.indexOf('function collider('),source.indexOf('function move(desired'));
const trace=[];
for(const scenario of ['abrupt-reverse','collision-deflection','collision-recovery']){
 const a=actor();let dt=1/60;const velocity=new Vector3();pos=scenario==='abrupt-reverse'?new Vector3(0,.08,9.8):new Vector3(2.5,.08,9.3);
 eval(setup+'\nsetupPhysics();');a.root.position.set(pos.x,.08,pos.z);a.root.rotation.y=Math.PI;const doctor=a.root,reduced=false;
 const move=eval(source.slice(source.indexOf('function move(desired'),source.indexOf('function transition'))+'\nmove');
 for(let i=0;i<300;i++){
 const p=playerBody.translation(),before=a.root.position.clone();const hd=scenario==='abrupt-reverse'?(i<120?Math.PI:0):scenario==='collision-recovery'&&i>=120?-Math.PI/2:Math.PI/4;
 const desired=new Vector3(Math.sin(hd),0,Math.cos(hd)).multiplyScalar(1.45);
 let mode;
 if(stepFacingMotion)mode=stepFacingMotion(a.root,velocity,desired,dt,false);
 else stepPlanarVelocity(velocity,desired,dt);
 if(velocity.length()>.02)move(velocity,dt);else world.step();
 const next=playerBody.translation();a.root.position.set(next.x,.08,next.z);const delta=a.root.position.clone().sub(before);if(faceMove)faceMove(a.root,delta,dt,false);
 const speed=delta.length()/dt;updateMotionRig(a.rig,speed,dt);
 const f=anatomy(a).face,cos=speed>1e-3?f.dot(delta.clone().normalize()):null;
 trace.push({t:i*dt,actor:'player',scenario,position:a.root.position.toArray(),forward:f.toArray(),mode:speed>=.01?'walk':mode==='pivot'?'turn':'idle',speed,cos});
 }
}
const out=process.argv[3];if(out&&!out.startsWith('--'))fs.writeFileSync(out,JSON.stringify(trace,null,2));
for(const s of ['abrupt-reverse','collision-deflection','collision-recovery']){
 const a=trace.filter(t=>t.scenario===s),b=a.filter(t=>t.speed>=.25&&t.cos<-.35);
 console.log(s,'samples',a.length,'wrong-way',b.length,JSON.stringify(b));
 if(b.length)process.exitCode=1;
}
