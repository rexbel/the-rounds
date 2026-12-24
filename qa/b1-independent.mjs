/** Independent B1 acceptance with deterministic actual module/asset tests.
 * Run: node qa/b1-independent.mjs /absolute/path/to/candidate
 * Negative controls use intentionally altered observations, never edit app source.
 */
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';
const dir=path.resolve(process.argv[2]||process.cwd()),M=p=>import(pathToFileURL(path.join(dir,p)).href);
const {Vector3,Box3,Ray,PerspectiveCamera,Raycaster}=await M('node_modules/three/build/three.module.js');
const {GLTFLoader}=await M('node_modules/three/examples/jsm/loaders/GLTFLoader.js');
const {EntryState}=await M('entry-experience.js'),C=await M('campus-map.js'),{directoryEligible,directoryPoint}=await M('world-interactions.js'),{cameraSolids,clearDistance,cameraCandidate}=await M('camera-rig.js');
const {LANDMARKS,DIRECTORY,ROOM_BOUNDS,CANONICAL_ROUTES,mapMarkup,drawDirectory}=C;
const reports=[],failures=[];
function check(name,fn){try{const result=fn();reports.push({name,pass:true,...(result||{})})}catch(e){reports.push({name,pass:false,error:e.message});failures.push(name)}}
const approx=(a,b,t=1e-6)=>assert(Math.abs(a-b)<=t,'observed '+a+' expected '+b);
const neg=(fn)=>assert.throws(fn,undefined,'Deliberate wrong observation unexpectedly accepted');
const V=(x=0,y=0,z=0)=>new Vector3(x,y,z);
const ids=['hospital','doctor','landscape','streetscape','directory','physics','vignette'];
check('Entry fail-closed missing resource and unknown ID',()=>{
 for(const hold of ids){const entry=new EntryState();for(const id of ids.filter(n=>n!==hold))entry.complete(id);
 assert(!entry.ready(),'missing '+hold+' falsely ready');entry.complete('fake-id');entry.complete(ids.find(x=>x!==hold));assert(!entry.ready(),'unknown or duplicate resource falsely ready');assert(!entry.start());assert(entry.progress<1);
 entry.complete(hold);assert(entry.ready());assert.equal(entry.progress,1);assert(entry.start());assert(!entry.start());}
 for(const hold of ids){const entry=new EntryState();for(const id of ids.filter(n=>n!==hold))entry.complete(id);entry.fail();entry.complete(hold);assert(!entry.ready());assert(!entry.start());assert.equal(entry.phase,'fallback');}
 return {heldCases:ids.length,failedCases:ids.length}
});
// Independently authored expected anchor fixture from approved A3/B1 blueprint,
// not derived from campus-map.js or its helper outputs.
const anchors={entry:[0,-1.2],reception:[-3.45,-3.8],enlace:[6.5,-10.82],ward:[10.4,-15.4],directory:[-3.4,8.25]};
function checkLandmarks(list){assert.equal(list.length,5);assert.deepEqual(new Set(list.map(l=>l.id)),new Set(Object.keys(anchors)));for(const l of list)assert.deepEqual([l.x,l.z],anchors[l.id]);}
check('Shared map landmarks against independent authored anchor fixture',()=>{
 checkLandmarks(LANDMARKS);neg(()=>checkLandmarks(LANDMARKS.slice(0,-1)));neg(()=>checkLandmarks(LANDMARKS.map(l=>l.id==='reception'?{...l,x:l.z,z:l.x}:l)));
 const markup=mapMarkup();for(const label of ['ENTRY','CAREER','ENLACE','WARD','MAP'])assert(new RegExp('>'+label+'<').test(markup));
 assert.equal(ROOM_BOUNDS.length,4);assert.deepEqual(CANONICAL_ROUTES.map(r=>r.at(-1)),[anchors.entry,anchors.reception,anchors.enlace]);return{landmarks:LANDMARKS.length,negativeControls:2}
});
// Fake DOM records actual HUD mutations, not reimplementation of transform.
const els=new Map(),element=()=>({attrs:{},style:{},innerHTML:'',textContent:'',hidden:false,clientWidth:390,clientHeight:844,children:[],replaceChildren(...children){this.children=children},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]}});
const collect=selector=>{if(!els.has(selector))els.set(selector,element());return els.get(selector)};
const pairs=['.map-svg','.map-player','.map-target','.route-svg'];
globalThis.document={createElement:()=>element(),querySelector:collect,querySelectorAll:s=>pairs.includes(s)?[collect(s),collect(s+'-second')]:[collect(s)]};
const HUD=await M('hud.js');
check('Accessible list mounted from canonical campus landmarks',()=>{
 const labels=collect('#map-destinations').children.map(e=>e.textContent);
 assert.equal(labels.length,5);for(const label of ['Entrance','Reception / Career','Enlace evidence room','Patient room / care context · explore on foot','Campus directory · explore on foot'])assert(labels.includes(label),'missing accessible '+label);return{labels}
});
const dirCases=[[0,180,'S'],[Math.PI/2,90,'E'],[Math.PI,0,'N'],[-Math.PI/2,270,'W']];
function markerAssert(transform,x,z,deg){const m=transform?.match(/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/);assert(m,'missing marker transform');approx(+m[1],x,.01);approx(+m[2],z,.01);approx(+m[3],deg,.01)}
const captures=[];
check('Actual HUD updates correct position, heading, route and region',()=>{
 for(const [x,z,label]of [[0,9.8,'Arrival court'],[-5.0,-3.1,'Reception'],[6.5,-10.82,'Enlace care wing'],[10.4,-14.0,'Patient room'],[0,-14.0,'Hospital street and atrium']]){
  for(const [yaw,deg,card]of dirCases){
   HUD.updateRouteHUD({data:{target:V(6.5,.08,-10.82)},stage:2,pos:V(x,.08,z),yaw,waypoints:[V(0,.08,-7.4),V(6.5,.08,-7.4)],context:null,modal:false});
   for(const m of [collect('.map-player'),collect('.map-player-second')])markerAssert(m.attrs.transform,x,z,deg);
   for(const m of [collect('.map-target'),collect('.map-target-second')]){approx(+m.attrs.cx,6.5);approx(+m.attrs.cy,-10.82)}
   assert(collect('#map-status').textContent.includes(label),collect('#map-status').textContent);
   assert(collect('#map-status').textContent.includes('Facing '+card));assert(collect('.route-svg').attrs.points.startsWith(x.toFixed(2)+','+z.toFixed(2)+' '));
   captures.push({x,z,yaw,transform:collect('.map-player').attrs.transform});
  }
 }
 const wrong=captures.find(v=>v.x===6.5&&v.z===-10.82);
 neg(()=>markerAssert('translate(-10.82 6.50) rotate(0.00)',6.5,-10.82,0));
 neg(()=>markerAssert('translate(6.50 10.82) rotate(0.00)',6.5,-10.82,0));
 neg(()=>markerAssert('translate(6.50 -10.82) rotate(180.00)',6.5,-10.82,0));
 return{samples:captures.length,negativeControls:3}
});
check('Physical directory Canvas reflects independent world axes and same labels',()=>{
 const log=[],ctx=new Proxy({}, {get(target,key){return (...args)=>log.push([key,...args])},set(t,k,v){t[k]=v;return true}});
 const canvas={getContext:()=>ctx};
 for(const [yaw,deg,card]of dirCases){log.length=0;drawDirectory(canvas,{position:V(6.5,.08,-10.82),yaw,route:[V(0,.08,-7.4)],target:V(6.5,.08,-10.82)});
 const tr=log.find(q=>q[0]==='translate'),rot=log.find(q=>q[0]==='rotate');
 // Published artwork canvas world transform uses 14.5px/m horizontal and depth.
 approx(tr[1],384+6.5*14.5);approx(tr[2],355-10.82*14.5);approx(rot[1],deg*Math.PI/180);
 const text=log.filter(q=>q[0]==='fillText').map(q=>q[1]);for(const label of ['ENTRY','CAREER','ENLACE','WARD','MAP','YOU ARE HERE'])assert(text.includes(label));
 }return{directions:4}
});
check('Directory actual camera proxy and LOS positive / injected occluder mutation',()=>{
 const p=directoryPoint(),camera=new PerspectiveCamera(64,1.5,.08,100);camera.position.copy(V(-3.4,2.55,12));camera.lookAt(p);camera.updateMatrixWorld(true);camera.updateProjectionMatrix();
 const player={x:-3.4,z:9.05};
 assert(directoryEligible({player,camera,clearDistance}),'near front visible kiosk must be eligible');
 assert(!directoryEligible({player:{x:-3.4,z:7.7},camera,clearDistance}),'rear rejected');assert(!directoryEligible({player:{x:0,z:9.8},camera,clearDistance}),'out of range rejected');
 // Confirm the actual registered camera box covers the authored kiosk.
 const proxy=cameraSolids.find(b=>Math.abs(b.min.x+4)<1e-6&&Math.abs(b.max.x+2.8)<1e-6&&Math.abs(b.min.z-8.02)<1e-6&&Math.abs(b.max.z-8.48)<1e-6);assert(proxy,'camera proxy missing or wrong footprint');
 // Deliberately solid occluder between player/camera and target; exact ray-box length, not a stub returning arbitrary zero.
 const wall=new Box3(V(-3.8,.4,8.78),V(-3,2.7,8.85)),ray=new Ray(),hit=V();
 const blocked=(origin,end)=>{const dir=end.clone().sub(origin),len=dir.length();ray.set(origin,dir.normalize());return ray.intersectBox(wall,hit)?Math.min(clearDistance(origin,end,false),origin.distanceTo(hit)):len};
 assert(!directoryEligible({player,camera,clearDistance:blocked}),'ghost through wall accepted');
 assert(directoryEligible({player,camera,clearDistance:()=>Infinity}),'mutated LOS bypass must expose ghost (negative control)');
 camera.lookAt(V(6,1.2,18));camera.updateMatrixWorld(true);assert(!directoryEligible({player,camera,clearDistance}),'offscreen target exposed');
 return{cameraProxy:true,physicsOccluderNegativeControl:true}
});
globalThis.self=globalThis;globalThis.createImageBitmap??=async()=>({width:64,height:64,close(){}});globalThis.ProgressEvent??=class ProgressEvent{};
async function model(name){const data=fs.readFileSync(path.join(dir,'public/models',name+'.glb'));const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');scene.updateMatrixWorld(true);let triangles=0;scene.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3});return {scene,bytes:data.length,triangles};}
const arrival=await model('b1-arrival'),kiosk=await model('b1-directory');
check('Actual new GLBs match budget, world footprint and display anchor',()=>{
 assert(arrival.bytes+kiosk.bytes<=1800000);assert(arrival.triangles+kiosk.triangles<=40000);
 const local=new Box3().setFromObject(kiosk.scene),actual=kiosk.scene.getObjectByName('refMapFace').getWorldPosition(V());
 approx(actual.x,0);approx(actual.y,1.25);approx(actual.z,.20);
 const [x,y,z,w,h,d]=DIRECTORY.box,proxy=new Box3(V(x-w/2,y-h/2,z-d/2),V(x+w/2,y+h/2,z+d/2));
 kiosk.scene.position.set(DIRECTORY.x,.08,DIRECTORY.z);kiosk.scene.updateMatrixWorld(true);
 const bounds=new Box3().setFromObject(kiosk.scene);
 assert(proxy.clone().expandByScalar(.001).containsBox(bounds),'actual model extends beyond physical/camera proxy');
 // Real geometry ray intersects backing behind front plane for every sampled display point, so display is not obstructed.
 const rays=new Raycaster();let sampled=0;
 for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){const p=V(DIRECTORY.x+(.94*(i/10-.5)),.08+DIRECTORY.faceY+.78*(j/10-.5),DIRECTORY.z+.50);
 rays.set(p,V(0,0,-1));const hit=rays.intersectObject(kiosk.scene,true)[0];assert(hit&&hit.point.z<DIRECTORY.z+DIRECTORY.faceZ,'map plane occluded by actual authored asset');sampled++}
 return{bytes:arrival.bytes+kiosk.bytes,triangles:arrival.triangles+kiosk.triangles,displayRays:sampled,localBounds:[local.min.toArray(),local.max.toArray()]}
});
// Exact production KCC against the new directory collider: reject direct
// intersection from each side, then prove a clear outward input recovers.
const RAPIER=(await M('node_modules/@dimforge/rapier3d-compat/rapier.mjs')).default;
const {retiredPhysicsBoxes,interiorPhysicsBoxes}=await M('interior-layout.js');
const {stepFacingMotion}=await M('player-motion.js'),{resolvedForward,headingYaw,turnTowards}=await M('facing.js');
await RAPIER.init();
const source=fs.readFileSync(path.join(dir,'main.js'),'utf8');
let world,controller,playerBody,playerCollider,doorCollider,pos=V(0,.08,9.8),npcs=[];
const setup=source.slice(source.indexOf('function collider('),source.indexOf('function move('));
const velocity=V(),doctor={rotation:{y:0}},reduced=false;
check('Actual guarded player KCC: kiosk impassable from four sides, recovers when steered clear',()=>{
 let results=[];
 for(const [sx,sz,dirx,dirz,boundary] of [
 [-3.4,9.5,0,-1,8.48+.31],
 [-3.4,7.0,0,1,8.02-.31],
 [-4.9,8.25,1,0,-4-.31],
 [-2,8.25,-1,0,-2.8+.31]]){
  pos.set(sx,.08,sz);velocity.set(0,0,0);doctor.rotation.y=headingYaw(dirx,dirz);
  eval(setup+'\nsetupPhysics();');
  const move=eval(source.slice(source.indexOf('function move('),source.indexOf('function transition'))+'\nmove');
  const desired=V(dirx*1.45,0,dirz*1.45);
  for(let i=0;i<180;i++){stepFacingMotion(doctor,velocity,desired,1/60,false);if(velocity.length()>.02)move(velocity,1/60);else world.step();}
  const p=pos.clone(),observed=dirx?p.x:p.z;
  if(dirx+dirz>0)assert(observed<boundary+.008,'player penetrates solid kiosk '+observed+' / '+boundary);
  else assert(observed>boundary-.008,'player penetrates solid kiosk '+observed+' / '+boundary);
  desired.multiplyScalar(-1);
  for(let i=0;i<100;i++){stepFacingMotion(doctor,velocity,desired,1/60,false);if(velocity.length()>.02)move(velocity,1/60);else world.step();}
  const recover=p.distanceTo(pos);assert(recover>.35,'player cannot recover from kiosk collision after clear outward input');
  results.push({side:[sx,sz],contact:observed,boundary,recoveryM:recover});
 }
 return{results}
});

console.log(JSON.stringify({dir,reports,failures},null,2));if(failures.length)process.exitCode=1;
