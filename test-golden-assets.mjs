import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {Vector3,Box3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
globalThis.self=globalThis;globalThis.createImageBitmap??=async()=>({width:512,height:512,close(){}});globalThis.ProgressEvent??=class{};
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),root=new URL('./',import.meta.url);
const base=new URL(process.env.GOLDEN_BASE? 'file://'+process.env.GOLDEN_BASE.replace(/\/$/,'')+'/': './',root);
for(const [name,expected] of Object.entries({
'hospital.glb':'9ea2caa020c5d8632301ceda9084a608285c582c665b6b924ac3f4183120c2a7',
'landscape.glb':'cca36cc22a08c5ea8a201e2d85d4f7299ead23f6d55b97863055a9808e2569eb',
'urban-context.glb':'b4369da697e087b4d72fad481905f8a57f57b38a45ae3191be0585b5cef9b6d4',
'doctor.glb':'81d08ca378faeaca6cc812c2035c87de2eaba6fc3f2236bc3b0077f549554c12',
'rounds-staff.glb':'f71ab5f06aba30e5f473633032e3ba09f566bf5567a82c3302dd78aee308df41',
'b1-directory.glb':'e6ec8d394c90a2c8f28430a905d0bd03c03364fb670939d1460dd99123c671f2',
'b1-arrival.glb':'a26d2e8ee411d2dee2dd68f36874bd3b465cce5e213192788e908129e6c04ee3'}))assert.equal(sha(new URL('public/models/'+name,base)),expected,'Baseline replacement forbidden: '+name);
for(const [name,expected] of Object.entries({'material-atlas.webp':'c7557af2559132b2d8eb07cbca2c0cca087b0fa15b0ae36b568051cbcec29dae','tree-bark.webp':'c941f78ee8f7fb153686e5d60e6e3fa0ac4a68b6e01d8d91bb2b5d1da52ef955','window-atlas.webp':'aa6871940a038832de1b1694ef6ad6e4a0dca9d920535a0f8cefbc9ed6fc554e'}))assert.equal(sha(new URL('public/environment/'+name,base)),expected);
const path=new URL('public/models/golden-entrance-details.glb',root),buf=fs.readFileSync(path),j=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)));
assert(j.buffers.every(b=>!b.uri)&&(!j.images||j.images.every(i=>!i.uri)),'No external GLB data');
assert(!j.cameras?.length&&!j.extensions?.KHR_lights_punctual,'No review camera or light export');
const {scene}=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');scene.updateMatrixWorld(true);
let triangles=0,vertices=0;const meshes=[],pots=[[-5.7,5.9],[5.7,5.9],[-10,8],[10,8]];
const expected=new Set(['Golden bough bark','Golden canopy broadleaf','Golden understory leaf','Golden natural stem','Golden hydrangea bloom','Golden hydrangea pollen','Golden entrance glazing dark gasket','Golden entrance bronze detail','Golden entrance warm cove']);
scene.traverse(o=>{
 assert(!o.isCamera&&!o.isLight&&!o.isBone,'Unexpected scene node');
 if(!o.isMesh)return;
 const p=o.geometry.attributes.position,name=o.material.name,box=new Box3(),v=new Vector3();
 assert(expected.delete(name),'Unknown or duplicate material '+name);
 triangles+=(o.geometry.index?.count??p.count)/3;vertices+=p.count;
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);box.expandByPoint(v);
  if(name==='Golden canopy broadleaf'||name==='Golden bough bark')assert(v.y>=4.0499,'Overhead clearance '+name);
  else if(/understory|hydrangea|natural stem/.test(name)){
    assert(Math.min(...pots.map(([x,z])=>Math.hypot(v.x-x,v.z-z)))<=.465,'New planter decor exceeds existing flexible foliage footprint');
    assert(v.y>=.60&&v.y<=1.58,'Planter height envelope');
  }else{
    assert(Math.abs(v.x)<=5.04&&v.z>=-.15&&v.z<=3.40&&v.y>=.02&&v.y<=5.0,'Mounted entrance profile outside existing frame envelope');
    if(v.y<3.45)assert(Math.abs(v.x)>=2.63&&v.z>.12&&v.z<.20,'New lower profile across portal or threshold');
  }
 }
 meshes.push({object:o.name,material:name,verts:p.count,min:box.min.toArray(),max:box.max.toArray()});
});
assert(!expected.size&&meshes.length===9);assert(triangles<=30000&&buf.length<=1500000);
function png(name,w,h){const b=fs.readFileSync(new URL('public/environment/'+name,root));assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a');assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);assert.equal(b[24],8);assert.equal(b[25],2);return b.length}
const slate=fs.readFileSync(new URL('public/environment/golden-slate-albedo.webp',root));assert(slate.toString('ascii',0,4)==='RIFF'&&slate.toString('ascii',8,12)==='WEBP');const detailBytes=png('golden-slate-detail.png',512,512),fieldBytes=png('court-irradiance.png',512,288);
const total=buf.length+slate.length+detailBytes+fieldBytes;assert(total<2500000);
console.log(JSON.stringify({triangles,vertices,bytes:buf.length,meshCount:meshes.length,meshes,totalRawBytes:total,sha256:sha(path),fieldSHA:sha(new URL('public/environment/court-irradiance.png',root))},null,2));
