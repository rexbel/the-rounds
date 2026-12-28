import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {loadGeometry} from './test-gltf-loader.mjs';
import {prepareNeighborhoodSkyline,NEIGHBORHOOD_ROWS,WEST_NEIGHBORHOOD_RETURNS,NEIGHBORHOOD_JOIN_WIDTH,makeNeighborhoodGroundMaterial} from './neighborhood-garden.js';
import {mountGardenTerrace,gardenCameraBoxes,gardenReturnBoxes} from './garden-terrace.js';
import {cameraCandidate} from './camera-rig.js';
import {prepareWestSpawnLayout} from './west-spawn-layout.js';
import {mountWestWing} from './west-wing.js';
import {validateBrooklynContext,disposeBrooklynContext} from './brooklyn-context.js';
const read=n=>loadGeometry('public/models/'+n),v=(...a)=>new T.Vector3(...a);
const donor=await read('brooklyn-west-context.glb');assert(validateBrooklynContext(donor,{textures:false}).ok);
const originals=[];donor.scene.traverse(o=>{if(o.isMesh)originals.push({o,g:o.geometry,m:o.material,p:o.geometry.attributes.position.array.slice(),i:o.geometry.index.array.slice()})});
const derived=prepareNeighborhoodSkyline(donor,{textures:false});assert(derived.ok,derived.reason);assert.equal(derived.draws,2);assert.equal(derived.triangles,9045);assert.equal(NEIGHBORHOOD_ROWS.length,5);
for(const [i,o]of derived.group.children.entries()){assert(o.isInstancedMesh);assert.equal(o.count,5);assert.equal(o.layers.mask,1);assert(!o.castShadow&&!o.receiveShadow);assert.notEqual(o.geometry,originals[i].g);assert.notEqual(o.material,originals[i].m);assert.deepEqual(o.geometry.index.array,originals[i].i);for(let j=0;j<o.count;j++){const m=new T.Matrix4();o.getMatrixAt(j,m);const b=o.geometry.boundingBox.clone().applyMatrix4(m);assert(b.min.z>=30&&b.max.z<=43&&b.min.x>=-35&&b.max.x<=35);assert(v(0,0,1).transformDirection(m).dot(v(0,0,-1))>.999);}}
for(const x of originals){assert.equal(x.o.geometry,x.g);assert.equal(x.o.material,x.m);assert.deepEqual(x.g.attributes.position.array,x.p);assert.deepEqual(x.g.index.array,x.i)}
let disposed=0;derived.group.children.forEach(o=>o.geometry.addEventListener('dispose',()=>disposed++));derived.dispose();derived.dispose();assert.equal(disposed,2);
// Exact licensed building geometry: exercise the literal five-row and
// west-return seams from plausible direct/oblique courtyard viewpoints.
// This uses triangle raycasts, not just a dark backing AABB, so the visible
// facade (itself) is continuous. V70 matrices are the negative control.
const joined=prepareNeighborhoodSkyline(donor,{textures:false,westReturns:true});
assert(joined.ok,joined.reason);assert.equal(joined.draws,2);assert.equal(joined.triangles,12663);
const facade=joined.group.children.find(o=>!o.material.name.includes('occupied'));assert(facade?.isInstancedMesh);assert.equal(facade.count,7);
const matrices=Array.from({length:7},(_,i)=>{const m=new T.Matrix4();facade.getMatrixAt(i,m);return m});
const bboxes=matrices.map(m=>facade.geometry.boundingBox.clone().applyMatrix4(m));
// Keep both original outer ends covered and all roof heights equal.
assert(bboxes[0].min.x<=-33.317&&bboxes[4].max.x>=33.317);
assert(bboxes[5].min.z<=.0155&&bboxes[6].max.z>=25.5175);
for(let i=0;i<4;i++)assert(bboxes[i].max.x-bboxes[i+1].min.x>.02);
assert(bboxes[5].max.z-bboxes[6].min.z>.02);
assert.equal(NEIGHBORHOOD_JOIN_WIDTH,1.045);
for(let i=0;i<4;i++){const a=NEIGHBORHOOD_ROWS[i],b=NEIGHBORHOOD_ROWS[i+1];assert(Math.abs(a[1]-b[1])-Math.abs(a[2]-b[2])*1.62>.025,'Adjacent identical facade plane separation');}
assert(Math.abs(WEST_NEIGHBORHOOD_RETURNS[0][0]-WEST_NEIGHBORHOOD_RETURNS[1][0])-Math.abs(WEST_NEIGHBORHOOD_RETURNS[0][2]-WEST_NEIGHBORHOOD_RETURNS[1][2])*1.62>.025);
function seamMisses(ms){
 for(const o of joined.group.children){for(let i=0;i<ms.length;i++)o.setMatrixAt(i,ms[i]);o.computeBoundingSphere();o.computeBoundingBox();}joined.group.updateMatrixWorld(true);
 let count=0,miss=0;const check=(p,q)=>{count++;if(!new T.Raycaster(p,q.sub(p).normalize()).intersectObjects(joined.group.children,false).length)miss++};
 for(const seam of [-20.1,-6.7,6.7,20.1])for(const eye of [-25,-14,0,14])for(const y of [2.2,4,6,8,9])for(const dx of [-.14,0,.14])check(v(eye,2.8,10),v(seam+dx,y,32.1));
 for(const eyz of [5,8,11,14,17])for(const y of [2.2,4,6,8,9])for(const dz of [-.14,0,.14])check(v(-18,2.8,eyz),v(-40.8,y,12.65+dz));
 return{count,miss};
}
const old=[[-26.8,33.2,.98],[-13.4,34.4,1],[0,32.2,.97],[13.4,34,1],[26.8,35.4,.98],[-42.2,6.2,.93],[-42.4,19.2,.95]].map(([x,z,s],i)=>new T.Matrix4().makeTranslation(x,0,z).multiply(new T.Matrix4().makeRotationY(i>=5?Math.PI/2:Math.PI)).multiply(new T.Matrix4().makeScale(s,s,s)).multiply(new T.Matrix4().makeTranslation(24.7,-.08,-.416374)));
const oldMiss=seamMisses(old),newMiss=seamMisses(matrices);assert(oldMiss.miss>80,'V70 gap negative control unexpectedly absent');assert.equal(newMiss.miss,0,'Actual authored seam remained open');
for(let i=0;i<7;i++){const oldBox=facade.geometry.boundingBox.clone().applyMatrix4(old[i]);assert(Math.abs(oldBox.max.y-bboxes[i].max.y)<1e-5);}
console.log('PASS actual skyline seam ray coverage',oldMiss,newMiss);
joined.dispose();
// Simulate three decoded source images on the exact donor and verify resource
// sharing, derivative bounds and source independence. Production CanvasTexture
// is independently checked by native renderer; no image decoder in Node.
const tex=()=>new T.DataTexture(new Uint8Array(16),2,2),sourceMaps=[tex(),tex(),tex()];
for(const {m}of originals){m.map=sourceMaps[0];m.metalnessMap=m.roughnessMap=sourceMaps[1];if(m.name.includes('occupied'))m.emissiveMap=sourceMaps[2]}
assert(validateBrooklynContext(donor).ok);let calls=0,textureDisposals=0;const factory=()=>{calls++;const t=new T.DataTexture(new Uint8Array(512*512*4),512,512);t.addEventListener('dispose',()=>textureDisposals++);return t};
const mapped=prepareNeighborhoodSkyline(donor,{textureFactory:factory});assert(mapped.ok,mapped.reason);assert.equal(calls,3);assert.equal(mapped.textureCount,3);assert.equal(mapped.textureBytes,3145728);const [a,b]=mapped.group.children;assert.equal(a.material.map,b.material.map);assert.equal(a.material.roughnessMap,b.material.metalnessMap);assert.notEqual(a.material.map,sourceMaps[0]);mapped.dispose();mapped.dispose();assert.equal(textureDisposals,3);assert.equal(originals[0].m.map,sourceMaps[0]);
let invalid=prepareNeighborhoodSkyline(donor,{textureFactory:()=>new T.DataTexture(new Uint8Array(4),513,1)});assert(!invalid.ok);invalid=prepareNeighborhoodSkyline(donor,{textureFactory:()=>{throw Error('canvas failure')}});assert(!invalid.ok);assert(!prepareNeighborhoodSkyline(null).ok);
const broken=await read('brooklyn-west-context.glb');broken.scene.traverse(o=>{if(o.isMesh)o.geometry.attributes.position.setX(0,100)});assert(!prepareNeighborhoodSkyline(broken,{textures:false}).ok);
for(const [hospital,landscape]of [['hospital-completed-campus.glb','landscape.glb'],['hospital-completed-campus-mobile.glb','landscape-mobile.glb']]){
 const [h,l,d,u,w,b]=await Promise.all([hospital,landscape,'golden-entrance-details.glb','urban-context.glb','project-library-wing.glb','brooklyn-west-context.glb'].map(read)),scene=new T.Group(),plan=prepareWestSpawnLayout(h.scene,l.scene,d.scene),west=mountWestWing(h.scene,w,scene,2,u.scene,plan);assert(west.ok,west.reason);scene.add(h.scene,l.scene);scene.updateMatrixWorld(true);
 const g=mountGardenTerrace({hospital:h.scene,landscape:l.scene,scene,west:true,neighborhoodAsset:b,neighborhoodOptions:{textures:false}});assert(g.ok&&g.authoredSkyline);assert.equal(g.foreTris,15904);assert.equal(g.foreDraws,5);assert.equal(g.scenicTris,9345);assert.equal(g.scenicDraws,3);const backdrop=g.group.getObjectByName('Garden terrace distant neighborhood screen');assert(backdrop?.isInstancedMesh);assert.equal(backdrop.count,25);assert(!backdrop.castShadow&&!backdrop.receiveShadow&&backdrop.layers.mask===1);for(let i=0;i<backdrop.count;i++){const m=new T.Matrix4();backdrop.getMatrixAt(i,m);const bounds=new T.Box3(v(-.5,-.5,-.5),v(.5,.5,.5)).applyMatrix4(m);assert((bounds.min.z>=24.8||bounds.min.x>=40||bounds.max.x<=-40)&&bounds.max.z<46&&bounds.min.y>=-.001&&bounds.max.y<=8.4+.001);}assert.deepEqual(g.camera,gardenCameraBoxes(true));assert.deepEqual(g.physics,gardenReturnBoxes(true));
 for(const [role,count]of [['Plant_leaf_card_Landscape',28],['Hydrangea_card_Landscape',19]]){const o=g.group.getObjectByName('Garden terrace reused '+role);assert.equal(o.count,count);for(let i=0;i<count;i++){const m=new T.Matrix4();o.getMatrixAt(i,m);const p=o.geometry.boundingBox.clone().applyMatrix4(m);assert(p.min.z>=14.599&&p.max.z<=20.6&&p.min.x>=-18.5&&p.max.x<=18.5);assert(Math.abs(p.min.y-.195)<.005)}}
 const backdropBoxes=[];for(let i=0;i<backdrop.count;i++){const m=new T.Matrix4();backdrop.getMatrixAt(i,m);backdropBoxes.push(new T.Box3(v(-.5,-.5,-.5),v(.5,.5,.5)).applyMatrix4(m))}
 for(const [px,pz,bearing,width,height,mobile,py,startX,endX]of [[.3198708,11.002429,2.143185307,1920,963,false,460,1165,1640],[.15901,11.01625,2.17,393,643,true,282,300,392]])for(const y of [0,.08]){
  const pos=v(px,y,pz),camera=new T.PerspectiveCamera(mobile?67:66,width/height,.08,160),pose=cameraCandidate(pos,bearing,false,mobile);
  camera.position.copy(pose.position);const dx=pose.position.x-px,dz=pose.position.z-pz,actual=Math.atan2(dx,dz),horizontal=Math.hypot(dx,dz),lead=Math.min(.60,horizontal*.14),aimHeight=1.56+Math.min(1,Math.max(0,(horizontal-3.25)/1.03))*(mobile?.38:.50);
  camera.lookAt(pos.clone().add(v(-Math.sin(actual)*lead,aimHeight,-Math.cos(actual)*lead)));camera.updateMatrixWorld(true);
  for(let x=startX;x<=endX;x+=mobile?4:10){const dir=v(x/width*2-1,1-py/height*2,.5).unproject(camera).sub(camera.position).normalize(),ray=new T.Ray(camera.position,dir);assert(backdropBoxes.some(b=>ray.intersectsBox(b)),'observed oblique horizon gap ray still open: '+[width,x,py,y]);}
 }
 assert(!g.group.getObjectByName('Garden terrace neighborhood silhouettes'));const soil=g.group.getObjectByName('Garden terrace planted ground');assert(soil.material.map.isDataTexture);assert.equal(soil.material.map.image.width,128);g.disposeNeighborhood();assert(!g.group.getObjectByName('Garden terrace authored neighborhood'));g.disposeNeighborhood();disposeBrooklynContext(b);
 const fallbackHospital=await read(hospital),bad=mountGardenTerrace({hospital:fallbackHospital.scene,landscape:l.scene,scene:new T.Group(),west:true,neighborhoodAsset:broken,neighborhoodOptions:{textures:false}});assert(!bad.authoredSkyline);assert(!bad.group.getObjectByName('Garden terrace distant neighborhood screen'));assert(bad.group.getObjectByName('Garden terrace neighborhood silhouettes'));assert(bad.group.getObjectByName('Garden terrace restrained distant windows'));
 const legacy=mountGardenTerrace({hospital:(await read(hospital)).scene,landscape:l.scene,scene:new T.Group(),west:false,neighborhoodAsset:donor,neighborhoodOptions:{textures:false}});assert(!legacy.authoredSkyline);assert.deepEqual(legacy.camera,gardenCameraBoxes(false));assert(legacy.group.getObjectByName('Garden terrace neighborhood silhouettes'));
}
const m=makeNeighborhoodGroundMaterial();assert.equal(m.map.image.data.byteLength,65536);m.map.dispose();m.dispose();
const src=fs.readFileSync('main.js','utf8');assert(src.includes('scenicBrooklyn=brooklynContext;brooklynContext=null}else disposeWestWing(westAsset)'));assert(src.includes('if(brooklynContext){const result=mountBrooklynContext'));assert(src.includes('neighborhoodAsset:scenicBrooklyn,authoredOakAsset})}finally{disposeGardenOaks(authoredOakAsset);authoredOakAsset=null;disposeBrooklynContext(scenicBrooklyn);scenicBrooklyn=null}'));
console.log('PASS exact resident source three-tier planting, 28/19 bounds, five inward authored rows, two draw batches, 3 bounded shared textures, invalid/missing fallback and ownership, unchanged camera/physics');
