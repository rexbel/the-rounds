#!/usr/bin/env python3
"""Scoped cooperative mobile room-request cancellation; no asset/render changes."""
from pathlib import Path
import json,sys
root=Path(sys.argv[1]).resolve();here=Path(__file__).resolve().parent
files={n:(root/n).read_text() for n in ('lazy-floor.js','mobile-profile.js','basement-level.js','rooftop-level.js','control-navigation.js','main.js')}
def patch(name,old,new,count=1):
 s=files[name]
 if s.count(old)!=count:raise SystemExit(f'{name}: expected {count} anchors, got {s.count(old)}: {old[:120]}')
 files[name]=s.replace(old,new)
patch('lazy-floor.js',"this.generation=0;this.error=null}","this.generation=0;this.error=null;this.controller=null}")
patch('lazy-floor.js',"this.generation++;this.state='idle';this.error=null}","this.generation++;this.state='idle';this.error=null;this.controller?.abort()}")
patch('lazy-floor.js',"  this.state='loading';this.error=null;\n  const pending=Promise.resolve().then(()=>generation===this.generation?prepare():null)","  this.state='loading';this.error=null;const controller=new AbortController();this.controller=controller;\n  const pending=Promise.resolve().then(()=>generation===this.generation?prepare(controller.signal):null)")
patch('lazy-floor.js',".finally(()=>{if(this.promise===pending){this.promise=null;changed()}});",".finally(()=>{if(this.controller===controller)this.controller=null;if(this.promise===pending){this.promise=null;changed()}});")
patch('mobile-profile.js',"loader.loadAsync=async(url,onProgress)=>","loader.loadAsync=async(url,onProgress,{signal:externalSignal}={})=>")
patch('mobile-profile.js',"const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),deadline(path));\n  try{const response=", "const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),deadline(path));\n  const cancel=()=>controller.abort(externalSignal.reason);if(externalSignal?.aborted)cancel();else externalSignal?.addEventListener('abort',cancel,{once:true});\n  try{abortIfNeeded(controller.signal);const response=")
patch('mobile-profile.js',"}finally{clearTimeout(timer)}","}finally{clearTimeout(timer);externalSignal?.removeEventListener('abort',cancel)}")
patch('basement-level.js',"async function load(loader,path,validate,timeoutMs,onProgress){","async function load(loader,path,validate,timeoutMs,onProgress,signal){if(signal?.aborted)return null;")
patch('basement-level.js',"loader.loadAsync(path,e=>{if(!expired)onProgress?.(e)})","signal?.aborted?null:loader.loadAsync(path,e=>{if(!expired&&!signal?.aborted)onProgress?.(e)},{signal})")
patch('basement-level.js',"if(expired||!validate(asset).ok)","if(!asset||expired||signal?.aborted||!validate(asset).ok)")
patch('basement-level.js',"{onProgress}={})=>load(loader,BASEMENT_URL,validateBasement,timeoutMs,onProgress)","{onProgress,signal}={})=>load(loader,BASEMENT_URL,validateBasement,timeoutMs,onProgress,signal)")
patch('rooftop-level.js',"{mobile=false,onProgress}={}){\n let expired", "{mobile=false,onProgress,signal}={}){\n if(signal?.aborted)return null;let expired")
patch('rooftop-level.js',"if(expired)return null;\n  try{const a=await loader.loadAsync(url,e=>{if(!expired)onProgress?.(e)});if(expired||!validateRooftop(a).ok){disposeBasement(a);continue}return a}catch{}","if(expired||signal?.aborted)return null;\n  try{const a=await loader.loadAsync(url,e=>{if(!expired&&!signal?.aborted)onProgress?.(e)},{signal});if(expired||signal?.aborted||!validateRooftop(a).ok){disposeBasement(a);if(signal?.aborted)return null;continue}return a}catch{if(signal?.aborted)return null}")
patch('control-navigation.js',"this.selectionChanged?.();this.floor=tab.dataset.navFloor;this.selected=TARGETS.find(t=>t.floor===this.floor).id;","const next=TARGETS.find(t=>t.floor===tab.dataset.navFloor).id;if(next!==this.selected)this.selectionChanged?.(next);this.floor=tab.dataset.navFloor;this.selected=next;")
patch('control-navigation.js',"this.selectionChanged?.();this.selected=item.id;","if(item.id!==this.selected)this.selectionChanged?.(item.id);this.selected=item.id;")
patch('main.js',"async function prepareFloor(id){","async function prepareFloor(id,signal){")
patch('main.js',"current=()=>deferredFloors.get(id)?.generation===intent;","current=()=>!signal?.aborted&&deferredFloors.get(id)?.generation===intent;if(!current())return null;")
patch('main.js',"{mobile,onProgress:e=>{if(!current())return;","{mobile,signal,onProgress:e=>{if(!current())return;")
patch('main.js',"if(!roof||!nav||!roofFloorReady()){disposeBasement(roof);return null}","if(!current()||!roof||!nav||!roofFloorReady()){disposeBasement(roof);return null}")
patch('main.js',"MOBILE_ROOM_TIMEOUT:15000,{onProgress:e=>{if(!current())return;","MOBILE_ROOM_TIMEOUT:15000,{signal,onProgress:e=>{if(!current())return;")
patch('main.js',"if(!lab){collection.set('doom','error');syncDiscoveries();return null;}","if(!current()){disposeBasement(lab);return null;}if(!lab){collection.set('doom','error');syncDiscoveries();return null;}")
patch('main.js',"if(mobile)return{lab};const animated=await loadDoomAnimation(floorLoader,10000);let motion=null;","if(mobile)return{lab};const animated=await loadDoomAnimation(floorLoader,10000);if(!current())return{lab,animated};let motion=null;")
patch('main.js',"prepare:()=>prepareFloor(id)","prepare:signal=>prepareFloor(id,signal)")
patch('main.js',"function requestFloor(id){","""// Closing the directory alone keeps an in-flight room available and visible in
// the HUD. Explicit replacement/read/restart instead cancels abandoned work.
function cancelAbandonedRooms(keepId=null){let changed=false;for(const [id,f] of deferredFloors){if(id===keepId||f.state!=='loading')continue;f.cancel();collection.set(id==='rooftop-ideas'?'manhattan':'doom','idle');if(id==='metric-lab')basementProgress=null;else roofProgress=null;changed=true}if(changed){syncProjects();dirty=true}}
function requestFloor(id){""")
patch('main.js',"toast('Loading room. Select the elevator again when ready.');requestFloor(id).then(ok=>{if(!ready||basementState.active)return;","cancelAbandonedRooms(id);const generation=deferredFloors.get(id)?.generation;toast('Loading room. Select the elevator again when ready.');requestFloor(id).then(ok=>{if(!ready||basementState.active||deferredFloors.get(id)?.generation!==generation)return;")
patch('main.js',"function guideProject(id){if(liftTrip.active||floorStatus(id)==='loading')return;","function guideProject(id){if(liftTrip.active)return;cancelAbandonedRooms(id);if(floorStatus(id)==='loading')return;")
patch('main.js',"function guide(toStation=false){if(liftTrip.active)return;floorIntent++;","function guide(toStation=false){if(liftTrip.active)return;cancelAbandonedRooms();floorIntent++;")
patch('main.js',"function openPanel(sel,source=document.activeElement){if(liftTrip.active)return;floorIntent++;","function openPanel(sel,source=document.activeElement){if(liftTrip.active)return;cancelAbandonedRooms();floorIntent++;")
patch('main.js',"selectionChanged:()=>floorIntent++","selectionChanged:id=>{floorIntent++;cancelAbandonedRooms(id)}")
# Restart/failure already cancel all pending generations; clear displayed progress at once.
patch('main.js',"floorIntent++;for(const f of deferredFloors.values())f.cancel();","floorIntent++;cancelAbandonedRooms();",2)
pkg=json.loads((root/'package.json').read_text());key='test:core' if 'test:core' in pkg['scripts'] else 'test';assert 'test-room-cancellation.mjs' not in pkg['scripts'][key];pkg['scripts'][key]+=' && node test-room-cancellation.mjs'
for name,text in files.items():(root/name).write_text(text)
(root/'package.json').write_text(json.dumps(pkg,indent=2)+'\n')
(root/'test-room-cancellation.mjs').write_bytes((here/'test-room-cancellation.mjs').read_bytes())
print('Applied cooperative room cancellation without changing close-map persistence.')
