import assert from 'node:assert/strict';
import {createStartupVisualQueue} from './startup-visual-queue.js';
import {settleMobileOptional} from './mobile-profile.js';
const tick=()=>new Promise(r=>setTimeout(r,0));
let starts=[],done=[],active=0,peak=0,releases=[];
const q=createStartupVisualQueue({limit:2,budgetMs:1000});
const work=id=>()=>{starts.push(id);active++;peak=Math.max(peak,active);return new Promise(r=>releases[id]=()=>{active--;done.push(id);r(id+1)})};
const jobs=[0,1,2,3].map(id=>q.enqueue(work(id)));q.seal();await tick();assert.deepEqual(starts,[]);let admission=false;q.admitted.then(()=>admission=true);
q.open();await tick();assert.deepEqual(starts,[0,1]);assert.equal(peak,2);assert.equal(admission,false);
releases[1]();await tick();assert.deepEqual(starts,[0,1,2]);assert.equal(admission,false);releases[0]();await tick();assert.deepEqual(starts,[0,1,2,3]);assert.equal(admission,true);
releases[2]();releases[3]();assert.deepEqual(await Promise.all(jobs),[1,2,3,4]);assert.equal(peak,2);assert.equal(q.active,0);
const expired=createStartupVisualQueue({limit:1,budgetMs:12});let lateDispose=[],resolve,started=0;
const first=expired.enqueue(()=>{started++;return new Promise(r=>resolve=r)},x=>lateDispose.push(x)),second=expired.enqueue(()=>{started++;return 2});expired.seal();expired.open();assert.equal(await first,null);assert.equal(await second,null);assert.equal(started,1);resolve(8);await tick();assert.deepEqual(lateDispose,[8]);assert.equal(expired.active,0);
// Actual prior grace helper cannot expire queued work before admission.
const barrier=createStartupVisualQueue({limit:1,budgetMs:1000});let releaseFirst,releaseSecond,finished=false;
const grace=Promise.all([Promise.resolve(),barrier.admitted]);
const one=settleMobileOptional(barrier.enqueue(()=>new Promise(r=>releaseFirst=r)),grace,()=>assert.fail('early visual lost'),5);
const two=settleMobileOptional(barrier.enqueue(()=>new Promise(r=>releaseSecond=r)),grace,()=>assert.fail('early queued visual lost'),5).then(v=>{finished=true;return v});
barrier.seal();barrier.open();await new Promise(r=>setTimeout(r,15));assert.equal(finished,false);assert.equal(typeof releaseSecond,'undefined');releaseFirst('first');await tick();assert.equal(typeof releaseSecond,'function');releaseSecond('second');assert.equal(await one,'first');assert.equal(await two,'second');
// Core failure opens lane rather than leaving the sealed queue deadlocked.
const failureGate=createStartupVisualQueue({budgetMs:1000});const available=failureGate.enqueue(()=>9);failureGate.seal();Promise.race([Promise.reject(Error('core failed'))]).then(()=>failureGate.open(),()=>failureGate.open());assert.equal(await available,9);
// Cancel before a scheduled factory microtask; no abandoned transfer starts.
const pre=createStartupVisualQueue({budgetMs:1000});let preStarts=0;const preJob=pre.enqueue(()=>{preStarts++;return 1});pre.open();pre.cancel();pre.seal();assert.equal(await preJob,null);await tick();assert.equal(preStarts,0);
// Controlled equal-share link, exact V12 asset bytes, same all-delivered
// policy for comparison. The simulation does not represent parser/GPU latency.
const essential=[['legacy-arrival',796796],['machine',1400436],['doctor',1567088],['hero',1516612],['directory',293172],['campus',8058192],['urban',732824]];
const optional=[['staff',1642316],['seating',515664],['trim',634644],['pair',2977612],['planter',1908604],['golden',1057452],['landscape',1619896]];
async function model(rate,useQueue){
 const active=new Map,ends={},starts={};let time=0,peakOptional=0,firstEssential=false,admittedAt=null;
 const queue=useQueue?createStartupVisualQueue({limit:2,budgetMs:1000}):null;
 const start=(id,bytes,kind)=>{starts[id]=time;return new Promise(resolve=>{active.set(id,{remaining:bytes,kind,resolve});peakOptional=Math.max(peakOptional,[...active.values()].filter(v=>v.kind==='optional').length)})};
 const ep=essential.map(([id,n])=>start(id,n,'essential'));
 const op=optional.map(([id,n])=>queue?queue.enqueue(()=>start(id,n,'optional')):start(id,n,'optional'));
 if(queue){queue.seal();queue.admitted.then(()=>admittedAt=time)}
 const flush=async()=>{for(let i=0;i<8;i++)await Promise.resolve()};await flush();
 for(let iterations=0;active.size||Object.keys(ends).length<14;iterations++){
  assert(iterations<80);assert(active.size>0);
  const step=Math.min(...[...active.values()].map(x=>x.remaining));time+=step*active.size*8/(rate*1e6);
  for(const [id,entry] of [...active]){entry.remaining-=step;if(entry.remaining<1e-7){active.delete(id);ends[id]=time;entry.resolve(id);if(entry.kind==='essential'&&!firstEssential){firstEssential=true;queue?.open()}}}
  await flush();
 }
 const result=await Promise.all([...ep,...op]);assert.equal(result.length,14);assert(result.every(x=>typeof x==='string'));
 const stage=Math.max(...['legacy-arrival','machine','doctor','hero'].map(k=>ends[k]));const core=Math.max(...['doctor','hero','directory','campus','urban'].map(k=>ends[k]));
 const grace=Math.max(core,admittedAt??0)+4.5;
 const missing=optional.filter(([id])=>ends[id]>grace||starts[id]>=60).map(([id])=>id);
 return {stage,core,total:time,peakOptional,missing};
}
for(const rate of [4,8,15]){const baseline=await model(rate,false),candidate=await model(rate,true);assert.equal(candidate.peakOptional,2);assert(candidate.stage<baseline.stage);assert(Math.abs(candidate.total-baseline.total)<.00001);assert.deepEqual(candidate.missing,[]);assert.deepEqual(baseline.missing,[]);console.log('Controlled transfer-only Mbps',rate,JSON.stringify({baseline,candidate}))}
console.log('Startup lazy admission, two slots, seal/grace barrier, deadline late disposal and same-byte visual completion PASS');
