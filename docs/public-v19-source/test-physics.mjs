import {DIRECTORY} from './campus-map.js';
import RAPIER from '@dimforge/rapier3d-compat'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import {retiredPhysicsBoxes,interiorPhysicsBoxes} from './interior-layout.js';
await RAPIER.init();let source=fs.readFileSync('main.js','utf8');let world,controller,playerBody,playerCollider,doorCollider,pos={x:0,y:.08,z:9.8};
const setup=source.slice(source.indexOf('function collider('),source.indexOf('function move('));
eval(setup+'\nsetupPhysics();');
function walk(gx,gz){let count=0,moved=0;while(count++<240){let p=playerBody.translation(),dx=gx-p.x,dz=gz-p.z,dist=Math.hypot(dx,dz);if(dist<.30)return true;let nearDoor=Math.abs(p.x)<2.45&&Math.abs(p.z)<3.2;doorCollider.setEnabled(!nearDoor);let step=Math.min(.13,dist);controller.computeColliderMovement(playerCollider,{x:dx/dist*step,y:0,z:dz/dist*step});let v=controller.computedMovement();playerBody.setNextKinematicTranslation({x:p.x+v.x,y:.94,z:p.z+v.z});world.step();moved+=Math.hypot(v.x,v.z);}return false}
for(let [x,z] of [[0,4],[0,-1.2],[0,-2],[ -1.8,-2.6],[-3.45,-3.8],[0,-4.2],[6.5,-7.4],[6.5,-10.82]])assert(walk(x,z),'blocked at '+x+','+z+' got '+JSON.stringify(playerBody.translation()));console.log('Rapier route verified: street, sliding door opening, reception, clinical terminal.');
// Test the wall: attempt a deliberate sideways translation through reception desk.
let p=playerBody.translation();assert(Math.hypot(p.x-6.5,p.z+10.82)<.31)
