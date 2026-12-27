import * as T from "three";

// Existing 32 lens quads and one batched feathered halo share a phase. No
// lighting, asset, bloom, timer or per-lamp material.
// The smooth travelling crest follows the exact cumulative route distance.
const westPathPulseState=new WeakMap();
export const WEST_PATH_PULSE=Object.freeze({period:7.2,wavelength:7.5,minimum:.89,maximum:1.34,staticGain:1.12,sampleHz:30});
export function westPathPulseGain(distance,seconds,reduced=false){
 if(reduced)return WEST_PATH_PULSE.staticGain;
 const phase=2*Math.PI*(distance/WEST_PATH_PULSE.wavelength-seconds/WEST_PATH_PULSE.period);
 const crest=Math.max(0,Math.cos(phase));
 return WEST_PATH_PULSE.minimum+(WEST_PATH_PULSE.maximum-WEST_PATH_PULSE.minimum)*crest*crest*crest
}
// One translucent vertex-alpha halo batch fit to the actual lens quads.
// An inner feather ring and fully transparent outer ring provide a soft
// ground-local luminous footprint even on low mobile render resolution.
const HALO_SIDES=12,HALO_VERTICES=1+2*HALO_SIDES;
function makeWestLensHalo(lens){
 const p=lens.geometry.attributes.position,positions=[],indices=[],rgba=[],baseAlpha=[];
 for(let i=0;i<p.count;i+=4){
  const a=new T.Vector3().fromBufferAttribute(p,i),b=new T.Vector3().fromBufferAttribute(p,i+1),c=new T.Vector3().fromBufferAttribute(p,i+2);
  const center=a.clone().add(c).multiplyScalar(.5);center.y=.09225;
  const along=b.clone().sub(a).normalize(),cross=c.clone().sub(b).normalize(),base=positions.length/3;
  const add=(v,alpha)=>{positions.push(...v.toArray());baseAlpha.push(alpha);rgba.push(1,1,1,Math.fround(alpha)*WEST_PATH_PULSE.staticGain)};
  add(center,.48);
  for(const [radius,alpha] of [[.44,.30],[1,0]])for(let side=0;side<HALO_SIDES;side++){
   const theta=side*2*Math.PI/HALO_SIDES;
   add(center.clone().addScaledVector(along,.25*radius*Math.cos(theta)).addScaledVector(cross,.18*radius*Math.sin(theta)),alpha)
  }
  function face(x,y,z){const a=new T.Vector3(...positions.slice(x*3,x*3+3)),b=new T.Vector3(...positions.slice(y*3,y*3+3)),c=new T.Vector3(...positions.slice(z*3,z*3+3));if(b.sub(a).cross(c.sub(a)).y>0)indices.push(x,y,z);else indices.push(x,z,y)}
  for(let j=0;j<HALO_SIDES;j++){const one=base+1+j,two=base+1+(j+1)%HALO_SIDES,r1=one+HALO_SIDES,r2=two+HALO_SIDES;face(base,one,two);face(one,r1,r2);face(one,r2,two)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
 const color=new T.Float32BufferAttribute(rgba,4);color.setUsage(T.DynamicDrawUsage);g.setAttribute('color',color);
 const material=new T.MeshBasicMaterial({color:0x58bfae,transparent:true,depthWrite:false,depthTest:true,vertexColors:true,blending:T.AdditiveBlending,toneMapped:false});material.userData.westPathOwned=true;
 const halo=new T.Mesh(g,material);halo.name='West recessed path soft halos';halo.renderOrder=2;halo.castShadow=false;halo.receiveShadow=false;lens.parent.add(halo);
 return {halo,attr:color,baseAlpha:Float32Array.from(baseAlpha)}
}
function bindWestPathPulse(art,mesh,distances){
 const count=mesh.geometry.attributes.position.count;
 if(count!==distances.length*4||distances.length%2)return;
 const colors=new Float32Array(count*3);colors.fill(WEST_PATH_PULSE.staticGain);
 const attr=new T.BufferAttribute(colors,3);attr.setUsage(T.DynamicDrawUsage);
 mesh.geometry.setAttribute('color',attr);mesh.material.vertexColors=true;
 westPathPulseState.set(art,{mesh,attr,distances:Float32Array.from(distances),key:'static',halo:makeWestLensHalo(mesh)});
}
// Called by the existing render owner only. No work on absent, detached,
// hidden or static reduced motion art; same time bucket never uploads twice.
export function updateWestPathPulse(art,timeSeconds,reduced=false){
 const state=art&&westPathPulseState.get(art);
 if(!state||!state.mesh.visible||state.mesh.parent?.parent!==art||(!reduced&&(!Number.isFinite(timeSeconds)||timeSeconds<0)))return false;
 const t=reduced?0:Math.floor(timeSeconds*WEST_PATH_PULSE.sampleHz)/WEST_PATH_PULSE.sampleHz;
 const key=reduced?'static':t;
 if(key===state.key)return false;
 const colors=state.attr.array;
 for(let i=0;i<state.distances.length;i++){
  const gain=westPathPulseGain(state.distances[i],t,reduced);
  colors.fill(gain,i*12,(i+1)*12);
  const halo=state.halo;
  if(halo?.halo.parent===state.mesh.parent){for(let j=i*HALO_VERTICES;j<(i+1)*HALO_VERTICES;j++)halo.attr.array[j*4+3]=halo.baseAlpha[j]*gain}

 }
 state.attr.needsUpdate=true;if(state.halo?.halo.parent===state.mesh.parent)state.halo.attr.needsUpdate=true;state.key=key;return true
}


// Reproduce the authored diagonal (0,1,3 and 0,3,2) and its piecewise
// barycentric COLOR_0 interpolation. White is the exact source median on
// new extension top slabs outside the authored cell map, not a light boost.
export function sourceSlateColor(cell,u,v){
 if(!cell)return [1,1,1,1];
 const c=cell.colors,w=v>=u?[1-v,v-u,0,u]:[1-u,0,u-v,v];
 return [0,1,2,3].map(k=>w.reduce((n,t,j)=>n+t*c[j][k],0));
}
function clipSlateTriangle(poly,axis,limit,greater){
 const out=[],inside=p=>greater?p[axis]>=limit-1e-9:p[axis]<=limit+1e-9;
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],ai=inside(a),bi=inside(b);
  if(ai)out.push(a);
  if(ai!==bi){const t=(limit-a[axis])/(b[axis]-a[axis]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
 }
 return out
}
