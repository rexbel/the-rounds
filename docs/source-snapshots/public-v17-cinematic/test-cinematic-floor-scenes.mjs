import assert from 'node:assert/strict';
import {Scene,Group,Mesh,BoxGeometry,MeshBasicMaterial} from 'three';
import {createCinematicFloorLease} from './cinematic-floor-scenes.js';

let jobs=[],disposed=[],calls=[],active=0,maxActive=0,lateProgress=0;
const environment={shared:true};
const load=(id)=>(_loader,_timeout,opts)=>new Promise(resolve=>{
 active++;maxActive=Math.max(maxActive,active);
 jobs.push({id,opts,finish(asset){active--;resolve(asset)}});
});
const asset=()=>({scene:new Group()});
const build=(id)=>(a,...args)=>{
 calls.push({id,args,a});const scene=new Scene();scene.add(a.scene);return {scene};
};
const lease=createCinematicFloorLease({loader:{},environment,mobile:true,loadBasement:load('metric-lab'),loadRooftop:load('rooftop-ideas'),makeBasementScene:build('metric-lab'),makeRooftopScene:build('rooftop-ideas'),dispose:a=>disposed.push(a)});
const flush=()=>new Promise(resolve=>setImmediate(resolve));
assert.equal(lease.state,'idle');
assert.equal(await lease.acquire('invalid'),null);
const b1=lease.acquire('metric-lab',{onProgress:()=>lateProgress++});
assert.equal(lease.acquire('metric-lab'),b1);await flush();
assert.equal(jobs.length,1);jobs[0].opts.onProgress({loaded:1});assert.equal(lateProgress,1);
const r=lease.acquire('rooftop-ideas');assert.equal(jobs[0].opts.signal.aborted,true);
jobs[0].opts.onProgress({loaded:2});assert.equal(lateProgress,1);
await flush();assert.equal(jobs.length,1);
const stale=asset();jobs[0].finish(stale);assert.equal(await b1,null);await flush();
assert.deepEqual(disposed,[stale]);assert.equal(jobs.length,2);assert.equal(jobs[1].opts.mobile,true);
const roof=asset();jobs[1].finish(roof);const scene=await r;
assert.ok(scene.isScene);assert.equal(lease.scene,scene);assert.equal(lease.state,'ready');
assert.equal(calls.length,1);assert.deepEqual(calls[0].args,[environment]);assert.equal(await lease.acquire('rooftop-ideas'),scene);
lease.release();assert.equal(roof.scene.parent,null);assert.equal(lease.scene,null);assert.equal(lease.state,'idle');assert.deepEqual(disposed,[stale,roof]);
lease.release();assert.equal(disposed.length,2);
const fail=lease.acquire('metric-lab');await flush();jobs[2].finish(null);assert.equal(await fail,null);assert.equal(lease.state,'error');
const retry=lease.acquire('metric-lab');await flush();const lab=asset();jobs[3].finish(lab);assert.ok((await retry).isScene);assert.deepEqual(calls[1].args,[null,environment]);lease.release();
assert.equal(disposed.filter(a=>a===lab).length,1);assert.equal(maxActive,1);
const invalid=asset();const bad=createCinematicFloorLease({loadBasement:async()=>invalid,makeBasementScene:()=>null,dispose:a=>disposed.push(a)});
assert.equal(await bad.acquire('metric-lab'),null);assert.equal(bad.state,'error');assert.equal(disposed.at(-1),invalid);
const thrown=asset();const reject=createCinematicFloorLease({loadBasement:async()=>thrown,makeBasementScene:()=>{throw Error('bad geometry')},dispose:a=>disposed.push(a)});
assert.equal(await reject.acquire('metric-lab'),null);assert.equal(disposed.at(-1),thrown);
let observedAbort=false;const deadline=createCinematicFloorLease({timeoutMs:5,loadBasement:(_l,_t,{signal})=>new Promise(resolve=>signal.addEventListener('abort',()=>{observedAbort=true;resolve(null)},{once:true}))});
assert.equal(await deadline.acquire('metric-lab'),null);assert.equal(observedAbort,true);assert.equal(deadline.state,'error');
// Exercise the real V15 loader/validator path, including a late decoded asset.
let actualRequest,actualPath,actualSignal,lateDisposals=0;
const wrong={scene:new Group()};const geom=new BoxGeometry();geom.addEventListener('dispose',()=>lateDisposals++);
wrong.scene.add(new Mesh(geom,new MeshBasicMaterial()));
const actual=createCinematicFloorLease({loader:{loadAsync(path,_progress,{signal}){actualPath=path;actualSignal=signal;return new Promise(resolve=>actualRequest=resolve)}},timeoutMs:10});
assert.equal(await actual.acquire('metric-lab'),null);
assert.equal(actualPath,'/models/metric-basement.glb');assert.equal(actualSignal.aborted,true);
actualRequest(wrong);await flush();assert.equal(lateDisposals,1);assert.equal(actual.scene,null);
// Regression: source loadBasement races a deadline while raw decode is pending.
// Skip/exit/reopen must not start a second underlying decode even across leases.
let rawCalls=[],rawActive=0,rawPeak=0;
const shared={loadAsync(path,_progress,{signal}){rawActive++;rawPeak=Math.max(rawPeak,rawActive);return new Promise(resolve=>rawCalls.push({path,signal,finish(a){rawActive--;resolve(a)}}))}};
const aLease=createCinematicFloorLease({loader:shared,timeoutMs:25});
const held=aLease.acquire('metric-lab');await flush();assert.equal(rawCalls.length,1);
aLease.release();assert.equal(await held,null);assert.equal(rawCalls[0].signal.aborted,true);
const fresh=createCinematicFloorLease({loader:shared,timeoutMs:25});
assert.equal(await fresh.acquire('rooftop-ideas'),null);assert.equal(fresh.state,'error');assert.equal(rawCalls.length,1);
rawCalls[0].finish({scene:new Group()});await flush();
const final=fresh.acquire('rooftop-ideas');await flush();assert.equal(rawCalls.length,2);
rawCalls[1].finish(null);assert.equal(await final,null);assert.equal(rawPeak,1);
console.log('Cinematic floor leases: dedup, serialized supersession, progress, disposal, independent room scenes, failure/retry and deadline PASS');
