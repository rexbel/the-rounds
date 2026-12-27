// Original resident-library refinements. All added geometry is architectural
// finish applied to the already-certified wing, not collision or route art.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {enhanceSurface} from './lookdev.js';
const roles={
 walnut:[2400,'4cd9374d','Walnut furniture and shelving'],
 brass:[72,'7479e773','Satin brass'],screen:[72,'21bdad73','Static media poster'],
 sign:[48,'e810c7b1','Clinical teal signage'],floor:[24,'880df45f','Warm terrazzo'],
 plaster:[72,'e988ecf3','Warm plaster'],stone:[672,'35c6c0fd','Stone reveals'],
 dark:[1896,'970370fb','Powder coated metal'],teal:[408,'c83f733f','Hospital teal'],
 light:[408,'8c363ebf','Practical warm fixture'],
 bookgold:[3912,'5507b9c3','Book spine parchment'],booknavy:[3840,'d214a865','Book spine slate'],
 bookred:[3720,'35846ff3','Book spine terracotta'],bookteal:[4224,'72144e65','Book spine muted teal']
};
const fnv=(h,x)=>Math.imul(h^x,16777619)>>>0;
export function libraryRoleSignature(o){
 const g=o.geometry,v=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(o.matrixWorld);let h=2166136261;
 for(let i=0;i<g.attributes.position.count;i++){
  v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(o.matrixWorld);for(const q of v.toArray())h=fnv(h,Math.round(q*100000));
  v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(nm);for(const q of v.toArray())h=fnv(h,Math.round(q*100000));
 }
 for(const q of g.index.array)h=fnv(h,q);return h.toString(16).padStart(8,'0');
}
export const LIBRARY_HEADER_LIFT=.75;
// Select the full rear header board and the exact corresponding extruded
// lettering faces. Other project/exterior labels retain their original vertices.
const HEADER_SOURCE=Object.freeze([
 ['Library_batch_sign','Library · Clinical teal signage',48,'e810c7b1',12,24,'36339a49'],
 ['Library_raised_lettering','Library · Raised warm lettering',13120,'3f41cc1b',1612,1956,'6c5c819d']
]);
export function planLibraryHeaderLift(wing){
 const rows=[];
 try{
  wing.updateMatrixWorld(true);
  for(const [name,material,count,signature,faces,vertices,faceHash] of HEADER_SOURCE){
   const o=wing.getObjectByName(name),g=o?.geometry,p=g?.attributes.position;
   if(!o?.isMesh||o.parent?.name!=='Project_Library_Wing'||o.material?.name!==material||!p||p.count!==count||libraryRoleSignature(o)!==signature)throw Error('Header source mismatch '+name);
   const wp=id=>new T.Vector3().fromBufferAttribute(p,id).applyMatrix4(o.matrixWorld),selected=new Set(),other=new Set();
   let n=0,h=2166136261;
   for(let i=0;i<g.index.count;i+=3){
    const ids=[0,1,2].map(k=>g.index.getX(i+k)),points=ids.map(wp),match=points.map(v=>v.z< -9.54&&v.y>4.30&&v.y<5.05);
    if(match.some(Boolean)){
     if(!match.every(Boolean))throw Error('Mixed header face');
     n++;
     ids.forEach((id,k)=>{selected.add(id);h=fnv(h,id);for(const q of points[k].toArray())h=fnv(h,Math.round(q*100000));});
    }else ids.forEach(id=>other.add(id));
   }
   if(n!==faces||selected.size!==vertices||h.toString(16).padStart(8,'0')!==faceHash||[...selected].some(id=>other.has(id)))throw Error('Header subset mismatch '+name);
   const clone=g.clone(),out=clone.attributes.position,inv=o.matrixWorld.clone().invert();
   for(const id of selected){
    const v=wp(id);v.y+=LIBRARY_HEADER_LIFT;
    if(v.y<5.10||v.y>5.74)throw Error('Header outside upper-wall clearance');
    v.applyMatrix4(inv);out.setXYZ(id,v.x,v.y,v.z);
   }
   out.needsUpdate=true;clone.computeBoundingBox();clone.computeBoundingSphere();
   rows.push({o,g:clone,before:g,m:o.material,old:o.material,vertices:selected,faces:n});
  }
  return rows;
 }catch(e){rows.forEach(r=>r.g.dispose());throw e;}
}
const box=(x,y,z,w,h,d)=>({x,y,z,w,h,d});
const range=(a,b,s)=>Array.from({length:Math.floor((b-a)/s)+1},(_,i)=>a+i*s);
export function libraryTrimLayout(){
 const walnut=[],brass=[],dark=[];
 // Real rear plaster face z=-9.715. Three groups of acoustic timber
 // fins rise above (never over) the existing media wall header.
 for(const c of [-28.9,-24.7,-20.5])for(const x of range(c-1.58,c+1.59,.205))
  {walnut.push(box(x,4.57,-9.692,.062,.81,.054));walnut.push(box(x,6.49,-9.692,.062,1.30,.054));}
 // Thin beaded edges of the existing walnut media bays and recessed
 // monitor surrounds; no screen/lettering triangles covered.
 for(const c of [-28.9,-24.7,-20.5]){
  for(const x of [c-1.68,c+1.68]){
   dark.push(box(x,1.88,-9.53,.13,1.78,.13));
   brass.push(box(x,1.88,-9.457,.018,1.78,.014));
  }
  for(const y of [1.045,2.715]){
   dark.push(box(c,y,-9.53,3.38,.115,.13));
   brass.push(box(c,y,-9.457,3.38,.018,.014));
  }
  for(const x of [c-1.79,c+1.79]) brass.push(box(x,1.88,-9.655,.022,3.37,.024));
  brass.push(box(c,3.57,-9.655,3.60,.022,.024));
 }
 // Rear header edges, above or below the sign's lettering face.
 for(const y of [4.342,4.998])brass.push(box(-24.7,y+LIBRARY_HEADER_LIFT,-9.56,9.78,.024,.038));
 // Existing shelves: warm brass binding edge, inside shelf footprint;
 // no change to reachable cabinet or furniture extent.
 for(const center of [0,-2.1,-4.2,-6.3,-8.4])for(const y of [.22,.70,1.18,1.66,2.14,2.62,3.87,4.35,4.83,5.31,5.79,6.27])
  brass.push(box(-30.425,y,center,.012,.012,1.91));
 return {walnut,brass,dark};
}
function addBoxes(geometry,boxes,colourGain){
 const copies=[geometry.clone()];
 for(const b of boxes){
  const g=new T.BoxGeometry(b.w,b.h,b.d);g.deleteAttribute('uv');g.clearGroups();g.translate(b.x,b.y,b.z);
  if(colourGain){const a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3)a.set(colourGain,i);g.setAttribute('color',new T.BufferAttribute(a,3));}
  copies.push(g);
 }
 const merged=mergeGeometries(copies,false);copies.forEach(g=>g.dispose());if(!merged)throw Error('Trim merge failed');merged.computeBoundingSphere();merged.computeBoundingBox();return merged;
}
function bookFinish(o){
 const g=o.geometry.clone(),p=g.attributes.position,n=g.attributes.normal,old=g.attributes.color;
 if(!old||p.count%24)throw Error('Book source vertex colour/box identity');
 const color=new Float32Array(p.count*3),uv=new Float32Array(p.count*2);
 for(let first=0;first<p.count;first+=24){
  let ymin=Infinity,ymax=-Infinity;for(let i=first;i<first+24;i++){ymin=Math.min(ymin,p.getY(i));ymax=Math.max(ymax,p.getY(i));}
  const hash=fnv(2166136261,Math.round(p.getX(first)*1000)^Math.round(p.getZ(first)*1000)^Math.round(ymin*1000)),gain=.85+(hash%97)/96*.38;
  for(let i=first;i<first+24;i++){
   color[i*3]=old.getX(i)*gain;color[i*3+1]=old.getY(i)*gain;color[i*3+2]=old.getZ(i)*gain;
   uv[i*2]=(p.getY(i)-ymin)/Math.max(.001,ymax-ymin);
   // True visible east-facing spine; top plane is pale paper edging.
   uv[i*2+1]=n.getX(i)>.95&&ymax-ymin>.13?1:n.getY(i)>.95?2:0;
  }
 }
 g.setAttribute('color',new T.BufferAttribute(color,3));g.setAttribute('librarySpine',new T.BufferAttribute(uv,2));
 const m=o.material.clone();m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 librarySpine; varying vec2 libraryBook;').replace('#include <begin_vertex>','#include <begin_vertex>\nlibraryBook=librarySpine;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 libraryBook;').replace('#include <color_fragment>',`#include <color_fragment>
  float aa=max(.006,fwidth(libraryBook.x));float lines=(1.-smoothstep(.014,.014+aa,abs(libraryBook.x-.20)))+(1.-smoothstep(.012,.012+aa,abs(libraryBook.x-.79)));
  float foil=clamp(lines,0.,1.)*(1.-smoothstep(.035,.095,aa))*step(.8,libraryBook.y)*(1.-step(1.5,libraryBook.y));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.34,.15),.68*foil);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.39,.27),.55*step(1.5,libraryBook.y));`);
 };m.customProgramCacheKey=()=> 'library-spine-finish-v1';m.needsUpdate=true;return {g,m};
}
export function applyLibraryImmersion(wing,environment=null){
 if(!wing?.isObject3D)return{ok:false,reason:'Missing wing'};
 if(wing.userData.libraryImmersion)return{ok:true,already:true};
 const prepared=[],materials=[],replaced=[];
 try{
  wing.updateMatrixWorld(true);const meshes={},refs=new Map();wing.traverse(o=>{if(o.isMesh)refs.set(o.geometry,(refs.get(o.geometry)||0)+1)});
  for(const [key,[count,signature,mat]] of Object.entries(roles)){
   const o=wing.getObjectByName('Library_batch_'+key),g=o?.geometry,m=o?.material;
   if(!o?.isMesh||o.parent?.name!=='Project_Library_Wing'||m?.name!=='Library · '+mat||!m.isMeshStandardMaterial||g.attributes.position.count!==count||g.attributes.normal.count!==count||!g.index||refs.get(g)!==1||libraryRoleSignature(o)!==signature||!o.matrixWorld.equals(new T.Matrix4()))throw Error('Library role mismatch: '+key);
   meshes[key]=o;
  }
  if(!wing.userData.warmStudyApplied)throw Error('Required original Warm Study finish unavailable');
  const header=planLibraryHeaderLift(wing);for(const r of header){prepared.push(r.g);replaced.push(r);}
  const trim=libraryTrimLayout();
  for(const key of ['walnut','brass','dark','floor','plaster','screen','teal']){
   const o=meshes[key],m=o.material.clone();let g=o.geometry;
   if(trim[key]){g=addBoxes(g,trim[key],g.attributes.color?[1.22,1.12,1]:null);prepared.push(g);}
   if(key==='walnut'||key==='plaster'||key==='floor'||key==='brass'||key==='dark')enhanceSurface(m,environment);
   if(key==='walnut')m.roughness=.48;
   if(key==='floor'){m.color.setRGB(.69,.57,.42);m.roughness=.38;m.envMapIntensity=.55;
    const prior=m.onBeforeCompile;m.onBeforeCompile=s=>{prior(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
     float pool=exp(-dot((roundsWorld.xz-vec2(-24.7,-5.5))*vec2(.145,.14),(roundsWorld.xz-vec2(-24.7,-5.5))*vec2(.145,.14)));
     float floorTop=step(.9,absNormal.y)*step(.077,roundsWorld.y);
     irradiance+=vec3(.65,.42,.23)*pool*floorTop;`);};m.customProgramCacheKey=()=> 'library-satin-terrazzo-v1';}
   if(key==='plaster')m.color.setRGB(.68,.535,.37);
   if(key==='screen'){m.roughness=.31;m.metalness=.02;m.color.setRGB(.021,.110,.118);m.emissive.setRGB(.003,.025,.025);m.emissiveIntensity=.65;}
   if(key==='teal'){m.roughness=.73;m.color.setRGB(.010,.12,.113);}
   if(key==='brass'){m.metalness=.58;m.roughness=.34;}
   materials.push(m);replaced.push({o,g,m,before:o.geometry,old:o.material});
  }
  for(const key of Object.keys(roles).filter(k=>k.startsWith('book'))){const o=meshes[key],{g,m}=bookFinish(o);prepared.push(g);materials.push(m);replaced.push({o,g,m,before:o.geometry,old:o.material});}
  for(const r of replaced){r.o.geometry=r.g;r.o.material=r.m;}
  wing.userData.libraryImmersion=true;
  return {ok:true,headerLift:LIBRARY_HEADER_LIFT,headerFaces:header.reduce((n,r)=>n+r.faces,0),triangles:Object.values(trim).flat().length*12,draws:0,bytes:prepared.reduce((n,g)=>n+Object.values(g.attributes).reduce((b,a)=>b+a.array.byteLength,0)+g.index.array.byteLength,0)};
 }catch(e){for(const r of replaced){r.o.geometry=r.before;r.o.material=r.old;}prepared.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());return{ok:false,reason:e.message};}
}
