/** Original Decoright ceiling, optional six fitted upper atrium panels.
 * Existing structural framing, glass, pendants, rear light strip, collisions and routes remain. Three incidental overlapping strip boxes retire only after complete validation. */
import * as T from 'three';
export const COFFER_TOP=6.295;
export const ATRIUM_COFFER='/models/atrium-suspended-ceiling-lod.glb';
const assert=(ok,m)=>{if(!ok)throw Error(m)};
const fnv=(h,x)=>Math.imul(h^x,16777619)>>>0,hex=h=>h.toString(16).padStart(8,'0');
const credit='Ceiling Design Pl-c4 Low-Poly version by Decoright (https://sketchfab.com/3d-models/ceiling-design-pl-c4-low-poly-version-46856f6672f5479ebd0fe5d7083889be), CC BY 4.0 https://creativecommons.org/licenses/by/4.0/';
const rows=Array.from({length:3},(_,r)=>[-1,1].map(sign=>({name:'Decoright_coffer_bay_'+(r+1)+(sign<0?'L':'R'),x:sign*2.75,z:-4.25-r*4.5}))).flat();
const world=(o,i)=>new T.Vector3().fromBufferAttribute(o.geometry.attributes.position,i).applyMatrix4(o.matrixWorld);
export function validateAtriumCoffer(asset,{textures=true}={}){
 try{const root=asset?.scene;assert(root?.isObject3D&&!asset.animations?.length,'missing coffer or unexpected animation');root.updateMatrixWorld(true);const found=new Map();
 root.traverse(o=>{assert(!o.isCamera&&!o.isLight&&!o.isSkinnedMesh&&!o.isInstancedMesh,'unexpected coffer object');if(o.isMesh){assert(!found.has(o.name),'duplicate coffer bay');found.set(o.name,o)}});
 assert(found.size===6,'incomplete coffer bays');let geometry=null,material=null;
 const meshes=rows.map(r=>{const o=found.get(r.name),g=o?.geometry,m=o?.material;assert(o?.userData.attribution===credit&&o.userData.adaptation?.includes('2x3')&&o.userData.adaptation.includes('Real source QEM 0.15'),'wrong authored coffer role or credit');
 assert(g?.index?.count===4299&&g.attributes.position?.count===2385&&g.attributes.normal?.count===2385&&g.attributes.uv?.count===2385&&!g.groups.length,'wrong shared coffer geometry');
 if(!geometry){let h=2166136261;for(const a of [g.attributes.position.array,g.attributes.normal.array,g.attributes.uv.array,g.index.array]){assert(a.every(Number.isFinite),'nonfinite source geometry');for(const b of new Uint8Array(a.buffer,a.byteOffset,a.byteLength))h=fnv(h,b)}assert(hex(h)==='51f6456a'&&g.index.array.every(i=>i>=0&&i<2385),'wrong exact source signature');geometry=g;material=m}
 assert(g===geometry&&m===material&&m.name==='Decoright cream plaster coffer PBR · source baked LOD'&&m.isMeshStandardMaterial&&m.metalness===0&&!m.transparent&&!m.alphaTest&&m.depthWrite,'wrong shared coffer PBR');if(textures)assert(m.map?.isTexture&&m.normalMap?.isTexture&&m.roughnessMap?.isTexture&&m.aoMap?.isTexture&&m.aoMap.source===m.roughnessMap.source,'missing actual source-baked PBR textures');
 const expected=new T.Matrix4().makeTranslation(r.x,COFFER_TOP,r.z);assert(expected.elements.every((v,i)=>Math.abs(v-o.matrixWorld.elements[i])<.0001),'coffer placement mismatch');
 const b=new T.Box3().setFromObject(o),min=[r.x-2.75,6.021174,r.z-2.25],max=[r.x+2.75,COFFER_TOP,r.z+2.25];
 assert([b.min,b.max].every((p,j)=>p.toArray().every((v,k)=>Number.isFinite(v)&&Math.abs(v-[min,max][j][k])<.002)),'coffer outside roof fit');return o});
 return{ok:true,meshes,geometry,material,triangles:8598,storedTriangles:1433}
 }catch(e){return{ok:false,reason:e.message}}
}
const SUPPORT={'Powder coated metal':[114,'178083df'],'Atrium Glass':[48,'a89e0a85'],'Ceiling light':[48,'9647df85'],'Brushed steel':[176,'ba356819']};
export function validateAtriumRoof(root){
 try{assert(root?.isObject3D,'original roof missing');root.updateMatrixWorld(true);for(const [mat,[count,sig]] of Object.entries(SUPPORT)){let n=0,h=2166136261;root.traverse(o=>{if(!o.isMesh||o.material?.name!==mat)return;const g=o.geometry,idx=g.index;assert(idx&&g.attributes.position,'missing support mesh attributes');for(let i=0;i<idx.count;i+=3){const ids=[0,1,2].map(j=>idx.getX(i+j)),vs=ids.map(j=>world(o,j));if(!vs.every(p=>Math.abs(p.x)<=8.01&&p.z>=-17.86&&p.z<=-.14&&p.y>=6.18&&p.y<=6.62))continue;n++;for(let j=0;j<3;j++)for(const q of [ids[j],...vs[j].toArray().map(x=>Math.round(x*100000))])h=fnv(h,q)}});assert(n===count&&hex(h)===sig,'original roof support mismatch '+mat)}return{ok:true}}
 catch(e){return{ok:false,reason:e.message}}
}
export function inspectIncidentalStrips(root){
 try{root.updateMatrixWorld(true);const matches=[];root.traverse(o=>{if(o.isMesh&&o.name==='Ceiling_light__merged_geometry')matches.push(o)});assert(matches.length===1&&matches[0].material?.name==='Ceiling light','actual incidental strip role missing');
 const mesh=matches[0],g=mesh.geometry,idx=g.index;assert(idx&&g.attributes.position&&!g.groups.length,'invalid original strip index');
 let refs=0;root.traverse(o=>{if(o.isMesh&&o.geometry===g)refs++});assert(refs===1,'shared strip geometry');
 const counts=[0,0],h=[2166136261,2166136261],keep=[];
 for(let i=0;i<idx.count;i+=3){const ids=[0,1,2].map(j=>idx.getX(i+j)),vs=ids.map(j=>world(mesh,j));const k=vs.every(p=>Math.abs(p.x)<=3&&p.y>=6.215&&p.y<=6.265&&p.z>=-13.1&&p.z<=-2.9)?0:1;
 counts[k]++;if(k)keep.push(...ids);for(let j=0;j<3;j++)for(const q of [ids[j],...vs[j].toArray().map(x=>Math.round(x*100000))])h[k]=fnv(h[k],q);}
 assert(counts[0]===36&&counts[1]===7056&&hex(h[0])==='9f69fe61'&&hex(h[1])==='ee71cf45','original incidental strip signature mismatch');
 return{ok:true,mesh,keep,retired:36}
 }catch(e){return{ok:false,reason:e.message}}
}
const disposed=new WeakSet();
export function disposeAtriumCoffer(asset){if(!asset?.scene||disposed.has(asset.scene))return;disposed.add(asset.scene);const seen=new Set();asset.scene.traverse(o=>{for(const v of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])]){if(!v||seen.has(v))continue;seen.add(v);if(v.isMaterial)for(const t of Object.values(v))if(t?.isTexture&&!seen.has(t)){seen.add(t);t.dispose()}v.dispose?.()}})}
export async function loadAtriumCoffer(loader,timeoutMs=6500,options){return new Promise(resolve=>{let done=false;const timer=setTimeout(()=>{done=true;resolve(null)},timeoutMs);Promise.resolve().then(()=>loader.loadAsync(ATRIUM_COFFER)).then(asset=>{if(done){disposeAtriumCoffer(asset);return}done=true;clearTimeout(timer);if(!validateAtriumCoffer(asset,options).ok){disposeAtriumCoffer(asset);resolve(null)}else resolve(asset)}).catch(()=>{if(!done){done=true;clearTimeout(timer);resolve(null)}})})}
export function mountAtriumCoffer(hospital,asset,scene,reflectionLayer,options){
 const v=validateAtriumCoffer(asset,options);if(!v.ok)return v;const roof=validateAtriumRoof(hospital);if(!roof.ok)return roof;
 if(!scene?.isObject3D)return{ok:false,reason:'missing destination'};
 const instance=new T.InstancedMesh(v.geometry,v.material,v.meshes.length);
 instance.name='V15 Decoright authored fitted coffer bays';v.meshes.forEach((o,i)=>instance.setMatrixAt(i,o.matrixWorld));instance.instanceMatrix.needsUpdate=true;instance.computeBoundingBox();instance.computeBoundingSphere();
 // Suspended finish remains entirely beneath the old structural beam deck.
 if(instance.boundingBox.min.y<6.02||instance.boundingBox.max.y>6.296)return{ok:false,reason:"coffer fit outside suspended roof clearance"};
 const strips=inspectIncidentalStrips(hospital);if(!strips.ok)return strips;
 const oldIndex=strips.mesh.geometry.index,newIndex=new T.BufferAttribute(new oldIndex.array.constructor(strips.keep),1);
 // All validations and allocations complete before replacing the index.
 strips.mesh.geometry.setIndex(newIndex);strips.mesh.geometry.setDrawRange(0,newIndex.count);
 // This fitted interior finish does not change existing roof daylight/shadow
 // behavior or add a shadow pass. No physics or camera geometry is changed.
 instance.castShadow=false;instance.receiveShadow=true;
 // Interior ceiling is not included in the separate planar wet-court pass.
 // Keep its normal scene layer and ordinary PBR lighting unchanged.
 scene.add(instance);
 return{ok:true,triangles:v.triangles,storedTriangles:v.storedTriangles,instances:6,draws:1,retired:36}
}
