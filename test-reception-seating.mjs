import assert from 'node:assert/strict';
import {Group} from 'three';
import {loadGeometry} from './test-gltf-loader.mjs';
import {validateReceptionSeating,prepareReceptionSeating,loadReceptionSeating} from './reception-seating.js';
const options={textures:false};
for(const file of ['hospital.glb','hospital-completed-campus.glb']){
 const root=(await loadGeometry('public/models/'+file)).scene,asset=await loadGeometry('public/models/d4-reception-seating.glb');assert.deepEqual(validateReceptionSeating(asset,options),{ok:true,triangles:35664});
 const snapshot=()=>{const r=[];root.traverse(o=>{if(o.isMesh)r.push({o,geometry:o.geometry})});return r};const before=snapshot();
 asset.scene.position.x+=.2;assert(!prepareReceptionSeating(root,asset,options).ok);asset.scene.position.x-=.2;assert.deepEqual(snapshot(),before);
 const changed=before.find(x=>x.o.name==='Upholstery_green__merged_geometry').geometry.index,prior=changed.getX(0);changed.setX(0,changed.getX(1));assert(!prepareReceptionSeating(root,asset,options).ok);changed.setX(0,prior);assert.deepEqual(snapshot(),before);
 const plan=prepareReceptionSeating(root,asset,options);assert(plan.ok);assert.equal(plan.retired.reduce((n,r)=>n+r.counts[0]+r.counts[1],0),2256);
 const scene=new Group();plan.apply(scene);assert(scene.children.includes(asset.scene));const after=snapshot();for(let i=0;i<before.length;i++){assert.equal(before[i].o,after[i].o);if(!plan.retired.some(r=>r.name===before[i].o.name))assert.equal(before[i].geometry,after[i].geometry)}
 for(const r of plan.retired){const g=after.find(x=>x.o.name===r.name).geometry;assert.equal(g.index.count/3,r.counts[2]);}
 console.log('PASS',file,'2256 target faces only; all other original mesh geometries exact; 4 fitted chairs, 35664 drawn tris');
}
assert.equal(await loadReceptionSeating({loadAsync:async()=>{throw Error('missing')}},5),null);
assert.equal(await loadReceptionSeating({loadAsync:async()=>({scene:new Group()})},5),null);
assert.equal(await loadReceptionSeating({loadAsync:()=>new Promise(r=>setTimeout(()=>r({scene:new Group()}),30))},5),null);
console.log('PASS absent, wrong-role and late optional seating fallback');
