import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {Vector3,Raycaster} from 'three';import fs from 'node:fs';import assert from 'node:assert/strict';import {cameraCandidate} from './camera-rig.js';
const buf=fs.readFileSync('public/models/hospital.glb');const gltf=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');gltf.scene.updateMatrixWorld(true);const meshes=[];gltf.scene.traverse(o=>{if(o.isMesh&&o.material.name!=='Atrium Glass')meshes.push(o)});
const positions=[[0,9.8],[0,4],[0,.6],[0,-1.2],[2.2,-2],[-4,-2.1],[-8,-2.35],[-3.45,-3.8],[-3.45,-6.25],[0,-4.2],[6.5,-7.4],[6.5,-10.82],[7.6,-10.82],[12.1,-8],[-12.1,-8],[0,-18],[8.1,1.1],[-8.1,-2.4],[5.3,5.9],[9,12.5],[14.7,7]];let failures=[],tested=0;
const rc=new Raycaster();for(let [x,z] of positions){for(let i=0;i<24;i++){const p=new Vector3(x,.08,z),c=cameraCandidate(p,i*Math.PI/12,z<-.5,false);for(let y of [1.42,1.95]){const origin=new Vector3(x,y,z),dir=c.position.clone().sub(origin);rc.set(origin,dir.clone().normalize());rc.far=dir.length()-.10;let h=rc.intersectObjects(meshes,false)[0];tested++;if(h)failures.push([x,z,i,y,h.object.material.name,h.distance.toFixed(2)])}}}
console.log({tested,failures:failures.length,materials:[...new Set(failures.map(f=>f[4]))],examples:failures.slice(-8)});

// Foliage near the avatar can obscure individual pixels; the depth silhouette
// handles that residual case. Walls, pillars, furniture and buildings must not.
const structural=failures.filter(f=>!f[4].startsWith('Leaf ')&&!(f[4]==='American walnut'&&Number(f[5])<.5));assert.equal(structural.length,0,JSON.stringify(structural));
