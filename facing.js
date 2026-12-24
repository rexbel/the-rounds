/** Anatomical heading contract of the actual exported doctor GLB: +Y up,
 * +Z front (eyes/nose/toes), model local origin at ground. No 180° correction.
 * World yaw uses Three.js rotation.y. Never infer facing from screen-space
 * camera direction or confuse the camera bearing with actor orientation. */
export const MODEL_FRONT=Object.freeze([0,0,1]);
export const headingYaw=(dx,dz)=>Math.atan2(dx,dz);
export const headingError=(target,current)=>Math.atan2(Math.sin(target-current),Math.cos(target-current));
export function forwardDot(yaw,dx,dz){const d=Math.hypot(dx,dz);return d>1e-7?(Math.sin(yaw)*dx+Math.cos(yaw)*dz)/d:1}
export function turnTowards(yaw,target,maxTravel){const d=headingError(target,yaw);return yaw+Math.max(-maxTravel,Math.min(maxTravel,d))}
export function resolvedForward(yaw,dx,dz,minDot=.42){return forwardDot(yaw,dx,dz)>=minDot;}
