import {Vector3, Box3, Ray} from 'three';
import {DIRECTORY} from './campus-map.js';
import {WEST_SPAWN_BIKE_BOX,WEST_SPAWN_PLANT_BOX} from './west-spawn-layout.js';
import {retiredCameraBoxes,interiorCameraBoxes} from './interior-layout.js';
// Authored opaque architecture and furniture. These are camera blockers, not
// character colliders: the visible building is taller than its navigation mesh.
const solids=[];
const add=(x,y,z,w,h,d)=>{const tuple=[x,y,z,w,h,d];if(retiredCameraBoxes.some(b=>b.every((v,i)=>Math.abs(v-tuple[i])<1e-5)))return;solids.push(new Box3(new Vector3(x-w/2,y-h/2,z-d/2),new Vector3(x+w/2,y+h/2,z+d/2)));};
for(const s of [-1,1]){
 add(s*8.1,4.35,-.80,10.7,8.7,2.35); add(s*2.62,3.3,.38,.42,6.6,.76);
 add(s*12.8,3.5,-9.3,.35,7,18.6);add(s*10.4,3.65,-10,4,.34,15.5);
 // Nearest brownstones flank the walkable courtyard.
 const rowStart=s<0?21.3:18.5;add(s*rowStart,4.25,-2.12,6.8,8.8,8.4);add(s*(rowStart+6.8),5.25,-2.12,6.8,10.8,8.4);
 for(const z of [-3,-9,-15])add(s*7.8,3.2,z,.42,6.4,.42);
 for(const z of [-3.3,-7.4,-14.4])add(s*10.8,.68,z,1.05,1.36,2.8);
 add(s*10.2,.46,-10.6,1.2,.12,2);
}
add(-13.08,4.3,-9.25,.79,8.6,18.55);
for(const x of [-5.50,5.50])add(x,2.52,.36,.82,5.04,.70);
add(0,5.47,1.48,10.22,1.02,4.04);add(0,6.55,-.33,5.8,2.2,.67);add(0,3.5,0,5.05,.16,.25);add(0,3.5,-18.5,25.8,7,.35);
add(-5.4,.69,-5.45,4.77,1.38,1.27);for(const x of [-6.15,-4.65])add(x,1.72,-5.45,.88,.58,.15);
add(6.5,.65,-11.9,1.17,1.24,.64);add(6.5,1.62,-12,1.6,.95,.13);add(6.5,.75,-14.8,1.75,1.5,2.95);add(9,.55,-15,1.1,1.06,.83);
for(const [x,z] of [[-7.5,-2.6],[7.1,-2.4],[-4,-10],[1.9,-9.8],[-3.3,-16],[3.2,-16.7],[-5.7,5.9],[5.7,5.9],[-10,8],[10,8]])add(x,.42,z,.94,.84,.94);
for(const x of [-11,-6,6,11])add(x,1.95,10.4,.22,3.9,.22);
// Landscape meshes have authored stems/furniture; foliage is handled by the depth silhouette.
for(const [x,z] of [[-5.7,7.2],[6.4,7.2]]){add(x,1.85,z,.53,3.7,.53);add(x,4.55,z,3.35,1.8,3.35)}
for(const [x,z] of [[-6.95,4.3],[7.0,4.3]])add(x,.53,z,2.30,1.06,.62);
for(const x of [-3.8,3.8])for(const z of [2.2,6.6,10.8])add(x,.45,z,.38,.90,.38);
add(-11.1,.81,4.6,1.94,1.68,4.36);add(4.92,.80,3.42,1.55,1.60,.55);add(-8.74,.58,7.05,1.0,1.16,1.65);add(9.10,4.11,1.12,7.9,.35,2.58);add(9.10,6.42,1.12,7.9,.30,2.58);
// Include each transparent partition's opaque top rail, not the glass itself.
for(const [x,w] of [[3.8,1.1],[10.1,3.8]])add(x,3.4,-10.25,w,.08,.15);
add(2.9,3.4,-14.5,.10,.09,8.1);
for(const [,x,y,z,w,h,d] of interiorCameraBoxes)add(x,y,z,w,h,d);
add(...DIRECTORY.box);
export const cameraSolids=solids;
const pad=.22, padded=solids.map(b=>b.clone().expandByScalar(pad));
let baseCount=solids.length;export function activateWestWingCamera(spawnLane=false){for(const [center,z] of [[-21.3,-2.12],[-28.1,-2.12],[-11.1,4.6],...(spawnLane?[[-3.4,8.25],[-8.74,7.05],[-10,8]]:[])]){const i=solids.findIndex(b=>Math.abs((b.min.x+b.max.x)/2-center)<1e-6&&Math.abs((b.min.z+b.max.z)/2-z)<1e-6);if(i<0||i>=baseCount)throw Error('Missing old West camera box');solids.splice(i,1);padded.splice(i,1);baseCount--}if(spawnLane)for(const [x,y,z,w,h,d] of [DIRECTORY.box,WEST_SPAWN_BIKE_BOX,WEST_SPAWN_PLANT_BOX]){const b=new Box3(new Vector3(x-w/2,y-h/2,z-d/2),new Vector3(x+w/2,y+h/2,z+d/2));solids.push(b);padded.push(b.clone().expandByScalar(pad));baseCount++}}
export function setCampusCameraBoxes(boxes=[]){solids.splice(baseCount);padded.splice(baseCount);for(const [x,y,z,w,h,d] of boxes){const b=new Box3(new Vector3(x-w/2,y-h/2,z-d/2),new Vector3(x+w/2,y+h/2,z+d/2));solids.push(b);padded.push(b.clone().expandByScalar(pad))}}
const ray=new Ray(),hit=new Vector3(),dir=new Vector3();
export function clearDistance(origin,end,radius=true){
 const length=dir.subVectors(end,origin).length();if(length<1e-6)return 0;dir.divideScalar(length);ray.set(origin,dir);
 let max=length;
 for(const box of radius?padded:solids){
  if(box.containsPoint(origin)){
   // The shoulder can be near a wall: allow outward movement only when
   // the ray exits the padded skin immediately, never through its thickness.
   if(ray.intersectBox(box,hit)&&origin.distanceTo(hit)<(radius?.25:.05))continue;
   max=0;break;
  }
  if(ray.intersectBox(box,hit)){const d=origin.distanceTo(hit);if(d<max)max=Math.max(0,d-.10)}
 }
 return max;
}
export function cameraCandidate(pos,yaw,indoor,mobile,profile=null){
 const pivot=pos.clone().add(new Vector3(0,1.36,0));
 const dist=profile?.dist??(indoor?4.65:4.02), rise=profile?.rise??(indoor?2.03:.90);
 let best=null;
 // Prefer requested bearing. Only choose an alternative when the primary
 // would put the camera so close that the player is cropped.
 const offsets=profile?.dense?[0,...Array.from({length:18},(_,i)=>(i+1)*Math.PI/18).flatMap(v=>[v,-v])]:[0,.52,-.52,1.05,-1.05,1.57,-1.57,2.36,-2.36,Math.PI];
 for(const offset of offsets){
  const a=yaw+offset, full=pivot.clone().add(new Vector3(Math.sin(a)*dist,rise+(mobile?.08:0),Math.cos(a)*dist));
  const len=pivot.distanceTo(full), open=clearDistance(pivot,full);
  const score=profile?.dense?Math.min(open,3.45)-Math.abs(offset)*.12+(open>=2.0?2:0):Math.min(open,3.65)-Math.abs(offset)*.36;
  if(best===null||score>best.score)best={pivot,position:pivot.clone().lerp(full,open/len),distance:open,score,angle:a};
  if(offset===0&&open>=3.45)break;
 }
 return best;
}
export function keepCameraClear(pivot,point){const length=pivot.distanceTo(point);if(length<1e-6)return point.clone();return pivot.clone().lerp(point,clearDistance(pivot,point)/length)}
