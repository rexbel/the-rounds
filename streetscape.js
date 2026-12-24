/** Original branch-extension foliage. Uses the existing botanical atlas
 * already loaded from landscape.glb; no extra texture download or billboard.
 * Folded depth-tested cards follow the real new boughs above the camera path.
 */
import * as T from 'three';
export function extendForegroundCanopy(landscape,scene){
 let source=null;landscape.traverse(o=>{if(o.isMesh&&o.material?.name==='Leaf card green')source=o.material});
 if(!source?.map)return null;
 const mat=source.clone();mat.name='Leaf card green canopy extension';mat.color.set(0xc3cba4);mat.alphaTest=.47;mat.side=T.DoubleSide;mat.transparent=false;mat.depthWrite=true;mat.roughness=.88;
 let seed=72943;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const points=[[-6.1,5.4,9.35],[-4.85,5.46,10.66],[-3.36,5.24,8.76],[-3.85,5.65,11.49],[-2.28,5.5,10.26],[-1.90,5.48,11.48],[-4.23,4.84,9.12],[-3.1,5.1,10.5]];
 const pos=[],uv=[],ind=[],v=(x,y,z)=>new T.Vector3(x,y,z);
 for(let [x,y,z] of points){
  for(let j=0;j<22;j++){
   const a=rnd()*Math.PI*2,rr=.14+rnd()*.56,center=v(x+Math.cos(a)*rr,y+(rnd()-.5)*.57,z+Math.sin(a)*rr);
   const axis=v(Math.cos(rnd()*6.28),rnd()*.85-.42,Math.sin(rnd()*6.28)).normalize();
   const hint=v(rnd()-.5,.55+rnd(),rnd()-.5),side=new T.Vector3().crossVectors(axis,hint).normalize(),normal=new T.Vector3().crossVectors(side,axis).normalize();
   if(side.lengthSq()<.1)continue;
   const len=.34+rnd()*.33,w=len*(.87+rnd()*.20),p=pos.length/3;
   for(const q of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[0,0]]){const qv=center.clone().addScaledVector(axis,q[1]*len).addScaledVector(side,q[0]*w).addScaledVector(normal,q[0]===0&&q[1]===0?.045:0);qv.y=Math.max(4.32,qv.y);pos.push(...qv.toArray())}
   uv.push(.006,.006,.494,.006,.494,.494,.006,.494,.25,.25);ind.push(p,p+1,p+4,p+1,p+2,p+4,p+2,p+3,p+4,p+3,p,p+4)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);g.computeVertexNormals();g.computeBoundingBox();
 const canopy=new T.Mesh(g,mat);canopy.name='Original foreground overhead foliage';canopy.castShadow=false;canopy.receiveShadow=true;scene.add(canopy);
 return canopy;
}
