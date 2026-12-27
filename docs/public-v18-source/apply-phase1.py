"""Exact V17 public source-only patch; UI files supplied by separate designer overlay."""
import sys,json,hashlib
from pathlib import Path
root=Path(sys.argv[1]);here=Path(__file__).resolve().parent
main=root/'main.js';s=main.read_text()
assert hashlib.sha256(main.read_bytes()).hexdigest()=='c1d597437767c62e3ebdb3c7840b4060e2517dc638407dd171e7b7909fdfcc0c','exact shared V17 public main required'
def edit(a,b):
 global s
 assert s.count(a)==1,repr(a[:120])
 s=s.replace(a,b)
edit("import {finishChallenge,clearChallenges} from './explore-games.js';",
"import {finishChallenge,clearChallenges,challengeSnapshot,CHALLENGE_IDS} from './explore-games.js';\nimport {createShiftRelay,RELAY_STOPS,relayWorldEligible,receptionVisible} from './shift-relay.js';\nimport {mountShiftUI} from './shift-ui.js';\nimport './shift.css';")
edit("let navigation=null,machineReady=false;const collection=new DoctorCollection();",
"let navigation=null,machineReady=false;const collection=new DoctorCollection();\nconst shiftRelay=createShiftRelay();let shiftUI=null,shiftPickup=null,shiftLastSync=-Infinity,shiftUIKey='';")
# Dedicated ground-level relay adapter. No physical, direct challenge, or campaign state ownership transferred.
anchor="function activeObjective(){if(basementState.active)"
adapter="""// Optional Rounds Relay. All receipts come from current physical interactions; existing guide and campaign remain independent.
function shiftWorld(overrides={}){return relayWorldEligible({ready,playing:entry.playing,baseCampus:baseCampusMounted,allMarkers:RELAY_STOPS.every(x=>projectMarkers.has(x.id)),campus:!basementState.active,hidden:document.hidden,lift:!!liftTrip.active,tour:!!cinematic,loading:[...deferredFloors.values()].some(f=>f.state==='loading'),modal,map:mapFlow.active,settings:!$('#settings').hidden,guided:guided.length>0,...overrides})}
function shiftReception(context,allowModal=false){return shiftWorld({modal:allowModal?false:modal})&&receptionVisible({context,player:pos,camera,anchor:missionData[1].target,root:campusHospitalRoot,clearDistance,geometryClear:projectGeometryClear,makeVector:V})}
function invalidateShiftPickup(){shiftPickup=null;shiftRelay.invalidate()}
function pauseShift(reason){invalidateShiftPickup();const prior=shiftRelay.snapshot();if(!shiftRelay.pause(reason))return;if(projectDestination===prior.nextId){stopGuide();projectDestination=null}refreshObjective();syncShiftUI(true)}
function relayObjectiveId(){return shiftRelay.activeNext}
function shiftSnapshot(){const r=shiftRelay.snapshot(),free=shiftWorld({guided:false}),playing=!!entry.playing,readyWorld=ready&&entry.phase!=='fallback',worldVisible=readyWorld&&playing&&!basementState.active&&!document.hidden&&!liftTrip.active&&!cinematic&&!modal&&!mapFlow.active&&$('#settings').hidden;const challengeSet=new Set(challengeSnapshot());
 const physical=[...PROJECTS,METRIC_LAB,ROOFTOP_IDEAS].map(p=>({id:p.id,name:p.name,visited:projectProgress.isVisited(p.id),available:projectMarkers.has(p.id)&&(!deferredFloors.has(p.id)||floorStatus(p.id)!=='error')}));
 return {...r,playing,ready:readyWorld,relayAvailable:readyWorld&&playing&&baseCampusMounted&&RELAY_STOPS.every(x=>projectMarkers.has(x.id))&&!basementState.active,showPager:worldVisible&&(r.status==='active'||r.status==='paused'&&!guided.length),pickupEligible:!!(shiftPickup&&activePanel===$('#portfolio')&&modal&&shiftWorld({modal:false})),guideEligible:r.status==='active'&&free,guideActive:r.status==='active'&&guided.length>0,resumeEligible:r.status==='paused'&&shiftWorld({map:false,guided:false}),passport:{physical,challenges:CHALLENGE_IDS.map(id=>({id,name:id==='enlace'?'Enlace':projectById(id)?.name||id,completed:challengeSet.has(id)})),doctors:DISCOVERIES.map(d=>({name:d.name,hint:d.hint,found:collection.found.has(d.id),status:collection.states.get(d.id)||'idle'})),coreReview:stage===3}};
}
function syncShiftUI(force=false){if(!shiftUI)return;const now=performance.now();if(!force&&now-shiftLastSync<120)return;shiftLastSync=now;const d=shiftSnapshot(),k=JSON.stringify(d);if(!force&&k===shiftUIKey)return;shiftUIKey=k;shiftUI.sync(d)}
function acceptShift(){const token=shiftPickup;shiftPickup=null;if(!token||!modal||activePanel!==$('#portfolio')||!shiftRelay.accept(token,shiftReception(interactionContext(),true))){syncShiftUI(true);return}stopGuide();projectDestination=null;closePanels(false);refreshObjective();syncShiftUI(true);toast('Dispatch packet collected. First stop: '+RELAY_STOPS[0].name+'.');soundCue('confirm');$('#action').blur();$('.shift-strip')?.focus({preventScroll:true})}
function deliverShift(context){const r=shiftRelay.snapshot();if(context?.kind!=='project'||context.pending||deferredFloors.has(context.id)||r.nextId!==context.id||!shiftWorld())return false;if(!shiftRelay.deliver({id:context.id,epoch:r.generation,physical:true,eligible:true}))return false;projectProgress.visit(context.id,true);if(projectDestination===context.id)projectDestination=null;const next=shiftRelay.snapshot();refreshObjective();syncProjects();syncShiftUI(true);toast(next.status==='complete'?'Rounds Relay complete · 3 of 3.':'Dispatch delivered · '+next.received+'/3. Next: '+projectById(next.nextId).name+'.',true);soundCue('confirm');return true}
function shiftGuide(){const r=shiftRelay.snapshot();if(r.status!=='active'||!shiftWorld({guided:false}))return;if(guided.length){stopGuide();if(projectDestination===r.nextId){projectDestination=null;refreshObjective()}}else guideProject(r.nextId);syncShiftUI(true)}
function shiftResume(){if(!shiftWorld({map:false,guided:false}))return;if(mapFlow.active)closePopovers(false);if(!shiftRelay.resume(shiftWorld({guided:false})))return;stopGuide();projectDestination=null;refreshObjective();syncShiftUI(true);$('.shift-strip')?.focus({preventScroll:true})}
function shiftCancel(){const r=shiftRelay.snapshot();invalidateShiftPickup();if(!shiftRelay.cancel())return;if(projectDestination===r.nextId){stopGuide();projectDestination=null}refreshObjective();syncShiftUI(true);if(!mapFlow.active)$('#auto').focus({preventScroll:true})}
function shiftStart(){if(!shiftWorld({map:false,guided:false}))return;if(mapFlow.active)closePopovers(false);if(stage<2){guide(false);toast('At Reception, use Check in or Open profile, then Carry dispatch packet.')}else toast('Return to Reception to collect a dispatch packet.');syncShiftUI(true)}
function showShiftPassport(source){if(modal||liftTrip.active||cinematic)return;if(!mapFlow.active)openMap(source);if(mapFlow.active){syncShiftUI(true);shiftUI?.openPassport(source)}}
"""
edit(anchor,adapter+anchor)
edit("if(!projectDestination)return missionData[stage];const p=projectById(projectDestination);","const objectiveId=projectDestination||relayObjectiveId();if(!objectiveId)return missionData[stage];const p=projectById(objectiveId);")
# Preserve normal Guide; divert only on explicit user selection.
edit("function guide(toStation=false){if(liftTrip.active)return;cancelAbandonedRooms();","function guide(toStation=false){if(liftTrip.active)return;if(relayObjectiveId())pauseShift('Another destination selected');cancelAbandonedRooms();")
edit("function guideProject(id){if(liftTrip.active)return;cancelAbandonedRooms(id);","function guideProject(id){if(liftTrip.active)return;if(relayObjectiveId()&&relayObjectiveId()!==id)pauseShift('Another destination selected');cancelAbandonedRooms(id);")
edit("function requestFloor(id){const f=deferredFloors.get(id);if(!f||!ready||!entry.playing)return Promise.resolve(false);","function requestFloor(id){const f=deferredFloors.get(id);if(!f||!ready||!entry.playing)return Promise.resolve(false);pauseShift('Room loading');")
edit("if(source==='room'&&basementState.level!==level)return;closePopovers(false);","if(source==='room'&&basementState.level!==level)return;pauseShift('Elevator transition');closePopovers(false);")
edit("function failEntry(message){if(tardisMounted)","function failEntry(message){shiftRelay.reset();shiftPickup=null;shiftUI?.closePassport({focus:false});if(tardisMounted)")
edit("function reset(){if(!ready)return;arrivalControls.set(false);","function reset(){if(!ready)return;shiftRelay.reset();shiftPickup=null;shiftUI?.closePassport({focus:false});arrivalControls.set(false);")
edit("function startCinematic(){if(!cinemaAvailable()||cinematic||activePanel!==$('#quick-tour'))return;cinematic=","function startCinematic(){if(!cinemaAvailable()||cinematic||activePanel!==$('#quick-tour'))return;pauseShift('Campus tour');cinematic=")
# Use current physical context only; do not accept a direct click or pre-existing receipt.
edit("else if(context?.kind==='project'){if(deferredFloors.has(context.id))useFloorElevator(context.id);else openProject(context.id,$('#action'),true)}else if(context?.kind==='reception'){if(stage===1)checkIn();else openPanel('#portfolio')}",
"else if(context?.kind==='project'){if(deliverShift(context))return;if(deferredFloors.has(context.id))useFloorElevator(context.id);else openProject(context.id,$('#action'),true)}else if(context?.kind==='reception'){const pickup=shiftReception(context);if(stage===1)checkIn();else openPanel('#portfolio');if(pickup){shiftPickup=shiftRelay.issuePickup(true);syncShiftUI(true)}}")
# Relabel only actual current expected context. Existing regular E remains on second visit.
edit(":project;\n let reception=missionData[1].target",":(relayObjectiveId()===project.id&&shiftWorld()?{...project,label:'Deliver dispatch · '+projectById(project.id).name}:project);\n let reception=missionData[1].target")
# Shared modal/context lifetime invalidations.
edit("function openPanel(sel,source=document.activeElement){if(liftTrip.active)return;cancelAbandonedRooms();floorIntent++;","function openPanel(sel,source=document.activeElement){if(liftTrip.active)return;invalidateShiftPickup();cancelAbandonedRooms();floorIntent++;")
edit("function closePanels(restore=true){\n const wasOpen=modal;","function closePanels(restore=true){\n invalidateShiftPickup();const wasOpen=modal;")
edit("function closePopovers(restore=true){floorIntent++;","function closePopovers(restore=true){shiftUI?.closePassport({focus:false});invalidateShiftPickup();floorIntent++;")
edit("$('#loading').inert=modal||mapFlow.phase!=='closed';syncLoadingStatus();syncSoundState();","$('#loading').inert=modal||mapFlow.phase!=='closed';syncLoadingStatus();syncSoundState();syncShiftUI(true);")
edit("p.scrollTop=0;p.focus({preventScroll:true});soundCue('confirm');","p.scrollTop=0;p.focus({preventScroll:true});soundCue('confirm');syncShiftUI(true);")
edit("if(mapFlow.active)navigation?.applyMap()}","if(mapFlow.active)navigation?.applyMap();syncShiftUI()}")
# HUD uses relay objective as presentation only (not actual route ownership).
edit("stage,pos,projectDestination,yaw:doctor.rotation.y,waypoints:guided","stage,pos,projectDestination:projectDestination||relayObjectiveId(),yaw:doctor.rotation.y,waypoints:guided")
edit("roofProgress,basementProgress,found:collection.found})}","roofProgress,basementProgress,found:collection.found});syncShiftUI()}")
edit("document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput();syncSoundState()});window.addEventListener('pagehide',()=>{interactionAudio.setPaused(true);reportAudioQA(true)})","document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();pauseShift('Tab hidden')}syncSoundState();syncShiftUI(true)});window.addEventListener('pagehide',()=>{pauseShift('Page hidden');interactionAudio.setPaused(true);reportAudioQA(true)})")
# Mount after cinematic and all ordinary navigation handlers declared; before startup tasks.
edit("const quickTour=mountQuickTour($('#quick-tour'),{onExit:()=>closePanels()});","const quickTour=mountQuickTour($('#quick-tour'),{onExit:()=>closePanels()});\nshiftUI=mountShiftUI({document,onStart:shiftStart,onAccept:acceptShift,onGuide:shiftGuide,onPause:()=>pauseShift('Paused by visitor'),onResume:shiftResume,onCancel:shiftCancel,onPassport:showShiftPassport,onClosePassport:({returnToWorld=false}={})=>{if(returnToWorld)closePopovers();else syncShiftUI(true)}});")
# Mount is done after the shared UI declaration; first sync after map project index init.
edit("mountProjectIndex({open:openProject,guide:guideProject,openCase});syncProjects();","mountProjectIndex({open:openProject,guide:guideProject,openCase});syncProjects();syncShiftUI(true);")
# Return to normal free-world view after cinematic; dispatch remains explicitly paused.
edit("last=performance.now();syncSoundState();}\nfunction pauseCinemaForHidden","last=performance.now();syncSoundState();syncShiftUI(true);}\nfunction pauseCinemaForHidden")
# Mark relay completion only; regular toast calls clear the marker.
edit("function toast(text){if(liftTrip.active)return;let t=$('#toast');t.textContent=text;",
     "function toast(text,relay=false){if(liftTrip.active)return;let t=$('#toast');t.classList.toggle('shift-delivery-toast',relay);t.textContent=text;")
# Test-only hooks not shipped: strict source/logic tests and actual geometry fixture.
main.write_text(s)
for name in ['shift-relay.js','test-shift-relay.mjs','test-shift-reception-geometry.mjs','test-shift-ui.mjs','test-shift-integration.mjs','shift-ui.js','shift.css']:
 p=here/name
 if p.is_file():(root/name).write_bytes(p.read_bytes())
p=root/'package.json';j=json.loads(p.read_text());assert 'test-shift-relay.mjs' not in j['scripts']['test'];j['scripts']['test']+=' && node test-shift-relay.mjs && node test-shift-reception-geometry.mjs && node test-shift-ui.mjs && node test-shift-integration.mjs';p.write_text(json.dumps(j,indent=2)+'\n')
print('Phase1 source-only hooks applied',hashlib.sha256(main.read_bytes()).hexdigest())
