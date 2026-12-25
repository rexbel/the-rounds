from pathlib import Path
import hashlib,json
root=Path(__file__).resolve().parent.parent;
visualNames=['main.js','lookdev.js','surface-atlas.js','court-lighting.js','golden-lighting.js','public/models/hospital.glb','public/models/landscape.glb','public/models/urban-context.glb','public/models/doctor.glb','public/models/rounds-staff.glb','public/models/golden-entrance-details.glb','public/environment/golden-slate-albedo.webp','public/environment/golden-slate-detail.png','public/environment/court-irradiance.png','public/environment/material-atlas.webp','public/environment/window-atlas.webp','public/environment/modern_evening_street_1k.hdr','public/environment/tree-bark.webp']
visualHashes={n:hashlib.sha256((root/n).read_bytes()).hexdigest() for n in visualNames if (root/n).is_file()}
s=(root/'main.js').read_text();(root/'native-test'/'clean-golden-main.js').write_text(s)
# track actual HDRI completion (not a timer); use deferred atlas readiness too
s="import {goldenBefore,goldenAfter} from './golden-frame.js';\nlet goldenHDRI=false;\nconst visualHashes="+json.dumps(visualHashes)+";\n"+s
old='scene.environment=filtered;scene.environmentIntensity=.18;' if 'scene.environmentIntensity=.18;' in s else 'scene.environment=filtered;scene.environmentIntensity=.22;';assert s.count(old)==1;s=s.replace(old,old+'goldenHDRI=true;')
golden='loadGoldenDetails' in s
if golden:
 s="import {goldenAlbedoReady} from './surface-atlas.js';import {goldenSlateReady} from './golden-lighting.js';\nlet goldenGeometry=false;\n"+s
 s=s.replace('scene.add(details.scene);applyWorldMaterials(details.scene);','scene.add(details.scene);applyWorldMaterials(details.scene);goldenGeometry=true;')
features="requireGolden:true,golden:{albedo:goldenAlbedoReady.value,detail:goldenSlateReady.value,geometry:goldenGeometry}," if golden else ''
old=' if(dirty||(!modal&&active';assert s.count(old)==1;s=s.replace(old," const goldenState={ready,quality:quality?'high':'low',pos:pos.toArray(),clock,env:goldenHDRI,visualHashes,"+features+"refresh:()=>{if(wetCourt)wetCourt.userData.refresh=true}};const golden=goldenBefore(renderer,camera,goldenState);\n if(golden||dirty||(!modal&&active")
old='renderer.render(scene,camera);lastDraw';assert s.count(old)==1;s=s.replace(old,'renderer.render(scene,camera);goldenAfter(renderer,camera,goldenState);lastDraw');(root/'golden-frame.js').write_text((root/'native-test'/'golden-frame.js').read_text());(root/'main.js').write_text(s)
