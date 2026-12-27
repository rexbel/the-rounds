import assert from 'node:assert/strict';
import {Vector3} from 'three';import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {loadGeometry} from './test-gltf-loader.mjs';
import {createRocketboxRig,neutralRocketbox,updateRocketboxRig} from './rocketbox-motion.js';
import {LOWER_CAPTURE} from './rocketbox-lower-capture.js';
const path=process.env.ROCKETBOX_TEST_ASSET||'public/models/playable-doctor-rocketbox.glb',raw=(await loadGeometry(path)).scene;
assert.equal(LOWER_CAPTURE.sourceSha256,'5acbd06ab7f5f0dcaa5b70c1caeba3e972e1472050ab92f9b8846ac1c8cd034e');
assert.equal(LOWER_CAPTURE.slideFreeForward[0],0);assert.equal(LOWER_CAPTURE.slideFreeForward.at(-1),1);assert(LOWER_CAPTURE.slideFreeForward.every((v,i,a)=>i===0||v>=a[i-1]));
const V=()=>new Vector3(),deg=x=>x*180/Math.PI,median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)],percentile=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*p)];
function actor(enabled){const root=clone(raw),rig=createRocketboxRig(root);rig.lowerCaptureEnabled=enabled;root.position.set(0,.08,0);neutralRocketbox(rig,.08);
 const shoes={L:[],R:[]};root.traverse(o=>{if(!o.isSkinnedMesh||!/Rocketbox (?:shoe sole|leather shoes)/.test(o.material.name))return;const si=o.geometry.attributes.skinIndex,sw=o.geometry.attributes.skinWeight;for(let i=0;i<si.count;i++){let L=0,R=0;for(let j=0;j<4;j++){const n=o.skeleton.bones[si.getComponent(i,j)].name,w=sw.getComponent(i,j);if(n.includes('_L_'))L+=w;if(n.includes('_R_'))R+=w}shoes[L>R?'L':'R'].push({mesh:o,index:i})}});assert(shoes.L.length>100&&shoes.R.length>100);return{root,rig,shoes}}
function actual(a){const {root,rig}=a,inv=root.matrixWorld.clone().invert();const legs=rig.legs.map(l=>{
 const h=l.hip.getWorldPosition(V()).applyMatrix4(inv),k=l.knee.getWorldPosition(V()).applyMatrix4(inv),ank=l.foot.getWorldPosition(V()).applyMatrix4(inv);let heel=V(),toe=V(),nh=0,nt=0,minY=Infinity,minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
 for(const s of l.sole){const p=s.mesh.getVertexPosition(s.index,V()).applyMatrix4(s.mesh.matrixWorld).applyMatrix4(inv);minY=Math.min(minY,p.y);minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minZ=Math.min(minZ,p.z);maxZ=Math.max(maxZ,p.z);if(s.offset.z<-.05){heel.add(p);nh++}else if(s.offset.z>.10){toe.add(p);nt++}}
 heel.divideScalar(nh);toe.divideScalar(nt);const d=toe.clone().sub(heel),sign=Math.sign(l.hipLocal.x);return{h,k,ank,heel,toe,minY,minX,maxX,minZ,maxZ,shoeYaw:deg(Math.atan2(d.x,d.z))*sign,legLean:deg(Math.atan2((ank.x-h.x)*sign,h.y-ank.y)),kneeFlex:180-deg(h.clone().sub(k).angleTo(ank.clone().sub(k))),femur:deg(Math.atan2((k.x-h.x)*sign,h.y-k.y)),tibia:deg(Math.atan2((ank.x-k.x)*sign,k.y-ank.y))}
 });
 const gap={L:Infinity,R:-Infinity},tmp=V();for(const side of ['L','R'])for(const s of a.shoes[side]){s.mesh.getVertexPosition(s.index,tmp).applyMatrix4(s.mesh.matrixWorld).applyMatrix4(inv);gap[side]=side==='L'?Math.min(gap[side],tmp.x):Math.max(gap[side],tmp.x)}
 const [L,R]=legs;return{fullShoeGap:gap.L-gap.R,legs,hip:Math.abs(L.h.x-R.h.x),ankle:Math.abs(L.ank.x-R.ank.x),knee:Math.abs(L.k.x-R.k.x),heel:Math.abs(L.heel.x-R.heel.x),toe:Math.abs(L.toe.x-R.toe.x),shoeGap:L.minX-R.maxX,forwardOverlap:Math.min(L.maxZ,R.maxZ)-Math.max(L.minZ,R.minZ)};
}
function step(a,pos,yaw,hint,dt){a.root.position.copy(pos);a.root.rotation.set(0,yaw,0);let p=a.root.position.clone(),q=a.root.quaternion.clone(),sc=a.root.scale.clone();updateRocketboxRig(a.rig,hint,dt,{groundY:.08});assert(a.root.position.equals(p)&&a.root.quaternion.equals(q)&&a.root.scale.equals(sc),'pose root authority')}
function summarize(rows){return{ankle:median(rows.map(x=>x.ankle)),hip:median(rows.map(x=>x.hip)),knee:median(rows.map(x=>x.knee)),heel:median(rows.map(x=>x.heel)),toe:median(rows.map(x=>x.toe)),yawP95:percentile(rows.flatMap(x=>x.legs.map(l=>Math.abs(l.shoeYaw))),.95),leanMed:median(rows.flatMap(x=>x.legs.map(l=>l.legLean))),flexP5:percentile(rows.flatMap(x=>x.legs.map(l=>l.kneeFlex)),.05),flexMedian:median(rows.flatMap(x=>x.legs.map(l=>l.kneeFlex))),minGap:Math.min(...rows.filter(x=>x.forwardOverlap>0).map(x=>x.shoeGap)),fullShoeGap:Math.min(...rows.map(x=>x.fullShoeGap)),pen:Math.max(...rows.flatMap(x=>x.legs.map(l=>-l.minY))) }}
function rearGate(s){assert(s.ankle>=.145&&s.ankle<=.218,'rear ankle stance too wide or crossing');assert(s.yawP95<9,'toe-out V pattern');assert(s.leanMed<.5&&s.leanMed>-5,'rear leg lateral splay or crossing');assert(s.flexMedian<34,'persistent crouch');assert(s.minGap>.005&&s.fullShoeGap>.005,'actual full shoe geometry overlaps horizontal medial plane');assert(s.pen<.015,'actual sole penetration')}
const report=[];
for(const hz of [30,60,120]){
 const dt=1/hz;
 for(const speed of [.35,.55,1.13,1.45,1.72,1.8]){
  const a=actor(true),b=actor(false),pos=V().set(0,.08,0),rows=[],old=[];let maxPlant=0;
  const neutral=actual(a),neutralOld=actual(b);
  assert(neutral.ankle<.22&&neutral.legs.every(l=>Math.abs(l.shoeYaw)<9&&l.kneeFlex<19));assert(neutralOld.ankle>.25&&neutralOld.legs[0].shoeYaw>12);
  for(let i=0;i<Math.round(6*hz);i++){
   let t=i/hz,s=t<.45?speed*t/.45:t<4.8?speed:0;pos.z+=s*dt;step(a,pos,0,s||speed,dt);step(b,pos,0,s||speed,dt);
   if(t<4.8)assert(Math.abs(a.rig.phase-b.rig.phase)<1e-8&&a.rig.mode===b.rig.mode,'moving distance-phase changed '+hz+'/'+speed+'/'+t);
   if(t>1.5&&t<4.7){rows.push(actual(a));old.push(actual(b));maxPlant=Math.max(maxPlant,a.rig.metrics.maxPlantError)}
  }
  const s=summarize(rows),o=summarize(old);assert(maxPlant<.03);
  rearGate(s);assert.throws(()=>rearGate(o),{name:'AssertionError'},'old V-pattern intentionally fails new gate');
  assert.equal(a.rig.mode,'idle');assert.equal(a.rig.phase,0);assert(a.rig.speed<.02,'blocked input causes gait');report.push({hz,speed,new:s,old:o,maxPlant});
 }
}
console.log(JSON.stringify({path,source:LOWER_CAPTURE.sourceSha256,tests:report},null,2));
