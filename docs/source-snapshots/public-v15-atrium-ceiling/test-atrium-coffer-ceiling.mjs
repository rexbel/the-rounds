import assert from 'node:assert/strict';import * as T from 'three';
import {loadGeometry} from './test-gltf-loader.mjs';
import {validateAtriumCoffer,validateAtriumRoof,mountAtriumCoffer,loadAtriumCoffer,inspectIncidentalStrips} from './atrium-coffer-ceiling.js';
const models=process.env.ROUNDS_TEST_MODELS||'public/models',opt={textures:false};
const donor=()=>loadGeometry(models+'/atrium-suspended-ceiling-lod.glb');
const d=await donor();assert(validateAtriumCoffer(d,opt).ok);
for(const f of ['hospital.glb','hospital-completed-campus.glb','hospital-completed-campus-mobile.glb']){
 const h=await loadGeometry(models+'/'+f),roof=validateAtriumRoof(h.scene);assert(roof.ok,roof.reason);const originals=new Map();h.scene.traverse(o=>{if(o.isMesh)originals.set(o,[o.geometry,o.material,o.geometry.index])});
 const old=inspectIncidentalStrips(h.scene);assert(old.ok,old.reason);const s=new T.Group(),a=await donor(),r=mountAtriumCoffer(h.scene,a,s,2,opt);assert.deepEqual(r,{ok:true,triangles:8598,storedTriangles:1433,instances:6,draws:1,retired:36});
 for(const [o,[g,m,i]] of originals){assert.equal(o.geometry,g);assert.equal(o.material,m);if(o===old.mesh)assert.deepEqual([...o.geometry.index.array],old.keep);else assert.equal(o.geometry.index,i)}
 const inst=s.children[0],v=validateAtriumCoffer(a,opt);assert(inst.isInstancedMesh&&inst.count===6&&!inst.castShadow&&!inst.layers.isEnabled(2)&&inst.layers.isEnabled(0));assert(inst.boundingBox.min.y>=6.02&&inst.boundingBox.max.y<=6.296);v.meshes.forEach((o,i)=>{const m=new T.Matrix4();inst.getMatrixAt(i,m);assert(m.elements.every((x,k)=>Math.abs(x-o.matrixWorld.elements[k])<.0001))});
}
const h=await loadGeometry(models+'/hospital-completed-campus.glb'),s=new T.Group(),old=inspectIncidentalStrips(h.scene),index=old.mesh.geometry.index,bad=await donor();bad.scene.position.y-=.15;assert(!mountAtriumCoffer(h.scene,bad,s,2,opt).ok);assert.equal(s.children.length,0);assert.equal(old.mesh.geometry.index,index);assert(!mountAtriumCoffer(new T.Group(),await donor(),s,2,opt).ok);
const wrong=await donor();wrong.scene.children[0].name='wrong';assert(!validateAtriumCoffer(wrong,opt).ok);
assert.equal(await loadAtriumCoffer({loadAsync:async()=>{throw Error('404')}},3,opt),null);let complete;const waiting=loadAtriumCoffer({loadAsync:()=>new Promise(r=>complete=r)},3,opt);assert.equal(await waiting,null);complete(await donor());
console.log('PASS exact six source bay transforms, 1,433 shared tris/8,598 drawn, one instanced draw, actual original roof/strip/rod signature all three variants, original geometry identities and 36 exact incidental strip faces only, incorrect/missing/late fallback');
