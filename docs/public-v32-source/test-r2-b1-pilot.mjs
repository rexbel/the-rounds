import assert from 'node:assert/strict';import fs from 'node:fs';import {webcrypto} from 'node:crypto';
import {R2_B1_PATH,R2_B1_URL,R2_B1_SIZE,r2B1OptIn,fetchVerifiedR2B1} from './r2-b1-pilot.js';
import {profileLoader} from './mobile-profile.js';
import {loadBasement,validateBasement,BASEMENT_URL} from './basement-level.js';
import {createCinematicFloorLease} from './cinematic-floor-scenes.js';
import {loadGeometry} from './test-gltf-loader.mjs';
const source=fs.readFileSync('public'+R2_B1_PATH),original=fs.readFileSync('public/models/metric-basement-mobile.glb');
assert.equal(source.length,R2_B1_SIZE);
function model(data=source,{status=200,url=R2_B1_URL,redirected=false,headers={}}={}){
 const r=new Response(data,{status,headers:{'Content-Type':'model/gltf-binary','Content-Length':String(data.length),...headers}});
 Object.defineProperties(r,{url:{value:url},redirected:{value:redirected}});
 return r
}
const scope={protocol:'http:',hostname:'127.0.0.1',port:'52998',search:'?r2B1=1'};
assert(r2B1OptIn(scope));for(const hostname of ['rounds.nextrex.health','the-rounds-portfolio.rexbelgarde.chatgpt.site']){const loc={protocol:'https:',hostname,port:'',search:'?r2B1=1'};assert(r2B1OptIn(loc));for(const alt of [{search:''},{search:'?r2B1=0'},{search:'?r2B1=1&r2B1=1'},{port:'1234'},{protocol:'http:'}])assert(!r2B1OptIn({...loc,...alt}))}assert(!r2B1OptIn({protocol:'https:',hostname:'unapproved.example',port:'',search:'?r2B1=1'}));for(const alt of [{protocol:'https:'},{hostname:'localhost'},{hostname:'rounds.nextrex.health'},{port:'52999'},{search:''}])assert(!r2B1OptIn({...scope,...alt}));
const args=[];let progress=[];
const verified=await fetchVerifiedR2B1({subtle:webcrypto.subtle,fetcher:async(u,o)=>{args.push([u,o]);return model()},onProgress:e=>progress.push(e.loaded)});
assert(Buffer.from(verified).equals(source));assert.equal(args[0][0],R2_B1_URL);assert.deepEqual(Object.fromEntries(Object.entries(args[0][1]).filter(([k])=>k!=='signal')),{mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});assert.equal(progress.at(-1),source.length);
const tamper=Buffer.from(source);tamper[tamper.length-8]^=1;
for(const [r,pattern] of [[()=>model(tamper),/integrity/],[()=>model(source.subarray(0,-1)),/metadata|header/],[()=>model(source,{url:'https://invalid.example/'}),/response/],[()=>model(source,{redirected:true}),/response/],[()=>model(source,{headers:{'Content-Type':'text/html'} }),/metadata/],[()=>model(source,{status:206}),/response/],[()=>model(source,{status:404}),/response/]]){
 await assert.rejects(()=>fetchVerifiedR2B1({subtle:webcrypto.subtle,fetcher:async()=>r()}),pattern);
}
await assert.rejects(()=>fetchVerifiedR2B1({subtle:null,fetcher:async()=>{throw Error('must not call')}}),/integrity unavailable/);
const timeouts={ttfb:15,stall:15,total:1000};
await assert.rejects(()=>fetchVerifiedR2B1({subtle:webcrypto.subtle,timeouts,fetcher:()=>new Promise(()=>{})}),/response timeout/);
let cancelled=0;
const stalled=()=>{const r=new Response(new ReadableStream({start(c){c.enqueue(new Uint8Array(10))},cancel(){cancelled++}}),{headers:{'Content-Type':'model/gltf-binary','Content-Length':String(R2_B1_SIZE)}});Object.defineProperty(r,'url',{value:R2_B1_URL});return r};
await assert.rejects(()=>fetchVerifiedR2B1({subtle:webcrypto.subtle,timeouts,fetcher:async()=>stalled()}),/progress stalled/);assert.equal(cancelled,1);
const pre=new AbortController();pre.abort();let calls=0;
await assert.rejects(()=>fetchVerifiedR2B1({signal:pre.signal,subtle:webcrypto.subtle,fetcher:async()=>{calls++;return model()}}));assert.equal(calls,0);
const c=new AbortController();const pending=fetchVerifiedR2B1({signal:c.signal,subtle:webcrypto.subtle,fetcher:()=>new Promise(()=>{})});setTimeout(()=>c.abort(Error('user cancel')),5);await assert.rejects(()=>pending,/user cancel/);
const room=await loadGeometry('public'+R2_B1_PATH);assert.equal(validateBasement(room).triangles,343208);
function harness({pilot=true,remote='ok',parseFailure=false,mobile=true}={}){
 let log=[],parses=0,active=0,peak=0;let controller=new AbortController();const loader=profileLoader({setMeshoptDecoder(){},async loadAsync(url){log.push(url);return room},async parseAsync(data){parses++;if(parseFailure&&parses===1)throw Error('parse fail');assert(Buffer.from(data).equals(source)||Buffer.from(data).equals(original));return room}},mobile,{
 r2Pilot:pilot,
 pilotFetch:o=>fetchVerifiedR2B1({...o,subtle:webcrypto.subtle,timeouts:{ttfb:15,stall:15,total:1000}}),
 fetcher:async(url,{signal})=>{log.push(url);active++;peak=Math.max(peak,active);try{if(url===R2_B1_URL){
  if(remote==='404')return model(source,{status:404});if(remote==='tamper')return model(tamper);
  if(remote==='timeout')return await new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}));
  if(remote==='abort'){controller.abort(Error('cancelled'));signal.throwIfAborted()}
  return model();
 }return new Response(url===R2_B1_PATH?source:original,{headers:{'Content-Length':String(url===R2_B1_PATH?source.length:original.length)}})}finally{active--}}
 });
 return{loader,log,controller,parses:()=>parses,peak:()=>peak}
}
for(const [opts,expected] of [[{},[R2_B1_URL]],[{remote:'404'},[R2_B1_URL,R2_B1_PATH]],[{remote:'tamper'},[R2_B1_URL,R2_B1_PATH]],[{remote:'timeout'},[R2_B1_URL,R2_B1_PATH]],[{parseFailure:true},[R2_B1_URL,R2_B1_PATH]],[{pilot:false},[R2_B1_PATH]],[{mobile:false},[BASEMENT_URL]]]){
 const h=harness(opts);assert.deepEqual(h.log,[],'no startup remote dependency');const result=await loadBasement(h.loader,2000,{mobile:opts.mobile!==false,signal:h.controller.signal,onProgress:()=>{}});
 assert.equal(result,room);assert.deepEqual(h.log,expected);assert(h.peak()<=1);
}
let h=harness({remote:'abort'});assert.equal(await loadBasement(h.loader,2000,{mobile:true,signal:h.controller.signal}),null);assert.deepEqual(h.log,[R2_B1_URL]);
h=harness();const lease=createCinematicFloorLease({loader:h.loader,mobile:true,timeoutMs:2000,dispose:()=>{}});const req=lease.acquire('metric-lab');assert.equal(req,lease.acquire('metric-lab'));assert((await req).isScene);assert.deepEqual(h.log,[R2_B1_URL]);lease.release();
console.log('PASS exact GLB/hash, fixed production/loopback opt-in, strict fetch, response, tamper, TTFB/stall/abort, no duplicate, identical local fallback, real physical/cinematic validators');
