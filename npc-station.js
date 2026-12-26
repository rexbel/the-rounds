/** Authored station-side movement and restrained, non-contact upper-body tasks.
 * Only KCC-resolved motion changes actor position. No extra props or medical data. */
import {headingYaw,headingError,turnTowards} from './facing.js';
import {Euler,Quaternion} from 'three';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},approach=(v,t,d)=>v+clamp(t-v,-d,d);
const d2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),node=(x,z,focusX,focusZ,task)=>({x,z,focusX,focusZ,task});
export const STATION_ROLES=Object.freeze({
 reception:{seed:0x3151,speed:.56,turn:2.05,initial:5.8,dwell:[8,15],nodes:[
  node(-5.6,-6.55,-5.6,-4.8,'welcome'),node(-6.2,-6.55,-6.2,-4.8,'observe'),node(-5.0,-6.55,-5.0,-4.8,'welcome')]},
 nurse:{seed:0x7653,speed:.49,turn:1.90,initial:8.9,dwell:[10,18],nodes:[
  node(9.8,-7.70,10.28,-6.852,'screen'),node(10.25,-7.70,10.28,-6.852,'screen'),node(9.15,-7.70,9.1,-6.72,'binder')]}
});
function rng(s){let n=s.seed|0;n^=n<<13;n^=n>>>17;n^=n<<5;s.seed=n>>>0;return s.seed/4294967296}
function taskYaw(p,n){return headingYaw(n.focusX-p.x,n.focusZ-p.z)}
const zeroPose=()=>({head:0,spine:0,rightUpper:0,rightFore:0,leftUpper:0,leftFore:0});
export function createStationRoutine(role,seed=STATION_ROLES[role]?.seed){const r=STATION_ROLES[role];if(!r)throw Error('Unknown station '+role);return{role,seed,mode:'face',at:0,target:0,last:-1,speed:0,timing:0,elapsed:0,duration:r.initial,wait:r.initial,settle:0,attention:0,pose:zeroPose(),lastPose:zeroPose(),visits:[],taskStarts:0,task:'none',gestureTime:0,blocked:0,first:true};}
const pulse=(t,start,duration)=>t<start||t>start+duration?0:Math.sin(Math.PI*clamp((t-start)/duration))**2;
function choose(s,r){const avoidLast=rng(s)>.32;const choices=r.nodes.map((_,i)=>i).filter(i=>i!==s.at&&(!avoidLast||i!==s.last));s.target=choices[Math.floor(rng(s)*choices.length)]??((s.at+1)%r.nodes.length);s.mode='orient';s.speed=0;s.blocked=0;s.settle=0;s.task='none';}
function setStopped(s,r){s.last=s.at;s.at=s.target;s.mode='face';s.settle=0;s.speed=0;s.blocked=0;s.task='none';}
function beginTask(s,r){s.mode='task';s.elapsed=0;s.duration=s.first?r.initial:r.dwell[0]+rng(s)*(r.dwell[1]-r.dwell[0]);s.first=false;s.task=r.nodes[s.at].task;s.gestureTime=1.0+rng(s)*1.3;s.visits.push(s.at);if(s.visits.length>64)s.visits.shift();s.taskStarts++;}
function taskPose(s,frontVisitor,blocked){if(blocked)return zeroPose();const t=s.elapsed,weight=ease(t/.70)*ease((s.duration-t)/.70),gesture=pulse(t,s.gestureTime,1.85),p=zeroPose();
 if(s.role==='reception'){const greet=frontVisitor?gesture:0;p.head=weight*(.045+.07*gesture);p.rightUpper=-.14*weight*greet;p.rightFore=-.52*weight*greet;p.leftFore=-.06*weight; }
 else{p.head=weight*(s.task==='binder'?.14:.08)+.07*weight*gesture;p.spine=.025*weight;p.rightUpper=-.06*weight*gesture;p.rightFore=-.29*weight*gesture;p.leftFore=-.10*weight; }
 return p;
}
export function advanceStation(actor,s,dt,{visitor,reduced=false,move}={}){
 const r=STATION_ROLES[s.role],p=actor.position;dt=clamp(dt,0,.105);if(!r||!dt)return{speed:0,attentionYaw:0,pose:s.pose,active:false};
 const distance=visitor?d2(p,visitor):Infinity,near=distance<1.32,relative=visitor?headingError(headingYaw(visitor.x-p.x,visitor.z-p.z),actor.rotation.y):0,frontVisitor=distance<3.5&&Math.abs(relative)<1.0;
 const wantedAttention=frontVisitor?clamp(relative,-.40,.40):0;
 let requested=zeroPose(),actual=0;s.timing+=dt;
 if(reduced){s.speed=0;s.attention=0;s.pose=zeroPose();s.pose.head=s.role==='nurse'?.08:.035;return{speed:0,attentionYaw:0,pose:s.pose,active:false}}
 s.attention=approach(s.attention,wantedAttention,dt*.50);
 if(s.mode==='face'){const target=taskYaw(p,r.nodes[s.target]);actor.rotation.y=turnTowards(actor.rotation.y,target,r.turn*dt);s.speed=0;if(Math.abs(headingError(target,actor.rotation.y))<.055){s.settle+=dt;if(s.settle>.55&&!near)beginTask(s,r)}else s.settle=0;}
 else if(s.mode==='task'){s.speed=0;if(!near)s.elapsed+=dt;requested=taskPose(s,frontVisitor,near);if(s.elapsed>=s.duration){s.mode='release';s.settle=0;s.task='none';}}
 else if(s.mode==='release'){s.speed=0;s.settle+=dt;if(s.settle>.45&&!near)choose(s,r);}
 else {const n=r.nodes[s.target],remaining=d2(p,n),yaw=headingYaw(n.x-p.x,n.z-p.z);actor.rotation.y=turnTowards(actor.rotation.y,yaw,r.turn*dt);const err=Math.abs(headingError(yaw,actor.rotation.y));
  if(s.mode==='orient'){s.speed=0;if(err<.055&&!near){s.settle+=dt;if(s.settle>=.42)s.mode='walk'}else s.settle=0}
  else if(remaining<.065&&s.speed<.12)setStopped(s,r);
  else{let desired=Math.min(r.speed,Math.sqrt(Math.max(0,2*1.6*(remaining-.045))),Math.max(.05,(remaining-.04)*2.4))*clamp((.72-err)/.50)*clamp((distance-1.22)/.52);s.speed=approach(s.speed,desired,(desired<s.speed?2.0:1.25)*dt);if(err>.35||near&&s.speed<.06)s.speed=0;const step=Math.min(remaining,s.speed*dt);if(step>0){const dx=Math.sin(actor.rotation.y)*step,dz=Math.cos(actor.rotation.y)*step;actual=move?move(dx,dz):0;if(actual<step*.15&&step>.002)s.blocked+=dt;else s.blocked=Math.max(0,s.blocked-dt*2);if(s.blocked>1.1){s.mode='orient';s.speed=0;s.blocked=0;s.settle=0;}}}
 }
 // Continuous torso/arm blending across start, hold, interruption and departure.
 // No upper-body task while translating/turning; the existing planted-foot solver
 // remains authoritative, and a dedicated release dwell precedes the gait.
 let change=0;for(const key of Object.keys(s.pose)){const before=s.pose[key];s.pose[key]=approach(before,requested[key],dt*1.6);change=Math.max(change,Math.abs(s.pose[key]-before));}
 return{speed:actual/Math.max(dt,.001),attentionYaw:s.attention,pose:s.pose,active:change>.0006};
}
const q=new Quaternion(),e=new Euler();
export function applyStationPose(rig,pose){if(!rig?.bones||!pose)return;
 for(const [bone,value] of [['Head',pose.head],['Spine',pose.spine],['UpperArm_R',pose.rightUpper],['Forearm_R',pose.rightFore],['UpperArm_L',pose.leftUpper],['Forearm_L',pose.leftFore]]){const b=rig.bones[bone];if(!b||!Number.isFinite(value)||Math.abs(value)<1e-7)continue;e.set(value,0,0,'XYZ');q.setFromEuler(e);b.quaternion.multiply(q);}
 rig.root.updateMatrixWorld(true);
}
