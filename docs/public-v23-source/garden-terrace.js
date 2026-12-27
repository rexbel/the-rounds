import * as T from 'three';
// Low, continuous architectural edge follows the existing solid campus limits.
// No new traversable space or new texture/network/render pass.
export const GARDEN_SOUTH=Object.freeze([0,1.5,14.3,31,3,.45]);
export const GARDEN_EAST=Object.freeze([15.3,1.5,8,.6,3,17]);
export const GARDEN_LEGACY_WEST=Object.freeze([-15.3,1.5,8,.6,3,17]);
// The inherited side rails start at z=-.5. These short visible returns
// bridge the gap to the actual hospital facade; do not close the real
// navigable West Wing alley when that room is mounted.
export const GARDEN_EAST_CAP=Object.freeze([14.375,.47,-.5,2.45,.78,.45]);
export const GARDEN_LEGACY_WEST_CAP=Object.freeze([-14.375,.47,-.5,2.45,.78,.45]);
export const gardenReturnBoxes=west=>[GARDEN_EAST_CAP,...(west?[]:[GARDEN_LEGACY_WEST_CAP])];
const wallTop=.86,wallBottom=.08;
export const gardenCameraBoxes=west=>[GARDEN_SOUTH,GARDEN_EAST,...(west?[]:[GARDEN_LEGACY_WEST]),...gardenReturnBoxes(west)].map(([x,y,z,w,h,d])=>[x,(wallTop+wallBottom)/2,z,w,wallTop-wallBottom,d]);
const fnv=(h,x)=>Math.imul(h^x,16777619)>>>0;
// All seven complete authored zebra stripe boxes: original contiguous source
// vertices 504..671, 84 faces; surviving taxi/road sources unaffected.
export function prepareGardenRetirement(hospital){
 try{hospital.updateMatrixWorld(true);const mesh=hospital.getObjectByName('Road_markings_Architectural_Batch'),g=mesh?.geometry,idx=g?.index,a=g?.attributes.position;if(!idx||!a||g.groups.length)throw Error('Missing original road geometry');let h=2166136261,n=0;const keep=[],removed=new Set(),saved=new Set();
 for(let f=0;f<idx.count;f+=3){const ids=[0,1,2].map(i=>idx.getX(f+i));if(ids.every(i=>i>=504&&i<=671)){n++;for(const i of ids){removed.add(i);const v=new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld);if(v.z<14.39||v.z>17.21||Math.abs(v.x)>3.01||v.y<-.005||v.y>.035)throw Error('Crossing vertex outside exact footprint');for(const q of [i,...v.toArray().map(x=>Math.round(x*100000))])h=fnv(h,q)}}else {keep.push(...ids);ids.forEach(i=>saved.add(i))}}
 if(n!==84||h.toString(16)!=='25b88779'||removed.size!==168||[...removed].some(i=>saved.has(i)))throw Error('Crossing source signature mismatch');
 let applied=false;return{ok:true,retired:n,mesh,keep,apply(){if(applied)throw Error('Already retired');g.setIndex(keep);applied=true},rollback(){if(applied){g.setIndex(idx);applied=false}}};
 }catch(e){return{ok:false,reason:e.message}}
}
// The former southbound ribbon aimed into the new physical garden wall.
// All three V51 hospital variants have exactly the same two role signatures.
// Cut only the first 33 quads of the long strip and each adjoining brass
// margin. Their next pair lies beneath the original raised medallion; the
// branch, cross mark, interior guides and every other mesh remain unchanged.
const wayfindingRoles=Object.freeze([
 Object.freeze({name:'Wayfinding_enamel__merged_geometry',material:'Wayfinding enamel',faces:416,vertices:462,ranges:[[0,66]],retired:66,whole:'bf475115',selected:'d82576d9',surviving:'90bc84b1',y:.086}),
 Object.freeze({name:'Wayfinding_brass__merged_geometry',material:'Wayfinding brass',faces:764,vertices:874,ranges:[[0,66],[160,226]],retired:132,whole:'cc6ecfec',selected:'70672bd9',surviving:'12163f90',y:.088})
]);
const wayfindingHex=h=>h.toString(16).padStart(8,'0');
function validateWayfindingRole(hospital,role){
 const matches=[],refs=new Map();
 hospital.traverse(o=>{if(o.isMesh&&o.geometry)refs.set(o.geometry,(refs.get(o.geometry)||0)+1);if(o.name===role.name)matches.push(o)});
 const mesh=matches[0],g=mesh?.geometry,idx=g?.index,a=g?.attributes.position;
 if(matches.length!==1||!mesh?.isMesh||Array.isArray(mesh.material)||mesh.material?.name!==role.material||!idx||idx.itemSize!==1||idx.count!==role.faces*3||!a||a.itemSize!==3||a.count!==role.vertices||g.groups.length||refs.get(g)!==1||g.drawRange.start!==0||!(g.drawRange.count===Infinity||g.drawRange.count===idx.count))throw Error('Wayfinding source role mismatch: '+role.name);
 let whole=2166136261,selected=2166136261,surviving=2166136261,n=0;
 const keep=[],v=new T.Vector3();
 for(let f=0;f<role.faces;f++){
  const drop=role.ranges.some(([start,end])=>f>=start&&f<end);
  if(drop)n++;
  for(let j=0;j<3;j++){
   const id=idx.getX(f*3+j);
   if(!Number.isInteger(id)||id<0||id>=a.count)throw Error('Invalid wayfinding index');
   v.fromBufferAttribute(a,id).applyMatrix4(mesh.matrixWorld);
   if(!v.toArray().every(Number.isFinite))throw Error('Invalid wayfinding geometry');
   if(drop&&(v.x<1.18||v.x>1.72||v.z<8.20||v.z>14.11||Math.abs(v.y-role.y)>.0001))throw Error('Wayfinding vertex outside exact south stripe');
   if(!drop)keep.push(id);
   for(const q of [id,...v.toArray().map(x=>Math.round(x*100000))]){whole=fnv(whole,q);if(drop)selected=fnv(selected,q);else surviving=fnv(surviving,q)}
  }
 }
 if(n!==role.retired||wayfindingHex(whole)!==role.whole||wayfindingHex(selected)!==role.selected||wayfindingHex(surviving)!==role.surviving)throw Error('Wayfinding ordered source signature mismatch: '+role.name);
 const next=new T.BufferAttribute(new idx.array.constructor(keep),1,idx.normalized);next.setUsage(idx.usage);
 return {mesh,g,idx,next,material:mesh.material};
}
export function prepareGardenWayfinding(hospital){
 try{
  hospital.updateMatrixWorld(true);
  const rows=wayfindingRoles.map(role=>validateWayfindingRole(hospital,role));
  let applied=false;
  function rollback(){if(!applied)return;for(const row of rows)row.g.setIndex(row.idx);applied=false}
  return{ok:true,retired:198,apply(){
   if(applied)throw Error('Wayfinding already retired');
   hospital.updateMatrixWorld(true);
   // Revalidate both roles before touching either, even if a caller retained
   // the preflight object across other staged geometry edits.
   for(let i=0;i<rows.length;i++){const r=rows[i],fresh=validateWayfindingRole(hospital,wayfindingRoles[i]);if(fresh.mesh!==r.mesh||fresh.g!==r.g||fresh.idx!==r.idx||fresh.material!==r.material)throw Error('Wayfinding source changed after preflight')}
   applied=true;
   try{for(const row of rows)row.g.setIndex(row.next)}catch(e){rollback();throw e}
  },rollback};
 }catch(e){return{ok:false,reason:e.message}}
}
const mat=(color,roughness=.8,emissive=0)=>new T.MeshStandardMaterial({color,roughness,metalness:0,emissive,emissiveIntensity:1});
const part=(x,y,z,w,h,d,color)=>({x,y,z,w,h,d,color});
function boxes(name,parts,material){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,parts.length),dummy=new T.Object3D();mesh.name=name;parts.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.w,p.h,p.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);if(p.color!==undefined)mesh.setColorAt(i,new T.Color(p.color))});mesh.computeBoundingBox();mesh.computeBoundingSphere();mesh.castShadow=false;mesh.receiveShadow=false;return mesh;
}
// Use simple modeled masonry modules, not a costly transparent/full-screen
// effect. Body inset by 2cm; the coping reaches the actual collision footprint.
function wallParts(west){const brick=[],caps=[],soil=[];const axes=[[0,14.3,31,.45,false],[15.3,6.9,14.8,.6,true],[14.375,-.5,2.45,.45,false],...(west?[]:[[-15.3,6.9,14.8,.6,true],[-14.375,-.5,2.45,.45,false]])];const colors=[0x89634f,0x956d54,0x7f5947,0xa1775b,0x85604b,0x8f6851];
 for(const [x,z,length,depth,vertical] of axes){
  const make=(along,y,w,h,d,c)=>vertical?part(x,y,z+along,d,h,w,c):part(x+along,y,z,w,h,d,c);
  brick.push(make(0,.405,length,.65,depth-.035,0x69564c));caps.push(make(0,.785,length,.15,depth,0xc1ad91));
  // Two staggered original masonry courses, physically the same continuous
  // coping and solid edge. Placed within the existing wall envelope.
  const count=Math.ceil(length/.76),pitch=length/count;
  for(let row=0;row<2;row++)for(let i=-1;i<count;i++){
   const a=Math.max(0,(i+row*.5)*pitch),b=Math.min(length,(i+1+row*.5)*pitch);
   if(b-a<.05)continue;
   brick.push(make((a+b)/2-length/2,.27+row*.30,b-a-.016,.284,depth-.012,colors[(i+count*2+row*3)%colors.length]));
  }
 }
 // low earth shelf on the non-playable side; covers obsolete scenic road
 // markings, without changing existing retained ground or adding colliders.
 soil.push(part(0,.105,20.5,37,.18,11.8,0x39483a));
 return {brick,caps,soil};
}
function sourcePlant(root,name){
 const o=root?.getObjectByName(name);if(!o?.isMesh||!o.geometry.index||Array.isArray(o.material))return null;root.updateMatrixWorld(true);
 const g=o.geometry,a=g.attributes.position,idx=g.index,keep=[];
 for(let f=0;f<idx.count;f+=3){const ids=[0,1,2].map(i=>idx.getX(f+i));if(ids.every(i=>{const v=new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);return v.x>=9&&v.x<=11&&v.z>=7&&v.z<=9&&v.y>=.35&&v.y<=2.5}))keep.push(...ids)}
 if(!keep.length||keep.length/3>500)return null;
 // Compact only the chosen original authored leaf/flower cards; original
 // normals, UV and material remain exact and shared with the resident scene.
 const ids=[...new Set(keep)],lookup=new Map(ids.map((id,i)=>[id,i])),out=new T.BufferGeometry();
 for(const [key,att] of Object.entries(g.attributes)){const values=new att.array.constructor(ids.length*att.itemSize);ids.forEach((id,i)=>{for(let k=0;k<att.itemSize;k++)values[i*att.itemSize+k]=att.array[id*att.itemSize+k]});out.setAttribute(key,new T.BufferAttribute(values,att.itemSize,att.normalized))}
 out.setIndex(keep.map(i=>lookup.get(i)));out.applyMatrix4(o.matrixWorld);out.translate(-10,-.35,-8);out.computeBoundingBox();out.computeBoundingSphere();return {geometry:out,material:o.material};
}
// Reuse the actual authored planter cards in two irregular tiers. Front
// planting remains behind the coping; rear shrubs are a lower-density
// second layer rather than a repeated flat screen. No new draw or texture.
export const gardenPlantLayout=Object.freeze([
 [-14.2,15.50,1.30,.42],[-11.55,15.74,1.68,1.1],[-8.65,15.43,1.24,.12],
 [-5.70,15.65,1.48,2.1],[-2.85,15.40,1.36,1.45],[0.15,15.72,1.63,.70],
 [2.92,15.43,1.28,2.42],[5.80,15.62,1.55,.32],[8.70,15.46,1.33,1.95],
 [11.60,15.72,1.62,2.8],[14.15,15.45,1.24,.98],
 [-9.9,17.15,1.82,1.4],[-4.15,17.55,1.95,2.2],[4.47,17.35,1.85,.54],[10.10,17.45,1.92,2.7]
].map(Object.freeze));
function addPlants(group,landscape){let tris=0,draws=0;
 for(const role of ['Plant_leaf_card_Landscape','Hydrangea_card_Landscape']){
  const src=sourcePlant(landscape,role);if(!src)continue;
  const layout=role.startsWith('Plant')?gardenPlantLayout:gardenPlantLayout.filter((_,i)=>i!==3&&i!==7&&i!==13);
  const instances=[];
  for(const [x,z,s,yaw] of layout){
   const dummy=new T.Object3D();dummy.position.set(x,.195-src.geometry.boundingBox.min.y*s,z);dummy.rotation.y=yaw;dummy.scale.setScalar(s);dummy.updateMatrix();
   let b=src.geometry.boundingBox.clone().applyMatrix4(dummy.matrix);
   // Fit the entire rotated authored card volume behind the real soil edge.
   // Wider leaf clusters slide deeper, rather than disappearing or spilling
   // into the path. No collider or foreground route is moved.
   if(b.min.z<14.60){dummy.position.z+=14.60-b.min.z;dummy.updateMatrix();b=src.geometry.boundingBox.clone().applyMatrix4(dummy.matrix)}
   if(b.min.z<14.599||b.max.z>20.6||b.min.x< -18.5||b.max.x>18.5||Math.abs(b.min.y-.195)>.005)continue;
   instances.push(dummy.matrix.clone())
  }
  if(!instances.length){src.geometry.dispose();continue}
  const mesh=new T.InstancedMesh(src.geometry,src.material,instances.length);mesh.name='Garden terrace reused '+role;
  instances.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingBox();mesh.computeBoundingSphere();mesh.castShadow=false;mesh.receiveShadow=false;group.add(mesh);draws++;tris+=src.geometry.index.count/3*instances.length;
 }
 return {tris,draws};
}
function addOaks(group,pair){if(!pair?.isObject3D)return{tris:0,draws:0};pair.updateMatrixWorld(true);let tris=0,draws=0;
 // Two green trees west, two red east. Instance the validated resident
 // geometry and PBR textures; no export, copy, or new GLB request.
 pair.traverse(o=>{if(!o.isMesh||!/^D3e_(East|West)_exact_source_geometry/.test(o.name))return;const west=o.name.startsWith('D3e_West'),p=west?[[-12.1,20.8,.83],[-5.6,23.6,.67]]:[[5.8,23.2,.69],[12.6,20.9,.82]],mesh=new T.InstancedMesh(o.geometry,o.material,p.length);mesh.name='Garden terrace resident '+o.name;
 for(let i=0;i<p.length;i++){const [x,z,s]=p[i],base=new T.Matrix4().makeTranslation(west?5.7:-6.4,-.10,-7.2),yaw=new T.Matrix4().makeRotationY(i*.53),scale=new T.Matrix4().makeScale(s,s,s),offset=new T.Matrix4().makeTranslation(x,.195,z);mesh.setMatrixAt(i,offset.multiply(yaw).multiply(scale).multiply(base).multiply(o.matrixWorld))}
 mesh.computeBoundingBox();mesh.computeBoundingSphere();mesh.castShadow=false;mesh.receiveShadow=false;group.add(mesh);tris+=o.geometry.index.count/3*p.length;draws++});
 return {tris,draws};
}
function addSkyline(group){const buildings=[],windows=[];for(const [i,x] of [-39,-30,-21,-12,-3,6,15,24,33,41].entries()){const width=7.5+i%3*.4,height=[5.6,7.3,6.0,8.0,6.5,7.8,5.8,7.4,6.1,8.4][i],z=36+i%3*2.4,depth=5.5;buildings.push(part(x,height/2,z,width,height,depth,[0x334654,0x3b4c57,0x35434e][i%3]));buildings.push(part(x,height+.12,z,width+.24,.24,depth+.24,0x374957));for(let a=0;a<3;a++)for(let b=0;b<Math.floor(height/1.65)-1;b++){const warm=(a+2*b+i)%7===0;windows.push(part(x+(a-1)*2.0,1.5+b*1.65,z-depth/2-.015,.58,.77,.025,warm?0xc89958:0x20313f))}}
 const block=boxes('Garden terrace neighborhood silhouettes',buildings,mat(0xffffff,.9,0x0d171e)),window=boxes('Garden terrace restrained distant windows',windows,new T.MeshBasicMaterial({color:0xffffff}));group.add(block,window);return {tris:(buildings.length+windows.length)*12,draws:2};
}
export function mountGardenTerrace({hospital,landscape,oakPair,scene,west=false}){
 const retirement=prepareGardenRetirement(hospital),wayfinding=retirement.ok?prepareGardenWayfinding(hospital):{ok:false},group=new T.Group();group.name='South garden terrace';const {brick,caps,soil}=wallParts(west);
 try{group.add(boxes('Garden terrace brick seat edge',brick,mat(0xffffff,.83,0x231910)),boxes('Garden terrace limestone coping',caps,mat(0xffffff,.76,0x302b23)),boxes('Garden terrace planted ground',soil,mat(0xffffff,.95,0x142019)));const plants=addPlants(group,landscape),trees=addOaks(group,oakPair),sky=addSkyline(group);if(retirement.ok)retirement.apply();if(wayfinding.ok)wayfinding.apply();scene.add(group);group.updateMatrixWorld(true);return{ok:true,group,camera:gardenCameraBoxes(west),physics:gardenReturnBoxes(west),retired:retirement.ok?retirement.retired:0,retiredWayfinding:wayfinding.ok?wayfinding.retired:0,foreTris:(brick.length+caps.length+soil.length)*12+plants.tris,foreDraws:3+plants.draws,scenicTris:trees.tris+sky.tris,scenicDraws:trees.draws+sky.draws}}
 catch(e){wayfinding.rollback?.();retirement.rollback?.();group.removeFromParent();throw e}
}
// Existing West Wing trim only: modest warm stone/brass lift to tie the new
// coping into the entrance. No global exposure, no glass or floor recolor.
export function warmTerraceLibraryTrim(wing){
 const roles=new Map([['Library · Stone reveals',[1.12,1.08,1.02]],['Library · Satin brass',[1.08,1.05,1.01]]]),seen=new Set();
 wing?.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){const gain=roles.get(m?.name);if(!gain||seen.has(m)||!m.isMeshStandardMaterial||m.userData.gardenWarmTrim)continue;seen.add(m);m.color.r=Math.min(1,m.color.r*gain[0]);m.color.g=Math.min(1,m.color.g*gain[1]);m.color.b=Math.min(1,m.color.b*gain[2]);m.userData.gardenWarmTrim=true}});
 warmStudyLibrary(wing);
 return seen.size;
}

// Source-certified, resident vertex colour treatment. Existing point lights
// and original practical source geometry remain unchanged. No light, texture,
// material pass, fetch or geometry draw is introduced. Colour gains stay
// spatially bounded to the actual fixtures and doorway; no glass/screens,
// sign, floor, teal, aprons, chairs or markers are modified.
const STUDY_SOURCE=Object.freeze([
 ['Library_batch_bookgold','Library · Book spine parchment',3912,'5507b9c3'],
 ['Library_batch_booknavy','Library · Book spine slate',3840,'d214a865'],
 ['Library_batch_bookred','Library · Book spine terracotta',3720,'35846ff3'],
 ['Library_batch_bookteal','Library · Book spine muted teal',4224,'72144e65'],
 ['Library_batch_walnut','Library · Walnut furniture and shelving',2400,'4cd9374d'],
 ['Library_batch_stone','Library · Stone reveals',672,'35c6c0fd'],
 ['Library_batch_plaster','Library · Warm plaster',72,'e988ecf3']
]);
const clamp01=x=>Math.max(0,Math.min(1,x));
function smooth(x){x=clamp01(x);return x*x*(3-2*x)}
function sourceFalloff(v,normal,center,half,reach){
 const nearest=new T.Vector3(...center);
 for(let i=0;i<3;i++)nearest.setComponent(i,Math.max(center[i]-half[i],Math.min(center[i]+half[i],v.getComponent(i))));
 const delta=nearest.sub(v),dist=delta.length();
 if(dist>=reach)return 0;
 return (1-smooth(dist/reach))*(.35+.65*Math.max(0,dist>.001?normal.dot(delta.multiplyScalar(1/dist)):1));
}
const fixtures=[
 ...[-28.9,-24.7,-20.5].map(x=>[[x,3.39,-9.56],[1.6,.038,.055],2.7]),
 ...[-.4,-3.2,-6,-8.5].map(z=>[[-29.73,3.41,z],[.028,.025,.7],2.55]),
 ...[-2.15,-4.65].map(z=>[[-27.43,1.4,z],[.31,.03,.1],1.85]),
 ...[-29.6,-26.6,-22.8,-19.8].flatMap(x=>[-1.15,-6.85].map(z=>[[x,7.26,z],[.038,.03,2.4],3.4]))
];
export function studyColourGain(v,n,role){
 const interior=v.x> -31.27&&v.x< -18.13&&v.z> -9.94&&v.z<1.99&&v.y>.075&&v.y<7.5;
 const portal=role==='Library_batch_stone'&&v.z>1.60&&v.z<=2.01&&Math.abs(v.x+24.7)<3.15&&v.y<4.10?smooth(1-Math.abs(v.x+24.7)/3.15)*smooth((4.10-v.y)/.75):0;
 let light=0;
 if(interior)for(const [c,h,r] of fixtures)light=Math.max(light,sourceFalloff(v,n,c,h,r));
 const wood=role==='Library_batch_walnut',books=role.startsWith('Library_batch_book');
 if(wood||books){
  // A mild warm floor/contact contrast, not emissive material. Keep dark
  // recesses so the source geometry and actual fixtures continue to read.
  const contact=wood&&v.y<.32?.90+.10*smooth((v.y-.08)/.24):1;
  const local=interior?.22+.78*light:0;
  return [contact*(1+.95*local),contact*(1+.57*local),contact*(1+.10*local)]
 }
 // Architectural stone only at doorway or nearby actual warm fixture;
 // broad plaster is deliberately more restrained than the wood shelves.
 const local=Math.max(portal*.85,light*.65),gain=role==='Library_batch_plaster'?.25:.65;
 return [1+gain*local,1+gain*.54*local,1+gain*.10*local]
}
function studySourceSignature(o){
 const g=o.geometry,v=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(o.matrixWorld);let h=2166136261;
 for(let i=0;i<g.attributes.position.count;i++){
  v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(o.matrixWorld);for(const q of v.toArray())h=fnv(h,Math.round(q*100000));
  v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(nm);for(const q of v.toArray())h=fnv(h,Math.round(q*100000))
 }
 for(const q of g.index.array)h=fnv(h,q);return h.toString(16).padStart(8,'0')
}
export function warmStudyLibrary(wing){
 if(!wing?.isObject3D)return{ok:false,reason:'Missing wing'};
 if(wing.userData.warmStudyApplied)return{ok:true,already:true,bytes:0};
 try{
  wing.updateMatrixWorld(true);
  const light=wing.getObjectByName('Library_batch_light');
  if(!light?.isMesh||light.geometry.attributes.position.count!==408||light.material?.name!=='Library · Practical warm fixture'||studySourceSignature(light)!=='8c363ebf')throw Error('Warm Study source fixture mismatch');
  const rows=[],materialRefs=new Map(),geometryRefs=new Map();wing.traverse(o=>{if(o.isMesh){geometryRefs.set(o.geometry,(geometryRefs.get(o.geometry)||0)+1);for(const m of Array.isArray(o.material)?o.material:[o.material])materialRefs.set(m,(materialRefs.get(m)||0)+1)}});
  for(const [name,mat,vertices,signature] of STUDY_SOURCE){
   const o=wing.getObjectByName(name),g=o?.geometry,m=o?.material,p=g?.attributes.position,n=g?.attributes.normal;
   if(!o?.isMesh||o.parent?.name!=='Project_Library_Wing'||m?.name!==mat||!m.isMeshStandardMaterial||m.vertexColors||!p||p.count!==vertices||n?.count!==vertices||g.attributes.color||g.index?.count!==vertices/2*3||geometryRefs.get(g)!==1||studySourceSignature(o)!==signature)throw Error('Warm Study source role mismatch: '+name);
   const out=new Float32Array(vertices*3),v=new T.Vector3(),normal=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(o.matrixWorld);
   for(let i=0;i<vertices;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);normal.fromBufferAttribute(n,i).applyNormalMatrix(nm);
    const rgb=studyColourGain(v,normal,name);if(!rgb.every(x=>Number.isFinite(x)&&x>=.89&&x<=1.96))throw Error('Warm Study invalid gain');
    out.set(rgb,i*3)
   }
   rows.push({o,g,m,out,shared:materialRefs.get(m)>1})
  }
  const changed=[];
  try{for(const r of rows){changed.push(r);r.g.setAttribute('color',new T.BufferAttribute(r.out,3));
   // The original stone is also used by the west perimeter rails; never
   // enable vertexColours on that unrelated shared material.
   r.o.material=r.shared?r.m.clone():r.m;r.o.material.vertexColors=true;r.o.material.needsUpdate=true
  }}
  catch(e){for(const r of changed){r.g.deleteAttribute('color');if(r.o.material!==r.m){r.o.material.dispose();r.o.material=r.m}else{r.m.vertexColors=false;r.m.needsUpdate=true}}throw e}
  wing.userData.warmStudyApplied=true;return{ok:true,roles:rows.length,bytes:rows.reduce((n,r)=>n+r.out.byteLength,0)};
 }catch(e){return{ok:false,reason:e.message}}
}
