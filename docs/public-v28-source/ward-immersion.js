import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Exact source-certified patient room. No fallback geometry is changed.
const RETIRE=[
 ['Hospital_porcelain__merged_geometry',[7.904,.904,-13.516],[8.656,1.016,-12.884],190,'76da9c27'],
 ['Stone_·_cool_limestone__merged_geometry',[8.019,.981,-13.391],[8.541,1.017,-13.009],188,'f361697c'],
 ['Clinical_privacy_laminate_Architectural_Batch',[7.789,1.399,-14.171],[7.891,1.721,-13.869],12,'23079131'],
 ['Hospital_porcelain__merged_geometry',[7.779,1.289,-14.731],[7.881,1.571,-14.529],12,'7b09f651'],
 ['Warm_plaster_Architectural_Batch',[7.789,-.0001,-18.481],[7.791,3.201,-12.779],2,'600f9f8c']
];
const FINISH=[
 ['Clinical_matte_vinyl_Architectural_Batch','Clinical matte vinyl',12,'6b2b8901',0xa1b6c0,.58,0],
 ['Teaching_ward_folded_privacy_curtain','Teaching ward CC0 woven privacy textile',6496,'32fa170a',0x779b97,.82,0],
 ['Teaching_ward_warm_task_light_diffuser','Teaching ward warm opal task light',188,'b515f4f8',0xffecd3,.49,0],
 ['hospital-bed_body_2','Teaching ward CC0 woven teal linen',325,'e793d482',0x6d9394,.84,0],
 ['Teaching_ward_fixture_batch_Teaching_ward_satin_brushed_steel','Teaching ward satin brushed steel',836,'efcd0aaa',0xbebbb3,.43,.48]
];
const MARKER=['Crowd_Dx_wall_exhibit_plaque','Teaching ward muted teal signage enamel',188,'36fed16d'];
const v=(...a)=>new T.Vector3(...a),fnv=(h,x)=>Math.imul(h^x,16777619)>>>0,hex=h=>h.toString(16).padStart(8,'0');
const point=(o,id)=>new T.Vector3().fromBufferAttribute(o.geometry.attributes.position,id).applyMatrix4(o.matrixWorld);
function inspect(root){
 if(!root?.isObject3D)throw Error('Missing clinical source');root.updateMatrixWorld(true);
 const named=n=>{const found=[];root.traverse(o=>{if(o.isMesh&&o.name===n)found.push(o)});if(found.length!==1||!found[0].geometry.index||!found[0].geometry.attributes.position)throw Error('Wrong ward role '+n);return found[0]};
 const signature=(o,region)=>{let h=2166136261,selected=[],idx=o.geometry.index;for(let i=0;i<idx.count;i+=3){const ids=[0,1,2].map(k=>idx.getX(i+k)),vs=ids.map(id=>point(o,id));if(region&&!vs.every(p=>region.containsPoint(p)))continue;selected.push(i);for(let j=0;j<3;j++)for(const n of [ids[j],...vs[j].toArray().map(x=>Math.round(x*1e5))])h=fnv(h,n)}return{selected,hash:hex(h)}};
 const retire=new Map();
 for(const [name,lo,hi,count,hash] of RETIRE){const o=named(name),g=o.geometry;if(g.groups.length)throw Error('Ward source group changed');let row=retire.get(o);if(!row){row={mesh:o,index:g.index,selected:new Set()};retire.set(o,row)}const p=signature(o,new T.Box3(v(...lo),v(...hi)));if(p.selected.length!==count||p.hash!==hash||p.selected.some(i=>row.selected.has(i)))throw Error('Ward retirement mismatch '+name);p.selected.forEach(i=>row.selected.add(i))}
 const finishes=FINISH.map(def=>{const [name,mat,count,hash]=def,o=named(name),m=o.material,p=signature(o);let refs=0;root.traverse(n=>{if(n.isMesh&&(Array.isArray(n.material)?n.material.includes(m):n.material===m))refs++});if(p.selected.length!==count||p.hash!==hash||m?.name!==mat||!m.isMeshStandardMaterial||refs!==1)throw Error('Ward finish mismatch '+name);return{o,m,def,old:{color:m.color.clone(),roughness:m.roughness,metalness:m.metalness,map:m.map,emissive:m.emissive.clone(),intensity:m.emissiveIntensity},uv:o.geometry.attributes.uv}});
 const [n,mat,count,hash]=MARKER,o=named(n),p=signature(o);if(o.material.name!==mat||p.selected.length!==count||p.hash!==hash||!root.getObjectByName('refCrowdDxSign')||!root.getObjectByName('refCrowdDx'))throw Error('Ward station unavailable');
 return{retire:[...retire.values()],finishes};
}
function grain(){const size=128,data=new Uint8Array(size*size*4);let state=0x123962a1;for(let i=0;i<data.length;i+=4){state=(Math.imul(state,1664525)+1013904223)>>>0;const c=232+(state>>>24)%24;data.set([c,c,c,255],i)}const t=new T.DataTexture(data,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
const mat=(color,roughness,metalness=0,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map});
function box(w,h,d,x,y,z,round=0){const g=round?new RoundedBoxGeometry(w,h,d,2,round):new T.BoxGeometry(w,h,d);g.translate(x,y,z);return g}
const rounded=(cx,cz,w,d,r)=>{const a=[];for(let k=0;k<4;k++){const angle=k*Math.PI/2,px=cx+Math.sign(Math.cos(angle+Math.PI/4))*(w/2-r),pz=cz+Math.sign(Math.sin(angle+Math.PI/4))*(d/2-r);for(let j=0;j<=6;j++){const t=angle+j*Math.PI/12;a.push([px+r*Math.cos(t),pz+r*Math.sin(t)])}}return a};
function basin(){
 const specs=[[.750,.630,.060,.905,-13.20],[.750,.630,.060,.981,-13.20],[.728,.608,.064,1.007,-13.20],[.696,.576,.064,1.015,-13.20],[.580,.364,.059,1.015,-13.19],[.550,.340,.055,1.003,-13.19],[.500,.299,.053,.965,-13.19],[.425,.235,.046,.928,-13.19],[.390,.207,.042,.922,-13.19]],a=[],uv=[],idx=[];let k=0;
 for(const [w,d,r,y,cz]of specs){const row=rounded(8.28,cz,w,d,r);k=row.length;for(const [x,z]of row){a.push(x,y,z);uv.push(x,z)}}
 for(let j=0;j<specs.length-1;j++)for(let i=0;i<k;i++){const n=(i+1)%k,A=j*k+i,B=j*k+n,C=(j+1)*k+i,D=(j+1)*k+n;idx.push(A,C,B,B,C,D)}
 const center=a.length/3;a.push(8.28,.922,-13.19);uv.push(8.28,-13.19);for(let i=0;i<k;i++)idx.push((specs.length-1)*k+i,center,(specs.length-1)*k+(i+1)%k);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function cylinder(r,h,x,y,z){const g=new T.CylinderGeometry(r,r,h,16);g.translate(x,y,z);return g}
function meshBatch(name,geos,material){const gs=geos.map(g=>g.index?g.toNonIndexed():g),g=mergeGeometries(gs,false);for(const old of new Set([...gs,...geos]))old.dispose();if(!g)throw Error('Ward batch failed');const mesh=new T.Mesh(g,material);mesh.name=name;mesh.castShadow=false;mesh.receiveShadow=true;return mesh}
function makeArt(texture){
 const root=new T.Group();root.name='Ward integrated finishes';
 // Exact inward face geometry, warm cleanable surface with narrow seams.
 const wall=new T.PlaneGeometry(5.7,3.2);wall.rotateY(Math.PI/2);wall.translate(7.79,1.6,-15.63);const wu=wall.attributes.uv;for(let i=0;i<wu.count;i++)wu.setXY(i,wu.getX(i)*5.7,wu.getY(i)*3.2);
 root.add(meshBatch('Ward warm panel face',[wall],mat(0xe0d5c2,.79,0,texture)));
 const seam=[];for(const z of [-17.66,-16.82,-15.98,-15.14,-14.30,-13.46])seam.push(box(.004,2.873,.004,7.793,1.754,z));
 root.add(meshBatch('Ward panel fine joints',seam,mat(0xb9aa94,.85)));
 root.add(meshBatch('Ward recessed ceramic basin',[basin()],mat(0xe7e0d0,.44,0,texture)));
 // Original faucet remains, independent basin drain and towel dispenser.
 const metal=[box(.095,.320,.300,7.8375,1.56,-14.02,.017),cylinder(.032,.007,8.28,.9255,-13.19)];
 root.add(meshBatch('Ward satin dispenser and drain',metal,mat(0xaeb0a8,.43,.48)));
 const plastic=[box(.096,.280,.200,7.828,1.43,-14.63,.016),box(.010,.051,.142,7.879,1.322,-14.63,.004),box(.025,.055,.18,7.866,1.378,-14.02,.003)];
 root.add(meshBatch('Ward dispenser and paper',plastic,mat(0xe3ded3,.58)));
 const dark=[box(.004,.09,.008,7.887,1.482,-13.927,.001),box(.004,.015,.210,7.887,1.402,-14.02,.001),cylinder(.021,.002,8.28,.930,-13.19)];
 root.add(meshBatch('Ward towel and drain apertures',dark,mat(0x252c2d,.55)));
 root.add(meshBatch('Ward hygiene indicator',[box(.004,.115,.072,7.879,1.45,-14.63,.002)],mat(0x43837d,.52)));
 // Thin integral vinyl skirting at existing wall edges; no walkable obstacle.
 const cove=[box(.05,.10,5.30,7.86,.129,-15.61,.018),box(4.65,.10,.05,10.175,.129,-18.16,.018)];
 root.add(meshBatch('Ward resilient cove',cove,mat(0x6d8792,.66)));
 return root;
}
/** Apply after world material enhancement. Each edit is scoped to the certified
 * ward; shared source material/indices elsewhere are unchanged. */
export function applyWardImmersion(root){
 let plan,art,texture,applied=false,disposed=false;const dispose=()=>{if(disposed)return;disposed=true;art?.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});texture?.dispose()};
 try{plan=inspect(root);texture=grain();art=makeArt(texture);const rows=plan.retire.map(r=>{const src=r.index,kept=[];for(let i=0;i<src.count;i+=3)if(!r.selected.has(i))kept.push(src.getX(i),src.getX(i+1),src.getX(i+2));return{...r,next:new T.BufferAttribute(new src.array.constructor(kept),1)}});
  const floor=plan.finishes[0].o,uv=new Float32Array(floor.geometry.attributes.position.count*2);for(let i=0;i<uv.length/2;i++){const p=point(floor,i);uv[i*2]=p.x;uv[i*2+1]=p.z}
  const rollback=()=>{if(!applied)return;for(const r of rows){r.mesh.geometry.setIndex(r.index);r.mesh.geometry.computeBoundingSphere();r.mesh.geometry.computeBoundingBox()}for(const f of plan.finishes){const {m,old}=f;m.color.copy(old.color);m.roughness=old.roughness;m.metalness=old.metalness;m.map=old.map;m.emissive.copy(old.emissive);m.emissiveIntensity=old.intensity;m.needsUpdate=true}if(plan.finishes[0].uv)floor.geometry.setAttribute('uv',plan.finishes[0].uv);else floor.geometry.deleteAttribute('uv');art.removeFromParent();applied=false;dispose()};
  try{applied=true;for(const r of rows){r.mesh.geometry.setIndex(r.next);r.mesh.geometry.computeBoundingSphere();r.mesh.geometry.computeBoundingBox()}for(const f of plan.finishes){const [, , , ,color,rough,metal]=f.def;f.m.color.setHex(color);f.m.roughness=rough;f.m.metalness=metal;if(f===plan.finishes[0])f.m.map=texture;if(f===plan.finishes[2]){f.m.emissive.setHex(0xffdca9);f.m.emissiveIntensity=1.6}f.m.needsUpdate=true}floor.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));root.add(art);root.updateMatrixWorld(true)}catch(e){rollback();throw e}
  const triangles=art.children.reduce((n,o)=>n+o.geometry.attributes.position.count/3,0);return{ok:true,art,triangles,draws:art.children.length,retired:rows.reduce((n,r)=>n+r.selected.size,0),rollback};
 }catch(e){if(!applied)dispose();return{ok:false,reason:e.message}}
}
