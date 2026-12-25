import {headingYaw,headingError,turnTowards,forwardDot} from './facing.js';
// Gameplay locomotion owns velocity; skinned locomotion only owns pose.
// Limits are design targets, not a physiological or clinical claim.
export const MOTION_TEMPO = Object.freeze({walk:1.45,quickWalk:1.8,guide:1.72,acceleration:5.8,braking:6.5,turnRate:7.5});
export function stepPlanarVelocity(velocity,desired,dt){
 const dx=desired.x-velocity.x,dz=desired.z-velocity.z,change=Math.hypot(dx,dz);
 if(change<1e-5){velocity.copy(desired);return velocity;}
 const v=Math.hypot(velocity.x,velocity.z),d=Math.hypot(desired.x,desired.z);
 const decelerate=d<v||velocity.x*desired.x+velocity.z*desired.z<0;
 const step=Math.min(change,Math.max(0,Number.isFinite(dt)?dt:0)*(decelerate?MOTION_TEMPO.braking:MOTION_TEMPO.acceleration));
 velocity.x+=dx/change*step;velocity.z+=dz/change*step;velocity.y=0;return velocity;
}
export function guideApproachSpeed(distance){return Math.min(MOTION_TEMPO.guide,Math.max(0,(distance-.19)*3.0+.12));}

/** Brake forward before a sharp direction change, then pivot and start.
 * Pose remains forward-facing throughout: turn before physical translation,
 * never intentionally backpedal through a generic forward locomotion cycle.
 * `desired` is world input/guide vector, `velocity` is authoritative state. */
export function stepFacingMotion(actor,velocity,desired,dt,reduced=false){
 const d=Math.hypot(desired.x,desired.z),v=Math.hypot(velocity.x,velocity.z),yaw=actor.rotation.y;
 const work=actor.__facingBrake||(actor.__facingBrake=desired.clone().set(0,0,0));
 if(d<.025){stepPlanarVelocity(velocity,work,dt);if(velocity.length()<.035)velocity.set(0,0,0);return 'stop';}
 const target=headingYaw(desired.x,desired.z),travel=v>.065?headingYaw(velocity.x,velocity.z):yaw;
 // A reversal brakes along the previous forward heading before the torso
 // pivots. This avoids old after-displacement yaw smoothing, which let a
 // forward gait travel backwards for several frames during abrupt input.
 if(v>.065&&Math.abs(headingError(target,travel))>.78){actor.rotation.y=reduced?travel:turnTowards(yaw,travel,MOTION_TEMPO.turnRate*dt);stepPlanarVelocity(velocity,work,dt);if(velocity.length()<.065)velocity.set(0,0,0);return 'brake';}
 actor.rotation.y=reduced?target:turnTowards(yaw,target,MOTION_TEMPO.turnRate*dt);
 if(Math.abs(headingError(target,actor.rotation.y))>.42){stepPlanarVelocity(velocity,work,dt);if(velocity.length()<.065)velocity.set(0,0,0);return 'pivot';}
 stepPlanarVelocity(velocity,desired,dt);
 if(velocity.length()>.035){const veer=headingYaw(velocity.x,velocity.z);actor.rotation.y=reduced?veer:turnTowards(actor.rotation.y,veer,MOTION_TEMPO.turnRate*dt);if(forwardDot(actor.rotation.y,velocity.x,velocity.z)<.73){velocity.set(0,0,0);return 'pivot';}}
 return 'walk';
}
