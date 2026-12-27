import * as T from 'three';
import {inspectBrooklynRetirement} from './brooklyn-context.js';
import {WEST_ART} from './west-wing-art.js';
import {WEST_SPAWN_PATH} from './west-spawn-layout.js';
import {projectActions} from './project-actions.js';
// Optional extension. No changes to the original project/receipt catalog.
export const WEST_URL='/models/project-library-wing.glb';
export const WEST_BOUNDS=Object.freeze([-31.35,-10,-18.05,2]);
export const WEST_GATE=Object.freeze([-15.3,4.1]);
export const WEST_ENTRY=Object.freeze([-24.7,2.55]);
export const WEST_STOPS=Object.freeze([
 ['west-enlace','Enlace project','refWestEnlace',-28.9],
 ['west-off-chart','Off the Charts','refWestOffChart',-24.7],
 ['west-rise','Rise / RehabNinja','refWestRise',-20.5]
].map(([id,name,marker,x])=>Object.freeze({id,name,area:'West Wing · Project Library',short:'SOURCES',marker,sign:marker+'Sign',anchor:[x,.08,-8.2],normal:[0,0,1],bounds:[x-1.6,-9.2,x+1.6,-6.9],label:[x,-8],url:projectActions(id)[0]?.url,intro:id==='west-enlace'?'View the public Enlace project introduction and team source.':'Explore the original public project repository and documented prototype.',facts:['Original project source or recorded introduction, not clinical advice or a claim of deployed care.','Opening an external project source does not award a challenge, physical project visit, relay stamp or discovery.']})));
export const westStop=id=>WEST_STOPS.find(s=>s.id===id);
export const isWestAlley=p=>p.x<-13.35&&p.z>=-9.7&&p.z<2.7;
export const isWestPosition=(p,alley=false)=>p.x<-15.3||(alley&&isWestAlley(p));
// Stage-zero explicit interaction is reserved for the actual central entrance.
export const canEnterHospitalFrom=(p,westDirect=false)=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)&&!isWestPosition(p,westDirect)&&Math.abs(p.x)<2.15&&p.z<1.2&&p.z> -2;
export const WEST_ALLEY_END=Object.freeze([-15.8075,.63,-9.4,4.485,1.10,.50]);
const WEST_HOSPITAL_FACE=Object.freeze([-13.29,4.4,-4.5,.55,8.8,9.8]);
const WEST_HOSPITAL_POSTS=Object.freeze([-2.85,-8.2].flatMap(z=>[[-14.1,1.85,z,.136,3.7,.136],[-14.1,.16,z,.30,.30,.30]]));
export const westApproach=Object.freeze([[-7.8,3.2],[-12.7,4.1],[-16.0,4.1],[-24.7,2.55],[-24.7,-7.0]]);
export const WEST_PERIMETER=Object.freeze([[-15.3,.63,12.95,.6,1.1,2.7],[-32.2,.63,6.85,.4,1.1,9.5],[-23.75,.63,11.6,16.9,1.1,.4]]);
export const WEST_BOUNDARY=Object.freeze([
 ...WEST_PERIMETER,WEST_ALLEY_END,WEST_HOSPITAL_FACE,...WEST_HOSPITAL_POSTS,
 [-31.775,1.5,2.10,.85,3,.4]
]);
// Bounded grid route for the new wing/apron only; the existing campus uses its
// established route graph. Every candidate edge clears inflated actual proxies.
const GATE=[-16,4.1],STEP=.25,RADIUS=.39;
const walkable=(x,z,radius=RADIUS)=>((x>=-32.0&&x<=-15.3&&z>=2.1&&z<=11.6)||(x>=-31.35&&x<=-18.05&&z>=-10&&z<=2.28)||(x>=-18.05&&x<=-13.35&&z>=-9.7&&z<=4.8))&&![...WEST_BOUNDARY,...WEST_ART.physics].some(([bx,by,bz,w,h,d])=>by-h/2<1.86&&by+h/2>.16&&Math.abs(x-bx)<w/2+radius&&Math.abs(z-bz)<d/2+radius);
const clear=(a,b,contact=false)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/.10));for(let i=0;i<=n;i++){const t=i/n;if(!walkable(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,contact&&t*d<=.25?.335:RADIUS))return false}return true};
function roomPath(start,end){
 if(clear(start,end,true))return [end];
 const key=(x,z)=>x+','+z,pos=(x,z)=>[-32+x*STEP,-10+z*STEP];
 const nearest=p=>{const xx=Math.round((p[0]+32)/STEP),zz=Math.round((p[1]+10)/STEP);let best=null,d=Infinity;for(let x=xx-3;x<=xx+3;x++)for(let z=zz-3;z<=zz+3;z++){const q=pos(x,z),m=Math.hypot(q[0]-p[0],q[1]-p[1]);if(m<d&&clear(p,q,true)){best=[x,z];d=m}}return best};
 const a=nearest(start),b=nearest(end);if(!a||!b)return null;const seen=new Map([[key(...a),null]]),queue=[a];let found=false;
 for(let i=0;i<queue.length&&i<7000;i++){const c=queue[i];if(key(...c)===key(...b)){found=true;break}for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[c[0]+dx,c[1]+dz],k=key(...n);if(seen.has(k)||!clear(pos(...c),pos(...n)))continue;seen.set(k,c);queue.push(n)}}
 if(!found)return null;const points=[end];for(let at=b;at;at=seen.get(key(...at)))points.push(pos(...at));points.push(start);points.reverse();const result=[];for(let i=0;i<points.length-1;){let j=points.length-1;while(j>i+1&&!clear(points[i],points[j],i===0))j--;result.push(points[j]);i=j}return result;
}
export function westEgress(p,spawnLane=false){
 if(!isWestPosition(p,true))return [];
 const gate=spawnLane?WEST_SPAWN_PATH[8]:GATE,path=roomPath([p.x,p.z],gate);return path?(spawnLane?[...path,...WEST_SPAWN_PATH.slice(0,8).reverse()]:[...path,[-12.7,4.1]]):[];
}
export function westRoute(p,id,spawnLane=false){
 const s=westStop(id);if(!s)return null;
 const start=isWestPosition(p,true)?[p.x,p.z]:spawnLane?WEST_SPAWN_PATH.at(-1):GATE,path=roomPath(start,[s.anchor[0],s.anchor[2]]);
 if(!path)return null;return{mode:'project:'+id,points:path};
}
const extra=Object.freeze({
 Brownstone_1_Architectural_Batch:{ranges:[[132,144]],count:168,hash:'5db28395'},
 Brownstone_0_Architectural_Batch:{ranges:[[0,12]],count:156,hash:'3a1df9e1'},
 Brownstone_3_Architectural_Batch:{ranges:[[0,12],[120,132]],count:276,hash:'b6bb6089'}
});
const inside=v=>v.x>=-31.54&&v.x<=-17.86&&v.y>=-.011&&v.z>=1.37&&v.z<=3;
const fnv=(h,x)=>Math.imul(h^x,16777619)>>>0;
export function inspectWestRetirement(root){
 const original=inspectBrooklynRetirement(root);if(!original.ok)return original;
 try{
  const rows=original.rows.map(r=>{
   const e=extra[r.mesh.name];if(!e)return r;
   const mesh=r.mesh,g=mesh.geometry,idx=g.index;let h=2166136261,n=0;const kept=[];
   for(let f=0;f<idx.count/3;f++){
    const ids=[0,1,2].map(j=>idx.getX(f*3+j));const vs=ids.map(j=>new T.Vector3().fromBufferAttribute(g.attributes.position,j).applyMatrix4(mesh.matrixWorld));
    if(vs.every(inside)||e.ranges.some(([a,b])=>f>=a&&f<b)){n++;for(let j=0;j<3;j++)for(const v of [ids[j],...vs[j].toArray().map(x=>Math.round(x*100000))])h=fnv(h,v)}
    else kept.push(...ids)
   }
   if(n!==e.count||h.toString(16).padStart(8,'0')!==e.hash)throw Error('West backing signature mismatch '+mesh.name);
   return {...r,kept,triangles:n,remaining:kept.length/3}
  });
  if(rows.reduce((n,r)=>n+r.triangles,0)!==3012)throw Error('Wrong retirement total');
  return{ok:true,rows};
 }catch(e){return{ok:false,reason:e.message}}
}
// Exact taxi and five west-lane marking components; no shared ground or bicycle retirement.
const TAXI_REGION=new T.Box3(new T.Vector3(-12.3,-.06,2.25),new T.Vector3(-9.9,2.5,6.95));
const CURBS=[new T.Box3(new T.Vector3(-9.72,.025,3.92),new T.Vector3(-9.54,.21,14.04)),new T.Box3(new T.Vector3(-13.96,.065,.04),new T.Vector3(-13.64,.09,13.96))];
const DIRECT_EXPECTED=Object.freeze({
 Powder_coated_metal__merged_geometry:[5184,'6c43f302'],Hospital_porcelain__merged_geometry:[376,'82614925'],
 Ivory_limestone__merged_geometry:[140,'373954bc'],'Stone_·_cool_limestone__merged_geometry':[232,'394ffe34'],Tile_joints__merged_geometry:[160,'d9554148'],Rubber__merged_geometry:[556,'85e7148b'],Road_markings_Architectural_Batch:[120,'52760275'],
 Taxi_warm_yellow_paint__merged_geometry:[1128,'ad27e291'],'Sloped_tinted_four-door_windshield_cabin':[12,'a09c9c8d'],
 Taxi_headlamp_glass__merged_geometry:[564,'e25c1e6f'],Taxi_trim_stainless__merged_geometry:[1076,'6741c912'],
 Tail_light__merged_geometry:[752,'8b9360df']
});
export function inspectWestDirectRetirement(root){
 try{
  root.updateMatrixWorld(true);const rows=[],seen=new Set();
  root.traverse(mesh=>{if(!mesh.isMesh||!DIRECT_EXPECTED[mesh.name])return;const g=mesh.geometry,idx=g.index;if(!idx||seen.has(mesh.name))throw Error('Duplicate or unindexed road role');seen.add(mesh.name);const [expected,hash]=DIRECT_EXPECTED[mesh.name],kept=[],removed=new Set(),saved=new Set();let n=0,h=2166136261;
   for(let f=0;f<idx.count/3;f++){const ids=[0,1,2].map(j=>idx.getX(f*3+j)),vs=ids.map(j=>new T.Vector3().fromBufferAttribute(g.attributes.position,j).applyMatrix4(mesh.matrixWorld));const retire=vs.every(v=>mesh.name==='Road_markings_Architectural_Batch'?v.y>=.08&&v.y<=.10&&((v.x>=-13.20&&v.x<=-13.10&&v.z>=4.5&&v.z<=13.5)||(v.x>=-16.01&&v.x<=-15.93&&v.z>=-20.35&&v.z<=-1.65)):
 mesh.name==='Ivory_limestone__merged_geometry'?CURBS.some(b=>b.containsPoint(v))||(v.x>=-14.13&&v.x<=-9.54&&Math.abs(v.y-.113)<.001&&v.z>=-21.96&&v.z<=3.91):
 mesh.name==='Stone_·_cool_limestone__merged_geometry'?v.x>=-18.76&&v.x<=-8.87&&Math.abs(v.y-.096)<.001&&v.z>=-21.96&&v.z<=4.62:
 mesh.name==='Tile_joints__merged_geometry'?v.x>=-14.24&&v.x<=-9.75&&Math.abs(v.y-.089)<.001&&v.z>=-21.96&&v.z<=14.06:TAXI_REGION.containsPoint(v));
    if(retire){n++;for(const j of ids)removed.add(j);for(let j=0;j<3;j++)for(const v of [ids[j],...vs[j].toArray().map(x=>Math.round(x*100000))])h=fnv(h,v)}else{kept.push(...ids);for(const j of ids)saved.add(j)}
   }
   if(n!==expected||h.toString(16).padStart(8,'0')!==hash||[...removed].some(j=>saved.has(j)))throw Error('West road source signature mismatch '+mesh.name);
   rows.push({mesh,kept,triangles:n,remaining:kept.length/3})
  });
  if(seen.size!==12||rows.reduce((n,r)=>n+r.triangles,0)!==10300)throw Error('Incomplete West road source');return{ok:true,rows}
 }catch(e){return{ok:false,reason:e.message}}
}
export function combineWestRetirement(rows){
 const groups=new Map();for(const r of rows){if(!groups.has(r.mesh))groups.set(r.mesh,[]);groups.get(r.mesh).push(r)}
 return [...groups].map(([mesh,group])=>{if(group.length===1)return group[0];const cursors=group.map(()=>0),kept=[],idx=mesh.geometry.index;for(let i=0;i<idx.count;i+=3){const face=[idx.getX(i),idx.getX(i+1),idx.getX(i+2)];const allowed=group.map((r,k)=>{const p=cursors[k],match=face.every((v,j)=>r.kept[p+j]===v);if(match)cursors[k]+=3;return match});if(allowed.every(Boolean))kept.push(...face)}if(cursors.some((p,k)=>p!==group[k].kept.length))throw Error('Inconsistent ordered retirement intersection');const triangles=(idx.count-kept.length)/3;if(triangles!==group.reduce((n,r)=>n+r.triangles,0))throw Error('Unexpected overlapping retirement targets');return{mesh,kept,triangles,remaining:kept.length/3}})
}
// Extend the original staggered bluestone grid, not checkerboard squares.
export const WEST_SLATE_Y=.0895;
export const WEST_SLATE_RECTS=Object.freeze([[-32.20,2.10,-15.24,11.60],[-15.24,2.10,-9.59,14],[-18.05,0,-9.59,2.10],[-18.05,-21.95,-13,0]]);
function makeDirectPlaza(root,hospital,spawnLane=false){
 const oldAprons=[0,1,2].map(i=>root.getObjectByName('Library_batch_apron'+i)),edge=root.getObjectByName('Library_batch_apronedge'),guide=root.getObjectByName('Library_batch_apronguide');
 const stone=root.getObjectByName('Library_batch_stone')?.material;
 const mats=[0,1,2,3,4,5].map(i=>hospital.getObjectByName('Bluestone_pavers_'+i+'_Architectural_Batch')?.material);
 if(mats.some(m=>!m?.isMaterial)||oldAprons.some(o=>!o?.isMesh)||!edge?.isMesh||!guide?.isMesh||!stone?.isMaterial)throw Error('Missing original slate or authored paving source');
 const group=new T.Group();group.name='West direct pedestrian plaza';
 const batches=mats.map(source=>{const material=source.clone();material.userData.westSlate=true;return{material,positions:[],uv:[],indices:[]}});
 const hash=(x,z)=>((Math.imul(x+311,374761393)^Math.imul(z+419,668265263))>>>0)%6;
 for(const [x0,z0,x1,z1] of WEST_SLATE_RECTS){for(let row=Math.floor(z0/.65)-1;row<=Math.ceil(z1/.65)+1;row++){const z=(row+.5)*.65,shift=((row%2+2)%2)*.575;for(let col=Math.floor((x0-shift)/1.15)-1;col<=Math.ceil((x1-shift)/1.15)+1;col++){const x=col*1.15+shift,xa=Math.max(x0,x-.567),xb=Math.min(x1,x+.567),za=Math.max(z0,z-.318),zb=Math.min(z1,z+.318);if(xb-xa<.008||zb-za<.008)continue;const q=batches[hash(col,row)],b=q.positions.length/3;const points=[[xa,za],[xa,zb],[xb,zb],[xb,za]];for(const [vx,vz] of points){q.positions.push(vx,WEST_SLATE_Y,vz);q.uv.push((vx-x)/1.134+.5,(vz-z)/.636+.5)}q.indices.push(b,b+1,b+2,b,b+2,b+3)}}}
 for(let k=0;k<batches.length;k++){const q=batches[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(q.uv,2));g.setIndex(q.indices);g.computeVertexNormals();const m=new T.Mesh(g,q.material);m.name='West original slate field '+k;group.add(m)}
 // One visible wayfinding line and arrowheads, drawn slightly above the matching slate.
 const nodes=spawnLane?[...WEST_SPAWN_PATH,[-24.7,2.12]]:[[-7.8,3.2],[-12.7,4.1],[-16,4.1],[-24.7,2.55],[-24.7,2.12]],positions=[],indices=[];
 const face=(pts)=>{const b=positions.length/3;for(const p of pts)positions.push(p[0],.105,p[1]);const det=(pts[1][0]-pts[0][0])*(pts[2][1]-pts[0][1])-(pts[1][1]-pts[0][1])*(pts[2][0]-pts[0][0]);if(det<0){indices.push(b,b+1,b+2);if(pts.length===4)indices.push(b,b+2,b+3)}else{indices.push(b,b+2,b+1);if(pts.length===4)indices.push(b,b+3,b+2)}};
 for(let i=0;i<nodes.length-1;i++){const a=new T.Vector2(...nodes[i]),b=new T.Vector2(...nodes[i+1]),d=b.clone().sub(a).normalize(),side=new T.Vector2(-d.y,d.x).multiplyScalar(.085);face([a.clone().add(side).toArray(),b.clone().add(side).toArray(),b.clone().sub(side).toArray(),a.clone().sub(side).toArray()]);const tip=a.clone().lerp(b,.72),tail=tip.clone().addScaledVector(d,-.42),wide=new T.Vector2(-d.y,d.x).multiplyScalar(.23);face([tip.toArray(),tail.clone().add(wide).toArray(),tail.clone().sub(wide).toArray()])}
 const lineGeo=new T.BufferGeometry();lineGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3));lineGeo.setIndex(indices);lineGeo.computeVertexNormals();const stripe=new T.Mesh(lineGeo,guide.material);stripe.name='West direct directional inlay';group.add(stripe);
 if(spawnLane){
  // Flush recessed border/luminous lenses: two static batched draws, not lights.
  const makeInsets=(length,width,y,material,name)=>{const ps=[],ix=[];for(let i=0;i<nodes.length-1;i++){const a=new T.Vector2(...nodes[i]),b=new T.Vector2(...nodes[i+1]),d=b.clone().sub(a),n=Math.max(1,Math.floor(d.length()/.73));d.normalize();const side=new T.Vector2(-d.y,d.x);for(let j=0;j<n;j++)for(const sign of [-1,1]){const c=a.clone().lerp(b,(j+.5)/n).addScaledVector(side,sign*.83),lo=c.clone().addScaledVector(d,-length/2),hi=c.clone().addScaledVector(d,length/2),w=side.clone().multiplyScalar(width/2),q=ps.length/3;for(const p of [lo.clone().add(w),hi.clone().add(w),hi.clone().sub(w),lo.clone().sub(w)])ps.push(p.x,y,p.y);ix.push(q,q+1,q+2,q,q+2,q+3)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];g.setIndex(ix);g.computeVertexNormals()}const mesh=new T.Mesh(g,material);mesh.name=name;group.add(mesh)};
  const dark=root.getObjectByName('Library_batch_dark')?.material||stone;
  const luminous=new T.MeshBasicMaterial({color:0x78e3d5,toneMapped:false});makeInsets(.32,.13,.103,dark,'West recessed path housings');makeInsets(.24,.065,.106,luminous,'West recessed teal path lenses');
 }
 // Solid, visible architecture marks the actual end of the accessible alley.
 const [x,y,z,w,h,d]=WEST_ALLEY_END,barrier=new T.Mesh(new T.BoxGeometry(w,h,d),stone);barrier.name='West service-court boundary';barrier.position.set(x,y,z);group.add(barrier);
 const perimeter=new T.InstancedMesh(new T.BoxGeometry(1,1,1),stone,WEST_PERIMETER.length);perimeter.name="West visible courtyard end rails";const matrix=new T.Matrix4();for(let i=0;i<WEST_PERIMETER.length;i++){const [px,py,pz,pw,ph,pd]=WEST_PERIMETER[i];matrix.makeScale(pw,ph,pd).setPosition(px,py,pz);perimeter.setMatrixAt(i,matrix)}group.add(perimeter);
 return{group,edge,guide,oldAprons,slateMaterials:batches.map(q=>q.material)};
}
const URBAN_REGION=new T.Box3(new T.Vector3(-25.5,-.1,-14.9),new T.Vector3(-18,10,-7.8));
const URBAN_EXPECTED=Object.freeze({
 Ivory_limestone_context__merged_geometry:[108,'089bf0c9'],
 'Stone_·_cool_limestone_context__merged_geometry':[180,'d93eba29'],
 Brownstone_context_1__merged_geometry:[12,'5f429e99'],
 Weathered_roof_masonry__merged_geometry:[188,'df5efdc6'],
 Powder_coated_metal_context_Architectural_Batch:[432,'f3f35825'],
 Recessed_dusk_window_context_Architectural_Batch:[72,'59b082e5'],
 Recessed_warm_interior_context_Architectural_Batch:[12,'023a95b9'],
 Recessed_amber_office_context_Architectural_Batch:[24,'031ee8d5']
});
export function inspectWestUrbanRetirement(root){
 try{
  if(!root?.isObject3D)throw Error('Missing actual urban source');root.updateMatrixWorld(true);const rows=[],seen=new Set();
  root.traverse(mesh=>{if(!mesh.isMesh)return;const g=mesh.geometry,idx=g.index;if(!idx)return;let n=0,h=2166136261;const kept=[],removed=new Set(),surviving=new Set();
   for(let f=0;f<idx.count/3;f++){const ids=[0,1,2].map(j=>idx.getX(f*3+j)),vs=ids.map(j=>new T.Vector3().fromBufferAttribute(g.attributes.position,j).applyMatrix4(mesh.matrixWorld));
    if(vs.every(v=>URBAN_REGION.containsPoint(v))){n++;for(const j of ids)removed.add(j);for(let j=0;j<3;j++)for(const v of [ids[j],...vs[j].toArray().map(x=>Math.round(x*100000))])h=fnv(h,v)}
    else{kept.push(...ids);for(const j of ids)surviving.add(j)}
   }
   if(!n)return;const target=URBAN_EXPECTED[mesh.name];if(!target||seen.has(mesh.name)||n!==target[0]||h.toString(16).padStart(8,'0')!==target[1]||[...removed].some(i=>surviving.has(i)))throw Error('Urban conflicting building signature mismatch '+mesh.name);seen.add(mesh.name);rows.push({mesh,kept,triangles:n,remaining:kept.length/3})
  });
  if(seen.size!==8||rows.reduce((n,r)=>n+r.triangles,0)!==1028)throw Error('Wrong urban retirement total');return{ok:true,rows};
 }catch(e){return{ok:false,reason:e.message}}
}
// Raw source triangle test against the actual interior volume, not only a
// collision proxy or selected station ray. Ignore floor contact and room shell.
const INTERIOR=new T.Box3(new T.Vector3(-31.10,.14,-9.70),new T.Vector3(-18.30,7.45,1.80));
export function remainingWestIntrusions(roots,rows=[]){
 const kept=new Map(rows.map(r=>[r.mesh,r.kept])),hits=[];for(const root of roots){root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,a=g.attributes.position,idx=g.index;if(!a)return;const indices=kept.get(o),n=indices?.length??idx?.count??a.count;let count=0;
  for(let i=0;i<n;i+=3){const vertices=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(a,indices?indices[i+j]:idx?idx.getX(i+j):i+j).applyMatrix4(o.matrixWorld));if(INTERIOR.intersectsTriangle(new T.Triangle(...vertices)))count++}if(count)hits.push({name:o.name,count})})}return hits;
}
const finite=a=>a.every(Number.isFinite);
export function validateWestWing(asset){
 try{
  if(!asset?.scene?.isObject3D||asset.animations?.length)throw Error('Missing or animated wing');
  const root=asset.scene;root.updateMatrixWorld(true);let triangles=0,draws=0;const names=new Set();
  root.traverse(o=>{if(o.isCamera||o.isLight||o.isSkinnedMesh)throw Error('Unexpected wing role');if(!o.isMesh)return;const g=o.geometry;if(!g?.attributes?.position||!finite(g.attributes.position.array)||names.has(o.parent.name+'/'+o.name))throw Error('Malformed wing mesh');const name=o.parent.name+'/'+o.name;names.add(name);const role=WEST_ART.roles?.find(r=>r.name===name),b=new T.Box3().setFromObject(o);if(!role||role.triangles!==(g.index?.count??g.attributes.position.count)/3||![...b.min.toArray(),...b.max.toArray()].every((v,i)=>Math.abs(v-[...role.min,...role.max][i])<.002))throw Error('Wing role bounds mismatch '+name);triangles+=(g.index?.count??g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);draws+=Math.max(1,g.groups.length)});
  if(triangles!==WEST_ART.triangles||draws!==WEST_ART.draws||[...names].sort().join('|')!==[...WEST_ART.meshNames].sort().join('|'))throw Error('Unexpected wing draw/triangle/role identity');
  const markers=new Map();
  for(const s of WEST_STOPS){const a=root.getObjectByName(s.marker),b=root.getObjectByName(s.sign);if(!a||!b)throw Error('Missing wing marker '+s.id);const position=a.getWorldPosition(new T.Vector3()),point=b.getWorldPosition(new T.Vector3()),normal=new T.Vector3(0,0,1).applyQuaternion(b.getWorldQuaternion(new T.Quaternion()));
   if(position.distanceTo(new T.Vector3(...s.anchor))>.08||normal.dot(new T.Vector3(...s.normal))<.98||point.y<1.3||point.y>2.1||point.distanceTo(position)>2.5)throw Error('Wing marker misfit '+s.id);
   markers.set(s.id,{project:s,position,point,normal})}
  const bounds=new T.Box3().setFromObject(root);if(!finite([...bounds.min.toArray(),...bounds.max.toArray()])||bounds.min.x<-32.5||bounds.max.x>-15.1||bounds.min.z<-10.3||bounds.max.z>11.9||bounds.min.y<-.1||bounds.max.y>8.5)throw Error('Wing outside envelope');
  return{ok:true,markers,triangles,draws};
 }catch(e){return{ok:false,reason:e.message}}
}
const disposed=new WeakSet();
export function disposeWestWing(asset){if(!asset?.scene||disposed.has(asset.scene))return;disposed.add(asset.scene);const seen=new Set();asset.scene.traverse(o=>{for(const v of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])]){if(!v||seen.has(v))continue;seen.add(v);if(v.isMaterial)for(const t of Object.values(v))if(t?.isTexture&&!seen.has(t)){seen.add(t);t.dispose()}v.dispose?.()}})}
export function loadWestWing(loader,timeoutMs=6500){return new Promise(resolve=>{let done=false;const finish=v=>{if(done){disposeWestWing(v);return}done=true;clearTimeout(timer);if(v&&!validateWestWing(v).ok){disposeWestWing(v);v=null}resolve(v)};const timer=setTimeout(()=>finish(null),timeoutMs);Promise.resolve().then(()=>loader.loadAsync(WEST_URL)).then(finish,()=>finish(null))})}
// Distant plaza view retains exact authored shell and sign, but does not render
// interior fine details that resolve only near the new room. Source meshes and
// all physics are untouched; one cached exterior-letter subset is shown far.
export function createWestWingLOD(root){
 const nearOnly=[],letter=root.getObjectByName('Library_raised_lettering');if(!letter?.isMesh)throw Error('Missing exact raised lettering');
 root.updateMatrixWorld(true);
 root.traverse(o=>{if(o.isMesh&&(o.parent.name.startsWith('Library_authored_lounge_chair_')||/^Library_batch_(bookgold|booknavy|bookred|bookteal|brass|teal)$/.test(o.name)))nearOnly.push(o)});
 if(nearOnly.length!==10)throw Error('Unexpected LOD role count');
 const g=letter.geometry,idx=g.index,kept=[];if(!idx)throw Error('Unexpected lettering topology');
 for(let i=0;i<idx.count;i+=3){const ids=[0,1,2].map(j=>idx.getX(i+j));if(ids.every(j=>new T.Vector3().fromBufferAttribute(g.attributes.position,j).applyMatrix4(letter.matrixWorld).z>=1.7))kept.push(...ids)}
 if(!kept.length||kept.length>=idx.count)throw Error('Missing far lettering subset');
 const lowGeo=new T.BufferGeometry();for(const [k,v] of Object.entries(g.attributes))lowGeo.setAttribute(k,v);
 lowGeo.setIndex(new T.BufferAttribute(new idx.array.constructor(kept),1));lowGeo.computeBoundingBox();lowGeo.computeBoundingSphere();
 const low=new T.Mesh(lowGeo,letter.material);low.name='WestWing_far_exterior_lettering';low.position.copy(letter.position);low.quaternion.copy(letter.quaternion);low.scale.copy(letter.scale);low.castShadow=false;low.receiveShadow=false;letter.parent.add(low);
 const nearTriangles=nearOnly.reduce((n,o)=>n+(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0)+idx.count/3;
 let near=true;
 const apply=next=>{if(next===near)return false;near=next;for(const o of nearOnly)o.visible=near;letter.visible=near;low.visible=!near;return true};
 low.visible=false;apply(false);
 return {update(player,camera){const d=Math.hypot(camera.x+24.7,camera.z-2);return apply(player.x<-15.3||d<(near?14:11));},get near(){return near},nearDetailTriangles:nearTriangles,farLetterTriangles:kept.length/3,nearOnlyDraws:nearOnly.length};
}
// Exact opaque façade structure omitted by the original glass-safe camera table.
export const WEST_CAMERA_EXTRA=Object.freeze([
 ...[-31.16,-29,-26.85,-22.55,-20.4,-18.24].map(x=>[x,3.79,1.93,.24,7.42,.14]),
 [-24.7,3.51,1.93,13.24,.24,.14],[-24.7,3.52,1.99,8.5,.57,.085],
 // Actual west mezzanine underside, stone faces 252–263, not a navigation floor.
 [-29.77,3.58,-4.7,2.76,.25,10.2],
 // East side physical glass/frame envelope, now approachable from outside.
 [-18.16,1.78,-.45,.22,3.35,4.84]
]);
export function westCameraProfile(p){return p.x<-18.05&&p.z<3.5?{dist:p.z>-.5?3.2:3.8,rise:p.z>-.5?1.26:1.44}:isWestAlley(p)&&p.x>=-18.05?{dist:3.0,rise:1.10,dense:true}:null}
export function mountWestWing(hospital,asset,scene,reflectionLayer,urban,spawnPlan=null){
 const valid=validateWestWing(asset);if(!valid.ok)return valid;const old=inspectWestRetirement(hospital),city=inspectWestUrbanRetirement(urban);if(!old.ok)return old;if(!city.ok)return city;
 const road=inspectWestDirectRetirement(hospital);if(!road.ok)return road;const plans=[];let lod=null,plaza=null;
 try{
  const rows=combineWestRetirement([...old.rows,...city.rows,...road.rows]);const refs=new Map();for(const root of [hospital,urban])root.traverse(o=>{if(o.isMesh)refs.set(o.geometry,(refs.get(o.geometry)||0)+1)});
  if(remainingWestIntrusions([hospital,urban],rows).length)throw Error('Retained legacy geometry intersects new walking volume');
  for(const r of rows){const g=r.mesh.geometry;if(refs.get(g)!==1)throw Error('Shared retirement geometry');plans.push({g,before:g.index,draw:{...g.drawRange},index:new T.BufferAttribute(new g.index.array.constructor(r.kept),1)})}
  if(!scene?.isObject3D||scene===asset.scene)throw Error('Invalid scene');lod=createWestWingLOD(asset.scene);plaza=makeDirectPlaza(asset.scene,hospital,!!spawnPlan?.ok);
  for(const {g,index} of plans){g.setIndex(index);g.setDrawRange(0,index.count)}
  asset.scene.name='West Wing project library';asset.scene.traverse(o=>{if(o.isMesh){
   // The matte library apron is outside the authored central wet court;
   // no duplicate planar reflection rendering or dynamic shadow sampling.
   // Preserve all original scene layers and the wing's authored PBR maps.
   o.receiveShadow=false;o.castShadow=false;if(Number.isInteger(reflectionLayer))o.layers.disable(reflectionLayer);
   for(const material of Array.isArray(o.material)?o.material:[o.material])if(material?.transparent){material.forceSinglePass=true;material.depthWrite=false}
  }});if(spawnPlan?.ok)spawnPlan.apply();plaza.edge.visible=false;plaza.guide.visible=false;for(const a of plaza.oldAprons)a.visible=false;asset.scene.add(plaza.group);scene.add(asset.scene);
  return{...valid,lod,art:asset.scene,roots:[asset.scene,hospital,urban],retired:3012,retiredUrban:1028,retiredRoad:10300,direct:true,spawnLane:!!spawnPlan?.ok,relocatedBike:spawnPlan?.bikeTriangles||0,relocatedPlanter:spawnPlan?.plantTriangles||0,slateMaterials:plaza.slateMaterials,physics:[...WEST_BOUNDARY,...WEST_ART.physics],camera:[...WEST_ART.camera,...WEST_CAMERA_EXTRA,WEST_ALLEY_END,WEST_HOSPITAL_FACE,...WEST_HOSPITAL_POSTS,...WEST_PERIMETER]};
 }catch(e){spawnPlan?.rollback?.();for(const {g,before,draw} of plans){g.setIndex(before);g.setDrawRange(draw.start,draw.count)}if(plaza){plaza.edge.visible=true;plaza.guide.visible=true;for(const a of plaza.oldAprons)a.visible=true;for(const m of plaza.slateMaterials)m.dispose();plaza.group.removeFromParent();plaza.group.traverse(o=>o.geometry?.dispose())}asset.scene?.removeFromParent();return{ok:false,reason:e.message}}
}
