import assert from 'node:assert/strict';import fs from 'node:fs';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {loadGeometry} from './test-gltf-loader.mjs';
import {loadBasement,validateBasement,BASEMENT_URL,BASEMENT_MESHOPT_URL} from './basement-level.js';
import {loadRooftop,validateRooftop,ROOFTOP_URL,ROOFTOP_MOBILE_URL,ROOFTOP_MESHOPT_URL} from './rooftop-level.js';
import {createCinematicFloorLease} from './cinematic-floor-scenes.js';
import {profileLoader,mobileNetworkDeadline} from './mobile-profile.js';
const B1='/models/metric-basement-mobile.glb';
const parse=p=>{const b=fs.readFileSync('public'+p),n=b.readUInt32LE(12);return{j:JSON.parse(b.subarray(20,20+n)),d:b.subarray(n+28)}};
await MeshoptDecoder.ready;
for(const [base,comp,n,compressed] of [[B1,BASEMENT_MESHOPT_URL,186,140],[ROOFTOP_MOBILE_URL,ROOFTOP_MESHOPT_URL,719,676]]){
 const a=parse(base),b=parse(comp);assert.equal(a.j.bufferViews.length,n);assert.equal(b.j.bufferViews.length,n);
 for(const k of Object.keys(a.j).filter(k=>!['buffers','bufferViews','extensionsUsed','extensionsRequired'].includes(k)))assert.deepEqual(b.j[k],a.j[k],k);
 let count=0;for(let i=0;i<n;i++){const av=a.j.bufferViews[i],bv=b.j.bufferViews[i],src=a.d.subarray(av.byteOffset||0,(av.byteOffset||0)+av.byteLength),e=bv.extensions?.EXT_meshopt_compression;let out;if(e){count++;assert.equal(e.filter,'NONE');out=Buffer.alloc(av.byteLength);MeshoptDecoder.decodeGltfBuffer(out,e.count,e.byteStride,b.d.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter)}else out=b.d.subarray(bv.byteOffset||0,(bv.byteOffset||0)+bv.byteLength);assert(src.equals(out),'view '+i)}assert.equal(count,compressed);
}
const fixtures={'metric-lab':await loadGeometry('public'+BASEMENT_MESHOPT_URL),'rooftop-ideas':await loadGeometry('public'+ROOFTOP_MESHOPT_URL)};
assert.equal(validateBasement(fixtures['metric-lab']).triangles,343208);assert.equal(validateRooftop(fixtures['rooftop-ideas']).triangles,380141);
assert.equal(mobileNetworkDeadline(BASEMENT_MESHOPT_URL),115000);assert.equal(mobileNetworkDeadline(ROOFTOP_MESHOPT_URL),115000);
function harness({mobile=true,fail=[],noDecoder=false,decoderThrows=false,hold=false,id='rooftop-ideas'}={}){
 const seen=[];let installs=0,started;const ready=new Promise(r=>started=r);
 const underlying={setMeshoptDecoder(d){assert.equal(this,underlying);assert(d.supported);installs++;if(decoderThrows)throw Error('decoder')},async loadAsync(url){seen.push(url);if(fail.includes(url))throw Error('HTTP');return fixtures[id]},async parseAsync(){return fixtures[id]}};
 if(noDecoder)delete underlying.setMeshoptDecoder;
 const loader=profileLoader(underlying,mobile,{fetcher:async(url,{signal})=>{
  seen.push(url);if(fail.includes(url))return new Response(null,{status:404});
  if(hold){started();return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}))}
  return new Response(new Uint8Array([0,1,2,3]),{headers:{'content-length':'4'}})
 }});
 return{seen,installs:()=>installs,loader,ready}
}
for(const [id,primary,fallback,desktop,load] of [['metric-lab',BASEMENT_MESHOPT_URL,B1,BASEMENT_URL,loadBasement],['rooftop-ideas',ROOFTOP_MESHOPT_URL,ROOFTOP_URL,ROOFTOP_URL,loadRooftop]]){
 for(const cinematic of [false,true]){
  for(const [opts,expected] of [[{},[primary]],[{fail:[primary]},[primary,fallback]],[{noDecoder:true},[fallback]],[{decoderThrows:true},[fallback]],[{mobile:false},[desktop]]]){
   const h=harness({...opts,id}),mobile=opts.mobile!==false;
   if(cinematic){const lease=createCinematicFloorLease({loader:h.loader,mobile,timeoutMs:1000,dispose:()=>{}});const p=lease.acquire(id);assert.equal(lease.acquire(id),p);assert((await p).isScene);lease.release()}
   else assert.equal(await load(h.loader,1000,{mobile}),fixtures[id]);
   assert.deepEqual(h.seen,expected);assert(!h.seen.includes(ROOFTOP_MOBILE_URL));
  }
 }
 const h=harness({hold:true,id}),c=new AbortController(),pending=load(h.loader,1000,{mobile:true,signal:c.signal});await h.ready;c.abort();assert.equal(await pending,null);assert.deepEqual(h.seen,[primary]);
 const held=harness({hold:true,id}),lease=createCinematicFloorLease({loader:held.loader,mobile:true,timeoutMs:50});const timed=lease.acquire(id);await held.ready;assert.equal(await timed,null);await new Promise(r=>setImmediate(r));assert.deepEqual(held.seen,[primary]);assert.equal(lease.state,'error');
 const late=await loadGeometry('public'+primary);let disposed=0,finish;late.scene.traverse(o=>{if(o.geometry)o.geometry.addEventListener('dispose',()=>disposed++)});
 const delayed={setMeshoptDecoder(){},loadAsync(){return new Promise(r=>finish=r)}};
 assert.equal(await load(delayed,15,{mobile:true}),null);finish(late);await new Promise(r=>setTimeout(r,10));assert(disposed>0,'late parse disposed');
}
console.log('PASS public B1/roof default physical + cinematic: 905 exact reconstructed views and 723349 triangles; same-origin model selection, decoder/failure fallback, no pruned URL, no duplicate eager fetch, cancel/timeout/late disposal.');
