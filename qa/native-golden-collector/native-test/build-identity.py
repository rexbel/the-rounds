from pathlib import Path
import json
root=Path(__file__).resolve().parent.parent;s=(root/'main.js').read_text();(root/'native-test'/'clean-identity-main.js').write_text(s)
meta=json.loads((root/'native-test'/'source-hashes.json').read_text());visual=json.loads((root/'native-test'/'results'/'golden-candidate-locked.json').read_text())['visualHashes'];
(root/'golden-identity.js').write_text('const IDENTITY_HASHES='+json.dumps(meta)+';\nconst IDENTITY_VISUAL_HASHES='+json.dumps(visual)+';\n'+(root/'native-test'/'golden-identity.js').read_text())
s="import {captureGoldenIdentity} from './golden-identity.js';\nlet identityHDRI=false;\n"+s
old='scene.environment=filtered;scene.environmentIntensity=.18;';assert s.count(old)==1;s=s.replace(old,old+'identityHDRI=true;')
old='renderer.render(scene,camera);lastDraw';assert s.count(old)==1;s=s.replace(old,"renderer.render(scene,camera);captureGoldenIdentity(renderer,scene,camera,doctor,npcs,{ready,clock,hdri:identityHDRI,quality:quality?'high':'low'});lastDraw");(root/'main.js').write_text(s)
