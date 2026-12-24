import assert from 'node:assert/strict';
import {Vector3,PerspectiveCamera} from 'three';
import {cameraSolids,cameraCandidate,clearDistance,keepCameraClear} from './camera-rig.js';
const spots=[[0,9.8],[0,4],[0,.6],[0,-1.2],[2.2,-2],[-4,-2.1],[-8,-2.35],[-3.45,-3.8],[-3.45,-6.25],[0,-4.2],[6.5,-7.4],[6.5,-10.82],[7.6,-10.82],[12.1,-8],[-12.1,-8],[0,-18],[8.1,1.1],[-8.1,-2.4],[5.3,5.9],[9,12.5],[14.7,7],[-4.7,7.2],[5.4,7.2],[-6.95,5.05],[7.0,5.05],[-9.7,4.6],[3.2,6.6]];
let checked=0,min=Infinity;const failures=[];
for(const [x,z] of spots){for(const mobile of [false,true]){let old=new Vector3(x+1.5,4.5,z+6);
 for(let i=0;i<72;i++){
 const a=i*Math.PI/36,p=new Vector3(x,.08,z), c=cameraCandidate(p,a,z<-.5,mobile);const d=c.position.distanceTo(c.pivot);min=Math.min(d,min);
 if(d<2.15)failures.push([x,z,i,'distance',d.toFixed(2)]);
 if(clearDistance(c.pivot,c.position,false)+.01<d)failures.push([x,z,i,'blocked']);
 const next=keepCameraClear(c.pivot,old.clone().lerp(c.position,.3)); const n=next.distanceTo(c.pivot); if(clearDistance(c.pivot,next,false)+.01<n)failures.push([x,z,i,'smoothed blocked']);old=n<2.45?c.position:next;
 let dx=c.position.x-x,dz=c.position.z-z,lead=z<-.5?Math.min(1.3,Math.hypot(dx,dz)*.25):Math.min(.60,Math.hypot(dx,dz)*.14),ang=Math.atan2(dx,dz);const cam=new PerspectiveCamera(mobile?67:(z<-.5?64:70),mobile?390/844:16/9,.08,160);cam.position.copy(c.position);cam.lookAt(new Vector3(x-Math.sin(ang)*lead,.08+(z<-.5?(mobile?1.37:1.22):(1.56+Math.min(1,Math.max(0,(Math.hypot(dx,dz)-3.25)/1.03))*(mobile?.38:.50))),z-Math.cos(ang)*lead));cam.updateMatrixWorld();
 for(const h of [.08,2.24]){let v=new Vector3(x,h,z).project(cam);if(Math.abs(v.y)>1||Math.abs(v.x)>1)failures.push([x,z,i,'outside frame',h,v.y]);}
 checked++;
 }
}}
console.log({checked,shortest:min, failures:failures.length,examples:failures.slice(0,12)});assert.equal(failures.length,0);
