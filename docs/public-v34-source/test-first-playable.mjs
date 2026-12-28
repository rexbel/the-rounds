import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createFirstPlayableGate,canStartBackground} from './first-playable.js';
let n=0;const g=createFirstPlayableGate(()=>n);
assert(!g.playable&&!g.pending);n=1200;g.ready();n=1800;assert(g.begin());assert(!g.begin());assert(g.pending&&!g.playable);assert(g.consumePaintBarrier());assert(!g.consumePaintBarrier());assert(!g.present());n=1850;g.submit();n=2000;g.submitted();assert(!g.playable);n=2020;assert(g.present());assert(g.playable&&!g.pending);assert(!g.present());n=2200;g.guide();assert.deepEqual(g.snapshot(),{readyAt:1200,clickAt:1800,submitAt:1850,submittedAt:2000,presentedAt:2020,guideAt:2200,failed:false,clickToPresentedMs:220,readyToPresentedMs:820});
const failed=createFirstPlayableGate(()=>n);failed.ready();failed.begin();failed.submit();failed.submitted();failed.fail();assert(!failed.present()&&!failed.pending&&!failed.playable);
const base={playable:true,elapsed:1200,hidden:false,floor:false,roomLoading:false,modal:false,active:false,idleFor:350,waited:400};
assert(canStartBackground(base));for(const p of [{playable:false},{elapsed:1199},{hidden:true},{floor:true},{roomLoading:true},{modal:true},{active:true},{idleFor:349}])assert(!canStartBackground({...base,...p}));
assert(canStartBackground({...base,active:true,waited:4000}));assert(!canStartBackground({...base,roomLoading:true,active:true,waited:10000}));
const source=fs.readFileSync('main.js','utf8');assert(source.includes('firstPlayable.submitted();if(beforePresent)requestAnimationFrame'));assert(source.includes('if(!firstPlayable.present())return'));assert(source.includes('mobileBackgroundController?.abort();pauseShift'));assert(source.includes('signal:controller.signal'));assert(source.includes('postBeginJobs.splice(0)'));for(const key of ['loadEntranceWindowTrim','loadPlanterOak','loadTardis'])assert(source.includes('postBeginJobs.push({load:loader=>'+key));assert(source.includes('if(mobileAssets){postBeginJobs.push'));
console.log('PASS actual first-frame gate timing, failure, one presented frame, bounded idle and room-priority background admission, mobile source integration');

assert(source.includes('FIRST_FRAME_TIMEOUT=20000'));
assert(source.includes('if(mobileBeginTransition||liftTrip.active||modal'));
assert(source.includes("$('#loading').inert=mobileBeginTransition||modal"));
assert(source.includes('firstPlayable.fail();mobileBeginTransition=false;clearTimeout(beginWatchdog)'));
assert(source.includes('pendingEntryGuide=id;return'));
assert(source.includes('pendingEntryGuide=null;if(planned)'));
const guardedPagehide=s=>s.includes("window.addEventListener('pagehide',()=>{pauseBeginDeadline();startupAlternativesController?.abort();mobileBackgroundController?.abort()");assert(guardedPagehide(source));assert(!guardedPagehide(source.replace('pauseBeginDeadline();startupAlternativesController?.abort();mobileBackgroundController?.abort()','pauseBeginDeadline();mobileBackgroundController?.abort()')));assert(!guardedPagehide(source.replace('pauseBeginDeadline();startupAlternativesController?.abort();mobileBackgroundController?.abort()','pauseBeginDeadline();startupAlternativesController?.abort()')));;
assert(source.includes('timer=setTimeout(()=>r(false),8000)'));
assert(source.includes('attempt<3&&await waitMobileBackground()'));
assert(source.includes('backgroundLaneStopped=true;controller.abort()'));
console.log('PASS transition keyboard/pointer/fallback ownership, bounded visible watchdog and stale optional drain/attempt source guards');

// Exercise actual source orchestration, not a duplicated selector. A floor
// request aborts the current optional transfer before acquire; ground chapters
// and hidden suspended chapters must not cancel work unnecessarily.
const selectSource=source.match(/^function selectCinemaScene\(\).*$/m)?.[0];assert(selectSource);
const orchestrator=new Function(`
 let cinematic={state:{index:0},suspend(){}},cinemaChapters=[{}, {floor:'metric-lab',name:'B1'},{floor:'rooftop-ideas',name:'Roof'}],cinemaToken=0,cinemaScene=null,cinemaManualPart=0,cinemaShot=-1,entryDirty=false,cinemaRoom='ready';
 const scene={campus:true},document={hidden:false},events=[],pending=[];
 let mobileBackgroundController=new AbortController();mobileBackgroundController.signal.addEventListener('abort',()=>events.push('abort'),{once:true});
 const cinemaLease={release(){events.push('release')},acquire(id){events.push('acquire:'+id);if(!mobileBackgroundController.signal.aborted)throw Error('Critical floor acquired before optional abort');return new Promise(r=>pending.push(r))}};
 const showCinemaChapter=()=>events.push('show'),textIfChanged=()=>{},$=()=>({});
 ${selectSource}
 return {set(i,hidden=false){cinematic.state.index=i;document.hidden=hidden;selectCinemaScene()},end(){cinematic=null;cinemaToken++},events,pending,room:()=>cinemaRoom,scene:()=>cinemaScene};
`)();
orchestrator.set(0);assert.deepEqual(orchestrator.events,['release']);assert.equal(orchestrator.scene().campus,true);
orchestrator.set(1,true);assert.deepEqual(orchestrator.events,['release','release']);assert.equal(orchestrator.room(),'suspended');
orchestrator.set(1);assert.deepEqual(orchestrator.events.slice(-3),['release','abort','acquire:metric-lab']);
orchestrator.set(2);assert.deepEqual(orchestrator.events.slice(-2),['release','acquire:rooftop-ideas']);
orchestrator.pending[0]({stale:true});await Promise.resolve();assert.equal(orchestrator.scene(),null,'stale cinema result must not mount after rapid skip');
orchestrator.pending[1]({roof:true});await Promise.resolve();assert(orchestrator.scene().roof);
orchestrator.set(1);orchestrator.end();orchestrator.pending[2]({late:true});await Promise.resolve();assert.equal(orchestrator.scene(),null,'cancelled tour must reject late floor mount');
assert.equal(orchestrator.events.filter(e=>e==='abort').length,1,'same controller abort only once');
const waitSource=source.slice(source.indexOf('async function waitMobileBackground(){'),source.indexOf('async function runMobileBackground('));assert(waitSource.includes('||!!cinematic'));
const waitGate=new Function('canStartBackground','blockKind',`
 let now=5000,delays=0,ready=true,entry={playing:true},backgroundLaneStopped=false,backgroundIdleSince=1000,document={hidden:false},basementState={active:false},deferredFloors=new Map([['b1',{state:blockKind==='room'?'loading':'idle'}]]),modal=false,mapFlow={active:false},cinematic=blockKind==='cinema'?{state:{paused:true}}:null;
 const performance={now:()=>now},mobileBackgroundActive=()=>false,firstPlayable={playable:true,snapshot:()=>({presentedAt:0})};
 const bgDelay=async ms=>{now+=ms;delays++;if(delays===3){cinematic=null;deferredFloors.get('b1').state='idle'}if(delays>5)throw Error('never resumed')};
 ${waitSource}
 return waitMobileBackground().then(ok=>({ok,delays}));
`);
assert.deepEqual(await waitGate(canStartBackground,'cinema'),{ok:true,delays:3},'paused/active cinematic must block background until exit');
assert.deepEqual(await waitGate(canStartBackground,'room'),{ok:true,delays:3},'physical room loading preserves priority');
assert.deepEqual(await waitGate(canStartBackground,'none'),{ok:true,delays:0},'normal idle/resume unchanged');
console.log('PASS actual cinematic floor preemption, ordinary/hidden chapter no abort, rapid stale skip and cancel, paused cinematic and physical room gating, background resumes after exit');
