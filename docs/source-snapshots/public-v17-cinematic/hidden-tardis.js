/** Optional authored static display beside the hidden cameo; no discovery stamp or route marker. */
import {Box3,Vector3} from 'three';
import {disposeDiscovery} from './doctor-discoveries.js';
export const TARDIS_URL='/models/hidden-tardis-private.glb';
export const TARDIS_POS=Object.freeze([-11.9,.0745,-15.4]);
export const TARDIS_BOX=Object.freeze([-11.9,1.070225,-15.4,1.05,1.99145,1.05]);
const role=Object.freeze([['Cube_Material003_0','Material.003',9002,9182,'8a23c8f0'],['Cube_Material001_0','Material.001',124,136,'4bc801f8'],['Cube_Material002_0','Material.002',960,590,'1284fee8']]);
const clean=s=>String(s).replace(/[^a-zA-Z0-9]/g,'').toLowerCase();
const source='https://sketchfab.com/3d-models/10th-doctors-tardis-30c155717c12492b9a00c4113042b15d';
const disposed=new WeakSet();
export function disposeTardis(asset){if(!asset?.scene||disposed.has(asset.scene))return;disposed.add(asset.scene);asset.scene.removeFromParent();disposeDiscovery(asset);}
export function validateTardis(asset,{textures=true}={}){
 try{const root=asset?.scene;if(!root?.isObject3D||asset.animations?.length)throw Error('invalid authored static model');const credit=asset.parser?.json?.asset?.extras;if(credit?.source!==source||!credit.author?.startsWith('GawkyDevotee86')||!credit.license?.includes('CC-BY-4.0'))throw Error('wrong author provenance');root.updateMatrixWorld(true);const meshes=[];root.traverse(o=>{if(o.isCamera||o.isLight||o.isSkinnedMesh||o.isInstancedMesh)throw Error('unexpected scene node');if(o.isMesh)meshes.push(o)});if(meshes.length!==3)throw Error('wrong mesh count');
 for(const [name,mat,tris,verts,signature] of role){const o=meshes.find(m=>clean(m.name)===clean(name)),g=o?.geometry,m=o?.material;if(!o||g?.index?.count!==tris*3||g.attributes.position?.count!==verts||g.attributes.normal?.count!==verts||g.attributes.uv?.count!==verts||m?.name!==mat||!m.isMeshStandardMaterial)throw Error('wrong source role');for(const a of [g.index.array,g.attributes.position.array,g.attributes.normal.array,g.attributes.uv.array])if(!a.every(Number.isFinite))throw Error('non-finite geometry');if(!g.index.array.every(i=>Number.isInteger(i)&&i>=0&&i<verts))throw Error('invalid indices');let hash=2166136261;for(const attr of [g.attributes.position,g.attributes.normal,g.attributes.uv,g.attributes.tangent,g.index].filter(Boolean)){const a=attr.array;for(const b of new Uint8Array(a.buffer,a.byteOffset,a.byteLength))hash=Math.imul(hash^b,16777619)>>>0}if(hash.toString(16).padStart(8,'0')!==signature)throw Error('wrong exact geometry bytes');if(textures&&name!=='Cube_Material002_0'&&!m.map?.isTexture)throw Error('missing authored texture')}
 const bounds=new Box3().setFromObject(root),min=bounds.min.toArray(),max=bounds.max.toArray();if(![...min,...max].every(Number.isFinite)||Math.abs(min[1])>.015||Math.abs(max[1]-1.99145)>.02||Math.abs((max[0]-min[0])-1.01449)>.025||Math.abs((max[2]-min[2])-1.02)>.025||Math.abs(min[0]+max[0])>.015||Math.abs(min[2]+max[2])>.015)throw Error('wrong normalized source envelope');
 return {ok:true,root,triangles:10086,draws:3};}catch(e){return{ok:false,reason:e.message}}
}
export async function loadTardis(loader,ms=8000){let expired=false,timer;const request=Promise.resolve().then(()=>loader.loadAsync(TARDIS_URL)).then(asset=>{if(expired||!validateTardis(asset).ok){disposeTardis(asset);return null}return asset}).catch(()=>null);const result=await Promise.race([request,new Promise(r=>timer=setTimeout(()=>{expired=true;r(null)},ms))]);clearTimeout(timer);return result;}
/** Mount collision before scene attachment; reject leaves neither visible nor collidable. */
export function mountTardis(asset,scene,{collide,remove}={}){
 const valid=validateTardis(asset);if(!valid.ok)return valid;
 let handle=null;try{if(!scene?.isObject3D||typeof collide!=='function')throw Error('missing mount authority');const root=valid.root;root.position.set(...TARDIS_POS);root.rotation.set(0,0,0);root.updateMatrixWorld(true);const b=new Box3().setFromObject(root),[x,y,z,w,h,d]=TARDIS_BOX,proxy=new Box3(new Vector3(x-w/2,y-h/2-.015,z-d/2),new Vector3(x+w/2,y+h/2+.015,z+d/2));if(!proxy.containsBox(b))throw Error('world fit mismatch');handle=collide(...TARDIS_BOX);if(!handle)throw Error('no physical collision');root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}});scene.add(root);return{...valid,handle};}
 catch(e){valid.root.removeFromParent();if(handle)try{remove?.(handle)}catch{}return{ok:false,reason:e.message}}
}
