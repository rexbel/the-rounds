import assert from 'node:assert/strict';
import * as T from 'three';
import {raiseWallPlaque} from "./wall-plaque.js";
import {loadGeometry} from './test-gltf-loader.mjs';
import {validateBrooklynContext,inspectBrooklynRetirement,mountBrooklynContext,loadBrooklynContext,OLD_BROOKLYN_FACES} from './brooklyn-context.js';
const models=process.env.ROUNDS_TEST_MODELS||'public/models',opt={textures:false};
const loadDonor=()=>loadGeometry(models+'/brooklyn-west-context.glb');
const loadHospital=file=>loadGeometry(models+'/'+file);
const donor=await loadDonor();assert.deepEqual(validateBrooklynContext(donor,opt),{ok:true,triangles:1809,draws:2});
const scene=new T.Group();
for(const f of ['hospital.glb','hospital-completed-campus.glb','hospital-completed-campus-mobile.glb']){
 const h=await loadHospital(f),pre=inspectBrooklynRetirement(h.scene);assert(pre.ok,pre.reason);assert.equal(pre.rows.reduce((a,r)=>a+r.triangles,0),OLD_BROOKLYN_FACES);
 const original=new Map();h.scene.traverse(o=>{if(o.isMesh)original.set(o,{index:o.geometry.index,attributes:o.geometry.attributes,material:o.material})});
 const actual=await loadDonor();const result=mountBrooklynContext(h.scene,actual,scene,2,opt);
 assert.deepEqual(result,{ok:true,triangles:1809,draws:2,retired:2972});
 const changed=new Map(pre.rows.map(r=>[r.mesh,r]));
 for(const [o,s] of original){assert.equal(o.geometry.attributes,s.attributes);assert.equal(o.material,s.material);if(changed.has(o)){const row=changed.get(o);assert.deepEqual([...o.geometry.index.array],row.kept);assert.equal(o.geometry.index.count/3,row.remaining)}else assert.equal(o.geometry.index,s.index)}
 const baseline=await loadHospital(f);const expectedPlaque=raiseWallPlaque(baseline.scene),actualPlaque=raiseWallPlaque(h.scene);assert.deepEqual(actualPlaque,expectedPlaque);assert(actualPlaque.ok,actualPlaque.reason); assert.equal(scene.children.at(-1),actual.scene);assert(!mountBrooklynContext(h.scene,await loadDonor(),scene,2,opt).ok,'repeat retirement must fail');
}
const h=await loadHospital('hospital-completed-campus.glb'),pre=inspectBrooklynRetirement(h.scene);assert(pre.ok);
function unmodified(){for(const row of pre.rows)assert.equal(row.mesh.geometry.index.count/3,row.remaining+row.triangles)}
const wrong=await loadDonor();wrong.scene.position.x+=.2;const target=new T.Group();assert(!mountBrooklynContext(h.scene,wrong,target,2,opt).ok);unmodified();assert.equal(target.children.length,0);
const incomplete=await loadDonor();incomplete.scene.getObjectByName('V14_Brooklyn_section_source_exact_triangles_1').removeFromParent();assert(!mountBrooklynContext(h.scene,incomplete,target,2,opt).ok);unmodified();
const negative=pre.rows.at(-1).mesh.geometry.index,save=negative.array[0];negative.array[0]=negative.array[1];assert(!mountBrooklynContext(h.scene,await loadDonor(),target,2,opt).ok);unmodified();negative.array[0]=save;assert(inspectBrooklynRetirement(h.scene).ok);
assert.equal(await loadBrooklynContext({loadAsync:async()=>{throw Error('404')}},5,opt),null);
let release;const late=await loadDonor(),promise=loadBrooklynContext({loadAsync:()=>new Promise(r=>release=r)},1,opt);assert.equal(await promise,null);release(late);await new Promise(r=>setTimeout(r,1));unmodified();
console.log('PASS real three hospital streams and exact 2,972 retirement, every surviving triangle and unrelated index/attribute/material identity retained, 1,809 donor triangles/2 draws, wrong/missing/late/incomplete/duplicate rejection');
