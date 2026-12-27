import assert from 'node:assert/strict';
import {createCameoPatrol,advanceCameoPatrol,cameoForwardDot} from './cameo-patrol.js';
const home={x:0,z:0},route=[{x:1.1,z:0,dwell:.6},{x:1.1,z:1,dwell:.7}],baseline={home,waypoints:route,speed:.62,dwell:[.55,.75],initialDwell:.3,seed:713};
function simulator(hz,config={},wall=Infinity){
 const state=createCameoPatrol({...baseline,...config}),p={...home};let yaw=0,moves=0,blocked=0,visited=new Set(),speeds=[],time=0;
 const tick=(opts={})=>{const before={...p},oldPhase=state.phase;const r=advanceCameoPatrol(state,1/hz,{position:p,yaw,...opts,move(req){moves++;let dx=req.dx,dz=req.dz;if(p.x+dx>wall){dx=0;dz=0;blocked++}
  if(!req.accept(dx,dz))return {dx:0,dz:0};p.x+=dx;p.z+=dz;return{dx:p.x-before.x,dz:p.z-before.z}}});
  yaw=r.yaw;time+=1/hz;const d=Math.hypot(p.x-before.x,p.z-before.z);
  assert(Math.abs(r.speed/hz-d)<1e-8);assert(d<=state.config.speed/hz+.00051);assert(cameoForwardDot(yaw,r.dx,r.dz)>=.72-1e-7);
  assert(p.x<=wall+1e-7);assert(Math.hypot(p.x,p.z)<8);assert(!r.fault);
  if(d===0)assert.equal(state.phase,oldPhase);if(r.mode==='orient'||r.mode==='yield'||r.mode==='paused'||r.mode==='dwell')assert.equal(d,0);
  if(state.visits)visited.add(state.lastVisit);speeds.push(r.speed);return r};
 return{state,p,tick,visited,speeds,get moves(){return moves},get blocked(){return blocked},get time(){return time}};
}
const distances=[];
for(const hz of [30,60,120]){
 const sim=simulator(hz);
 for(let i=0;i<hz*45;i++)sim.tick();
 assert(sim.visited.has(0)&&sim.visited.has(1)&&sim.visited.has(2));assert(sim.state.visits>=6);
 assert(sim.state.totalDistance>8);assert(Math.max(...sim.speeds)<=.621);
 distances.push(sim.state.totalDistance);
 const stale={...sim.p},phase=sim.state.phase,visits=sim.state.visits,m=sim.moves;
 for(const opts of [{paused:true},{modal:true},{offfloor:true},{reduced:true},{active:false}])for(let i=0;i<hz;i++)assert.equal(sim.tick(opts).mode,'paused');
 assert.deepEqual(sim.p,stale);assert.equal(sim.state.phase,phase);assert.equal(sim.state.visits,visits);assert.equal(sim.moves,m);
 for(let i=0;i<hz*2;i++)sim.tick();assert(sim.moves>m||sim.state.mode==='dwell');
 console.log('PASS cadence',hz,'Hz, measured',distances.at(-1).toFixed(3),'m, visited',sim.state.visits,'and frozen pause');
}
assert(Math.max(...distances)-Math.min(...distances)<1.0,'cadence drift');
const blocked=simulator(60,{waypoints:[{x:1.15,z:0}],recoveryWait:.7},.42);
let max=0,reversed=false,prior=0;
for(let i=0;i<60*25;i++){const r=blocked.tick();max=Math.max(max,blocked.p.x);if(blocked.p.x<prior-.001&&blocked.state.recoveries>0)reversed=true;prior=blocked.p.x}
assert(max>.3&&max<=.42001);assert(blocked.blocked>10);assert(reversed,'blocked reverses along original adjacent edge');assert(blocked.state.totalDistance>1);
const near=simulator(60);while(near.state.totalDistance<.20)near.tick();
const before={...near.p},old=near.moves,phase=near.state.phase;
for(let i=0;i<180;i++)assert.equal(near.tick({visitor:{x:near.p.x+.5,z:near.p.z}}).mode,'yield');
assert.deepEqual(near.p,before);assert.equal(near.moves,old);assert.equal(near.state.phase,phase);
for(let i=0;i<120;i++)near.tick();assert(near.moves>old);
const bad=createCameoPatrol({...baseline,initialDwell:.1});let r,yaw=0;
for(let i=0;i<180;i++){r=advanceCameoPatrol(bad,1/60,{position:home,yaw,move:req=>({dx:-req.dx,dz:-req.dz})});yaw=r.yaw;if(r.fault)break}
assert.equal(bad.fault,'invalid-resolved-displacement');assert.throws(()=>createCameoPatrol({home,waypoints:[{x:Infinity,z:0}]}));assert.throws(()=>createCameoPatrol({home,waypoints:[{x:19,z:0}],maxRadius:8}));
const idle=createCameoPatrol({home,waypoints:[]});assert.equal(advanceCameoPatrol(idle,.1,{position:home,yaw:0,move:()=>{throw Error('no move')}}).mode,'stationary');
console.log('PASS wall blocked recovery, visitor yield/resume, invalid callback rejection and route bounds.');
