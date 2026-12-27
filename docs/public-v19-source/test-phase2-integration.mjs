import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newHandoff,handoffStep,handoffReceipt,handoffReviewAllowed,HANDOFF_EVIDENCE,HANDOFF_CLAIMS} from './handoff-detective.js';
import {completesCoreReview} from './campus-projects.js';
const source=readFileSync('main.js','utf8'),html=readFileSync('index.html','utf8'),games=readFileSync('explore-games.js','utf8');
const extract=(name,next)=>{const a=source.indexOf('function '+name+'('),b=source.indexOf('function '+next+'(',a);assert(a>=0&&b>a);return source.slice(a,b)};
let state=newHandoff();for(const e of HANDOFF_EVIDENCE)state=handoffStep(state,'inspect',e.id);for(const c of HANDOFF_CLAIMS){state=handoffStep(state,'inspect',c.evidence);state=handoffStep(state,'match',c.verdict)}state=handoffStep(state,'review');
const api=Function('handoffReceipt','handoffReviewAllowed','completesCoreReview','state', `
 let handoffSession=9,handoffLastReview=0,attempt=1,physicalCase=false,entry={playing:true},basementState={active:false},modal=false,activePanel=null,document={hidden:false},liftTrip={active:false},cinematic=null,ready=true,stage=2,pos={x:0,z:0},missionData=[null,null,{target:{x:0,z:0}}],handoffBoard=null,context={kind:'station'};
 const calls=[],action={},panel={hidden:false},$=s=>s==='#action'?action:panel,interactionContext=()=>context,openPanel=()=>{endHandoffAttempt();modal=true;activePanel=panel},updateCase=()=>{handoffSession++;handoffLastReview=0;attempt=1;handoffBoard={destroy(){},state:()=>state,attempt:()=>attempt}},finishChallenge=id=>calls.push(id),soundCue=()=>calls.push('cue'),transition=n=>{stage=n;calls.push('core')},toast=()=>{},syncShiftUI=()=>{};
 ${extract('endHandoffAttempt','closePopovers')}
 ${extract('handoffActive','updateDirectory')}
 return{openCase,record:recordHandoffReview,action,calls,session:()=>handoffSession,physical:()=>physicalCase,stage:()=>stage,nextAttempt(){attempt++;return attempt},set(o){if('modal'in o)modal=o.modal;if('floor'in o)basementState.active=o.floor;if('hidden'in o)document.hidden=o.hidden;if('playing'in o)entry.playing=o.playing;if('context'in o)context=o.context;if('x'in o)pos.x=o.x;if('stage'in o)stage=o.stage},close(){endHandoffAttempt();modal=false;activePanel=null}};
`)(handoffReceipt,handoffReviewAllowed,completesCoreReview,state);
// Direct entry, even at the actual station, cannot award core.
api.openCase({},false);assert(!api.physical());const direct=api.session();assert(api.record(state,direct,1));assert.deepEqual(api.calls,['enlace','cue']);assert.equal(api.stage(),2);assert(!api.record(state,direct,1));assert.deepEqual(api.calls,['enlace','cue']);
api.close();api.openCase(api.action,true);assert(api.physical());const fresh=api.session();assert(!api.record(state,direct,1));assert(!api.record({...state},fresh,1));assert(!api.record(state,fresh,99));
api.set({hidden:true});assert(!api.record(state,fresh,1));api.set({hidden:false});
api.set({x:20});assert(api.record(state,fresh,1));assert.equal(api.stage(),2);api.set({x:0});assert(!api.record(state,fresh,1)); // cannot replay a stale accepted attempt
api.set({floor:true});const second=api.nextAttempt();assert(api.record(state,fresh,second));assert.equal(api.stage(),2);api.set({floor:false});
const third=api.nextAttempt();assert(api.record(state,fresh,third));assert.equal(api.stage(),3);assert.equal(api.calls.filter(x=>x==='core').length,1);assert(!api.record(state,fresh,third));assert.equal(api.calls.filter(x=>x==='core').length,1);assert.equal(api.calls.filter(x=>x==='cue').length,4);
api.close();assert(!api.record(state,fresh,third));api.set({stage:2,context:{kind:'project'}});api.openCase(api.action,true);assert(!api.physical());api.close();api.set({context:{kind:'station'}});api.openCase({},true);assert(!api.physical());
assert(source.includes("endHandoffAttempt();invalidateShiftPickup()"));
assert(source.includes("physicalCase=stationOpen;updateCase()"));assert(html.indexOf('id="enlace-actions"')<html.indexOf('id="handoff-board"'));assert(html.indexOf('id="handoff-board"')<html.indexOf('story-source-links'));
const crowd=games.slice(games.indexOf('export function renderCrowd'),games.indexOf('export function renderMolt'));assert(crowd.includes("finishChallenge('crowd-dx')"));assert(!/projectProgress|transition\(|shiftRelay|\.visit\(/.test(crowd));assert(crowd.includes("!document.querySelector('#project-panel').hidden"));
console.log('PASS actual production Enlace open/session authority, direct-only receipt, stale and off-station/other-floor rejection, core once, Crowd independent challenge and original project link hierarchy');
