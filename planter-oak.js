import {Box3,Vector3,DoubleSide} from 'three';
export const PLANTER_OAK='/models/d3d-planter-oak.glb';
const BARK='D3d LOLIPOP Oak authored bark',LEAF='D3d LOLIPOP Oak early autumn red foliage';
export function validatePlanterOak(asset,{textures=true}={}){
 const root=asset?.scene;if(!root?.isObject3D)return false;
 root.updateMatrixWorld(true);
 const count=new Map(),v=new Vector3(),box=new Box3().setFromObject(root);let valid=true;
 root.traverse(o=>{
  if(o.isCamera||o.isLight||o.isSkinnedMesh||o.isInstancedMesh)valid=false;
  if(!o.isMesh)return;
  const g=o.geometry,m=o.material,p=g?.attributes?.position,n=g?.index?.count??p?.count;
  if(!p||Array.isArray(m)||![BARK,LEAF].includes(m?.name)||!Number.isInteger(n/3)){valid=false;return}
  count.set(m.name,(count.get(m.name)||0)+n/3);
  if(m.metalness!==0||m.transparent||(textures&&!m.map))valid=false;
  if(m.name===LEAF&&(Math.abs(m.alphaTest-.45)>.001||m.side!==DoubleSide))valid=false;
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
   if(!v.toArray().every(Number.isFinite))valid=false;
   if(m.name===LEAF&&v.y<2.15)valid=false;
   if(m.name===BARK&&v.y<3.7&&(Math.abs(v.x-10)>.4||Math.abs(v.z-8)>.4))valid=false;
  }
 });
 return valid&&count.get(BARK)===546&&count.get(LEAF)===729&&
 box.min.x>=7.6&&box.max.x<=12.4&&box.min.z>=5.6&&box.max.z<=10.4&&
 Math.abs(box.min.y-.575)<.015&&Math.abs(box.max.y-6.725)<.025;
}
const disposed=new WeakSet();
export function disposePlanterOak(asset){if(!asset||disposed.has(asset))return;disposed.add(asset);const seen=new Set();asset.scene?.traverse(o=>{for(const item of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])]){if(!item||seen.has(item))continue;seen.add(item);if(item.isMaterial)for(const value of Object.values(item))if(value?.isTexture&&!seen.has(value)){seen.add(value);value.dispose()}item.dispose?.()}})}
export async function loadPlanterOak(loader,timeoutMs=5000){
 let expired=false,timer;const timeout=new Promise(resolve=>timer=setTimeout(()=>{expired=true;resolve(null)},timeoutMs));
 const request=Promise.resolve().then(()=>loader.loadAsync(PLANTER_OAK)).then(asset=>{
  if(expired||!validatePlanterOak(asset)){disposePlanterOak(asset);return null}return asset
 }).catch(()=>null);
 const result=await Promise.race([request,timeout]);clearTimeout(timer);return result;
}
export function mountPlanterOak(asset,scene){if(!asset?.scene)return;asset.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(asset.scene);}
