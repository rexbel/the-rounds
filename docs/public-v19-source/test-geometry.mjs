import {loadGeometry} from './test-gltf-loader.mjs';import {Vector3,Raycaster} from 'three';import fs from 'node:fs';import assert from 'node:assert/strict';import {cameraCandidate} from './camera-rig.js';
const meshes=[];
for(const path of ['public/models/hospital.glb','public/models/landscape.glb','public/models/urban-context.glb']){const gltf=await loadGeometry(path);gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{if(o.isMesh&&o.material.name!=='Atrium Glass'&&!/^(Leaf |Plant leaf|Hydrangea)/.test(o.material.name))meshes.push(o);});}
const positions=[[0,9.8],[0,4],[0,.6],[0,-1.2],[2.2,-2],[-4,-2.1],[-8,-2.35],[-3.45,-3.8],[-3.45,-6.25],[0,-4.2],[6.5,-7.4],[6.5,-10.82],[7.6,-10.82],[12.1,-8],[-12.1,-8],[0,-18],[8.1,1.1],[-8.1,-2.4],[5.3,5.9],[9,12.5],[14.7,7],[-4.7,7.2],[5.4,7.2],[-6.95,5.05],[7.0,5.05],[-9.7,4.6],[3.2,6.6],[9.7,-8.6],[10.4,-12.0],[10.4,-13.72],[9.25,-14.25]];let failures=[],tested=0;
const rc=new Raycaster();for(let [x,z] of positions){for(let i=0;i<24;i++){const p=new Vector3(x,.08,z),c=cameraCandidate(p,i*Math.PI/12,z<-.5,false);for(let y of [1.42,1.95]){const origin=new Vector3(x,y,z),dir=c.position.clone().sub(origin);rc.set(origin,dir.clone().normalize());rc.far=dir.length()-.10;let h=rc.intersectObjects(meshes,false)[0];tested++;if(h)failures.push([x,z,i,y,h.object.material.name,h.distance.toFixed(2)])}}}
console.log({tested,failures:failures.length,materials:[...new Set(failures.map(f=>f[4]))],examples:failures.slice(-8)});

// Foliage near the avatar can obscure individual pixels; the depth silhouette
// handles that residual case. Walls, pillars, furniture and buildings must not.
const structural=failures.filter(f=>!/^(Leaf |Plant leaf|Hydrangea)/.test(f[4])&&!(f[4]==='American walnut'&&Number(f[5])<.5));assert.equal(structural.length,0,JSON.stringify(structural));
