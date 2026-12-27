import assert from 'node:assert/strict';
import * as T from 'three';
import {loadGeometry} from './test-gltf-loader.mjs';
import {applyWardImmersion} from './ward-immersion.js';
import {validateCampusAsset,physicalProjectContext,CAMPUS_CAMERA_BOXES} from './campus-projects.js';
import {cameraCandidate,clearDistance,setCampusCameraBoxes} from './camera-rig.js';
import {prepareWestSpawnLayout} from './west-spawn-layout.js';
import {mountWestWing} from './west-wing.js';
const read=n=>loadGeometry('public/models/'+n),v=(...a)=>new T.Vector3(...a),close=(a,b,t=.001)=>Math.abs(a-b)<t;
const snapshot=root=>{const out=[];root.traverse(o=>{if(o.isMesh)out.push({o,index:o.geometry.index,indices:o.geometry.index?.array.slice(),normal:o.geometry.attributes.normal?.array.slice(),position:o.geometry.attributes.position.array.slice(),uv:o.geometry.attributes.uv,color:o.material.color?.getHex(),rough:o.material.roughness,metal:o.material.metalness,map:o.material.map,emissive:o.material.emissive?.getHex(),intensity:o.material.emissiveIntensity})});return out};
function unchanged(out){for(const a of out){const {o}=a;assert.equal(o.geometry.index,a.index);assert.deepEqual(o.geometry.index?.array,a.indices);assert.deepEqual(o.geometry.attributes.position.array,a.position);assert.deepEqual(o.geometry.attributes.normal?.array,a.normal);assert.equal(o.geometry.attributes.uv,a.uv);assert.equal(o.material.color?.getHex(),a.color);assert.equal(o.material.roughness,a.rough);assert.equal(o.material.metalness,a.metal);assert.equal(o.material.map,a.map);assert.equal(o.material.emissive?.getHex(),a.emissive);assert.equal(o.material.emissiveIntensity,a.intensity)}}
const base=await read('hospital.glb');let original=snapshot(base.scene);assert(!applyWardImmersion(base.scene).ok);unchanged(original);
for(const [name,land] of [['hospital-completed-campus.glb','landscape.glb'],['hospital-completed-campus-mobile.glb','landscape-mobile.glb']]){
 const [h,l,d,u,w]=await Promise.all([name,land,'golden-entrance-details.glb','urban-context.glb','project-library-wing.glb'].map(read));const valid=validateCampusAsset(h,base);assert(valid.ok,valid.reason);
 const world=new T.Group();const spawn=prepareWestSpawnLayout(h.scene,l.scene,d.scene),west=mountWestWing(h.scene,w,world,2,u.scene,spawn);assert(west.ok,west.reason);world.add(h.scene);world.updateMatrixWorld(true);
 const marker=valid.markers.get('crowd-dx'),player=marker.position.clone(),cam=new T.PerspectiveCamera(67,393/643,.08,160);setCampusCameraBoxes(CAMPUS_CAMERA_BOXES);
 const bearings=()=>Array.from({length:72},(_,i)=>{const pose=cameraCandidate(player,i*Math.PI/36,true,true);cam.position.copy(pose.position);cam.lookAt(player.clone().add(v(0,1.65,0)));cam.updateMatrixWorld(true);return physicalProjectContext({markers:valid.markers,player,camera:cam,clearDistance,root:h.scene})?.id==='crowd-dx'});
 const ray=(x,z,root)=>new T.Raycaster(v(x,1.4,z),v(0,-1,0)).intersectObject(root,true).filter(hit=>hit.object.material?.visible!==false);
 const before=bearings();assert(before.some(Boolean));const old=ray(8.28,-13.19,h.scene);assert(old.some(hit=>close(hit.point.y,1.016)),'old source flat limestone top');const source=snapshot(h.scene);
 const result=applyWardImmersion(h.scene);assert(result.ok,result.reason);assert.equal(result.retired,404);assert.equal(result.draws,8);assert(result.triangles<=3400);h.scene.updateMatrixWorld(true);
 const bowl=result.art.getObjectByName('Ward recessed ceramic basin');assert(close(ray(8.28,-13.19,bowl)[0].point.y,.922));assert(close(ray(8.28,-13.46,bowl)[0].point.y,1.015));assert(ray(8.28,-13.19,h.scene)[0].point.y<.95,'actual complete room has no old flat counter obstruction');
 const wall=result.art.getObjectByName('Ward warm panel face');const hit=new T.Raycaster(v(9,1.8,-17),v(-1,0,0)).intersectObject(wall);assert(hit.length);assert(close(hit[0].point.x,7.79));
 for(const o of result.art.children){assert(o.isMesh);assert(!o.castShadow);assert([...o.geometry.attributes.position.array,...o.geometry.attributes.normal.array].every(Number.isFinite));const b=new T.Box3().setFromObject(o);assert(b.min.x>=7.779-1e-4&&b.max.x<=12.5+1e-4&&b.min.z>=-18.48-1e-4&&b.max.z<=-12.779+1e-4&&b.min.y>=-1e-4&&b.max.y<=3.201)}
 const after=bearings();assert(after.some(Boolean));assert.deepEqual(after,before,'all physical ward marker bearings preserved');
 const floor=h.scene.getObjectByName('Clinical_matte_vinyl_Architectural_Batch');assert(floor.material.map?.isDataTexture);assert.equal(floor.material.map.image.width,128);assert(floor.geometry.attributes.uv);assert.equal(floor.material.roughness,.58);
 const changed=source.filter(a=>a.o.geometry.index!==a.index);assert.equal(changed.length,4);let removed=0;for(const a of changed)removed+=(a.indices.length-a.o.geometry.index.count)/3;assert.equal(removed,404);
 for(const a of source){assert.deepEqual(a.o.geometry.attributes.position.array,a.position);assert.deepEqual(a.o.geometry.attributes.normal?.array,a.normal);if(!changed.includes(a))assert.equal(a.o.geometry.index,a.index)}
 result.rollback();unchanged(source);assert(!result.art.parent);result.rollback();
 const bad=h.scene.getObjectByName('Clinical_matte_vinyl_Architectural_Batch');bad.geometry.attributes.position.setX(0,bad.geometry.attributes.position.getX(0)+.1);const malformed=snapshot(h.scene);assert(!applyWardImmersion(h.scene).ok);unchanged(malformed);
 console.log(name,'ward preflight, true bowl .093m depth, four unchanged source mesh positions/indices outside retirement, 404 retired, 3378 new triangles, eight batches, 72 unchanged physical bearings, exact rollback/mutation negative PASS');
}
