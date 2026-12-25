// Independent binary and actual-geometry verification of the accepted campus edit.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Vector3,Quaternion} from 'three';
import {loadGeometry} from '../test-gltf-loader.mjs';
import {validateCampusAsset,PROJECTS,CAMPUS_HOSPITAL_URL} from '../campus-projects.js';
function glb(p){const bytes=fs.readFileSync(p);assert.equal(bytes.readUInt32LE(0),0x46546c67);const n=bytes.readUInt32LE(12);return{bytes,j:JSON.parse(bytes.subarray(20,20+n)),bin:bytes.subarray(28+n)}}
const hash=b=>createHash('sha256').update(b).digest('hex');
const basePath='public/models/hospital.glb',newPath=CAMPUS_HOSPITAL_URL.replace(/^\//,'public/');
const a=glb(basePath),b=glb(newPath),contract=JSON.parse(fs.readFileSync('assets/campus-completion/campus-geometry-contract.json','utf8')),trim=JSON.parse(fs.readFileSync('assets/campus-completion/trim-report-all.json','utf8'));
assert.equal(hash(a.bytes),'9ea2caa020c5d8632301ceda9084a608285c582c665b6b924ac3f4183120c2a7');assert.equal(hash(b.bytes),contract.sha256);
assert(b.bin.subarray(0,a.bin.length).equals(a.bin),'original binary prefix changed');
for(const k of ['materials','accessors','bufferViews'])assert.deepEqual(b.j[k].slice(0,a.j[k].length),a.j[k],'base '+k+' changed');
assert(!(b.j.buffers??[]).some(x=>x.uri)&&!(b.j.images??[]).some(x=>x.uri));
const allowed=new Map(trim.changed_primitives.map(x=>[x.node,x]));
function indices(g,i){const ac=g.j.accessors[i];assert(ac.type==='SCALAR');const bv=g.j.bufferViews[ac.bufferView],start=(bv.byteOffset??0)+(ac.byteOffset??0),unit=({5121:1,5123:2,5125:4})[ac.componentType];assert(unit);
return Array.from({length:ac.count},(_,j)=>unit===1?g.bin.readUInt8(start+j):unit===2?g.bin.readUInt16LE(start+j*2):g.bin.readUInt32LE(start+j*4));}
function triangles(g,node){return g.j.meshes[node.mesh].primitives.reduce((n,p)=>n+g.j.accessors[p.indices].count/3,0)}
let old=0,kept=0,removed=0,add=0;const changed=[];
for(let i=0;i<a.j.nodes.length;i++){
 const n=a.j.nodes[i],nn=b.j.nodes[i],record=allowed.get(n.name);
 if(!record||nn.mesh!=null)assert.deepEqual(nn,n,'original node modified '+n.name);
 if(n.mesh==null)continue;
 const total=triangles(a,n);old+=total;
 if(nn.mesh==null){assert(record?.remaining===0&&record.removed===total);removed+=total;changed.push(n.name);continue}
 const before=a.j.meshes[n.mesh].primitives,after=b.j.meshes[nn.mesh].primitives;
 assert.equal(before.length,after.length);kept+=triangles(b,nn);
 if(!record){assert.deepEqual(after,before);continue}
 let retired=0;
 for(let j=0;j<before.length;j++){
   const p=before[j],q=after[j];const{indices:i0,...rest}=p,{indices:i1,...rest1}=q;
   assert.deepEqual(rest,rest1);const oldIdx=indices(a,i0),newIdx=indices(b,i1);
   // Every surviving triple must be an unchanged, ordered old triangle; no replacement faces.
   let k=0;
   for(let i=0;i<oldIdx.length&&k<newIdx.length;i+=3)if(oldIdx[i]===newIdx[k]&&oldIdx[i+1]===newIdx[k+1]&&oldIdx[i+2]===newIdx[k+2])k+=3;
   assert.equal(k,newIdx.length,'non-original triangle in retained primitive '+n.name);
   retired+=(oldIdx.length-newIdx.length)/3;
 }
 assert.equal(retired,record.removed);removed+=retired;changed.push(n.name);
}
let addedNodes=0,draws=0;
for(const n of b.j.nodes.slice(a.j.nodes.length))if(n.mesh!=null){addedNodes++;add+=triangles(b,n);draws+=b.j.meshes[n.mesh].primitives.length}
assert.deepEqual([old,kept,removed,add,addedNodes,draws],[120243,117496,2747,35696,34,35]);
assert.equal(changed.length,allowed.size);
const base=await loadGeometry(basePath),candidate=await loadGeometry(newPath);
const valid=validateCampusAsset(candidate,base);assert(valid.ok,valid.reason);assert.equal(valid.tris,153192);assert.equal(valid.markers.size,3);
for(const [name,expected] of Object.entries(contract.refs)){
 const n=candidate.scene.getObjectByName(name);assert(n,'missing actual node '+name);
 const pos=n.getWorldPosition(new Vector3()),f=new Vector3(0,0,1).applyQuaternion(n.getWorldQuaternion(new Quaternion()));
 assert(pos.distanceTo(new Vector3(...expected.point))<1e-5,'wrong actual position '+name);
 assert(f.distanceTo(new Vector3(...expected.forward))<1e-5,'wrong actual normal '+name);
}
const wrong=await loadGeometry(basePath);assert(!validateCampusAsset(wrong,base).ok,'base fallback can masquerade as campus');
for(const proj of PROJECTS){const sign=candidate.scene.getObjectByName(proj.sign),q=sign.quaternion.clone();sign.quaternion.setFromAxisAngle(new Vector3(0,1,0),Math.PI).multiply(q);assert(!validateCampusAsset(candidate,base).ok,'wrong actual sign passed '+proj.id);sign.quaternion.copy(q);}
console.log(JSON.stringify({status:'PASS',baseHash:hash(a.bytes),campusHash:hash(b.bytes),originalBinaryPrefix:a.bin.length,old,kept,removed,added:add,full:old-removed+add,addedNodes,draws,changedPrimitives:changed.length,actualRefs:Object.keys(contract.refs).length,actualValidatedProjects:valid.markers.size,negative:'base fallback and three rotated signs rejected'},null,2))
