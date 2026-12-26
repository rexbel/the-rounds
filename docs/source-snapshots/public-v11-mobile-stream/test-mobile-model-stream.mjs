import assert from 'node:assert/strict';
import fs from 'node:fs';
import {assembleMobileModel,MOBILE_MODEL_LIMIT} from './mobile-model-stream.js';
import {profileLoader} from './mobile-profile.js';
const payload=Uint8Array.from({length:19},(_,i)=>(i*37+9)%256);
const bytes=[payload.subarray(0,5),payload.subarray(5,13),payload.subarray(13)];
function response(parts,headers={},options={}){
 const state={read:0,release:0,cancel:0};
 const reader={async read(){const i=state.read++;if(options.failAt===i)throw Error('reader failed');if(i>=parts.length)return {done:true};return{done:false,value:parts[i]}},cancel(){state.cancel++;if(options.cancelFails)return Promise.reject(Error('cancel error'));return Promise.resolve()},releaseLock(){state.release++}};
 return {headers:new Headers(headers),body:{getReader:()=>reader},state};
}
async function check(headers,expectedAlloc,expectedTotals,parts=bytes){
 const r=response(parts,headers),controller=new AbortController(),progress=[],alloc=[];
 const result=await assembleMobileModel(r,{controller,onProgress:e=>progress.push(e),allocate:n=>{alloc.push(n);return new Uint8Array(n)}});
 assert.deepEqual(new Uint8Array(result),payload);
 assert.deepEqual(alloc,expectedAlloc);
 assert.deepEqual(progress.map(e=>e.total),expectedTotals);
 assert(progress.every((p,i)=>!i||progress[i-1].loaded<=p.loaded));
 assert(progress.every(p=>p.lengthComputable===(p.total>0)));
 assert.equal(r.state.release,1);assert.equal(r.state.cancel,0);
 return progress;
}
// Exact identity lengths: one destination allocation, including explicit identity.
await check({'Content-Length':'19'},[19],[19,19,19]);
await check({'Content-Length':'19','Content-Encoding':'identity'},[19],[19,19,19]);
// Missing / malformed / nonpositive / too-large declarations fall back safely.
for(const h of [{},{'Content-Length':'0'},{'Content-Length':'-19'},{'Content-Length':'1e3'},{'Content-Length':'19,19'},{'Content-Length':String(MOBILE_MODEL_LIMIT+1)},{'Content-Length':'19.0'},{'Content-Length':'9007199254740993'}])await check(h,[19],[0,0,0]);
// Fetch may transparently decode compression; declared transfer bytes cannot be a total.
for(const e of ['gzip','br','deflate','identity, gzip'])await check({'Content-Length':'7','Content-Encoding':e},[19],[0,0,0]);
// Smaller / larger declarations preserve exact payload, correct progress on mismatch.
await check({'Content-Length':'7'},[7,19],[7,0,0]);
await check({'Content-Length':'3'},[3,19],[0,0,0]);
await check({'Content-Length':'30'},[30,19],[30,30,30,0]);
// Zero-length chunks do not change bytes or fake completion.
await check({'Content-Length':'19'},[19],[19,19,19,19],[bytes[0],new Uint8Array(0),bytes[1],bytes[2]]);
for(const [parts,limit,pattern] of [
 [[new Uint8Array(17),new Uint8Array(16)],32,/budget/],
 [[new Uint8Array(33)],32,/budget/],
 [[{byteLength:2}],32,/Malformed/]
]){
 const r=response(parts,{'Content-Length':'30'}),controller=new AbortController();
 await assert.rejects(()=>assembleMobileModel(r,{controller,limit}),pattern);
 assert.equal(r.state.release,1);assert.equal(r.state.cancel,1);
}
const readFault=response(bytes,{}, {failAt:1,cancelFails:true});
await assert.rejects(()=>assembleMobileModel(readFault,{controller:new AbortController()}),/reader failed/);assert.equal(readFault.state.release,1);assert.equal(readFault.state.cancel,1);
const shortAbort=response(bytes,{'Content-Length':'30'}),shortController=new AbortController();await assert.rejects(()=>assembleMobileModel(shortAbort,{controller:shortController,onProgress:e=>{if(!e.lengthComputable)shortController.abort()}}),/abort/i);assert.equal(shortAbort.state.release,1);assert.equal(shortAbort.state.cancel,1);
const progressFault=response(bytes,{'Content-Length':'19'});
await assert.rejects(()=>assembleMobileModel(progressFault,{controller:new AbortController(),onProgress:()=>{throw Error('progress failed')}}),/progress failed/);assert.equal(progressFault.state.release,1);assert.equal(progressFault.state.cancel,1);
const allocFault=response(bytes,{'Content-Length':'19'});
await assert.rejects(()=>assembleMobileModel(allocFault,{controller:new AbortController(),allocate:()=>{throw Error('allocation failed')}}),/allocation failed/);assert.equal(allocFault.state.release,1);assert.equal(allocFault.state.cancel,1);
const preAborted=response(bytes,{'Content-Length':'19'}),pre=new AbortController();pre.abort();await assert.rejects(()=>assembleMobileModel(preAborted,{controller:pre}),/abort/i);assert.equal(preAborted.state.read,0);
// Abort while a read is pending. A real fetch reader is cancelled to settle it.
let pendingRead,release=0,cancel=0;const controller=new AbortController(),r={headers:new Headers({'Content-Length':'19'}),body:{getReader:()=>({read:()=>new Promise(r=>pendingRead=r),cancel(){cancel++;pendingRead?.({done:true})},releaseLock(){release++}})}};
const read=assembleMobileModel(r,{controller});controller.abort();await assert.rejects(()=>read,/abort/i);assert.equal(release,1);assert.equal(cancel,1);
// Profile integration: parse only after successful exact assembly; no fallback calls.
let parsed=0,fetched=0;
const base={loadAsync:async u=>'desktop:'+u,parseAsync:async (d,p)=>{parsed++;assert.deepEqual(new Uint8Array(d),payload);return{size:d.byteLength,path:p}}};
const desktop=profileLoader({...base},false);assert.equal(await desktop.loadAsync('/models/metric-basement.glb'),'desktop:/models/metric-basement.glb');
const mobile=profileLoader({...base},true,{fetcher:async(u,{credentials})=>{fetched++;assert.equal(u,'/models/metric-basement-mobile.glb');assert.equal(credentials,'same-origin');return{...response(bytes,{'Content-Length':'19'}),ok:true, status:200}}});
assert.equal((await mobile.loadAsync('/models/metric-basement.glb',()=>{})).size,19);assert.equal(fetched,1);assert.equal(parsed,1);
// 404 before stream access; aborted deadline during real stream no parse.
const missing=profileLoader({...base},true,{fetcher:async()=>({ok:false,status:404,get body(){throw Error('unexpected read')}})});
await assert.rejects(()=>missing.loadAsync('/models/metric-basement.glb',()=>{}),/404/);assert.equal(parsed,1);
let slowReader;
const delayed=profileLoader({...base},true,{deadline:()=>8,fetcher:async()=>({ok:true,headers:new Headers({'Content-Length':'19'}),body:{getReader:()=>({read:()=>new Promise(r=>slowReader=r),cancel:()=>slowReader?.({done:true}),releaseLock(){}})}})});
await assert.rejects(()=>delayed.loadAsync('/models/metric-basement.glb',()=>{}),/abort/i);assert.equal(parsed,1);
// A malformed GLB is still rejected by the existing parser, not mounted.
const parseFault=profileLoader({...base,parseAsync:async()=>{throw Error('GLB parse rejected')}},true,{fetcher:async()=>({...response(bytes,{'Content-Length':'19'}),ok:true})});
await assert.rejects(()=>parseFault.loadAsync('/models/metric-basement.glb',()=>{}),/GLB parse rejected/);
// Successful real selected GLBs (ambient Node secure read; no network).
const assetRoot=new URL('./public/models/',import.meta.url);
for(const [name,expected] of [['metric-basement-mobile.glb',15831844],['rooftop-bridge-mobile-private.glb',17047536]]){
 const path=new URL(name,assetRoot);if(!fs.existsSync(path))continue;
 const asset=fs.readFileSync(path);assert.equal(asset.length,expected);const parts=[];for(let offset=0;offset<asset.length;offset+=65536)parts.push(asset.subarray(offset,offset+65536));const r=response(parts,{'Content-Length':String(expected)}),alloc=[];
 const out=await assembleMobileModel(r,{controller:new AbortController(),allocate:n=>{alloc.push(n);return new Uint8Array(n)}});
 assert.equal(Buffer.compare(Buffer.from(out),asset),0);assert.deepEqual(alloc,[expected]);console.log('Actual GLB bytes and one destination allocation PASS',name,expected);
}
console.log('Mobile stream exact identity/unknown/encoded/mismatch/oversize/fault/abort/404/parse-once PASS');
