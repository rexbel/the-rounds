/** Authored west streetscape insert. Preserve old street unless every exact
 * donor and source retirement stream validates before entry readiness. */
import * as T from 'three';
export const BROOKLYN_CONTEXT='/models/brooklyn-west-context.glb';
export const OLD_BROOKLYN_FACES=2972;
const OLD=[
 ['Ivory_limestone__merged_geometry','Ivory limestone',672,4256,'0cc021d5','c840d941'],
 ['Powder_coated_metal__merged_geometry','Powder coated metal',1272,15368,'e6c39165','2f36b3f9'],
 ['American_walnut__merged_geometry','American walnut',24,1468,'98b71315','a4d74cb7'],
 ['Brownstone_1_Architectural_Batch','Brownstone 1',158,394,'21acb0cb','30c0b17b'],
 ['Brownstone_2_Architectural_Batch','Brownstone 2',168,1356,'4eeb3dd5','46a60019'],
 ['Dim_warm_window_Architectural_Batch','Dim warm window',96,1008,'2e949ee5','8c2d8149'],
 ['Amber_interior_glow_Architectural_Batch','Amber interior glow',72,876,'a13d9745','c1b57a6d'],
 ['Facade_tinted_glass_Architectural_Batch','Facade tinted glass',108,504,'ba7d37f1','ad36745d'],
 ['Brownstone_0_Architectural_Batch','Brownstone 0',146,286,'6bc189ff','4e0f73bf'],
 ['Brownstone_3_Architectural_Batch','Brownstone 3',256,536,'480c1df9','ba9950a9']
];
const assert=(ok,why)=>{if(!ok)throw Error(why)};
const fnv=(h,x)=>Math.imul(h^x,16777619)>>>0;
const hex=h=>h.toString(16).padStart(8,'0');
const point=(mesh,i)=>new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position,i).applyMatrix4(mesh.matrixWorld);
const inside=v=>v.x>=-31.54&&v.x<=-17.86&&v.y>=-.011&&v.z>=1.37&&v.z<=3.0;
export function inspectBrooklynRetirement(root){
 try{assert(root?.isObject3D,'original hospital unavailable');root.updateMatrixWorld(true);const rows=[];
 for(const [name,mat,n,remaining,expected,expectedKeep] of OLD){
  const meshes=[];root.traverse(o=>{if(o.isMesh&&o.name===name)meshes.push(o)});
  assert(meshes.length===1&&meshes[0].material?.name===mat,'original role mismatch '+name);
  const mesh=meshes[0],g=mesh.geometry,idx=g.index;assert(idx&&g.attributes.position&&idx.count%3===0&&!g.groups.length,'original index role mismatch '+name);
  const h=[2166136261,2166136261],counts=[0,0],kept=[];
  for(let i=0;i<idx.count;i+=3){
   const ids=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)],vs=ids.map(j=>point(mesh,j)),k=vs.every(inside)?0:1;
   counts[k]++;if(k)kept.push(...ids);
   for(let j=0;j<3;j++)for(const v of [ids[j],...vs[j].toArray().map(x=>Math.round(x*100000))])h[k]=fnv(h[k],v);
  }
  const knownBaseMetal=mat==='Powder coated metal'&&counts[1]===15556&&hex(h[1])==='c5408957';
  assert(counts[0]===n&&hex(h[0])===expected&&((counts[1]===remaining&&hex(h[1])===expectedKeep)||knownBaseMetal),'original face signature mismatch '+name);
  rows.push({mesh,kept,triangles:n,remaining:counts[1],hash:hex(h[0]),keepHash:hex(h[1])});
 }
 assert(rows.reduce((a,r)=>a+r.triangles,0)===OLD_BROOKLYN_FACES,'original total mismatch');return{ok:true,rows};
 }catch(e){return{ok:false,reason:e.message}}
}
const ROOT='V14_Brooklyn_authored_west_street_section';
const ATTRIBUTION='Brooklyn Street Row Buildings Low Poly by B0rn2D13 (https://sketchfab.com/3d-models/brooklyn-street-row-buildings-low-poly-370ca970f4cd4c638f95fe17617d0bc1), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)';
const DONOR=[
 ['V14_Brooklyn_section_source_exact_triangles','Brooklyn authored facade fictional shops',5373,'3ffd2dbd',[-31.350000381,.079999998,-1.194348931],[-18.049999237,10.024079323,2.027097464],false],
 ['V14_Brooklyn_section_source_exact_triangles_1','Brooklyn selective occupied windows',54,'45d9e2ee',[-30.807497025,3.624985695,1.606178045],[-18.605041504,8.648069382,1.606183648],true]
];
function signature(g){let h=2166136261;for(const a of [g.attributes.position.array,g.attributes.normal.array,g.attributes.uv.array,g.index.array]){assert(a.every(Number.isFinite),'nonfinite donor attribute');for(const b of new Uint8Array(a.buffer,a.byteOffset,a.byteLength))h=fnv(h,b)}return hex(h)}
export function validateBrooklynContext(asset,{textures=true}={}){
 try{const root=asset?.scene;assert(root?.isObject3D&&!asset.animations?.length,'missing donor or unexpected tracks');root.updateMatrixWorld(true);const matches=new Map(),seen=new Set();
 root.traverse(o=>{assert(!o.isCamera&&!o.isLight&&!o.isSkinnedMesh&&!o.isInstancedMesh,'unexpected donor role');if(!o.isMesh)return;assert(!matches.has(o.name),'duplicate donor role');matches.set(o.name,o)});
 assert(matches.size===DONOR.length,'incomplete donor');
 const parent=root.getObjectByName(ROOT);assert(parent?.userData?.attribution===ATTRIBUTION&&typeof parent.userData.adaptation==='string'&&parent.userData.adaptation.includes('fictional storefront'),'incorrect source credit or adaptation');
 let triangles=0;
 for(const [name,material,count,sig,min,max,lit] of DONOR){const o=matches.get(name);assert(o?.parent===parent&&o.material?.name===material,'wrong donor material/role '+name);
 const g=o.geometry,m=o.material;assert(g.index?.count===count&&g.attributes.position?.count===count&&g.attributes.normal?.count===count&&g.attributes.uv?.count===count&&!g.groups.length&&signature(g)===sig,'wrong donor geometry '+name);
 assert(g.index.array.every(i=>i>=0&&i<count),'invalid donor index');assert(m.isMeshStandardMaterial&&!m.transparent&&m.depthWrite&&m.side===T.DoubleSide&&Math.abs(m.alphaTest-.45)<.001,'wrong donor alpha/PBR');
 assert(lit?m.emissive.toArray().every(v=>Number.isFinite(v)&&v>=.3&&v<=1):m.emissive.toArray().every(v=>v===0),'wrong selective emission');
 if(textures){assert(m.map?.isTexture&&m.metalnessMap?.isTexture&&m.roughnessMap?.source===m.metalnessMap.source,'missing authored PBR maps');assert(lit?m.emissiveMap?.isTexture:!m.emissiveMap,'wrong selective emission map')}
 const b=new T.Box3().setFromObject(o);for(const [actual,target] of [[b.min.toArray(),min],[b.max.toArray(),max]])assert(actual.every((v,i)=>Number.isFinite(v)&&Math.abs(v-target[i])<.002),'donor outside authored fit');
 triangles+=count/3;seen.add(g);
 }
 assert(triangles===1809&&seen.size===2,'unexpected source triangles');return{ok:true,triangles,draws:2}
 }catch(e){return{ok:false,reason:e.message}}
}
const disposed=new WeakSet();
export function disposeBrooklynContext(asset){if(!asset?.scene||disposed.has(asset.scene))return;disposed.add(asset.scene);const seen=new Set();asset.scene.traverse(o=>{for(const v of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])]){if(!v||seen.has(v))continue;seen.add(v);if(v.isMaterial)for(const t of Object.values(v))if(t?.isTexture&&!seen.has(t)){seen.add(t);t.dispose()}v.dispose?.()}})}
export async function loadBrooklynContext(loader,timeoutMs=6500,options){return new Promise(resolve=>{let done=false;const timer=setTimeout(()=>{done=true;resolve(null)},timeoutMs);Promise.resolve().then(()=>loader.loadAsync(BROOKLYN_CONTEXT)).then(asset=>{if(done){disposeBrooklynContext(asset);return}done=true;clearTimeout(timer);if(!validateBrooklynContext(asset,options).ok){disposeBrooklynContext(asset);resolve(null)}else resolve(asset)}).catch(()=>{if(!done){done=true;clearTimeout(timer);resolve(null)}})})}
export function mountBrooklynContext(hospital,asset,scene,reflectionLayer,options){
 const valid=validateBrooklynContext(asset,options);if(!valid.ok)return valid;
 const old=inspectBrooklynRetirement(hospital);if(!old.ok)return old;
 try{assert(scene?.isObject3D&&scene!==asset.scene,'missing mount destination');const refs=new Map();hospital.traverse(o=>{if(o.isMesh)refs.set(o.geometry,(refs.get(o.geometry)||0)+1)});
 const changes=old.rows.map(r=>{const g=r.mesh.geometry;assert(refs.get(g)===1,'unexpected shared original geometry');return{g,index:new T.BufferAttribute(new g.index.array.constructor(r.kept),1)}});
 // All allocations and validations finish before retiring a single triangle.
 for(const {g,index} of changes){g.setIndex(index);g.setDrawRange(0,index.count)}
 asset.scene.name='V14 authored Brooklyn west context';asset.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(Number.isInteger(reflectionLayer))o.layers.enable(reflectionLayer)}});
 scene.add(asset.scene);return{ok:true,triangles:valid.triangles,draws:valid.draws,retired:OLD_BROOKLYN_FACES};
 }catch(e){return{ok:false,reason:e.message}}
}
