import assert from 'node:assert/strict';
import {createShiftRelay,RELAY_STOPS,relayWorldEligible,receptionVisible} from './shift-relay.js';
import {Vector3,PerspectiveCamera} from 'three';
const s=createShiftRelay(),snap=()=>s.snapshot(),base={ready:true,playing:true,baseCampus:true,allMarkers:true,campus:true};
assert.equal(snap().status,'idle');assert.equal(snap().received,0);
assert(relayWorldEligible(base));for(const k of ['ready','playing','baseCampus','allMarkers','campus'])assert(!relayWorldEligible({...base,[k]:false}));
for(const k of ['hidden','lift','tour','loading','modal','map','settings','guided'])assert(!relayWorldEligible({...base,[k]:true}));
assert.equal(s.issuePickup(false),null);let t=s.issuePickup(true);assert(!s.accept({...t},true));t=s.issuePickup(true);s.invalidate();assert(!s.accept(t,true));t=s.issuePickup(true);assert(!s.accept(t,false));t=s.issuePickup(true);assert(s.accept(t,true));assert(!s.accept(t,true));
const delivery=(id,over={})=>s.deliver({id,epoch:snap().generation,physical:true,eligible:true,...over});
assert.equal(snap().nextId,'crowd-dx');assert(!delivery('molt'));assert(!delivery('crowd-dx',{physical:false}));assert(!delivery('crowd-dx',{eligible:false}));const stale=snap().generation;assert(s.pause('Room loading'));assert.equal(snap().received,0);assert(!delivery('crowd-dx'));assert(!s.resume(false));assert(s.resume(true));assert(!delivery('crowd-dx',{epoch:stale}));assert(delivery('crowd-dx'));assert(!delivery('crowd-dx'));assert.equal(snap().nextId,'molt');assert(delivery('molt'));assert(delivery('landingpad'));assert.equal(snap().status,'complete');assert.equal(snap().received,3);assert(!delivery('landingpad'));assert.equal(s.issuePickup(true),null);
assert(!s.cancel());assert.equal(snap().status,'complete');assert.equal(snap().received,3);s.reset();assert(s.accept(s.issuePickup(true),true));assert(s.cancel());assert.equal(snap().status,'cancelled');assert.equal(snap().received,0);assert(s.accept(s.issuePickup(true),true));s.reset();assert.equal(snap().status,'idle');assert.equal(snap().received,0);
assert.deepEqual(RELAY_STOPS.map(x=>x.id),['crowd-dx','molt','landingpad']);
// Pure visibility gate: true with actual camera projection and two independently checked rays.
const camera=new PerspectiveCamera(60,1,.1,30);camera.position.set(0,2.2,3);camera.lookAt(0,1.65,0);camera.updateProjectionMatrix();
const player=new Vector3(0,.08,0.5),anchor=new Vector3(0,.08,0),makeVector=(...a)=>new Vector3(...a);let rays=0;
const ok={context:{kind:'reception'},player,camera,anchor,root:{},makeVector,clearDistance:(a,b)=>a.distanceTo(b),geometryClear:()=>{rays++;return true}};
assert(receptionVisible(ok));assert.equal(rays,2);assert(!receptionVisible({...ok,context:{kind:'project'}}));assert(!receptionVisible({...ok,player:new Vector3(0,.08,3)}));assert(!receptionVisible({...ok,clearDistance:()=>0}));assert(!receptionVisible({...ok,geometryClear:()=>false}));assert(!receptionVisible({...ok,root:null}));camera.lookAt(0,2,9);assert(!receptionVisible(ok));
console.log('Shift relay PASS: fresh pickup token, explicit ordered physical dispatch, duplicate/wrong/direct/blocked/replay, pause/resume/reset and actual camera projection/two-ray guard');
