import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createShiftRelay} from './shift-relay.js';
const source=fs.readFileSync(new URL('./main.js',import.meta.url),'utf8');
// Execute the actual production event adapter, not a reimplemented parallel path.
function extract(name,next){const a=source.indexOf('function '+name+'('),b=source.indexOf('function '+next+'(',a);assert(a>=0&&b>a);return source.slice(a,b)}
const delivery=extract('deliverShift','shiftGuide'),interact=extract('interact','clearInput'),openProject=extract('openProject','guideProject');
const relay=createShiftRelay(),visits=[],opened=[],events=[];
const api=Function('shiftRelay','visits','opened','events',`
 let context=null,modal=false,ready=true,playing=true,allowed=true,projectDestination=null,mobileBeginTransition=false;
 const entry={get playing(){return playing}},liftTrip={active:false},basementState={active:false},deferredFloors=new Map([['metric-lab',{}],['rooftop-ideas',{}]]);
 const projectMarkers=new Map(['crowd-dx','molt','landingpad'].map(id=>[id,true]));
 const projectById=id=>projectMarkers.has(id)?{id,name:id}:null,populateProject=id=>projectMarkers.has(id),projectProgress={visit:(id,physical)=>{if(physical)visits.push(id)}};
 const interactionContext=()=>context,shiftWorld=()=>allowed,refreshObjective=()=>events.push('objective'),syncProjects=()=>{},syncShiftUI=()=>{},toast=t=>events.push(t),soundCue=()=>events.push('cue');
 const openPanel=(sel)=>opened.push(sel),$=()=>null,clearInput=()=>{},velocity={set(){}},currentLevel=()=>({id:'metric-lab'}),collection={collect:()=>false},syncDiscoveries=()=>{},findDiscovery=()=>({name:'doctor'}),beginLift=()=>events.push('lift'),useFloorElevator=()=>events.push('elevator'),openMap=()=>events.push('map'),shiftReception=()=>false,checkIn=()=>events.push('check-in'),openCase=()=>events.push('case'),transition=()=>{},pos={z:3},stage=2;let shiftPickup=null;
 ${delivery}\n${openProject}\n${interact}
 return {interact,openProject,set(o){if('context'in o)context=o.context;if('modal'in o)modal=o.modal;if('ready'in o)ready=o.ready;if('playing'in o)playing=o.playing;if('allowed'in o)allowed=o.allowed;if('floor'in o)basementState.active=o.floor;if('beginPending'in o)mobileBeginTransition=o.beginPending}}
`)(relay,visits,opened,events);
assert(relay.accept(relay.issuePickup(true),true));
api.openProject('crowd-dx',null,false);assert.equal(relay.snapshot().received,0);assert.equal(visits.length,0);
api.set({context:{kind:'project',id:'crowd-dx'},beginPending:true});api.interact();assert.equal(relay.snapshot().received,0);assert.equal(visits.length,0);api.set({beginPending:false});
api.set({context:{kind:'project',id:'crowd-dx'},modal:true});api.interact();assert.equal(relay.snapshot().received,0);
api.set({modal:false,allowed:false});api.interact();assert.equal(relay.snapshot().received,0);
api.set({allowed:true,context:{kind:'project',id:'molt'}});api.interact();assert.equal(relay.snapshot().received,0);
api.set({context:{kind:'project',id:'metric-lab'}});api.interact();assert(events.includes('elevator'));assert.equal(relay.snapshot().received,0);
api.set({context:{kind:'project',id:'crowd-dx',pending:true}});api.interact();assert.equal(relay.snapshot().received,0);
api.set({context:{kind:'project',id:'crowd-dx'}});let n=opened.length;api.interact();assert.equal(relay.snapshot().received,1);assert.equal(opened.length,n,'dispatch is not an exhibit modal');assert.equal(visits.at(-1),'crowd-dx');assert(events.some(x=>x.startsWith('Dispatch delivered')));
api.interact();assert.equal(relay.snapshot().received,1);assert.equal(opened.length,n+1,'second interaction opens regular exhibit');
api.set({context:{kind:'project',id:'molt'}});api.interact();assert.equal(relay.snapshot().received,2);
api.set({context:{kind:'project',id:'landingpad'}});api.interact();assert.equal(relay.snapshot().status,'complete');assert(events.some(x=>x.includes('3 of 3')));
assert(!extract('guideProject','reset').includes('deliverShift('));assert(!extract('openProject','guideProject').includes('shiftRelay.deliver'));
assert(!extract('startCinematic','endCinematic').includes('shiftRelay.deliver'));assert(extract('reset','guide').includes('shiftRelay.reset()'));
console.log('Actual Phase1 event adapter PASS: no direct/blocked/guide/cinematic rewards, explicit physical delivery, normal second E, ordered stops and reset hook');

// Dedicated HUD eligibility is actual source and does not require an active relay or the campus floor.
const journalVisible=extract('journalHUDVisible','shiftSnapshot');
const journalOpen=extract('showShiftPassport','activeObjective');
const journal=Function(`
let ready=true,entry={phase:'playing',playing:true},document={hidden:false},liftTrip={active:false},cinematic=null,modal=false,mapFlow={phase:'closed',active:false},settings={hidden:true},opened=0,shown=0;
const $=()=>settings,openMap=()=>{opened++;mapFlow.active=true;mapFlow.phase='open'},syncShiftUI=()=>{},shiftUI={openPassport:()=>shown++};
${journalVisible}
${journalOpen}
return {visible:journalHUDVisible,open:showShiftPassport,counts:()=>[opened,shown],set(o){if('ready'in o)ready=o.ready;if('playing'in o)entry.playing=o.playing;if('phase'in o)entry.phase=o.phase;if('hidden'in o)document.hidden=o.hidden;if('lift'in o)liftTrip.active=o.lift;if('cinematic'in o)cinematic=o.cinematic;if('modal'in o)modal=o.modal;if('map'in o){mapFlow.phase=o.map;mapFlow.active=o.map==='open'}if('settings'in o)settings.hidden=!o.settings}};
`)();
assert(journal.visible());const hud={id:'shift-journal-hud'};
for(const [bad,good] of [[{ready:false},{ready:true}],[{playing:false},{playing:true}],[{phase:'fallback'},{phase:'playing'}],[{hidden:true},{hidden:false}],[{lift:true},{lift:false}],[{cinematic:{}},{cinematic:null}],[{modal:true},{modal:false}],[{map:'open'},{map:'closed'}],[{map:'suspended'},{map:'closed'}],[{settings:true},{settings:false}]]){
 journal.set(bad);assert(!journal.visible(),JSON.stringify(bad));journal.open(hud);assert.deepEqual(journal.counts(),[0,0]);journal.set(good);assert(journal.visible(),JSON.stringify(good));
}
journal.open(hud);assert.deepEqual(journal.counts(),[1,1]);assert(!journal.visible());
assert(extract('shiftSnapshot','syncShiftUI').includes('journalEntryVisible:journalHUDVisible()'));
assert(extract('syncDirectoryVisibility','openPanel').includes('syncShiftUI(true)'));
assert(extract('closePopovers','openMap').indexOf('syncDirectoryVisibility()')<extract('closePopovers','openMap').indexOf('canFocus(target)'));
assert(extract('togglePopover','updateCase').includes('syncShiftUI(true)'));
console.log('PASS actual standalone HUD visibility/one-tap map path, 10 blocked/stale activation states, synchronous map/settings focus restore');

// Use the actual collection authority and actual production snapshot, never reveal names from undiscovered slots.
import {DoctorCollection,DISCOVERIES} from './doctor-discoveries.js';
const doctors=new DoctorCollection();
const reader=Function('collection','DISCOVERIES',`
const shiftRelay={snapshot:()=>({status:'idle'})},shiftWorld=()=>false,entry={playing:true,phase:'playing'},ready=true,basementState={active:false},document={hidden:false},liftTrip={active:false},cinematic=null,modal=false,mapFlow={active:false},$=()=>({hidden:true}),challengeSnapshot=()=>[],PROJECTS=[],METRIC_LAB={id:'B1'},ROOFTOP_IDEAS={id:'roof'},projectProgress={isVisited:()=>false},projectMarkers=new Map(),deferredFloors=new Map(),RELAY_STOPS=[],baseCampusMounted=true,guided=[],shiftPickup=null,activePanel=null,CHALLENGE_IDS=[],stage=0,journalHUDVisible=()=>true;
${extract('shiftSnapshot','syncShiftUI')}
return ()=>shiftSnapshot().passport.doctors
`)(doctors,DISCOVERIES);
const check=(n)=>{const rows=reader();assert.equal(rows.length,4);assert.equal(new Set(rows.map(x=>x.id)).size,4);assert.equal(rows.filter(x=>x.found===true).length,n);assert(rows.every(x=>x.found?typeof x.name==='string'&&x.name.length>0:x.name===null));return rows};
check(0);const [one,...remaining]=DISCOVERIES;
doctors.set('unrecognized','ready',{});assert(!doctors.collect('unrecognized',{kind:'doctor-discovery',id:'unrecognized'}));check(0);
for(const state of ['idle','loading','error','unavailable','ready']){doctors.set(one.id,state);assert(!doctors.collect(one.id,{kind:'doctor-discovery',id:one.id}));check(0)}
doctors.set(one.id,'ready',{});
for(const kind of ['hint','project','direct','tour'])assert(!doctors.collect(one.id,{kind,id:one.id}));
assert(!doctors.collect(one.id,{kind:'doctor-discovery',id:remaining[0].id}));check(0);
assert(doctors.collect(one.id,{kind:'doctor-discovery',id:one.id}));check(1);
assert(!doctors.collect(one.id,{kind:'doctor-discovery',id:one.id}));check(1);
doctors.set(one.id,'error');check(1); // prior genuinely earned receipt retained
for(const d of remaining){doctors.set(d.id,'ready',{});assert(doctors.collect(d.id,{kind:'doctor-discovery',id:d.id}));check(doctors.found.size)}
check(4);doctors.reset();check(0);
assert(extract('reset','guide').includes('collection.reset()'));
console.log('PASS actual collection authority -> journal snapshot, exact four identities, unknown/absent/unavailable/duplicate/nonphysical rejection, no undiscovered names, reset');
