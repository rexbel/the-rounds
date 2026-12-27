import assert from 'node:assert/strict';
import {Vector3,PerspectiveCamera} from 'three';
import {cameraSolids,cameraCandidate,clearDistance,keepCameraClear} from './camera-rig.js';
const spots=[[0,9.8],[0,4],[0,.6],[0,-1.2],[2.2,-2],[-4,-2.1],[-8,-2.35],[-3.45,-3.8],[-3.45,-6.25],[0,-4.2],[6.5,-7.4],[6.5,-10.82],[7.6,-10.82],[12.1,-8],[-12.1,-8],[0,-18],[8.1,1.1],[-8.1,-2.4],[5.3,5.9],[9,12.5],[14.7,7],[-4.7,7.2],[5.4,7.2],[-6.95,5.05],[7.0,5.05],[-9.7,4.6],[3.2,6.6],[9.7,-8.6],[10.4,-12.0],[10.4,-13.72],[9.25,-14.25]];
let checked=0,min=Infinity;const failures=[];
for(const [x,z] of spots){for(const mobile of [false,true]){let old=new Vector3(x+1.5,4.5,z+6);
 for(let i=0;i<72;i++){
 const a=i*Math.PI/36,p=new Vector3(x,.08,z), c=cameraCandidate(p,a,z<-.5,mobile);const d=c.position.distanceTo(c.pivot);min=Math.min(d,min);
 if(d<2.15)failures.push([x,z,i,'distance',d.toFixed(2)]);
 if(clearDistance(c.pivot,c.position,false)+.01<d)failures.push([x,z,i,'blocked']);
 const next=keepCameraClear(c.pivot,old.clone().lerp(c.position,.3)); const n=next.distanceTo(c.pivot); if(clearDistance(c.pivot,next,false)+.01<n)failures.push([x,z,i,'smoothed blocked']);old=n<2.45?c.position:next;
 let dx=c.position.x-x,dz=c.position.z-z,lead=z<-.5?Math.min(1.3,Math.hypot(dx,dz)*.25):Math.min(.60,Math.hypot(dx,dz)*.14),ang=Math.atan2(dx,dz);const cam=new PerspectiveCamera(mobile?67:(z<-.5?64:66),mobile?390/844:16/9,.08,160);cam.position.copy(c.position);cam.lookAt(new Vector3(x-Math.sin(ang)*lead,.08+(z<-.5?(mobile?1.37:1.22):(1.56+Math.min(1,Math.max(0,(Math.hypot(dx,dz)-3.25)/1.03))*(mobile?.38:.50))),z-Math.cos(ang)*lead));cam.updateMatrixWorld();
 for(const h of [.08,2.24]){let v=new Vector3(x,h,z).project(cam);if(Math.abs(v.y)>1||Math.abs(v.x)>1)failures.push([x,z,i,'outside frame',h,v.y]);}
 checked++;
 }
}}
console.log({checked,shortest:min, failures:failures.length,examples:failures.slice(0,12)});assert.equal(failures.length,0);

for(const aspect of [16/9,2.0,390/844]){const mobile=aspect<1,p=new Vector3(0,.08,9.8),c=cameraCandidate(p,mobile?.13:.26,false,mobile),cam=new PerspectiveCamera(mobile?67:66,aspect,.08,160);cam.position.copy(c.position);const d=c.position.clone().sub(p),a=Math.atan2(d.x,d.z),h=Math.hypot(d.x,d.z),lead=Math.min(.6,h*.14);cam.lookAt(new Vector3(-Math.sin(a)*lead,.08+1.56+Math.min(1,Math.max(0,(h-3.25)/1.03))*(mobile?.38:.50),9.8-Math.cos(a)*lead));cam.updateMatrixWorld();for(const y of [.08,2.24]){const v=new Vector3(0,y,9.8).project(cam);assert(Math.abs(v.x)<.9&&Math.abs(v.y)<.9,'Arrival avatar cropped')};if(!mobile){const marquee=new Vector3(0,5.4,3.2).project(cam);assert(marquee.x>.06&&marquee.x<.35,'Expected three-quarter marquee composition');const westStreet=new Vector3(-16,1,0).project(cam);assert(westStreet.x<-.38&&westStreet.x>-.90,'Expected receding west street visible')}}
