import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import * as T from 'three';
import {loadGeometry} from './test-gltf-loader.mjs';
import {prepareGardenWayfinding,mountGardenTerrace,prepareGardenRetirement,GARDEN_SOUTH,GARDEN_EAST,gardenCameraBoxes,gardenReturnBoxes} from './garden-terrace.js';

const files=['hospital','hospital-completed-campus','hospital-completed-campus-mobile'].map(n=>'public/models/'+n+'.glb');
const roles=[
 {name:'Wayfinding_enamel__merged_geometry',drop:i=>i<66,count:66,remaining:350,hash:'90bc84b1',starts:[66],radius:.39},
 {name:'Wayfinding_brass__merged_geometry',drop:i=>i<66||i>=160&&i<226,count:132,remaining:632,hash:'12163f90',starts:[66,226],radius:.45}
];
const fnv=(h,x)=>Math.imul(h^x,16777619)>>>0;
const hex=h=>h.toString(16).padStart(8,'0');
const mesh=(root,i)=>root.getObjectByName(roles[i].name);
const read=async f=>(await loadGeometry(f)).scene;
const digest=a=>crypto.createHash('sha256').update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
function position(o,id){return new T.Vector3().fromBufferAttribute(o.geometry.attributes.position,id).applyMatrix4(o.matrixWorld)}
function hash(o){let h=2166136261,idx=o.geometry.index;for(let i=0;i<idx.count;i++){const id=idx.getX(i);for(const k of [id,...position(o,id).toArray().map(x=>Math.round(x*100000))])h=fnv(h,k)}return hex(h)}
function snapshot(root){const rows=[];root.traverse(o=>{if(!o.isMesh||!o.geometry)return;rows.push({o,g:o.geometry,index:o.geometry.index,material:o.material,attributes:Object.fromEntries(Object.entries(o.geometry.attributes).map(([k,a])=>[k,{a,sha:digest(a.array||a.data.array)}]))})});return rows}
function checkUntouched(rows,allow){for(const r of rows){assert.equal(r.o.geometry,r.g,'geometry identity');assert.equal(r.o.material,r.material,'material identity');if(!allow.has(r.o.name))assert.equal(r.g.index,r.index,'unrelated index '+r.o.name);for(const [k,{a,sha}] of Object.entries(r.attributes)){assert.equal(r.g.attributes[k],a,'attribute identity');assert.equal(digest(a.array||a.data.array),sha,'attribute bytes '+k)}}}
for(const f of files){
 const root=await read(f);root.updateMatrixWorld(true);const before=snapshot(root),expected=roles.map((r,i)=>Array.from(mesh(root,i).geometry.index.array).filter((_,j)=>!r.drop(Math.floor(j/3))));
 // First remaining ribbon quad falls completely within the original disc
 // silhouette. The emerald enamel and brass termination are under the
 // raised disc; no new spur can remain south of it.
 for(const [i,r] of roles.entries()){
  const o=mesh(root,i),idx=o.geometry.index;
  for(const start of r.starts)for(let j=start*3;j<(start+2)*3;j++){
   const v=position(o,idx.getX(j));assert(Math.hypot(v.x-1.1,v.z-8.1)<r.radius,'medallion-hidden termination');
  }
 }
 const old=roles.map((_,i)=>mesh(root,i).geometry.index),tx=prepareGardenWayfinding(root);assert(tx.ok,tx.reason);assert.equal(tx.retired,198);tx.apply();
 for(const [i,r] of roles.entries()){
  const o=mesh(root,i);assert.equal(o.geometry.index.count/3,r.remaining);assert.deepEqual(Array.from(o.geometry.index.array),expected[i]);assert.equal(hash(o),r.hash);
  let minZ=Infinity,maxZ=-Infinity;for(let j=0;j<o.geometry.index.count;j++){const z=position(o,o.geometry.index.getX(j)).z;minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z)}
  assert(minZ<-10.79&&maxZ<8.56,'interior path and circle retained, no stripe toward wall');
 }
 checkUntouched(before,new Set(roles.map(r=>r.name)));assert.throws(()=>tx.apply(),/already retired/);
 assert.equal(prepareGardenWayfinding(root).ok,false,'second cut fails closed');
 tx.rollback();tx.rollback();for(let i=0;i<2;i++)assert.equal(mesh(root,i).geometry.index,old[i]);checkUntouched(before,new Set());
 const gardenScene=new T.Scene(),garden=mountGardenTerrace({hospital:root,scene:gardenScene,west:true});assert.equal(garden.retiredWayfinding,198);assert.equal(garden.retired,84);assert.deepEqual(garden.camera,gardenCameraBoxes(true));assert.deepEqual(garden.physics,gardenReturnBoxes(true));assert.equal(garden.group.parent,gardenScene);assert.deepEqual(GARDEN_SOUTH,[0,1.5,14.3,31,3,.45]);assert.deepEqual(GARDEN_EAST,[15.3,1.5,8,.6,3,17]);
 for(let i=0;i<2;i++)assert.equal(hash(mesh(root,i)),roles[i].hash);
 checkUntouched(before,new Set([...roles.map(r=>r.name),'Road_markings_Architectural_Batch']));
 console.log(f+': 198 exact stripe faces retired, original zebra 84, medallion and branch retained, all surviving index/attribute/material identities valid, rollback PASS');
}
const f=files[0];
for(const [label,mutate] of [
 ['selected face order',r=>{const i=mesh(r,0).geometry.index;let a=i.getX(0);i.setX(0,i.getX(1));i.setX(1,a)}],
 ['surviving vertex/order',r=>{const i=mesh(r,1).geometry.index;let a=i.getX(693*3);i.setX(693*3,i.getX(693*3+1));i.setX(693*3+1,a)}],
 ['wrong material role',r=>mesh(r,1).material.name='wrong'],
 ['source transform',r=>mesh(r,0).position.x+=.02],
 ['missing role',r=>mesh(r,1).name='wrong'],
 ['duplicate role',r=>r.add(mesh(r,1).clone())],
 ['shared geometry',r=>{const o=mesh(r,1).clone();o.name='other';r.add(o)}],
 ['partial draw range',r=>mesh(r,0).geometry.setDrawRange(0,3)]
]){
 const root=await read(f);mutate(root);const snap=snapshot(root),bad=prepareGardenWayfinding(root);assert(!bad.ok,label);checkUntouched(snap,new Set());console.log('negative '+label+': no retirement');
}
{
 const root=await read(f),t=prepareGardenWayfinding(root),i=mesh(root,0).geometry.index,j=mesh(root,1).geometry.index;
 j.setX(0,j.getX(1));assert.throws(()=>t.apply(),/signature mismatch/);assert.equal(mesh(root,0).geometry.index,i);assert.equal(mesh(root,1).geometry.index,j);
}
{
 const root=await read(f),t=prepareGardenWayfinding(root),old=roles.map((_,i)=>mesh(root,i).geometry.index),g=mesh(root,1).geometry,original=g.setIndex;
 let once=true;g.setIndex=function(a){if(once){once=false;throw Error('forced second-role commit fault')}return original.call(this,a)};
 assert.throws(()=>t.apply(),/forced/);for(let i=0;i<2;i++)assert.equal(mesh(root,i).geometry.index,old[i]);g.setIndex=original;t.apply();t.rollback();console.log('two-role commit fault rollback and retry PASS');
}
{
 const root=await read(f),snap=snapshot(root),scene=new T.Scene();scene.add=()=>{throw Error('forced garden mount fault')};
 assert.throws(()=>mountGardenTerrace({hospital:root,scene,west:false}),/forced/);checkUntouched(snap,new Set());console.log('garden mount fault rolls back stripe and zebra PASS');
}
{
 const root=await read(f),b=mesh(root,1).geometry.index,i=mesh(root,0).geometry.index;b.setX(0,b.getX(1));const game=mountGardenTerrace({hospital:root,scene:new T.Scene(),west:false});
 assert.equal(game.retiredWayfinding,0);assert.equal(game.retired,84);assert.equal(mesh(root,0).geometry.index,i);assert.equal(mesh(root,1).geometry.index,b);console.log('invalid wayfinding falls back without partial cut; original garden intact PASS');
}
{
 const root=await read(f);
 // Force role validation failure deterministically regardless of road face order.
 root.getObjectByName('Road_markings_Architectural_Batch').name='wrong road role';
 assert.equal(prepareGardenRetirement(root).ok,false);
 const a=mesh(root,0).geometry.index,b=mesh(root,1).geometry.index;
 const game=mountGardenTerrace({hospital:root,scene:new T.Scene(),west:false});
 assert.equal(game.retired,0);assert.equal(game.retiredWayfinding,0);assert.equal(mesh(root,0).geometry.index,a);assert.equal(mesh(root,1).geometry.index,b);console.log('garden zebra preflight failure preserves original stripe PASS');
}
// Geometry/frustum sanity using previously documented outdoor camera profile,
// not a replacement for actual native renderer and physical phone QA.
for(const [mobile,w,h] of [[true,393,643],[false,1920,963]]){
 const yaw=mobile?.13:.26,c=new T.PerspectiveCamera(66,w/h,.05,100);
 c.position.set(Math.sin(yaw)*4.02,1.44+.9+(mobile?.08:0),9.8+Math.cos(yaw)*4.02);
 c.lookAt(0,1.44,9.8);c.updateMatrixWorld(true);
 for(const v of [[1.1,.105,8.1],[.9,.086,5],[.4,.086,0]]){const p=new T.Vector3(...v).project(c);assert(Math.abs(p.x)<.94&&Math.abs(p.y)<.94&&p.z>-1&&p.z<1,'spawn frontal decision medallion and forward guide projected in viewport')}
}
console.log('spawn at z9.8: medallion and retained forward line project in known 393x643/1920x963 camera framing; native appearance pending');
