import * as T from 'three';
import {validateBrooklynContext} from './brooklyn-context.js';
// Distant, non-playable existing authored rows. Transform around the donor's
// true world center and turn its +Z frontage toward the campus (-Z).
export const NEIGHBORHOOD_ROWS=Object.freeze([
 [-26.8,33.20,.98],[-13.4,33.28,1.00],[0,33.36,.97],[13.4,33.44,1.00],[26.8,33.52,.98]
].map(Object.freeze));
export const WEST_NEIGHBORHOOD_RETURNS=Object.freeze([[-42.2,6.2,.93],[-42.3,19.2,.95]].map(Object.freeze));
// A restrained 4.5% extension along the authored row width closes the
// real inter-row gaps without shrinking its outer edge or lifting the roof.
// Shallow stagger keeps adjoining facade planes non-coplanar.
// Only these scenic instance transforms change: no new meshes or material.
export const NEIGHBORHOOD_JOIN_WIDTH=1.045;
const MAPS=['map','metalnessMap','roughnessMap','emissiveMap'];
const LIMIT=512;
function scaledTexture(source){
 const image=source.image,w=image?.width??0,h=image?.height??0;if(!(w>0&&h>0))throw Error('Missing neighborhood image');
 const ratio=Math.min(1,LIMIT/Math.max(w,h)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio));
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)throw Error('Neighborhood canvas unavailable');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(image,0,0,canvas.width,canvas.height);
 const t=new T.CanvasTexture(canvas);for(const k of ['mapping','wrapS','wrapT','magFilter','minFilter','colorSpace','flipY','channel','generateMipmaps','premultiplyAlpha','unpackAlignment','matrixAutoUpdate'])t[k]=source[k];
 t.offset.copy(source.offset);t.repeat.copy(source.repeat);t.center.copy(source.center);t.rotation=source.rotation;t.matrix.copy(source.matrix);t.anisotropy=Math.min(4,source.anisotropy);t.needsUpdate=true;return t;
}
/** Own only cloned geometry/materials and bounded derivative textures. No
 * donor mesh mutation, no URLs, no duplicate per-row textures. Caller owns
 * and disposes its already-loaded original donor independently. */
export function prepareNeighborhoodSkyline(asset,{textures=true,textureFactory=scaledTexture,westReturns=false}={}){
 const valid=validateBrooklynContext(asset,{textures});if(!valid.ok)return valid;
 const group=new T.Group();group.name='Garden terrace authored neighborhood';const geos=new Set(),mats=new Set(),maps=new Set(),cache=new Map();let disposed=false;
 function dispose(){if(disposed)return;disposed=true;group.removeFromParent();for(const g of geos)g.dispose();for(const m of mats)m.dispose();for(const t of maps)t.dispose()}
 try{
  asset.scene.updateMatrixWorld(true);const meshes=[];asset.scene.traverse(o=>{if(o.isMesh)meshes.push(o)});
  const texFor=src=>{
   if(!src)return null;
   let bySpace=cache.get(src.source);if(!bySpace)cache.set(src.source,bySpace=new Map());const key=src.colorSpace;
   if(bySpace.has(key))return bySpace.get(key);
   const t=textureFactory(src);if(t?.isTexture&&t!==src)maps.add(t);if(!t?.isTexture||t===src||t.source===src.source||!(t.image?.width>0&&t.image?.height>0)||t.image.width>LIMIT||t.image.height>LIMIT)throw Error('Neighborhood derivative texture exceeded contract');
   maps.add(t);bySpace.set(key,t);return t;
  };
  const allBounds=new T.Box3();let triangles=0;const rows=[...NEIGHBORHOOD_ROWS.map(r=>[...r,false]),...(westReturns?WEST_NEIGHBORHOOD_RETURNS.map(r=>[...r,true]):[])];
  for(const o of meshes){
   const g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.computeBoundingBox();geos.add(g);const material=o.material.clone();mats.add(material);
   for(const k of MAPS)material[k]=textures?texFor(o.material[k]):null;
   // No extra reflection/shadow pass; retain original alpha, emissive and PBR.
   const batch=new T.InstancedMesh(g,material,rows.length);batch.name='Garden authored '+o.name;
   for(let i=0;i<rows.length;i++){const [x,z,s,side]=rows[i],matrix=new T.Matrix4().makeTranslation(x,0,z).multiply(new T.Matrix4().makeRotationY(side?Math.PI/2:Math.PI)).multiply(new T.Matrix4().makeScale(s*NEIGHBORHOOD_JOIN_WIDTH,s,s)).multiply(new T.Matrix4().makeTranslation(24.7,-.08,-.416374));batch.setMatrixAt(i,matrix);const b=g.boundingBox.clone().applyMatrix4(matrix);if((side?(b.min.x< -46||b.max.x> -38||b.min.z< -2||b.max.z>28):(b.min.z<30||b.max.z>43||b.min.x< -35||b.max.x>35))||b.min.y<-.002||b.max.y>11)throw Error('Neighborhood outside distant envelope');allBounds.union(b)}
   batch.computeBoundingBox();batch.computeBoundingSphere();batch.castShadow=false;batch.receiveShadow=false;group.add(batch);triangles+=g.index.count/3*batch.count;
  }
  if(group.children.length!==2||triangles!==1809*rows.length||(textures&&maps.size!==3))throw Error('Neighborhood resource count mismatch');
  const textureBytes=[...maps].reduce((n,t)=>n+t.image.width*t.image.height*4,0);
  return{ok:true,group,triangles,draws:2,textureCount:maps.size,textureBytes,bounds:allBounds,dispose};
 }catch(e){dispose();return{ok:false,reason:e.message}}
}
/** A small locally generated, subdued soil grain. No new texture download. */
export function makeNeighborhoodGroundMaterial(){
 const size=128,data=new Uint8Array(size*size*4);let seed=0x8b1fbc39;for(let i=0;i<data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const c=193+(seed>>>24)%62;data.set([c,c,c,255],i)}
 const map=new T.DataTexture(data,size,size);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(18,6);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
 return new T.MeshStandardMaterial({color:0xffffff,roughness:.95,metalness:0,emissive:0x110e0a,map});
}
