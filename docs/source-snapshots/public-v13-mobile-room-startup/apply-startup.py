#!/usr/bin/env python3
"""Apply mobile-only startup visual queue to an isolated checkout."""
import json,sys
from pathlib import Path
root=Path(sys.argv[1]).resolve();here=Path(__file__).resolve().parent
p=root/'main.js';s=p.read_text()
def patch(a,b,count=1):
 global s
 if s.count(a)!=count:raise SystemExit(f'Unexpected startup anchor {s.count(a)}: {a[:100]}')
 s=s.replace(a,b)
patch("import {isCompactArrival} from './arrival-framing.js';","import {isCompactArrival} from './arrival-framing.js';\nimport {createStartupVisualQueue} from './startup-visual-queue.js';")
patch("async function init(){let optionalRoundsAsset=null,","let startupVisualQueue=null;\nasync function init(){let optionalRoundsAsset=null,")
patch("function failEntry(message){interactionAudio.setPaused(true);","function failEntry(message){startupVisualQueue?.cancel();interactionAudio.setPaused(true);")
patch("const optionalStart=(p,dispose)=>settleMobileOptional(p,mobileCoreReady,dispose);","""const visualQueue=mobileAssets?(startupVisualQueue=createStartupVisualQueue({limit:2,budgetMs:MOBILE_ENTRY_OPTIONAL_TIMEOUT})):null;let missingVisuals=0;
 const optionalStart=(factory,dispose)=>{if(!visualQueue)return factory();const pending=visualQueue.enqueue(factory,dispose);return settleMobileOptional(pending,Promise.all([mobileCoreReady,visualQueue.admitted]),dispose).then(value=>{if(!value)missingVisuals++;return value},error=>{missingVisuals++;console.warn('Optional visual detail unavailable',error);return null})};""")
# The actual entry scene and animated/static machine are priority work, not
# deferred cosmetic extras. Their existing source/network deadlines remain.
patch("optionalStart(Promise.all([loader.loadAsync('/models/b1-arrival.glb').catch(()=>null),loadArrivalMachine(loader,mobileAssets?45000:undefined,{animatedMs:mobileAssets?35000:undefined})]),pair=>{disposeBasement(pair?.[0]);disposeMachine(pair?.[1])})","Promise.all([loader.loadAsync('/models/b1-arrival.glb').catch(()=>null),loadArrivalMachine(loader,mobileAssets?45000:undefined,{animatedMs:mobileAssets?35000:undefined})])")
patch("else if(machine)disposeMachine(machine);return pair});","else{if(legacy)disposeBasement(legacy);if(machine)disposeMachine(machine)}return pair});")
for name in ("loadOptionalRoundsStaff","loadReceptionSeating","loadEntranceWindowTrim","loadOakPair","loadPlanterOak","loadGoldenDetails"):
 patch("optionalStart("+name+"(","optionalStart(()=>"+name+"(")
# Pull the final optional factory out of the await array so all jobs are
# registered before the queue is sealed. No optional work starts eagerly.
land="optionalStart(loader.loadAsync('/models/landscape.glb').catch(e=>{console.warn('Optional landscape unavailable',e);return null}),disposeBasement)"
patch(land,"landscapePromise")
anchor="const [[hospital,seating,trim],characters,landscapeGroup,urban,directory]=await Promise.all("
patch(anchor,"""const landscapePromise=optionalStart(()=>loader.loadAsync('/models/landscape.glb').catch(e=>{console.warn('Optional landscape unavailable',e);return null}),disposeBasement);
 if(visualQueue){visualQueue.seal();Promise.race([directoryPromise,selectedPromise,hospitalPromise,urbanPromise]).then(()=>visualQueue.open(),()=>visualQueue.open())}
 """+anchor)
patch("progress('Campus ready. Begin when you are.',100);","visualQueue?.cancel();startupVisualQueue=null;progress(missingVisuals?'Campus ready · some details unavailable.':'Campus ready. Begin when you are.',100);")
pkg=json.loads((root/'package.json').read_text());key='test:core' if 'test:core' in pkg['scripts'] else 'test';assert 'test-startup-visual-queue.mjs' not in pkg['scripts'][key];pkg['scripts'][key]+=' && node test-startup-visual-queue.mjs'
p.write_text(s);(root/'package.json').write_text(json.dumps(pkg,indent=2)+'\n')
for name in ('startup-visual-queue.js','test-startup-visual-queue.mjs'):(root/name).write_bytes((here/name).read_bytes())
print('Applied two-lane mobile-only startup visual scheduler.')
