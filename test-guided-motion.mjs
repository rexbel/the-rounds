import {DIRECTORY} from './campus-map.js';
import RAPIER from '@dimforge/rapier3d-compat';import assert from 'node:assert/strict';import fs from 'node:fs';import {Vector3} from 'three';import {retiredPhysicsBoxes,interiorPhysicsBoxes} from './interior-layout.js';import {stepPlanarVelocity,guideApproachSpeed} from './player-motion.js';import {buildGuideRoute} from './guide-route.js';
await RAPIER.init();const source=fs.readFileSync('main.js','utf8');let world,controller,playerBody,playerCollider,doorCollider,pos={x:0,y:.08,z:9.8};const setup=source.slice(source.indexOf('function collider('),source.indexOf('function move('));eval(setup+'\nsetupPhysics();');
const v=new Vector3(),des=new Vector3();let steps=0;
function walk(x,z,hz=60){const dt=1/hz;let lastDist=Infinity,stuck=0;for(let i=0;i<Math.ceil(24*hz);i++){
 const p=playerBody.translation(),dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<.25)return true;
 const near=Math.abs(p.x)<2.45&&Math.abs(p.z)<3.2;doorCollider.setEnabled(!near);
 const speed=guideApproachSpeed(d);des.set(dx/d*speed,0,dz/d*speed);stepPlanarVelocity(v,des,dt);controller.computeColliderMovement(playerCollider,{x:v.x*dt,y:0,z:v.z*dt});let m=controller.computedMovement();playerBody.setNextKinematicTranslation({x:p.x+m.x,y:.94,z:p.z+m.z});world.step();steps++;
 if(Math.abs(d-lastDist)<.0001)stuck++;else stuck=0;lastDist=d;if(stuck>hz*3)return false;
 }return false}
for(const [x,z] of [[0,4],[0,-1.2],[0,-2],[-1.8,-2.6],[-3.45,-3.8],[0,-4.2],[6.5,-7.4],[6.5,-10.82]])assert(walk(x,z),'blocked main guided movement '+x+','+z+' at '+JSON.stringify(playerBody.translation()));
// User can leave the handoff room and enter the planned patient door via the clear east-side hall.
for(const [x,z] of [[6.5,-7.4],[9.7,-8.6],[10.4,-10.8],[10.4,-12.0],[10.4,-13.72],[9.25,-14.25]])assert(walk(x,z),'blocked patient path '+x+','+z+' at '+JSON.stringify(playerBody.translation()));
const p=playerBody.translation();for(const [x,z] of buildGuideRoute(p,2,true).points)assert(walk(x,z),'blocked patient egress '+x+','+z+' at '+JSON.stringify(playerBody.translation()));
for(const [x,z] of [[2.8,-14.5],[8.9,-10.4],[10.4,-11.0],[4,-14],[6.5,-15],[8.4,-16.5]]){v.set(0,0,0);playerBody.setTranslation({x,y:.94,z},true);playerBody.setNextKinematicTranslation({x,y:.94,z});world.step();const origin=playerBody.translation();for(const [gx,gz] of buildGuideRoute(origin,2,true).points)assert(walk(gx,gz),'blocked off-route guide from '+x+','+z+' at '+JSON.stringify(playerBody.translation()));}
console.log('Acceleration-aware guided route, patient room access and real return Guide, plus six off-route starts passed',steps,'physics steps.');
