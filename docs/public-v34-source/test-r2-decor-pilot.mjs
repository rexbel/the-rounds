import assert from 'node:assert/strict';
import fs from 'node:fs';
import {webcrypto,createHash} from 'node:crypto';
import {R2_DECOR,R2_DECOR_TIMEOUTS,r2DecorOptIn,fetchVerifiedR2Decor,fetchDecorBytes} from './r2-decor-pilot.js';
import {progressStartupLoader} from './startup-alternatives.js';
import {mobileUrl} from './mobile-profile.js';
import {RECEPTION_SEATING,validateReceptionSeating,loadReceptionSeating,prepareReceptionSeating} from './reception-seating.js';
import {ATRIUM_COFFER,validateAtriumCoffer,loadAtriumCoffer} from './atrium-coffer-ceiling.js';
import {loadGeometry} from './test-gltf-loader.mjs';
const scopes=['rounds.nextrex.health','the-rounds-portfolio.rexbelgarde.chatgpt.site'];
const publicDefault={protocol:'https:',hostname:scopes[0],port:'',search:''};
for(const hostname of scopes){const s={...publicDefault,hostname};assert(r2DecorOptIn(s));assert(r2DecorOptIn({...s,search:'?r2Decor=1'}));assert(r2DecorOptIn({...s,search:'?qa=1'}));assert(r2DecorOptIn({...s,port:'443'}));for(const patch of [{search:'?r2Decor=0'},{search:'?r2Decor='},{search:'?r2Decor=invalid'},{search:'?r2Decor=1&r2Decor=1'},{search:'?r2Decor=1&r2Decor=0'},{port:'8443'},{protocol:'http:'}])assert(!r2DecorOptIn({...s,...patch}))}
const qa={protocol:'http:',hostname:'127.0.0.1',port:'52998',search:'?r2Decor=1'};assert(r2DecorOptIn(qa));for(const patch of [{search:''},{hostname:'localhost'},{port:'52997'},{protocol:'https:'}])assert(!r2DecorOptIn({...qa,...patch}));for(const search of ['', '?r2Decor=1'])assert(!r2DecorOptIn({protocol:'https:',hostname:'unapproved.example',port:'',search}));assert(!r2DecorOptIn(null));
assert.deepEqual(R2_DECOR_TIMEOUTS,{ttfb:3000,stall:8000,total:20000});
const actual=Object.keys(R2_DECOR);assert.equal(actual.length,3);
function model(path,data,more={}){const row=R2_DECOR[path],r=new Response(data,{status:more.status||200,headers:{'Content-Type':'model/gltf-binary','Content-Length':String(row.bytes),...more.headers}});Object.defineProperties(r,{url:{value:more.url||row.url},redirected:{value:!!more.redirected}});return r}
const short={ttfb:30,stall:30,total:1000};
for(const path of actual){
 const row=R2_DECOR[path],body=fs.readFileSync('public'+path),tampered=Buffer.from(body);tampered[tampered.length-8]^=1;
 assert.equal(body.length,row.bytes);assert.equal(createHash('sha256').update(body).digest('hex'),row.sha);
 const room=await loadGeometry('public'+path),validator=path===ATRIUM_COFFER?validateAtriumCoffer:validateReceptionSeating,result=validator(room,{textures:false});assert(result.ok,result.reason);
 let progress=[],seen=[];const bytes=await fetchVerifiedR2Decor(path,{subtle:webcrypto.subtle,fetcher:async(u,o)=>{seen.push(u);assert.deepEqual(Object.fromEntries(Object.entries(o).filter(([k])=>k!=='signal')),{mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});return model(path,body)},onProgress:e=>progress.push(e.loaded)});assert(Buffer.from(bytes).equals(body));assert.deepEqual(seen,[row.url]);assert.equal(progress.at(-1),row.bytes);
 for(const [response,re] of [[()=>model(path,tampered),/integrity/],[()=>model(path,body.subarray(0,-1)),/header/],[()=>model(path,body,{url:'https://invalid.example/'}),/response/],[()=>model(path,body,{redirected:true}),/response/],[()=>model(path,body,{headers:{'Content-Type':'text/html'}}),/metadata/],[()=>model(path,body,{status:206}),/response/]])await assert.rejects(()=>fetchVerifiedR2Decor(path,{subtle:webcrypto.subtle,fetcher:response}),re);
 // Real deferred loader contract, both profile choices and existing original fallback.
 const mapped=path.includes('-mobile')?true:false,requested=path.includes('d4-reception')?RECEPTION_SEATING:ATRIUM_COFFER;
 for(const scenario of ['remote-default','explicit','local-optout','local-invalid','local-duplicate','404','hash','ttfb','stall','both-fail','cancel']){
  const local=scenario.startsWith('local-'),search=({'explicit':'?r2Decor=1','local-optout':'?r2Decor=0','local-invalid':'?r2Decor=','local-duplicate':'?r2Decor=1&r2Decor=0'})[scenario]||'';
  const enabled=r2DecorOptIn({...publicDefault,search});assert.equal(enabled,!local);
  const calls=[],controller=new AbortController();let aborted=false,active=false,parses=0;
  const loader=progressStartupLoader({parseAsync:async data=>{assert(Buffer.from(data).equals(body));parses++;return room}},{mapUrl:u=>mobileUrl(u,mapped),signal:controller.signal,fetchBytes:enabled?fetchDecorBytes:undefined,compressionOptions:{subtle:webcrypto.subtle,timeouts:short},absoluteMs:2000,fetcher:async(u,{signal,credentials})=>{
   assert(!active,'overlapping remote and local request');calls.push(u);
   if(u===row.url){
    assert.equal(credentials,'omit');
    if(scenario==='404'||scenario==='both-fail')return model(path,body,{status:404});
    if(scenario==='hash')return model(path,tampered);
    if(scenario==='ttfb'||scenario==='cancel'){active=true;return await new Promise((_,reject)=>{signal.addEventListener('abort',()=>{aborted=true;active=false;reject(signal.reason)},{once:true});if(scenario==='cancel')setTimeout(()=>controller.abort(Error('cancelled')),5)})}
    if(scenario==='stall'){active=true;const r=model(path,new ReadableStream({start(c){c.enqueue(body.subarray(0,32))},cancel(){aborted=true;active=false}}));return r}
    return model(path,body)
   }
   assert.equal(u,path);assert.equal(credentials,'same-origin');if(scenario==='both-fail')return new Response(null,{status:404});return new Response(body)
  }});
  const p=loader.loadAsync(requested);
  if(['both-fail','cancel'].includes(scenario)){await assert.rejects(p);assert.equal(parses,0)}else{assert.equal(await p,room);assert.equal(parses,1)}
  await p.drain;
  assert.deepEqual(calls,local?[path]:['remote-default','explicit','cancel'].includes(scenario)?[row.url]:[row.url,path]);if(['ttfb','stall','cancel'].includes(scenario))assert(aborted);assert(!active);
 }
 console.log('PASS exact donor and serial remote/local/cancel failure matrix',path,row.bytes,result.triangles);
}
await assert.rejects(fetchVerifiedR2Decor('/models/doctor.glb',{fetcher:()=>assert.fail('unlisted path fetched')}));
let requests=0;const pre=new AbortController();pre.abort();await assert.rejects(fetchDecorBytes(actual[0],{signal:pre.signal,fetcher:()=>requests++}));assert.equal(requests,0);
const main=fs.readFileSync('main.js','utf8');assert(main.includes('startupLoader=progressStartupLoader(new GLTFLoader(),{...transport,signal:startupSignal});deferredFinishLoader=progressStartupLoader(new GLTFLoader(),{...transport,fetchBytes:r2DecorOptIn()?fetchDecorBytes:undefined})'));assert(main.includes('profileLoader(new GLTFLoader(),mobile,{r2Pilot:r2B1OptIn()})'));assert(main.includes('job.startupTransport?deferredFinishLoader:floorLoader'));assert(main.includes('postBeginJobs.push({startupTransport:true,load:loader=>loadReceptionSeating'));assert(main.includes('postBeginJobs.push({startupTransport:true,load:loader=>loadAtriumCoffer'));assert(main.includes('const cofferPromise=Promise.resolve(null)'));
console.log('PASS public default and explicit opt-out scope, no startup/room transport changes, exact local fallback, unchanged B1 gate, actual source geometry validators');
