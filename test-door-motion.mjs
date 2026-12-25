import assert from 'node:assert/strict';import R from '@dimforge/rapier3d-compat';import {ENTRANCE,entranceCenter,entranceFraction,entranceNear,entranceOccupied,LiftTrip,sampleLiftTrip,TRIP_COMMIT,TRIP_END} from './door-motion.js';
await R.init();
for(const hz of [30,60,120]){let dt=1/hz;const w=new R.World({x:0,y:-9.81,z:0}),body=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,.94,1)),c=w.createCollider(R.ColliderDesc.capsule(.56,.31),body),k=w.createCharacterController(.035);const leaves=[-1,1].map(side=>({side,c:w.createCollider(R.ColliderDesc.cuboid(ENTRANCE.width/2,ENTRANCE.height/2,ENTRANCE.depth/2).setTranslation(entranceCenter(side,0),ENTRANCE.y,ENTRANCE.z))}));w.step();
 // Actual closed leaves reject crossing into threshold.
 k.computeColliderMovement(c,{x:0,y:0,z:-1.4});const blocked=k.computedMovement();assert(blocked.z>-.70,'closed threshold accepted sweep');
 let fraction=0,crossed=false,minClearance=Infinity,opened=null,steps=0;
 for(let i=0;i<hz*7;i++){const p=body.translation();const near=entranceNear(p.x,p.z)||entranceOccupied(p.x,p.z);fraction=entranceFraction(fraction,near,dt);for(const d of leaves)d.c.setTranslation({x:entranceCenter(d.side,fraction),y:ENTRANCE.y,z:ENTRANCE.z});w.step();
  const speed=1.6;k.computeColliderMovement(c,{x:0,y:0,z:-speed*dt});const v=k.computedMovement();body.setNextKinematicTranslation({x:p.x+v.x,y:.94,z:p.z+v.z});w.step();steps++;
  const pos=body.translation();if(Math.abs(pos.z-ENTRANCE.z)<.045){crossed=true;const gap=2*entranceCenter(1,fraction)-ENTRANCE.width;minClearance=Math.min(minClearance,gap);assert(gap>=.68,'capsule crossed visually closed aperture '+gap)}
  if(fraction===1&&opened===null)opened=i*dt;
  if(pos.z<-4.4&&fraction===0)break
 }
 assert(crossed);assert(body.translation().z<-3.4);assert(fraction===0);assert(opened>1.3&&opened<1.6);assert(minClearance>=.68);
 const trip=new LiftTrip();assert(trip.begin('rooftop','campus'));assert(!trip.begin('basement','campus'));let commits=0,done=0,previous=0;for(let i=0;i<hz*4;i++){let f=trip.step(dt);if(f.transfer){commits++;assert(f.cover>.99);assert(f.source===0);assert(f.origin==='campus')}if(f.done){done++;trip.cancel();break}previous=f.cover}assert.equal(commits,1);assert.equal(done,1);assert.equal(trip.active,null);assert(trip.begin('basement','room'));trip.step(.15);assert(!trip.cancel().committed);assert.equal(trip.step(1),null);
 console.log('PASS',hz,'Hz actual capsule+moving leaf',steps,'min open gap',minClearance.toFixed(3),'trip one covered commit/cancel');
}
assert.equal(entranceFraction(0,true,.01,true),1);assert.equal(entranceFraction(1,false,.01,true),0);assert.equal(sampleLiftTrip(TRIP_COMMIT).cover,1);assert.equal(sampleLiftTrip(TRIP_END).done,true);

const slow=new LiftTrip();slow.begin('rooftop','campus');let slowCommit=0;for(let i=0;i<40;i++){const f=slow.step(.105);if(f.transfer){assert.equal(f.cover,1);slowCommit++}if(f.done)break}assert.equal(slowCommit,1);console.log('PASS .105s slow frame exact opaque transfer');
