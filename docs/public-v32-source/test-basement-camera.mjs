import assert from 'node:assert/strict';import fs from 'node:fs';
import {Vector3,Raycaster,PerspectiveCamera} from 'three';
import {BASEMENT_CAMERA_BOXES,BASEMENT_PHYSICS_BOXES,BasementState} from './basement-level.js';
import {setCampusCameraBoxes,clearDistance,cameraCandidate} from './camera-rig.js';
import {basementOrbitTarget,createBasementOrbit,isBasementOrbitLevel,basementViewFov,basementFrameFov} from './basement-camera.js';
import {loadGeometry} from './test-gltf-loader.mjs';
setCampusCameraBoxes(BASEMENT_CAMERA_BOXES);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),pts=[[.8,-46.1],[0,-45.05],[-.85,-45.45],[.22163,-44.8595],[-1.2745,-45.1665],[-.624,-45.539],[3,-48],[-3,-50],[3.15,-52.66],[-3.6,-52.66],[0,-56.3],[1.8,-47.3],[-4.15,-52.66]];
let total=0,min=99;
for(const aspect of [393/643,390/844,16/9])for(let x=-4.15;x<3.4;x+=.35)for(let z=-57.7;z< -44.58;z+=.35){
 if(BASEMENT_PHYSICS_BOXES.some(([a,b,c,w,h,d])=>Math.hypot(Math.max(0,Math.abs(x-a)-w/2),Math.max(0,Math.abs(z-c)-d/2))<.345&&b-h/2<2.1))continue;
 for(let i=0;i<36;i++){const p=new Vector3(x,.08,z),yaw=i*Math.PI/18,r=basementOrbitTarget(p,yaw,aspect<1?67:64,aspect);assert(r,'missing '+[aspect,x,z,i]);assert.equal(r.blocked,0);assert(Math.abs(wrap(Math.atan2(r.position.x-x,r.position.z-z)-yaw))<1e-8);assert(r.position.y<=4.73);assert(clearDistance(p.clone().add(new Vector3(0,1.36,0)),r.position,false)+.025>=r.distance);total++;min=Math.min(min,r.distance)}
}
assert(total>50000);console.log('B1 actual proxy grid',total,'minimum safe close distance',min);
let oldJump=0,oldAngle=null;for(let i=0;i<=360;i++){let p=new Vector3(.8,.08,-46.1),r=cameraCandidate(p,i*Math.PI/180,true,true),a=Math.atan2(r.position.x-p.x,r.position.z-p.z);if(oldAngle!==null)oldJump=Math.max(oldJump,Math.abs(wrap(a-oldAngle)));oldAngle=a}assert(oldJump>1.5,'negative control old azimuth jump');
for(const hz of [30,60,120]){let max=0,angle=0,count=0;
 for(const [x,z] of pts)for(const sign of [1,-1]){const orbit=createBasementOrbit();let old=null;for(let n=0;n<=hz*8;n++){const yaw=sign*n*2*Math.PI/(hz*8),r=orbit.step(new Vector3(x,.08,z),yaw,1/hz,false,67,393/643);assert(r);assert(r.blocked===0);if(old){const step=wrap(r.bearing-old.bearing);assert(step*sign>=-1e-8);angle=Math.max(angle,Math.abs(step));max=Math.max(max,r.position.distanceTo(old.position))}assert(Math.abs(wrap(Math.atan2(r.position.x-x,r.position.z-z)-r.bearing))<1e-8);old=r;count++}orbit.reset();const reduced=orbit.step(new Vector3(x,.08,z),1.6,1/hz,true);assert(Math.abs(wrap(reduced.bearing-1.6))<1e-8)}
 assert(angle<=5/hz+.00001);assert(max<=15/hz+.015,'camera temporal movement '+max);console.log('B1 forward/reverse',hz,count,'max frame m',max,'max rad',angle)
}
const room=await loadGeometry('public/models/metric-basement-mobile.glb');room.scene.updateMatrixWorld(true);const meshes=[];room.scene.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.alphaTest)meshes.push(o)});const ray=new Raycaster();let rays=0;
for(const [x,z] of pts)for(let i=0;i<24;i++){const p=new Vector3(x,.08,z),r=basementOrbitTarget(p,i*Math.PI/12);assert(r);for(const y of [.7,1.35,2.05]){const pt=p.clone().add(new Vector3(0,y,0)),d=pt.distanceTo(r.position);ray.set(pt,r.position.clone().sub(pt).normalize());ray.far=d-.025;assert.equal(ray.intersectObjects(meshes,false).length,0,'actual opaque hit '+[x,z,i,y]);rays++}}
const main=fs.readFileSync('main.js','utf8');const state=new BasementState(),args={available:true,position:[0,.08,0],bearing:0,stage:1,actorYaw:0};assert(!isBasementOrbitLevel(state));assert(state.enter(args));assert.equal(state.level,'basement');assert(isBasementOrbitLevel(state));state.leave();assert(!isBasementOrbitLevel(state));assert(state.enter({...args,level:'rooftop'}));assert(!isBasementOrbitLevel(state));assert(main.includes('if(isBasementOrbitLevel(basementState)){'));assert(main.includes('basementOrbit.reset();clearInput()'));assert(main.includes('Math.cos(actualBearing)'));console.log('B1 actual opaque mesh rays',rays,'PASS; no physics or other-floor camera change');

// V74 optical framing: the solver uses the proven V73 aperture, not the wider
// display aperture. Measure the real projection from the same actual safe poses.
assert(main.includes('basementOrbit.step(pos,yaw,dt,reduced,basementFrameFov(mobile),camera.aspect)'));
assert(main.includes('camera.fov=isBasementOrbitLevel(basementState)?basementViewFov(mobile):(mobile?67:(pos.z<-.5?64:66))'));
assert(main.includes('const fov=basementViewFov(mobile);'));
assert.equal(basementFrameFov(true),67);assert.equal(basementFrameFov(false),64);
assert.equal(basementViewFov(true),78);assert.equal(basementViewFov(false),72);
for(const [mobile,aspect] of [[true,393/643],[true,390/844],[false,16/9]]){
 const oldFov=basementFrameFov(mobile),newFov=basementViewFov(mobile),coverage=Math.tan(newFov*Math.PI/360)/Math.tan(oldFov*Math.PI/360);
 assert(coverage>1.15&&coverage<1.24);let minHeight=99,maxHeight=0,n=0;
 for(const [x,z] of pts)for(let i=0;i<36;i++){
  const p=new Vector3(x,.08,z),pose=basementOrbitTarget(p,i*Math.PI/18,oldFov,aspect);assert(pose);
  const camera=new PerspectiveCamera(oldFov,aspect,.05,100);camera.position.copy(pose.position);camera.lookAt(p.clone().add(new Vector3(0,1.15,0)));camera.updateMatrixWorld(true);
  const body=[[0,.21],[.7,.31],[1.35,.31],[2.16,.13]].flatMap(([h,r])=>[0,1,2,3,4,5,6,7].map(k=>p.clone().add(new Vector3(Math.sin(k*Math.PI/4)*r,h,Math.cos(k*Math.PI/4)*r))));
  const old=body.map(v=>v.clone().project(camera));camera.fov=newFov;camera.updateProjectionMatrix();
  const next=body.map(v=>v.clone().project(camera));for(let j=0;j<next.length;j++){assert(Math.abs(next[j].y-old[j].y/coverage)<1e-7);assert(Math.abs(next[j].x-old[j].x/coverage)<1e-7);assert(Math.abs(next[j].y)<=Math.abs(old[j].y)+1e-7&&Math.abs(next[j].x)<=Math.abs(old[j].x)+1e-7);assert(Math.abs(next[j].z-old[j].z)<1e-7)}
  const nh=(Math.max(...next.map(v=>v.y))-Math.min(...next.map(v=>v.y)))/2;
  const nw=(Math.max(...next.map(v=>v.x))-Math.min(...next.map(v=>v.x)))/2;
  assert(Math.max(nh,nw)>.12,'projected body envelope too small');minHeight=Math.min(minHeight,nh);maxHeight=Math.max(maxHeight,nh);n++;
 }
 console.log('B1 optical coverage',mobile?'compact':'desktop',aspect.toFixed(3),n,'safe poses width/height gain',((coverage-1)*100).toFixed(1)+'%','area gain',((coverage*coverage-1)*100).toFixed(1)+'%','projected body height% range',(minHeight*100).toFixed(1),(maxHeight*100).toFixed(1));
}
