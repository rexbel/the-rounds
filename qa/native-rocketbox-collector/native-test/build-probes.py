from pathlib import Path
import hashlib,json,sys,shutil
root=Path(__file__).resolve().parent.parent;mode=sys.argv[1]
names=['main.js','player-motion.js','npc-behavior.js','facing.js','locomotion.js','public/models/doctor.glb','entry-experience.js','campus-map.js','world-interactions.js','index.html','style.css','camera-rig.js','guide-route.js','hud.js','directory-flow.js','public/models/b1-arrival.glb','public/models/b1-directory.glb','rounds-staff.js','public/models/rounds-staff.glb','lookdev.js','surface-atlas.js','court-lighting.js','golden-lighting.js','public/models/golden-entrance-details.glb','public/environment/golden-slate-albedo.webp','public/environment/golden-slate-detail.png','public/environment/court-irradiance.png','public/models/hospital.glb','public/models/landscape.glb','public/models/urban-context.glb','playable-doctor.js','public/models/playable-doctor.glb','rocketbox-motion.js','rocketbox-hero.js','public/models/playable-doctor-rocketbox.glb']
meta={x:hashlib.sha256((root/x).read_bytes()).hexdigest() for x in names if (root/x).is_file()};meta['variant']='Rocketbox hero candidate';meta['collector']='simulation clock + root Euler and actual skinned anatomy'
s=(root/'main.js').read_text();e=(root/'entry-experience.js').read_text();(root/'native-test'/'clean-entry.js').write_text(e);(root/'native-test'/'source-hashes.json').write_text(json.dumps(meta,indent=2));(root/'native-test'/'clean-main.js').write_text(s)
if mode=='trace':
 (root/'facing-trace.js').write_text('const BUILD_METADATA='+json.dumps(meta)+';\n'+(root/'native-test'/'facing-trace.js').read_text())
 s="import {traceBefore,traceAfter,measureGoldenTrace} from './facing-trace.js';\nimport {materialAtlasReady,windowAtlasReady,goldenAlbedoReady} from './surface-atlas.js';import {goldenSlateReady} from './golden-lighting.js';import {courtIrradianceReady} from './court-lighting.js';let traceHDRI=false,traceGold=null;\n"+s
 s=s.replace('scene.environment=filtered;scene.environmentIntensity=.18;','scene.environment=filtered;scene.environmentIntensity=.18;traceHDRI=true;')
 old=' if(dirty||(!modal&&active';assert s.count(old)==1
 s=s.replace(old," const flags={material:materialAtlasReady.value,window:windowAtlasReady.value,slateAlbedo:goldenAlbedoReady.value,slateDetail:goldenSlateReady.value,court:courtIrradianceReady.value,HDRI:traceHDRI};const goldReady=Object.values(flags).every(Boolean);if(!traceGold&&goldReady)traceGold=measureGoldenTrace(scene,flags);const trace=traceBefore(renderer,camera,doctor,rig,npcs,{ready:ready&&goldReady&&traceGold?.triangles===25854,goldenIdentity:traceGold,stage,guided:guided.length>0,reduced,speed:actualSpeed,simClock:clock,dt});\n if(trace||dirty||(!modal&&active").replace('renderer.render(scene,camera);lastDraw','renderer.render(scene,camera);traceAfter(renderer);lastDraw')
else:
 (root/'qa-probe.js').write_text('const QA_BUILD_HASHES='+json.dumps(meta)+';\n'+(root/'native-test'/'qa-probe.js').read_text())
 s="import {recordQARender,recordQAEntry,qaActorIdentity} from './qa-probe.js';\nlet qaGoldenMounted=false;\n"+s
 e="import {recordQAIntroIdentity} from './qa-probe.js';\n"+e
 e=e.replace('renderer.render(scene,camera);renderer.shadowMap.enabled=priorShadow;','renderer.render(scene,camera);recordQAIntroIdentity(avatar,progress);renderer.shadowMap.enabled=priorShadow;')
 s=s.replace('scene.add(details.scene);applyWorldMaterials(details.scene);','scene.add(details.scene);applyWorldMaterials(details.scene);qaGoldenMounted=true;')
 old='entryView.render(entry.progress,reduced);updateEntryDirectoryTarget(entryView.directoryProjection());entryDirty=false';assert s.count(old)==1
 s=s.replace(old,'entryView.render(entry.progress,reduced);updateEntryDirectoryTarget(entryView.directoryProjection());recordQAEntry(renderer,{phase:entry.phase,progress:entry.progress});entryDirty=false')
 old='renderer.render(scene,camera);lastDraw';assert s.count(old)==1
 s=s.replace(old,"renderer.render(scene,camera);recordQARender(renderer,{guided:guided.length>0,mode,stage,xyz:pos.toArray(),bearing:actualBearing,speed:actualSpeed,reduced,hero:qaActorIdentity(doctor,'hero'),staff:npcs.map(n=>({role:n.behavior?.role||n.staffRole||'desk',position:n.rig.root.position.toArray(),yaw:n.rig.root.rotation.y,mode:n.behavior?.mode||'desk',identity:qaActorIdentity(n.rig.root,n.modelVariant||'legacy-doctor')})),quality:quality?'high':'low',ready,goldenMounted:qaGoldenMounted});lastDraw")
(root/'main.js').write_text(s);(root/'entry-experience.js').write_text(e)
