import {BackSide,FrontSide,Mesh,Matrix4,Ray,Sphere,Vector3} from 'three';

// Visibility only: cache local conservative bounds, never an occlusion result.
// The original Raycaster is used for unsupported/dynamic/custom geometry.
const BLOCK=96,cache=new WeakMap();
function opaque(o,m){return o.visible&&m&&m.visible!==false&&(!m.transparent||m.opacity>=.86||m.alphaTest>0)}
function opaqueHit(hit){const o=hit.object,m=Array.isArray(o.material)?o.material[hit.face?.materialIndex??0]:o.material;return opaque(o,m)}
function supported(o){
 const g=o.geometry,p=g?.attributes?.position,i=g?.index;
 return o.isMesh&&o.raycast===Mesh.prototype.raycast&&o.getVertexPosition===Mesh.prototype.getVertexPosition&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.isBatchedMesh&&!o.morphTargetInfluences?.length&&!g?.morphAttributes?.position?.length&&
  !!i&&p?.itemSize===3&&!p.isInterleavedBufferAttribute&&!p.normalized&&p.array instanceof Float32Array&&i.count>=BLOCK&&!Array.isArray(o.material)&&o.material!==undefined
}
function blocks(g,start,end){
 const p=g.attributes.position,i=g.index,prior=cache.get(g);
 if(prior&&prior.p===p&&prior.i===i&&prior.pv===p.version&&prior.iv===i.version&&prior.start===start&&prior.end===end)return prior.bounds;
 const b=new Float64Array(Math.ceil((end-start)/BLOCK)*6),a=p.array,idx=i.array;
 if(i.isInterleavedBufferAttribute||i.itemSize!==1||i.normalized)return null;
 for(let k=start,j=0;k<end;k+=BLOCK,j+=6){
  let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
  for(let n=k;n<Math.min(end,k+BLOCK);n++){const v=idx[n]*3,x=a[v],y=a[v+1],z=a[v+2];if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z))return null;minX=Math.min(minX,x);minY=Math.min(minY,y);minZ=Math.min(minZ,z);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);maxZ=Math.max(maxZ,z)}
  b[j]=minX;b[j+1]=minY;b[j+2]=minZ;b[j+3]=maxX;b[j+4]=maxY;b[j+5]=maxZ;
 }
 cache.set(g,{p,i,pv:p.version,iv:i.version,start,end,bounds:b});return b
}
const inverse=new Matrix4(),sphere=new Sphere(),localRay=new Ray(),nearRay=new Ray(),
 sphereHit=new Vector3(),nearP=new Vector3(),farP=new Vector3(),hit=new Vector3(),worldHit=new Vector3(),
 a=new Vector3(),b=new Vector3(),c=new Vector3();
function fastHit(o,r){
 const g=o.geometry,material=o.material,p=g.attributes.position,i=g.index;
 if(!opaque(o,material))return false;
 const start=Math.max(0,g.drawRange.start),end=Math.min(i.count,g.drawRange.start+g.drawRange.count);
 if(!Number.isInteger(start)||!Number.isInteger(end)||start%3||end%3)return null;
 if(end<=start)return false;
 const determinant=o.matrixWorld.determinant();if(determinant===0||!Number.isFinite(determinant))return null;
 // Match Three r183 Mesh.raycast's original whole-geometry bounds tests.
 if(g.boundingSphere===null)g.computeBoundingSphere();
 sphere.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
 nearRay.copy(r.ray).recast(r.near);
 if(!sphere.containsPoint(nearRay.origin)){
  if(nearRay.intersectSphere(sphere,sphereHit)===null||nearRay.origin.distanceToSquared(sphereHit)>(r.far-r.near)**2)return false
 }
 inverse.copy(o.matrixWorld).invert();localRay.copy(r.ray).applyMatrix4(inverse);
 if(g.boundingBox&&!localRay.intersectsBox(g.boundingBox))return false;
 const bounds=blocks(g,start,end);if(!bounds)return null;
 r.ray.at(r.near,nearP).applyMatrix4(inverse);r.ray.at(r.far,farP).applyMatrix4(inverse);
 // A finite segment's AABB is a conservative rejection; include a small
 // floating-point tolerance and do an exact triangle hit on survivors.
 const eps=1e-6*(1+Math.max(Math.abs(nearP.x),Math.abs(nearP.y),Math.abs(nearP.z),Math.abs(farP.x),Math.abs(farP.y),Math.abs(farP.z)));
 const x0=Math.min(nearP.x,farP.x)-eps,y0=Math.min(nearP.y,farP.y)-eps,z0=Math.min(nearP.z,farP.z)-eps,
 x1=Math.max(nearP.x,farP.x)+eps,y1=Math.max(nearP.y,farP.y)+eps,z1=Math.max(nearP.z,farP.z)+eps;
 for(let k=start,j=0;k<end;k+=BLOCK,j+=6){
  if(bounds[j]>x1||bounds[j+1]>y1||bounds[j+2]>z1||bounds[j+3]<x0||bounds[j+4]<y0||bounds[j+5]<z0)continue;
  for(let n=k;n<Math.min(end,k+BLOCK);n+=3){
   a.fromBufferAttribute(p,i.getX(n));b.fromBufferAttribute(p,i.getX(n+1));c.fromBufferAttribute(p,i.getX(n+2));
   const point=material.side===BackSide?localRay.intersectTriangle(c,b,a,true,hit):localRay.intersectTriangle(a,b,c,material.side===FrontSide,hit);
   if(point===null)continue;
   worldHit.copy(point).applyMatrix4(o.matrixWorld);
   const distance=r.ray.origin.distanceTo(worldHit);if(distance>=r.near&&distance<=r.far)return true
  }
 }
 return false
}
/** Exact boolean counterpart to original recursive Raycaster + opaque-hit.some.
 * A supported static mesh cannot stop propagation; custom/unsupported raycast's
 * return value and children are handled exactly as Three's Raycaster does. */
export function projectRayClear(root,raycaster){
 const hits=[];
 function blocked(o){
  let propagate=true;
  if(o.layers.test(raycaster.layers)){
   let fast=null;if(supported(o)&&Number.isFinite(raycaster.far)&&Number.isFinite(raycaster.near))fast=fastHit(o,raycaster);
   if(fast===true)return true;
   if(fast===null){hits.length=0;const result=o.raycast(raycaster,hits);if(hits.some(opaqueHit))return true;if(result===false)propagate=false}
  }
  if(propagate)for(const child of o.children)if(blocked(child))return true;
  return false
 }
 for(const o of Array.isArray(root)?root:[root])if(blocked(o))return false;
 return true
}
