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
const {createMotionRig,updateMotionRig}=await M('locomotion.js');
const {stepPlanarVelocity,stepFacingMotion}=await M('player-motion.js');
const {resolvedForward}=stepFacingMotion?await M('facing.js'):{};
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
let doctor=clone(gltf.scene);doctor.rotation.y=Math.PI;doctor.updateMatrixWorld(true);
let staff=clone(doctor);console.log('doctor Euler',doctor.rotation.toArray(),'clone Euler',staff.rotation.toArray());
for(const yaw of [0,.6,Math.PI/2,Math.PI,-Math.PI/2]){
 let npc=clone(doctor);npc.rotation.y=yaw;let rig=createMotionRig(npc),direction=anatomy({root:npc,rig}).face;
 console.log('bad',yaw,npc.rotation.toArray(),direction.toArray(),direction.dot(new Vector3(Math.sin(yaw),0,Math.cos(yaw))));
 npc.rotation.set(0,yaw,0);direction=anatomy({root:npc,rig}).face;
 console.log('fix',yaw,npc.rotation.toArray(),direction.toArray(),direction.dot(new Vector3(Math.sin(yaw),0,Math.cos(yaw))));
}
