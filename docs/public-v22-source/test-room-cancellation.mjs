import assert from 'node:assert/strict';
import {profileLoader} from './mobile-profile.js';
import {LazyFloor} from './lazy-floor.js';
import {loadBasement,BASEMENT_MESHOPT_URL} from './basement-level.js';
import {loadRooftop,ROOFTOP_MESHOPT_URL} from './rooftop-level.js';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const until=async test=>{for(let i=0;i<500;i++){if(test())return;await delay(1)}throw Error('test timed out')};
const bytes=Uint8Array.of(1,2,3);
function response(tracker,hold=false){
 let pending,i=0;return{ok:true,headers:new Headers({'Content-Length':'3'}),body:{getReader:()=>({read:async()=>{if(!i++)return{done:false,value:bytes};if(!hold)return{done:true};return new Promise(r=>pending=r)},cancel(){tracker.readerCancel++;pending?.({done:true})},releaseLock(){tracker.release++}})}}
}
const base=()=>({loadAsync:async()=>{throw Error('unexpected legacy')},parseAsync:async()=>({})});
let tracker={fetch:0,readerCancel:0,release:0,abort:0,parse:0,mount:0,dispose:0},signal1;
const mobile=profileLoader({...base(),parseAsync:async data=>{tracker.parse++;assert.deepEqual(new Uint8Array(data),bytes);return {}}},true,{fetcher:async(u,{signal})=>{tracker.fetch++;signal.addEventListener('abort',()=>tracker.abort++);if(tracker.fetch===1)signal1=signal;return response(tracker,tracker.fetch===1)}});
const f=new LazyFloor(),ops={prepare:signal=>mobile.loadAsync('/models/metric-basement.glb',()=>{},{signal}),mount:()=>{tracker.mount++;return true},dispose:()=>tracker.dispose++};
const first=f.request(ops);await until(()=>tracker.fetch===1);await delay(2);f.cancel();assert.equal(f.state,'idle');assert(signal1.aborted);const retry=f.request(ops);assert.equal(f.request(ops),retry);assert.equal(await first,false);assert.equal(await retry,true);assert.equal(f.state,'ready');assert.equal(tracker.fetch,2);assert.equal(tracker.readerCancel,1);assert.equal(tracker.release,2);assert.equal(tracker.abort,1);assert.equal(tracker.parse,1);assert.equal(tracker.mount,1);assert.equal(tracker.dispose,0);
// Once parsing is underway it cannot be aborted; queued retry must wait,
// stale result is disposed exactly once and never mounts.
let beginParse,finishParse,prepared=0,parsed=0,mounted=0,disposed=0;
const pendingParse=new Promise(r=>beginParse=r);
const g=new LazyFloor(),q={prepare:signal=>{prepared++;return prepared===1?new Promise(r=>{finishParse=r;beginParse()}):Promise.resolve({})},mount:()=>{mounted++;return true},dispose:()=>disposed++};
const a=g.request(q);await pendingParse;g.cancel();const b=g.request(q);await delay(5);assert.equal(prepared,1);finishParse({});assert.equal(await a,false);assert.equal(await b,true);assert.equal(prepared,2);assert.equal(mounted,1);assert.equal(disposed,1);
// Cancellation before request start or while queued never calls prepare.
const h=new LazyFloor();let calls=0;const immediate=h.request({prepare:()=>{calls++;return{}},mount:()=>true,dispose(){}});h.cancel();assert.equal(await immediate,false);assert.equal(calls,0);
// Actual room wrappers forward signal to transport; rooftop must not try
// desktop fallback after cancellation and late progress must be ignored.
for(const [label,run,expected] of [
 ['B1',(loader,signal,onProgress)=>loadBasement(loader,1000,{mobile:true,signal,onProgress}),BASEMENT_MESHOPT_URL],
 ['roof',(loader,signal,onProgress)=>loadRooftop(loader,1000,{mobile:true,signal,onProgress}),ROOFTOP_MESHOPT_URL]
]){
 const t={fetch:0,readerCancel:0,release:0,abort:0,parse:0};let progress=[];
 const loader=profileLoader({...base(),setMeshoptDecoder(){},parseAsync:async()=>{t.parse++;return {}}},true,{fetcher:async(u,{signal})=>{t.fetch++;assert.equal(u,expected);signal.addEventListener('abort',()=>t.abort++);return response(t,true)}});
 const c=new AbortController(),result=run(loader,c.signal,e=>progress.push(e.loaded));await until(()=>progress.length===1);c.abort();assert.equal(await result,null);assert.deepEqual(progress,[3]);assert.equal(t.fetch,1);assert.equal(t.parse,0);assert.equal(t.abort,1);assert.equal(t.readerCancel,1);assert.equal(t.release,1);
 console.log(label,'actual wrapper sends signal and aborts transport, no fallback/parse PASS');
}
// A pre-aborted request does not fetch; desktop retains loader identity.
let called=0;const p=profileLoader(base(),true,{fetcher:async()=>{called++;throw Error('unreachable')}});const c=new AbortController();c.abort();await assert.rejects(()=>p.loadAsync('/models/metric-basement.glb',()=>{},{signal:c.signal}),/abort/i);assert.equal(called,0);
const desktop=base();assert.equal(profileLoader(desktop,false),desktop);
console.log('Room generation cancellation, real stream abort, queued retry, actual wrappers, stale parse disposal and desktop identity PASS');
