/** Isolated entry-only turntable state: deterministic shortest-arc easing,
 * no gameplay/camera/player physics authority. A reduced-motion change snaps
 * to the target, and static stages never spin without input.
 */
const TAU=Math.PI*2;
export const wrapAngle=x=>((x+Math.PI)%TAU+TAU)%TAU-Math.PI;
export class EntryTurntable{
 constructor(){this.angle=0;this.target=0;this.speed=0}
 get moving(){return Math.abs(wrapAngle(this.target-this.angle))>.002}
 turn(delta){if(!Number.isFinite(delta))return;this.target=wrapAngle(this.target+delta)}
 reset(){this.target=0}
 advance(dt,reduced=false){
  const delta=wrapAngle(this.target-this.angle),seconds=Math.max(0,Math.min(.10,Number.isFinite(dt)?dt:0));
  const previous=this.angle;
  this.angle=reduced||Math.abs(delta)<.002?this.target:wrapAngle(this.angle+delta*(1-Math.exp(-seconds*9)));
  this.speed=reduced||!seconds?0:Math.abs(wrapAngle(this.angle-previous))/seconds;
  return this.angle;
 }
}
