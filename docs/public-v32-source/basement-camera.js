/** B1-only orbit. Never choose a different azimuth to gain boom length.
 * Camera-only upper west trim follows source M01 opaque surface at x=-4.1125
 * y=3.080..3.268 z=-59.027..-48.813, plus neighboring fixtures. No physics. */
import {Vector3,Box3,Ray} from 'three';
import {clearDistance} from './camera-rig.js';
export const B1_CAMERA_TRIM=Object.freeze([-4.32,3.28,-53.92,.48,.56,10.28]);
const [x,y,z,w,h,d]=B1_CAMERA_TRIM,trim=new Box3(new Vector3(x-w/2,y-h/2,z-d/2),new Vector3(x+w/2,y+h/2,z+d/2)),skin=trim.clone().expandByScalar(.12);
const ray=new Ray(),direction=new Vector3(),hit=new Vector3();
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const PROFILES=[[3.1,1.8],[2.6,2.1],[2,2.5],[1.4,2.9],[.95,3.2],[.5,3.23],[.25,3.25],[.16,2.75],[.12,2.2],[.12,1.5],[.08,1.1]];
const BODY=[0,.7,1.35,2.16];
function distance(a,b,padded=true){
 let clear=clearDistance(a,b,padded);const len=direction.subVectors(b,a).length();if(len<1e-6)return 0;ray.set(a,direction.divideScalar(len));const box=padded?skin:trim;
 if(box.containsPoint(a)){if(!ray.intersectBox(box,hit)||a.distanceTo(hit)>(padded?.14:.04))return 0}else if(ray.intersectBox(box,hit))clear=Math.min(clear,Math.max(0,a.distanceTo(hit)-.08));return clear
}
function frame(radius,rise,fov,aspect){const eyeY=1.36+rise,aim=1.15,centerAngle=Math.atan2(aim-eyeY,radius),tan=Math.tan(fov*Math.PI/360),tanH=tan*Math.max(.34,aspect);let max=0;
 for(const b of BODY){const angle=Math.atan2(b-eyeY,radius)-centerAngle;const depth=radius*Math.cos(centerAngle)+(b-eyeY)*Math.sin(centerAngle);if(depth<=.08)return false;max=Math.max(max,Math.abs(Math.tan(angle)/tan),(b>=2?.13:b<.1?.21:.31)/(depth*tanH))}
 return max<=.96
}
function candidate(pos,pivot,bearing,radius,rise,fov,aspect){
 const full=pivot.clone().add(new Vector3(Math.sin(bearing)*radius,rise,Math.cos(bearing)*radius)),len=pivot.distanceTo(full),open=distance(pivot,full);if(open<.85)return null;
 const point=pivot.clone().lerp(full,open/len),r=Math.hypot(point.x-pos.x,point.z-pos.z),up=point.y-pivot.y;
 // Stay under the actual opaque shell, away from the high core fittings.
 if(r<.025||point.y>4.73||point.x< -4.52||point.x>3.74||point.z< -58.08||point.z> -44.24||!frame(r,up,fov,aspect))return null;
 let blocked=0,headBlocked=false;for(const body of BODY){const from=pos.clone().add(new Vector3(0,body,0));if(distance(from,point,false)+.025<from.distanceTo(point)){blocked++;if(body>=1.35)headBlocked=true}}
 if(headBlocked)return null;
 return{position:point,bearing,radius:r,rise:up,distance:open,blocked,score:100-blocked*30-Math.abs(r-2.0)*1.1-Math.abs(up-2.65)*.8-open*.08}
}
export function basementOrbitTarget(pos,bearing,fov=67,aspect=393/643,previous=null,turn=0){
 const pivot=pos.clone().add(new Vector3(0,1.36,0));let best=null;
 for(const [r,h] of PROFILES){const c=candidate(pos,pivot,bearing,r,h,fov,aspect);if(!c)continue;
  if(previous){
   // Anticipate the shrinking boom before the player rotates into a wall.
   // Prefer a continuous profile that is also valid slightly ahead.
   for(const ahead of turn?[.14,.28,.42,.56]:[]){const probe=candidate(pos,pivot,bearing+turn*ahead,r,h,fov,aspect);
    if(!probe)c.score-=18;else c.score-=Math.hypot(probe.radius-c.radius,probe.rise-c.rise)*3;
   }
   c.score-=Math.hypot(c.radius-previous.radius,c.rise-previous.rise)*5;
  }
  if(!best||c.score>best.score)best=c
 }
 return best
}
export const isBasementOrbitLevel=state=>state.active&&state.level==='basement';
// Optical zoom only: preserve the V73 stricter framing limits for all pose selection.
export const basementViewFov=mobile=>mobile?78:72;
export const basementFrameFov=mobile=>mobile?67:64;
export function createBasementOrbit(){
 let state=null;
 return{reset(){state=null},step(pos,requested,dt,reduced,fov=67,aspect=393/643){
  const previous=state,delta=previous?wrap(requested-previous.bearing):0;
  const bearing=!previous||reduced?requested:previous.bearing+Math.sign(delta)*Math.min(Math.abs(delta),Math.abs(delta)*(1-Math.exp(-dt*10)),Math.max(0,dt)*5);
  let target=basementOrbitTarget(pos,bearing,fov,aspect,previous,Math.abs(delta)>.002?Math.sign(delta):0);
  if(!target){ // Preserve the previous bearing only when the geometry has no valid pose.
   if(previous)target=basementOrbitTarget(pos,previous.bearing,fov,aspect);
   if(!target)return null;
  }
  if(previous&&!reduced){
   const pivot=pos.clone().add(new Vector3(0,1.36,0)),ease=1-Math.exp(-dt*9);
   // In polar space evaluate the shortest feasible transition before a more
   // compressed safe position. No straight line through the avatar.
   for(const t of [ease,Math.max(ease,.35),.65,1]){
    const trial=candidate(pos,pivot,target.bearing,previous.radius+(target.radius-previous.radius)*t,previous.rise+(target.rise-previous.rise)*t,fov,aspect);
    if(trial&&trial.blocked<=target.blocked){target=trial;break}
   }
  }
  state=target;return target
 }}
}
