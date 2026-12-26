import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import RAPIER from '@dimforge/rapier3d-compat';
import {loadGeometry} from './test-gltf-loader.mjs';
import {validateTardis,mountTardis,loadTardis,disposeTardis,TARDIS_BOX,TARDIS_POS} from './hidden-tardis.js';
import {CAMEO_ROUTES} from './cameo-routes.js';
const models=process.env.ROUNDS_TEST_MODELS||'public/models',path=models+'/hidden-tardis-private.glb';
const raw=readFileSync(path);assert.equal(createHash('sha256').update(raw).digest('hex'),'8bed30ec56e475c3666b44364ea1af56fee44d2f878866611f2f2b35c8ad658c');
const donor=async()=>{const a=await loadGeometry(path);a.scene.traverse(o=>{if(o.isMesh)o.material.map=new T.Texture()});return a}
let a=await donor();assert(validateTardis(a).ok);let group=new T.Group(),calls=0,removed=0;
const result=mountTardis(a,group,{collide:(...b)=>{calls++;assert.deepEqual(b,[...TARDIS_BOX]);return {}},remove:()=>removed++});assert(result.ok,result.reason);assert.equal(group.children.length,1);assert.deepEqual(result.root.position.toArray(),[...TARDIS_POS]);assert.equal(calls,1);assert.equal(removed,0);
for(const fault of ['bounds','role','credit','index']){const b=await donor();if(fault==='bounds')b.scene.position.y+=.2;if(fault==='role')b.scene.getObjectByName('Cube_Material003_0').name='wrong';if(fault==='credit')b.parser.json.asset.extras.source='wrong';if(fault==='index')b.scene.getObjectByName('Cube_Material003_0').geometry.index.array[0]=65535;const g=new T.Group();assert.equal(mountTardis(b,g,{collide:()=>{throw Error('unexpected collider')}}).ok,false);assert.equal(g.children.length,0)}
a=await donor();group=new T.Group();assert(!mountTardis(a,group,{collide:()=>null}).ok);assert.equal(group.children.length,0);
assert.equal(await loadTardis({loadAsync:async()=>{throw Error('404')}},3),null);let complete;const late=loadTardis({loadAsync:()=>new Promise(r=>complete=r)},3);assert.equal(await late,null);complete(await donor());
// Actual Rapier KCC clearance against the new box only. Existing world route was already validated.
await RAPIER.init();const world=new RAPIER.World({x:0,y:0,z:0});const [x,y,z,w,h,d]=TARDIS_BOX;world.createCollider(RAPIER.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z));const who=CAMEO_ROUTES.who,body=world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(who.points[0][0],.08+who.height/2,who.points[0][1]));const capsule=world.createCollider(RAPIER.ColliderDesc.capsule(who.height/2-who.radius,who.radius),body),kcc=world.createCharacterController(.035);world.step();let maxError=0;
for(const target of [...who.points.slice(1),...who.points.slice(0,-1).reverse()]){const p=body.translation(),dx=(target[0]-p.x)/120,dz=(target[1]-p.z)/120;for(let i=0;i<120;i++){kcc.computeColliderMovement(capsule,{x:dx,y:0,z:dz});const v=kcc.computedMovement(),q=body.translation();maxError=Math.max(maxError,Math.hypot(v.x-dx,v.z-dz));body.setNextKinematicTranslation({x:q.x+v.x,y:q.y,z:q.z+v.z});world.step()}assert(Math.hypot(body.translation().x-target[0],body.translation().z-target[1])<.002)}
assert(maxError<.0005);world.free();
console.log('TARDIS exact source, geometry/role/bounds, atomic collider, missing/late fallback and real Who KCC route clearance PASS',maxError);
