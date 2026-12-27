import assert from 'node:assert/strict';
import * as T from 'three';
import {loadGeometry} from './test-gltf-loader.mjs';
import {warmStudyLibrary} from './garden-terrace.js';
import {applyLibraryImmersion,libraryTrimLayout,planLibraryHeaderLift,LIBRARY_HEADER_LIFT} from './library-immersion.js';
const read=()=>loadGeometry('public/models/project-library-wing.glb');
const a=await read(),w=a.scene;assert(warmStudyLibrary(w).ok);
const g=w.getObjectByName('Library_batch_walnut').geometry,old=g.attributes.position.array.slice(),mark=w.getObjectByName('refWestEnlace').position.clone();
const rows=planLibraryHeaderLift(w);assert.equal(rows.length,2);assert.deepEqual(rows.map(x=>[x.faces,x.vertices.size]),[[12,24],[1612,1956]]);
const result=applyLibraryImmersion(w);assert(result.ok,result.reason);assert.equal(result.draws,0);assert.equal(result.triangles,2292);assert.equal(result.headerFaces,1624);assert(result.bytes<1.5*1024**2);assert.deepEqual(w.getObjectByName('Library_batch_walnut').geometry.attributes.position.array.slice(0,old.length),old);assert(w.getObjectByName('refWestEnlace').position.equals(mark));assert(applyLibraryImmersion(w).already);
for(const r of rows){
 assert.deepEqual(r.o.geometry.index.array,r.before.index.array);assert.deepEqual(r.o.geometry.attributes.normal.array,r.before.attributes.normal.array);
 const old=r.before.attributes.position,now=r.o.geometry.attributes.position;
 for(let i=0;i<old.count;i++){
  const p=new T.Vector3().fromBufferAttribute(old,i).applyMatrix4(r.o.matrixWorld),q=new T.Vector3().fromBufferAttribute(now,i).applyMatrix4(r.o.matrixWorld);
  if(r.vertices.has(i)){assert(Math.abs(q.y-p.y-LIBRARY_HEADER_LIFT)<.00001);assert(Math.abs(q.x-p.x)<.00001&&Math.abs(q.z-p.z)<.00001);}
  else {assert.deepEqual(q.toArray(),p.toArray());}
 }
 r.g.dispose();
}
const trim=libraryTrimLayout();for(const b of trim.walnut){assert(b.z-b.d/2>=-9.72&&b.z+b.d/2<=-9.66);assert((b.y+b.h/2<5.06&&b.y-b.h/2>4.05)||(b.y-b.h/2>5.76&&b.y+b.h/2<7.25));}
for(const b of trim.brass){assert(b.z+b.d/2<.98||b.x<-30.4);if(b.w>9){assert(b.y>5.06&&b.y<5.78);}}
for(const mode of ['source','transform','warm','letter','header']){let bad=(await read()).scene;if(mode!=='warm')assert(warmStudyLibrary(bad).ok);if(mode==='source')bad.getObjectByName('Library_batch_screen').geometry.attributes.position.setX(0,-25);if(mode==='transform')bad.getObjectByName('Library_batch_walnut').position.x=.01;if(mode==='letter')bad.getObjectByName('Library_raised_lettering').geometry.attributes.position.setX(100,-25);if(mode==='header')bad.getObjectByName('Library_batch_sign').geometry.attributes.position.setX(30,-25);let old=bad.getObjectByName('Library_batch_walnut').geometry;const r=applyLibraryImmersion(bad);assert(!r.ok);assert.equal(bad.getObjectByName('Library_batch_walnut').geometry,old)}
assert(!applyLibraryImmersion(null).ok);
console.log('PASS exact role guard, rear header and raised lettering lift, all other sign/marker/vertices intact, trim clearance, bounded memory and rollback',result);
