import assert from 'node:assert/strict';
import * as T from 'three';
import {projectRayClear} from './project-ray-broadphase.js';
const ray=new T.Raycaster(),vec=(...v)=>new T.Vector3(...v);
function setup(origin,point){const d=point.clone().sub(origin),length=d.length();ray.set(origin,d.normalize());ray.near=0;ray.far=Math.max(0,length-.035)}
function old(root,origin,point){setup(origin,point);return !(Array.isArray(root)?ray.intersectObjects(root,true):ray.intersectObject(root,true)).some(hit=>{const o=hit.object,m=Array.isArray(o.material)?o.material[hit.face?.materialIndex??0]:o.material;return o.visible&&m&&m.visible!==false&&(!m.transparent||m.opacity>=.86||m.alphaTest>0)})}
function next(root,origin,point){setup(origin,point);return projectRayClear(root,ray)}
let comparisons=0;
const both=(r,a,b,expected)=>{const x=old(r,a,b),y=next(r,a,b);assert.equal(y,x,'boolean exact match');if(expected!==undefined)assert.equal(y,expected);comparisons++;return y};
// Fresh transform, visibility, material, layers, indexed draw range and
// geometry attribute version changes must never use stale occlusion.
const root=new T.Group(),mesh=new T.Mesh(new T.PlaneGeometry(2,2,10,10),new T.MeshStandardMaterial({side:T.FrontSide}));root.add(mesh);root.updateMatrixWorld(true);const orig=vec(0,0,2),end=vec(0,0,-2);
both(root,orig,end,false);both(root,end,orig,true);mesh.material.side=T.BackSide;both(root,orig,end,true);both(root,end,orig,false);mesh.material.side=T.DoubleSide;
mesh.material.transparent=true;mesh.material.opacity=.2;both(root,orig,end,true);mesh.material.alphaTest=.2;both(root,orig,end,false);mesh.material.alphaTest=0;mesh.material.opacity=.86;both(root,orig,end,false);mesh.material.visible=false;both(root,orig,end,true);mesh.material.visible=true;
mesh.visible=false;both(root,orig,end,true);mesh.visible=true;root.visible=false;both(root,orig,end,false);root.visible=true;mesh.layers.set(3);both(root,orig,end,true);mesh.layers.set(0);
mesh.position.x=8;root.updateMatrixWorld(true);both(root,orig,end,true);mesh.position.x=0;mesh.rotation.y=.3;mesh.scale.set(.7,1.2,1.4);root.updateMatrixWorld(true);both(root,orig,end,false);
mesh.geometry.setDrawRange(0,0);both(root,orig,end,true);mesh.geometry.setDrawRange(0,Infinity);both(root,orig,end,false);
const p=mesh.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+10);p.needsUpdate=true;mesh.geometry.computeBoundingSphere();mesh.geometry.computeBoundingBox();both(root,orig,end,true);for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)-10);p.needsUpdate=true;mesh.geometry.computeBoundingSphere();mesh.geometry.computeBoundingBox();both(root,orig,end,false);
const index=mesh.geometry.index,save=index.array.slice();index.array.fill(0);index.needsUpdate=true;both(root,orig,end,true);index.array.set(save);index.needsUpdate=true;both(root,orig,end,false);
// Unsupported geometry/material array/custom raycasts use exact original fallback.
mesh.material=[new T.MeshStandardMaterial({side:T.DoubleSide})];mesh.geometry.clearGroups();mesh.geometry.addGroup(0,index.count,0);both(root,orig,end,false);mesh.material[0].visible=false;both(root,orig,end,true);mesh.material[0].visible=true;
const parent=new T.Group();parent.add(root);parent.raycast=()=>false;parent.updateMatrixWorld(true);both(parent,orig,end,true);parent.raycast=()=>{};both(parent,orig,end,false);
const inst=new T.InstancedMesh(new T.BoxGeometry(.5,.5,.5,5,5,5),new T.MeshStandardMaterial(),1);inst.setMatrixAt(0,new T.Matrix4());inst.instanceMatrix.needsUpdate=true;const instRoot=new T.Group();instRoot.add(inst);instRoot.updateMatrixWorld(true);both(instRoot,orig,end,false);inst.setMatrixAt(0,new T.Matrix4().makeTranslation(10,0,0));inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();both(instRoot,orig,end,true);
const nonIndexed=new T.Mesh(new T.PlaneGeometry(2,2,10,10).toNonIndexed(),new T.MeshStandardMaterial({side:T.DoubleSide}));nonIndexed.updateMatrixWorld(true);both(nonIndexed,orig,end,false);
console.log('PASS synthetic geometry and dynamic mutation parity:',comparisons,'comparisons');
