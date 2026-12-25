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
const {stepPlanarVelocity,stepFacingMotion,guideApproachSpeed}=await M('player-motion.js');
const {buildGuideRoute}=await M('guide-route.js');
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

const a=actor();const doctor=a.root,reduced=false,velocity=new Vector3(),desired=new Vector3();
npcs=Object.keys(STAFF_ROLES).map(role=>{let b=createNpcBehavior(role);let a=clone(gltf.scene);a.scale.setScalar(.965);let r={root:a,rig:createMotionRig(a)};r.root.position.set(b.x,.08,b.z);r.root.rotation.y=b.yaw;return{outdoor:true,behavior:b,rig:r.rig}});
for(const [x,z] of [[-5.6,-6.55],[9.8,-7.7]]){let a=clone(gltf.scene);a.scale.setScalar(.965);let r={root:a,rig:createMotionRig(a)};r.root.position.set(x,.08,z);npcs.push({stationary:true,rig:r.rig})}
eval(setup+'\nsetupPhysics();setupNpcPhysics();');const moveNpc=eval(setup+'\nmoveNpc');
const move=eval(source.slice(source.indexOf('function move(desired'),source.indexOf('function transition'))+'\nmove');let steps=0,blocked=[];
function walk(x,z,hz=60){
 const dt=1/hz;
 let stuck=0;
 for(let i=0;i<30*hz;i++){const before=pos.clone(),dx=x-pos.x,dz=z-pos.z,d=Math.hypot(dx,dz);if(d<.25)return true;
 const speed=guideApproachSpeed(d);desired.set(dx/d*speed,0,dz/d*speed);
 stepFacingMotion(doctor,velocity,desired,dt,false);doorCollider.setEnabled(!(Math.abs(pos.x)<2.45&&Math.abs(pos.z)<3.2));
 if(velocity.length()>.02)move(velocity,dt);else world.step();doctor.position.copy(pos);
 for(const n of npcs){if(n.outdoor)advanceNpc(n.rig.root,n.behavior,dt,{visitor:pos,move:(dx,dz)=>moveNpc(n,dx,dz)});}
 steps++;stuck=pos.distanceTo(before)<.002?stuck+dt:Math.max(0,stuck-dt*3);
 if(stuck>2.5)break;
 }
 console.log('BLOCK',x,z,'at',pos.toArray(),'yaw',doctor.rotation.y);return false
}
doctor.position.copy(pos);doctor.rotation.y=Math.PI;
for(const [x,z] of [[0,4],[0,-1.2],[0,-2],[-1.8,-2.6],[-3.45,-3.8],[0,-4.2],[6.5,-7.4],[6.5,-10.82],[6.5,-7.4],[9.7,-8.6],[10.4,-10.8],[10.4,-12],[10.4,-13.72],[9.25,-14.25]])if(!walk(x,z)){blocked.push([x,z]);break}
for(const [x,z] of buildGuideRoute(pos,2,true).points)if(!walk(x,z)){blocked.push([x,z]);break}
for(const [x,z] of [[2.8,-14.5],[8.9,-10.4],[10.4,-11.0],[4,-14],[6.5,-15],[8.4,-16.5]]){
 velocity.set(0,0,0);playerBody.setTranslation({x,y:.94,z},true);playerBody.setNextKinematicTranslation({x,y:.94,z});world.step();pos.set(x,.08,z);doctor.position.copy(pos);doctor.rotation.y=Math.PI;
 for(const [gx,gz]of buildGuideRoute(pos,2,true).points)if(!walk(gx,gz)){blocked.push([x,z,gx,gz]);break}
}
console.log('steps',steps,'blocked',JSON.stringify(blocked));if(blocked.length)process.exitCode=1;
