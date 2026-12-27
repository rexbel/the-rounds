import assert from 'node:assert/strict';import fs from 'node:fs';import * as T from 'three';import RAPIER from '@dimforge/rapier3d-compat';
import {loadGeometry} from './test-gltf-loader.mjs';
import {prepareWestSpawnLayout,WEST_SPAWN_PATH,WEST_PLANT,WEST_SPAWN_PLANT_BOX,WEST_SPAWN_BIKE_BOX,WEST_DIR} from './west-spawn-layout.js';
import {mountWestWing,WEST_BOUNDARY,WEST_STOPS,WEST_PERIMETER} from './west-wing.js';
import {WEST_ART} from './west-wing-art.js';
import {CAMPUS_PHYSICS_BOXES,CAMPUS_CAMERA_BOXES} from './campus-projects.js';
import {DIRECTORY,setWestDirectoryLayout,mapMarkup} from './campus-map.js';
import {activateWestWingCamera,setCampusCameraBoxes,clearDistance,cameraCandidate} from './camera-rig.js';
import {directoryEligible,directoryPoint} from './world-interactions.js';
import {retiredPhysicsBoxes,interiorPhysicsBoxes} from './interior-layout.js';
import {stepFacingMotion,stepPlanarVelocity,guideApproachSpeed,MOTION_TEMPO} from './player-motion.js';
import {resolvedForward,headingYaw,turnTowards} from './facing.js';
import {buildProjectRoute,buildCampusCoreRoute} from './campus-project-routes.js';
import {createNpcBehavior,advanceNpc,WEST_ROUNDS_ROLE} from './npc-behavior.js';
import {prepareOakPair} from './oak-pair.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const src=fs.readFileSync('main.js','utf8');
const setup=src.slice(src.indexOf('function collider('),src.indexOf('function move('));
await RAPIER.init();
const read=async name=>loadGeometry('public/models/'+name);
for(const [hospital,landscape] of [['hospital.glb','landscape.glb'],['hospital-completed-campus.glb','landscape.glb'],['hospital-completed-campus-mobile.glb','landscape-mobile.glb']]){
 const h=await read(hospital),l=await read(landscape),g=await read('golden-entrance-details.glb'),p=prepareWestSpawnLayout(h.scene,l.scene,g.scene);assert(p.ok,p.reason);assert.equal(p.bikeTriangles,6992);assert.equal(p.plantTriangles,5657);
 const baseline=p.rows.map(r=>[r,Array.from(r.a.array)]);p.apply();
 for(const [r,before] of baseline){const ids=new Set(r.points.map(a=>a[0]));for(let i=0;i<r.a.count;i++)for(let k=0;k<3;k++){const actual=r.a.array[3*i+k],want=before[3*i+k]+(ids.has(i)?r.delta.toArray()[k]:0);assert(Math.abs(actual-want)<.00001)}}
 p.rollback();for(const [r,before] of baseline)assert.deepEqual(Array.from(r.a.array),before);
}
const h=await read('hospital-completed-campus-mobile.glb'),l=await read('landscape-mobile.glb'),g=await read('golden-entrance-details.glb'),u=await read('urban-context.glb'),w=await read('project-library-wing.glb'),oak=await read('d3e-courtyard-oaks-mobile.glb'),directory=await read('b1-directory.glb');
const p=prepareWestSpawnLayout(h.scene,l.scene,g.scene);assert(p.ok,p.reason);
const scene=new T.Group(),mounted=mountWestWing(h.scene,w,scene,2,u.scene,p);assert(mounted.ok,mounted.reason);assert(mounted.spawnLane);
const pair=prepareOakPair({landscape:l.scene,golden:g.scene,urban:u.scene},oak,{textures:false});assert(pair.ok,pair.reason);pair.apply(scene);
scene.add(h.scene,l.scene,g.scene,u.scene);setWestDirectoryLayout(true);directory.scene.position.set(DIRECTORY.x,.08,DIRECTORY.z);scene.add(directory.scene);scene.updateMatrixWorld(true);
assert.equal(DIRECTORY.x,WEST_DIR.x);assert(mapMarkup().includes('data-west-spawn-path'));assert(mapMarkup().includes('data-directory-landmark'));
assert(mounted.art.getObjectByName('West recessed teal path lenses'));assert(mounted.art.getObjectByName('West recessed teal path lenses').geometry.attributes.normal.array.every((v,i)=>i%3!==1||v>.99));assert(mounted.art.getObjectByName('West recessed path housings'));assert(mounted.art.getObjectByName('West visible courtyard end rails'));
const tube=[];for(let i=1;i<WEST_SPAWN_PATH.length;i++){const [ax,az]=WEST_SPAWN_PATH[i-1],[bx,bz]=WEST_SPAWN_PATH[i],n=Math.ceil(Math.hypot(bx-ax,bz-az)/.2);for(let j=0;j<=n;j++){const t=j/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;tube.push(new T.Box3(V(x-.90,.15,z-.90),V(x+.90,1.91,z+.90)))}}
let opaque=0;const intrusions=[];scene.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh)return;const a=o.geometry.attributes.position,i=o.geometry.index;if(!a)return;let count=0;for(let j=0;j<(i?.count??a.count);j+=3){const vs=[0,1,2].map(k=>V(0,0,0).fromBufferAttribute(a,i?i.getX(j+k):j+k).applyMatrix4(o.matrixWorld));const tri=new T.Triangle(...vs);if(tube.some(b=>b.intersectsTriangle(tri)))count++}if(count)intrusions.push({name:o.name,count});opaque+=count});assert.deepEqual(intrusions,[],'actual visible geometry intersects direct clear corridor '+JSON.stringify(intrusions));
let world,controller,playerBody,playerCollider,doorCollider,pos={x:0,y:.08,z:9.8};eval(setup+'\nsetupPhysics([...CAMPUS_PHYSICS_BOXES,...WEST_BOUNDARY,...WEST_ART.physics],true);');
let steps=0,manualSteps=0;const v=V(0,0,0),desired=V(0,0,0),actor={rotation:{y:0}};
function moveStart(x,z){v.set(0,0,0);playerBody.setTranslation({x,y:.94,z},true);playerBody.setNextKinematicTranslation({x,y:.94,z});world.step()}
function walk(x,z,hz){const dt=1/hz;for(let k=0;k<40*hz;k++){const p=playerBody.translation(),dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<.25)return true;doorCollider.setEnabled(!(Math.abs(p.x)<2.45&&Math.abs(p.z)<3.2));desired.set(dx/d*guideApproachSpeed(d),0,dz/d*guideApproachSpeed(d));stepPlanarVelocity(v,desired,dt);controller.computeColliderMovement(playerCollider,{x:v.x*dt,y:0,z:v.z*dt});const delta=controller.computedMovement();playerBody.setNextKinematicTranslation({x:p.x+delta.x,y:.94,z:p.z+delta.z});world.step();steps++}return false}
function check(x,z,route,hz){assert(route?.points?.length,'missing route '+[x,z]);moveStart(x,z);for(const [gx,gz] of route.points)assert(walk(gx,gz,hz),'blocked '+[x,z,hz,gx,gz]+' at '+JSON.stringify(playerBody.translation()))}
function manual(x,z,bearing,jx,jy,seconds,hz,reset=true){
 if(reset){moveStart(x,z);actor.rotation.y=headingYaw(jx*Math.cos(bearing)+jy*Math.sin(bearing),-jx*Math.sin(bearing)+jy*Math.cos(bearing))}
 const dt=1/hz,d=V(jx*Math.cos(bearing)+jy*Math.sin(bearing),0,-jx*Math.sin(bearing)+jy*Math.cos(bearing));if(d.length()>1)d.normalize();d.multiplyScalar(MOTION_TEMPO.walk);
 for(let i=0;i<seconds*hz;i++){stepFacingMotion(actor,v,d,dt);controller.computeColliderMovement(playerCollider,{x:v.x*dt,y:0,z:v.z*dt});let delta=controller.computedMovement(),p=playerBody.translation();if(!resolvedForward(actor.rotation.y,delta.x,delta.z,.45)){v.set(0,0,0);delta={x:0,z:0}}else if(Math.hypot(delta.x,delta.z)>.002)actor.rotation.y=turnTowards(actor.rotation.y,headingYaw(delta.x,delta.z),dt*8.5);playerBody.setNextKinematicTranslation({x:p.x+delta.x,y:.94,z:p.z+delta.z});world.step();manualSteps++}
 return playerBody.translation();
}
for(const hz of [30,60,120]){
 const a=manual(0,9.8,.87,-20/47,-43/47,9,hz);assert(a.x<-10,'native direct previous bike/NPC blockage progressed '+JSON.stringify(a));
 const left=manual(-14.655,8.79,.13,-1,-.12,3.5,hz);assert(left.x<-17,'old seam west crossing '+JSON.stringify(left));const right=manual(-17.114,8.397,.135,1,.12,3.5,hz);assert(right.x>-14,'old seam east crossing '+JSON.stringify(right));
 for(const z of [3.0,4.5,6.0,7.0,8.5,10.5]){const a=manual(-17,z,0,1,0,2.6,hz);assert(a.x>-14.1,'shared apron east '+[z,a.x]);const b=manual(-14,z,0,-1,0,2.6,hz);assert(b.x<-17,'shared apron west '+[z,b.x])}
 for(const start of [[0,9.8],[-12.7,4.1],[-10.5,4.1],[-8,3.2],[-14.65,8.79],[-2.7,6.1],[-3.45,-3.8],[-6.056,-11.999]])for(const stop of WEST_STOPS)check(...start,buildProjectRoute({x:start[0],z:start[1]},stop.id,true,true),hz);
 for(const start of [[-14.655,8.79],[-10.5,4.1],[-7.895,7.856],[-2.7,6.1]])check(...start,buildCampusCoreRoute({x:start[0],z:start[1]},0,false,true,true,true),hz);
 for(const stop of WEST_STOPS)check(stop.anchor[0],stop.anchor[2],buildCampusCoreRoute({x:stop.anchor[0],z:stop.anchor[2]},0,false,true,true,true),hz);
 for(const [a,b] of WEST_ROUNDS_ROLE.edges){const x=WEST_ROUNDS_ROLE.nodes[a],y=WEST_ROUNDS_ROLE.nodes[b];check(x.x,x.z,{points:[[y.x,y.z]]},hz)}
}
// Runtime NPC role follows relocated graph with actual KCC, not only edges.
const laneDistance=p=>Math.min(...WEST_SPAWN_PATH.slice(1).map((q,i)=>{const a=WEST_SPAWN_PATH[i],dx=q[0]-a[0],dz=q[1]-a[1],t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(p.x-a[0]-dx*t,p.z-a[1]-dz*t)}));
moveStart(0,9.8);const behavior=createNpcBehavior('rounds',true),npc={position:V(behavior.x,.08,behavior.z),rotation:{y:behavior.yaw}},body=world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(behavior.x,.94,behavior.z)),capsule=world.createCollider(RAPIER.ColliderDesc.capsule(.49,.25),body),npcController=world.createCharacterController(.035);world.step();let npcDist=0,npcMin=Infinity;
for(let i=0;i<180*60;i++){const dt=1/60;const result=advanceNpc(npc,behavior,dt,{visitor:V(0,.08,9.8),move:(dx,dz)=>{npcController.computeColliderMovement(capsule,{x:dx,y:0,z:dz});const m=npcController.computedMovement(),p=body.translation();if(!resolvedForward(npc.rotation.y,m.x,m.z,.70))return 0;body.setTranslation({x:p.x+m.x,y:.94,z:p.z+m.z},true);world.propagateModifiedBodyPositionsToColliders();const t=body.translation();npc.position.set(t.x,.08,t.z);return Math.hypot(m.x,m.z)}});npcDist+=result.speed*dt;npcMin=Math.min(npcMin,laneDistance(npc.position))}
assert(npcDist>8&&new Set(behavior.visits).size>=3&&npcMin>1.15,'NPC must stay away from direct lane '+JSON.stringify({npcDist,npcMin,visits:behavior.visits}));console.log('Relocated staff actual 10,800 steps',npcDist,npcMin);
activateWestWingCamera(true);setCampusCameraBoxes([...mounted.camera,...CAMPUS_CAMERA_BOXES]);const cam=new T.PerspectiveCamera(67,390/643,.08,160),dp=directoryPoint();cam.position.set(DIRECTORY.x,2.5,DIRECTORY.z+3);cam.lookAt(dp);cam.updateMatrixWorld();assert(directoryEligible({player:V(DIRECTORY.x,.08,DIRECTORY.z+1.1),camera:cam,clearDistance}));
const fallbackH=await read('hospital-completed-campus-mobile.glb'),fallbackU=await read('urban-context.glb'),fallbackW=await read('project-library-wing.glb'),badPlan=prepareWestSpawnLayout(fallbackH.scene,null,g.scene);assert(!badPlan.ok,'missing source fallback');const oldBike=fallbackH.scene.getObjectByName('Bicycle_midnight_enamel__merged_geometry'),before=Array.from(oldBike.geometry.attributes.position.array);const fallback=mountWestWing(fallbackH.scene,fallbackW,new T.Group(),2,fallbackU.scene,badPlan);assert(fallback.ok&&!fallback.spawnLane&&!fallback.art.getObjectByName('West recessed teal path lenses'));assert.deepEqual(Array.from(oldBike.geometry.attributes.position.array),before);assert.equal(createNpcBehavior('rounds',true).spawnLane,true);assert.equal(createNpcBehavior('rounds').spawnLane,false);
setWestDirectoryLayout(false);assert.equal(DIRECTORY.x,-3.4);
console.log('West direct physical corridor (all source geometry clear), actual manual '+manualSteps+' steps, '+steps+' KCC, exact relocation and fallback, directory and staff graph PASS');
