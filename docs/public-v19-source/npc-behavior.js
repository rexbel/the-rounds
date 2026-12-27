/** Original campus staff behavior. Action selection -> steering -> measured
 * locomotion. No teleport, no endless min/max track and no wall traversal.
 * Graph nodes are authored around the existing courtyard collision footprint.
 * Physics callback owns resolved translation; this module is engine-neutral. */
import {headingYaw,headingError,turnTowards,forwardDot} from './facing.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const angle=headingError;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const approach=(v,target,max)=>v+clamp(target-v,-max,max);
const point=(x,z,focusX=x,focusZ=z,dwell=[5,11])=>({x,z,focus:{x:focusX,z:focusZ},dwell});
// Distinct looped paths around real planters and benches, with intentional
// destination holds. The spine is reserved for the player's route; other
// paths are tested against the actual Rapier colliders (not guessed navmesh).
export const STAFF_ROLES=Object.freeze({
 rounds:{seed:0x4371,maxSpeed:1.13,accel:1.85,brake:2.45,turnRate:2.5,start:'door',initialWait:2.2,
  nodes:{door:point(-5.15,3.05,0,0,[5,11]),bend:point(-4.80,4.50),inner:point(-4.72,6.05),path:point(-4.60,7.75),court:point(-5.05,8.85,0,4,[6,13]),lamp:point(-6.35,9.25,-10,8,[5,12]),garden:point(-7.15,8.72,-5.7,7.2,[8,17]),outer:point(-6.65,6.35),bench:point(-6.58,5.08,-6.95,4.3,[8,16]),bay:point(-5.53,5.04)},
  edges:[['door','bend'],['bend','inner'],['inner','path'],['path','court'],['court','lamp'],['lamp','garden'],['garden','outer'],['outer','bench'],['bench','bay'],['bay','bend'],['garden','court']],destinations:['door','court','lamp','garden','bench']},
 consultant:{seed:0x9a67,maxSpeed:.91,accel:1.56,brake:2.1,turnRate:2.25,start:'sign',initialWait:8.3,
  nodes:{sign:point(5.20,4.45,4.92,3.42,[7,14]),bend:point(4.78,5.15),inner:point(4.78,6.80),path:point(4.95,8.35),court:point(6.25,9.15,0,4,[8,18]),east:point(7.50,8.75,6.4,7.2,[5,13]),garden:point(7.45,6.40,6.4,7.2,[7,17]),outer:point(6.50,5.10),cross:point(5.90,5.02)},
  edges:[['sign','bend'],['bend','inner'],['inner','path'],['path','court'],['court','east'],['east','garden'],['garden','outer'],['outer','cross'],['cross','bend']],destinations:['sign','court','east','garden']}
});
// Same authored staff role and animator, relocated north-side destinations
// only for a validated optional West pedestrian lane.
export const WEST_ROUNDS_ROLE=Object.freeze({...STAFF_ROLES.rounds,nodes:{door:point(-5.15,3.05,0,0,[5,11]),bend:point(-4.80,4.50),inner:point(-4.72,6.05),bay:point(-5.53,5.04),bench:point(-6.58,5.08,-6.95,4.3,[8,16]),outer:point(-6.65,6.35),vista:point(-8.4,5.5),garden:point(-9.5,5.5,-5.7,7.2,[8,17])},edges:[['door','bend'],['bend','inner'],['bend','bay'],['bay','bench'],['bench','outer'],['outer','vista'],['vista','garden']],destinations:['door','inner','bench','garden']});
function random(s){let n=s.seed|0;n^=n<<13;n^=n>>>17;n^=n<<5;s.seed=n>>>0;return s.seed/4294967296;}
const pick=(s,items)=>items[Math.min(items.length-1,Math.floor(random(s)*items.length))];
function route(role,from,to){
 const queue=[[from]],seen=new Set([from]);for(let i=0;i<queue.length;i++){const path=queue[i],last=path.at(-1);if(last===to)return path;
  for(let [a,b] of role.edges){let next=a===last?b:b===last?a:null;if(next&&!seen.has(next)){seen.add(next);queue.push([...path,next])}}}
 return [from];
}
function focusYaw(p,target){return headingYaw(target.x-p.x,target.z-p.z)}
export function createNpcBehavior(roleName,spawnLane=false){const role=roleName==='rounds'&&spawnLane?WEST_ROUNDS_ROLE:STAFF_ROLES[roleName];if(!role)throw Error('Unknown staff role '+roleName);const p=role.nodes[role.start];return {role:roleName,spawnLane:!!spawnLane,seed:role.seed,mode:'dwell',at:role.start,goal:role.start,recent:[role.start],path:[],index:0,wait:role.initialWait,speed:0,desiredYaw:focusYaw(p,p.focus),attentionYaw:0,attentionTarget:0,attentionWait:1.7,blocked:0,time:0,visits:[role.start],x:p.x,z:p.z,yaw:focusYaw(p,p.focus)};}
export function createDeskAttention(seed=0x3111){return {seed,wait:1.9,attentionYaw:0,attentionTarget:0,task:'desk'};}
export function updateDeskAttention(s,actor,visitor,dt,reduced){
 if(reduced){s.attentionYaw=0;return 0}const d=dist(actor.position,visitor),relative=angle(focusYaw(actor.position,visitor),actor.rotation.y);
 // Someone near/front of the station earns a brief attentive glance; staff
 // return to task rather than synchronized continuous sinusoidal scanning.
 s.wait-=dt;if(s.wait<=0){s.wait=2.2+random(s)*4.2;const acknowledge=d<3.5&&Math.abs(relative)<1.1&&random(s)>.22;s.task=acknowledge?'visitor':'desk';s.attentionTarget=acknowledge?clamp(relative,-.43,.43):(random(s)-.5)*.18;}
 s.attentionYaw=approach(s.attentionYaw,s.attentionTarget,dt*.48);return s.attentionYaw;
}
function chooseDestination(s,role){let choices=role.destinations.filter(id=>id!==s.at&&!s.recent.slice(-2).includes(id));if(!choices.length)choices=role.destinations.filter(id=>id!==s.at);s.goal=pick(s,choices);s.path=route(role,s.at,s.goal);s.index=1;s.mode='orient';s.speed=0;s.blocked=0;}
function arrived(s,role){s.at=s.goal;s.mode='dwell';let p=role.nodes[s.at];s.wait=p.dwell[0]+random(s)*(p.dwell[1]-p.dwell[0]);s.speed=0;s.path=[];s.index=0;s.visits.push(s.at);if(s.visits.length>64)s.visits.shift();s.recent.push(s.at);if(s.recent.length>3)s.recent.shift();s.desiredYaw=focusYaw(p,p.focus);}
/** Return actual collision-resolved speed and eased heading. actor.position
 * is updated exclusively by caller's resolved `move(dx,dz)` callback. */
export function advanceNpc(actor,s,dt,{visitor,reduced=false,move}={}){
 const role=s.role==='rounds'&&s.spawnLane?WEST_ROUNDS_ROLE:STAFF_ROLES[s.role];dt=clamp(dt,0,.1);if(!role||!dt)return {speed:0,attentionYaw:s.attentionYaw||0};
 if(reduced){s.speed=0;s.attentionYaw=0;return {speed:0,attentionYaw:0}}s.time+=dt;
 const p=actor.position,d=visitor?dist(p,visitor):Infinity,near=d<1.32;
 // A nearby visitor invokes a comfortable yield and attention; no collision
 // bypass or choosing a new destination while the player blocks the path.
 s.attentionWait-=dt;if(s.attentionWait<=0){s.attentionWait=1.8+random(s)*3.4;s.attentionTarget=near?clamp(angle(focusYaw(p,visitor),actor.rotation.y),-.48,.48):(random(s)-.5)*.20;}
 if(near)s.attentionTarget=clamp(angle(focusYaw(p,visitor),actor.rotation.y),-.48,.48);s.attentionYaw=approach(s.attentionYaw,s.attentionTarget,dt*.60);
 if(s.mode==='dwell'){s.speed=0;s.wait-=near?0:dt;const turn=angle(s.desiredYaw,actor.rotation.y);actor.rotation.y=turnTowards(actor.rotation.y,s.desiredYaw,dt*.92);if(s.wait<=0)chooseDestination(s,role);return {speed:0,attentionYaw:s.attentionYaw}}
 let target=role.nodes[s.path[s.index]];if(!target){arrived(s,role);return{speed:0,attentionYaw:s.attentionYaw};}
 let remaining=dist(p,target),last=s.index===s.path.length-1;
 // Accept intermediates inside 0.30m, creating gentle rounded corners. The
 // actual resolved translation is clipped by the world collision controller.
 if(!last&&remaining<.30){s.index++;target=role.nodes[s.path[s.index]];remaining=dist(p,target);last=s.index===s.path.length-1;}
 if(last&&remaining<.085&&s.speed<.16){arrived(s,role);return{speed:0,attentionYaw:s.attentionYaw};}
 let desiredYaw=focusYaw(p,target);
 // Look ahead to the following waypoint when near a junction; blend headings
 // gently rather than snapping 180 degrees at the same coordinate.
 if(!last&&remaining<.85){const next=role.nodes[s.path[s.index+1]],weight=.44*(1-remaining/.85);desiredYaw+=angle(focusYaw(p,next),desiredYaw)*weight;}
 const headingError=angle(desiredYaw,actor.rotation.y);actor.rotation.y=turnTowards(actor.rotation.y,desiredYaw,role.turnRate*dt);
 const alignment=Math.abs(angle(desiredYaw,actor.rotation.y));
 if(s.mode==='orient'){s.speed=0;if(alignment<.33&&!near)s.mode='move';return{speed:0,attentionYaw:s.attentionYaw};}
 let desired=role.maxSpeed;if(last)desired=Math.min(desired,Math.sqrt(Math.max(0,2*role.brake*(remaining-.055))),Math.max(0,(remaining-.06)*3));else if(remaining<.85)desired*=.76+.24*(remaining/.85);
 // Slow for turns and yield from 1.9m, braking fully inside a comfortable
 // personal radius. Actual collision prevents passing through any actor.
 desired*=clamp((.92-alignment)/.55,0,1);desired*=clamp((d-1.22)/.68,0,1);
 s.speed=approach(s.speed,desired,(desired<s.speed?role.brake:role.accel)*dt);
 if(near&&s.speed<.06){s.speed=0;return{speed:0,attentionYaw:s.attentionYaw}}
 const step=Math.min(remaining,s.speed*dt),dx=Math.sin(actor.rotation.y)*step,dz=Math.cos(actor.rotation.y)*step;
 const actual=move?move(dx,dz):(()=>{p.x+=dx;p.z+=dz;return Math.hypot(dx,dz)})();
 if(step>.003&&actual<step*.14)s.blocked+=dt;else s.blocked=Math.max(0,s.blocked-dt*2);
 if(s.blocked>1.2){s.speed=0;s.mode='orient';s.blocked=0;}
 return {speed:actual/Math.max(dt,.001),attentionYaw:s.attentionYaw};
}
