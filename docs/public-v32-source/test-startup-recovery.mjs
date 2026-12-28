import assert from 'node:assert/strict';
import fs from 'node:fs';
import {progressStartupLoader,selectDesktopHospital} from './startup-alternatives.js';
import {STARTUP_GZIP} from './startup-gzip.js';
import {mobileUrl} from './mobile-profile.js';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const path='/models/hospital-completed-campus.glb';
for(const compact of [false,true]){
 const original=mobileUrl(path,compact),gzip=STARTUP_GZIP[original].url,raw=fs.readFileSync('public'+original),zip=fs.readFileSync('public'+gzip);
 for(const scenario of ['healthy','recover','both-stall','absolute','cancel','pre-abort']){
  const requests=[],stopped=[],active=new Set(),parent=new AbortController(),parsed=[];
  const loader=progressStartupLoader({parseAsync:async data=>{parsed.push(Buffer.from(data));return {scene:{}}}},{mapUrl:u=>mobileUrl(u,compact),signal:parent.signal,idleMs:30,absoluteMs:scenario==='absolute'?50:400,fetcher:async(url,{signal})=>{
   assert.equal(active.size,0,'previous stalled transport must abort before fallback');requests.push(url);
   const stall=(url===gzip&&scenario!=='healthy')||(url===original&&['both-stall','absolute'].includes(scenario));
   if(!stall)return new Response(url===gzip?zip:raw);
   active.add(url);let delivered=false;
   signal.addEventListener('abort',()=>{stopped.push(url);active.delete(url)},{once:true});
   if(scenario==='cancel')setTimeout(()=>parent.abort(),8);
   return new Response(new ReadableStream({pull(c){if(!delivered){delivered=true;c.enqueue(new Uint8Array(32768))}},cancel(){active.delete(url)}}))
  }});
  if(scenario==='pre-abort')parent.abort();
  const pending=loader.loadAsync(path);
  if(['healthy','recover'].includes(scenario)){assert(await pending);assert.equal(parsed.length,1);assert(parsed[0].equals(raw))}
  else {await assert.rejects(pending);assert.equal(parsed.length,0)}
  await pending.drain;
  assert.deepEqual(requests,scenario==='pre-abort'?[]:['cancel','healthy'].includes(scenario)?[gzip]:[gzip,original]);assert.equal(active.size,0);
  if(scenario==='recover')assert.deepEqual(stopped,[gzip]);
  console.log(compact?'compact':'desktop',scenario,'PASS');
 }
}
// Actual desktop selector: compressed and exact original stall; only then
// select the old legacy hospital. No repeated raw attempt.
const raw=fs.readFileSync('public'+path),gzip=STARTUP_GZIP[path].url,seen=[],aborted=[];
const loader=progressStartupLoader({parseAsync:async()=>({scene:{}})},{idleMs:30,absoluteMs:200,fetcher:async(url,{signal})=>{
 seen.push(url);if(url==='/models/hospital.glb')return new Response(new Uint8Array([1]));
 signal.addEventListener('abort',()=>aborted.push(url),{once:true});return new Response(new ReadableStream({start(c){c.enqueue(new Uint8Array(32768))}}))
}});
const fallback=await selectDesktopHospital({loader,url:path,validate:()=>assert.fail('invalid data parsed'),dispose:()=>{},preferredMs:200,fallbackMs:200});assert(fallback.asset);assert.equal(fallback.markers,null);assert.deepEqual(seen,[gzip,path,'/models/hospital.glb']);assert.deepEqual(aborted,[gzip,path]);
const main=fs.readFileSync('main.js','utf8');assert(main.includes("campusOptional=null;missingVisuals++;return startupLoader.loadAsync('/models/hospital.glb')"));assert(main.includes('if(result.markers)projectMarkers=result.markers;else missingVisuals++'));assert(main.includes("missingVisuals?'Campus ready · some details unavailable.'"));
console.log('PASS sequential gzip idle recovery, raw stall legacy, absolute deadline and cancellation, true degraded status with exact restored model bytes');
