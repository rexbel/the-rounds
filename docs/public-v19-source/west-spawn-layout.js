import * as T from 'three';
// Fixed optional West layout. No change to the original fallback.
export const WEST_DIR={x:-2.7,z:5.0};
export const WEST_BIKE={x:-11.2,z:1.7,dx:-2.46,dz:-5.35};
export const WEST_PLANT={x:-12.2,z:10.2,dx:-2.2,dz:2.2};
export const WEST_SPAWN_PATH=Object.freeze([...Array.from({length:13},(_,i)=>{const t=i/12,dx=-24.7,dz=-6.45,l=Math.hypot(dx,dz),bow=1.15*Math.sin(Math.PI*t);return Object.freeze([dx*t+dz/l*bow,9.8+dz*t-dx/l*bow])}),Object.freeze([-24.7,2.55])]);
export const WEST_SPAWN_GATE=WEST_SPAWN_PATH[8];
export const WEST_SPAWN_BIKE_BOX=Object.freeze([-11.216,.58,1.70,1.08,1.16,2.18]);
export const WEST_SPAWN_PLANT_BOX=Object.freeze([WEST_PLANT.x,.80,WEST_PLANT.z,1.45,1.60,1.46]);
const BIKE=Object.freeze({Powder_coated_metal__merged_geometry:[216,'c7bf9585'],Rubber__merged_geometry:[2496,'4f6d9ead'],Taxi_trim_stainless__merged_geometry:[3848,'db990b4a'],Bicycle_midnight_enamel__merged_geometry:[216,'a67bbb0b'],Bicycle_burgundy_enamel__merged_geometry:[216,'34741e94']});
const PLANT=Object.freeze({Planter_shadow_lip_Landscape:[428,'64441aba'],'Planter_honed_blue-grey_stone_Landscape':[788,'8ae78c9d'],Garden_soil_Landscape:[140,'cf734cb9'],Planter_stone_aggregate_Landscape:[48,'385ee64f'],Leaf_and_flower_stems_Landscape:[810,'98ce14b1'],Plant_leaf_card_Landscape:[356,'aaf811bd'],Hydrangea_card_Landscape:[224,'8733a22d']});
const GOLD=Object.freeze({Golden_understory_leaf:[528,'553918ed'],Golden_natural_stem:[160,'5a993ed1'],Golden_hydrangea_bloom:[1800,'395418e9'],Golden_hydrangea_pollen:[375,'d060bc0a']});
const fnv=(h,x)=>Math.imul(h^x,16777619)>>>0;
function prepare(root,expected,region,offset){
 if(!root?.isObject3D)throw Error('Missing relocation source');root.updateMatrixWorld(true);const seen=new Set(),rows=[],refs=new Map();root.traverse(o=>{if(o.isMesh)refs.set(o.geometry,(refs.get(o.geometry)||0)+1)});
 root.traverse(mesh=>{if(!mesh.isMesh||!expected[mesh.name])return;if(seen.has(mesh.name)||refs.get(mesh.geometry)!==1)throw Error('Duplicate/shared relocation role '+mesh.name);seen.add(mesh.name);const g=mesh.geometry,a=g.attributes.position,idx=g.index;if(!idx||!a)throw Error('Missing relocation indices');let count=0,h=2166136261;const selected=new Set(),surviving=new Set();
  for(let f=0;f<idx.count;f+=3){const ids=[0,1,2].map(j=>idx.getX(f+j)),vs=ids.map(j=>new T.Vector3().fromBufferAttribute(a,j).applyMatrix4(mesh.matrixWorld));if(vs.every(v=>region.containsPoint(v))){count++;ids.forEach(j=>selected.add(j));for(let j=0;j<3;j++)for(const v of [ids[j],...vs[j].toArray().map(x=>Math.round(x*100000))])h=fnv(h,v)}else ids.forEach(j=>surviving.add(j))}
  if(count!==expected[mesh.name][0]||h.toString(16).padStart(8,'0')!==expected[mesh.name][1]||[...selected].some(j=>surviving.has(j)))throw Error('Source relocation signature mismatch '+mesh.name);
  const delta=new T.Vector3(offset.dx,0,offset.dz).applyMatrix3(new T.Matrix3().setFromMatrix4(mesh.matrixWorld.clone().invert()));const points=[...selected].map(j=>[j,a.getX(j),a.getY(j),a.getZ(j)]);rows.push({mesh,g,a,points,delta,triangles:count});
 });if(seen.size!==Object.keys(expected).length)throw Error('Incomplete relocation source');return rows
}
export function prepareWestSpawnLayout(hospital,landscape,details){
 try{const bike=prepare(hospital,BIKE,new T.Box3(new T.Vector3(-9.6,-.06,5.8),new T.Vector3(-7.9,1.5,8.35)),WEST_BIKE),plantRegion=new T.Box3(new T.Vector3(-11,-.06,7),new T.Vector3(-9,2.5,9)),plant=prepare(landscape,PLANT,plantRegion,WEST_PLANT),gold=details?prepare(details,GOLD,plantRegion,WEST_PLANT):[],rows=[...bike,...plant,...gold];let applied=false;
  function change(on){for(const r of rows){for(const [i,x,y,z] of r.points)r.a.setXYZ(i,x+(on?r.delta.x:0),y+(on?r.delta.y:0),z+(on?r.delta.z:0));r.a.needsUpdate=true;r.g.computeBoundingBox();r.g.computeBoundingSphere()}}
  return{ok:true,rows,bikeTriangles:bike.reduce((n,r)=>n+r.triangles,0),plantTriangles:[...plant,...gold].reduce((n,r)=>n+r.triangles,0),apply(){if(applied)throw Error('Already relocated');applied=true;change(true)},rollback(){if(applied){change(false);applied=false}}};
 }catch(e){return{ok:false,reason:e.message}}
}
// Courtyard joins use actual existing footprint proxies plus the relocated ones.
// This is only used after successful source relocation, never legacy fallback.
const SPAWN_COURT_OBSTACLES=Object.freeze([
 [-2.7,5,.6,.23],[-11.216,1.7,.54,1.09],[-12.2,10.2,.725,.73],
 ...[[-5.7,5.9],[5.7,5.9],[10,8]].map(([x,z])=>[x,z,.4,.4]),
 ...[[-5.7,7.2],[6.4,7.2]].map(([x,z])=>[x,z,.25,.25]),
 ...[[-6.95,4.3],[7,4.3]].map(([x,z])=>[x,z,1.15,.31]),
 ...[-3.8,3.8].flatMap(x=>[2.2,6.6,10.8].map(z=>[x,z,.19,.19])),
 ...[-11,-6,6,11].map(x=>[x,10.4,.11,.11]),[4.92,3.42,.775,.275],
 [-5.5,.36,.405,.345],[5.5,.36,.405,.345],[-2.3,0,.39,.06],[2.3,0,.39,.06]
]);
const PITCH=.25;
const safeCourt=(x,z,r=.39)=>x>=-15.25&&x<=14.8&&z>=.4&&z<=13.7&&!SPAWN_COURT_OBSTACLES.some(([a,b,w,d])=>Math.abs(x-a)<w+r&&Math.abs(z-b)<d+r);
const segment=(a,b,contact=false)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/.10));for(let i=0;i<=n;i++){const t=i/n;if(!safeCourt(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,contact&&t*d<=.25?.335:.39))return false}return true};
const remaining=i=>WEST_SPAWN_PATH.slice(i+1).reduce((d,q,k)=>d+Math.hypot(q[0]-WEST_SPAWN_PATH[i+k][0],q[1]-WEST_SPAWN_PATH[i+k][1]),0);
export function westSpawnApproach(p){
 const start=[p.x,p.z];if(Math.hypot(p.x,p.z-9.8)<.75)return{points:[WEST_SPAWN_PATH[0]],offset:0};const goals=WEST_SPAWN_PATH.slice(0,8).map((q,i)=>({q,i})).filter(({q})=>safeCourt(...q));let best=null;
 for(const {q,i} of goals){const score=Math.hypot(q[0]-start[0],q[1]-start[1])+remaining(i);if(segment(start,q,true)&&(!best||score<best.score))best={points:[q],offset:i,score}}
 if(best)return best;
 const key=(x,z)=>x+','+z,point=(x,z)=>[-15+x*PITCH,.5+z*PITCH],nearest=p=>{let a=Math.round((p[0]+15)/PITCH),b=Math.round((p[1]-.5)/PITCH),best=null,d=Infinity;for(let x=a-4;x<=a+4;x++)for(let z=b-4;z<=b+4;z++){const q=point(x,z),m=Math.hypot(q[0]-p[0],q[1]-p[1]);if(m<d&&segment(p,q,true)){best=[x,z];d=m}}return best};
 const origin=nearest(start);if(!origin)return null;const goalCells=new Map();for(const {q,i} of goals){const k=nearest(q);if(k){const id=key(...k),list=goalCells.get(id)||[];list.push({q,i});goalCells.set(id,list)}}
 const queue=[origin],prev=new Map([[key(...origin),null]]),distance=new Map([[key(...origin),0]]);let chosen=null;
 for(let k=0;k<queue.length&&k<7000;k++){const c=queue[k],ck=key(...c),len=distance.get(ck);for(const g of goalCells.get(ck)||[]){const score=len+remaining(g.i);if(!chosen||score<chosen.score)chosen={...g,c,score}}for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[c[0]+dx,c[1]+dz],nk=key(...n);if(prev.has(nk)||!segment(point(...c),point(...n)))continue;prev.set(nk,c);distance.set(nk,len+PITCH);queue.push(n)}}
 if(!chosen)return null;const path=[chosen.q];for(let c=chosen.c;c;c=prev.get(key(...c)))path.push(point(...c));path.push(start);path.reverse();const result=[];for(let i=0;i<path.length-1;){let j=path.length-1;while(j>i+1&&!segment(path[i],path[j],i===0))j--;result.push(path[j]);i=j}return {points:result,offset:chosen.i}
}
