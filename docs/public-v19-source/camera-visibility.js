import {Box3,Vector3,Ray} from 'three';
import {ENTRANCE,entranceCenter} from './door-motion.js';
import {cameraSolids,clearDistance,keepCameraClear} from './camera-rig.js';
const V=(x,y,z)=>new Vector3(x,y,z),ray=new Ray(),dir=new Vector3(),hit=new Vector3();
const box=(x,y,z,w,h,d)=>new Box3(V(x-w/2,y-h/2,z-d/2),V(x+w/2,y+h/2,z+d/2));
const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const mainDoorCameraZone=p=>Math.abs(p.x)<3.05&&Math.abs(p.z-ENTRANCE.z)<2.45;
// Exact runtime opaque members from configureScene's two moving leaf groups.
// Transparent pane deliberately excluded, actual safety stripe included.
export function entranceOpaqueBoxes(fraction){const out=[];for(const s of [-1,1]){const c=entranceCenter(s,fraction);for(const x of [-.91,.91])out.push(box(c+x,1.65,.10,.055,3.28,.085));for(const y of [.04,3.28])out.push(box(c,y,.10,1.84,.08,.09));out.push(box(c,1.14,.145,1.79,.08,.033))}return out}
// Exact complete box components in the original Powder coated metal source
// (same hospital variants): lower central jambs at ±1.93; transom and upper
// mullions. Existing cameraSolids omitted the two narrow central jambs.
export function entranceStaticOpaqueBoxes(){return [box(-1.93,1.7,.07,.062,3.4,.11),box(1.93,1.7,.07,.062,3.4,.11),box(0,3.46,.02,5.06,.13,.19),...[-2.46,-1.22,0,1.22,2.46].map(x=>box(x,4.20,.08,.052,1.43,.095))]}
function rayLength(origin,end,boxes,margin=0){const length=dir.subVectors(end,origin).length();if(length<1e-7)return 0;dir.divideScalar(length);ray.set(origin,dir);let max=length;for(const b of boxes){if(b.containsPoint(origin))continue;if(ray.intersectBox(b,hit)){const d=origin.distanceTo(hit);if(d<max&&d<length-.02)max=Math.max(0,d-margin)}}return max}
function localBoxes(pos,door){const near=cameraSolids.filter(b=>b.distanceToPoint(pos)<5.4);if(door)return near;return near.filter(b=>b.max.y<=2.05&&b.min.y<1.4&&((b.max.x-b.min.x)<5.5&&(b.max.z-b.min.z)<4.5))}
const body=[{h:.20,w:1},{h:.54,w:1},{h:.88,w:1.5},{h:1.15,w:2},{h:1.42,w:3},{h:1.69,w:3},{h:1.90,w:3}];
export function bodyObstruction(pos,eye,boxes){const a=Math.atan2(eye.x-pos.x,eye.z-pos.z),r=V(Math.cos(a),0,-Math.sin(a));let total=0;for(const {h,w} of body){const p=pos.clone().add(V(0,h,0));if(rayLength(eye,p,boxes)<eye.distanceTo(p)-.025)total+=w;if(h===.88||h===1.42||h===1.69)for(const sign of [-1,1]){const q=p.clone().addScaledVector(r,.19*sign);if(rayLength(eye,q,boxes)<eye.distanceTo(q)-.025)total+=w*.55}}return total}
const maxOffset=.64;
export function createBodyVisibilityCamera(){let previous=null;return{
 reset(){previous=null},
 choose(pos,base,indoor,mobile,fraction,requestedYaw=base.angle,dt=1/60,reduced=false){
  const door=mainDoorCameraZone(pos),near=localBoxes(pos,door),dynamic=door?[...entranceOpaqueBoxes(fraction),...entranceStaticOpaqueBoxes()]:[],solids=[...near,...dynamic];
  if(!solids.length){previous=null;return base}
  const baseline=bodyObstruction(pos,base.position,solids),dynamicBlocked=door&&rayLength(base.pivot,base.position,dynamic,.065)<base.distance-.015;
  // Search small orbit corrections and modest upward boom variants only. The
  // existing global collision solver still chooses the original base bearing.
  const baseHoriz=Math.hypot(base.position.x-pos.x,base.position.z-pos.z),baseRise=base.position.y-base.pivot.y;
  function candidate(offset,y){
   const a=base.angle+offset,h=baseHoriz,full=base.pivot.clone().add(V(Math.sin(a)*h,baseRise+y,Math.cos(a)*h)),len=base.pivot.distanceTo(full),open=Math.min(clearDistance(base.pivot,full),door?rayLength(base.pivot,full,dynamic,.065):len);
   if(open<2.4||Math.abs(angleDelta(a,base.angle))>maxOffset+.001)return null;
   const point=base.pivot.clone().lerp(full,open/len),blocked=bodyObstruction(pos,point,solids),score=blocked*8+Math.abs(offset)*4+y*1.8+Math.max(0,base.distance-open)*2+Math.abs(angleDelta(a,requestedYaw))*.20;
   return{...base,position:point,distance:open,angle:a,bodyAdjusted:true,bodyBlocked:blocked,bodyBaseline:baseline,score,offset,rise:y,door};
  }
  if(baseline<=.01&&!dynamicBlocked){
   if(previous&&!reduced){const decay=Math.exp(-Math.max(0,dt)*5),o=previous.offset*decay,y=previous.rise*decay,prior=candidate(o,y);if(prior&&prior.bodyBlocked<=.01&&(Math.abs(o)>.018||y>.018)){previous={offset:o,rise:y};return prior}}
   previous=null;return base;
  }
  let best=null,prior=null;
  for(const offset of [0,.12,-.12,.24,-.24,.38,-.38,.52,-.52,.64,-.64])for(const y of [0,.24,.48,.72]){
   const option=candidate(offset,y);if(!option)continue;
   if(!best||option.score<best.score)best=option;
   if(previous&&Math.abs(previous.offset-offset)<.01&&Math.abs(previous.rise-y)<.01)prior=option;
  }
  if(prior&&best&&prior.score<=best.score+.45&&prior.bodyBlocked<=best.bodyBlocked+.01)best=prior;
  if(!best||best.bodyBlocked>=baseline-.05&&!dynamicBlocked){previous=null;return base}
  previous={offset:best.offset,rise:best.rise};return best
 }
 }}
// Clamp the interpolated camera against the same actual thin opaque frame,
// never against transparent glass. It is independent of physical door KCC.
export function keepEntranceCameraClear(pivot,point,fraction){const len=pivot.distanceTo(point);if(len<1e-7)return point.clone();const open=rayLength(pivot,point,[...entranceOpaqueBoxes(fraction),...entranceStaticOpaqueBoxes()],.065);return pivot.clone().lerp(point,open/len)}

// Same ordinary exponential camera damping, but at the local entrance avoid
// the legacy immediate 2.45m alternative-bearing snap. When current camera
// would hit the thin door post, look for a nearby clear damped point first.
export function smoothBodyCamera(pos,old,target,dt,reduced,fraction,local){
 const pivot=target.pivot,ease=reduced?1:1-Math.exp(-dt*7),door=mainDoorCameraZone(pos);
 const clamp=p=>{const q=keepCameraClear(pivot,p);return door?keepEntranceCameraClear(pivot,q,fraction):q};
 let next=clamp(old.clone().lerp(target.position,ease));
 if(!local||reduced){const safeTarget=clamp(target.position);if(next.distanceTo(pivot)<2.45&&safeTarget.distanceTo(pivot)>next.distanceTo(pivot)+.28)next.copy(safeTarget);return next}
 if(next.distanceTo(pivot)>=2.3)return next;
 const from=Math.atan2(old.x-pos.x,old.z-pos.z),to=Math.atan2(target.position.x-pos.x,target.position.z-pos.z),delta=angleDelta(to,from),maxTurn=Math.max(.035,dt*3.4),step=Math.max(-maxTurn,Math.min(maxTurn,delta));
 const wanted=from+step,h=Math.hypot(target.position.x-pos.x,target.position.z-pos.z),y=old.y+(target.position.y-old.y)*ease;
 const alternate=clamp(V(pos.x+Math.sin(wanted)*h,y,pos.z+Math.cos(wanted)*h));
 if(alternate.distanceTo(pivot)>next.distanceTo(pivot)+.15)next=alternate;
 // In a true near collision, prioritize a safe view over smoothness. No
 // crossing opaque walls; this is only the existing emergency clearance.
 if(next.distanceTo(pivot)<1.85){const safeTarget=clamp(target.position);if(safeTarget.distanceTo(pivot)>next.distanceTo(pivot)+.5)next.copy(safeTarget)}
 return next;
}
