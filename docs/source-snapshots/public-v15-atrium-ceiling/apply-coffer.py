from pathlib import Path
import sys,json,hashlib,shutil
target=Path(sys.argv[1]).resolve();here=Path(__file__).resolve().parent
def replace(s,a,b):
 assert s.count(a)==1,'anchor not unique '+a[:120]
 return s.replace(a,b,1)
p=target/'main.js';s=p.read_text()
a="import {loadBrooklynContext,disposeBrooklynContext,mountBrooklynContext} from './brooklyn-context.js';"
s=replace(s,a,a+"\nimport {loadAtriumCoffer,disposeAtriumCoffer,mountAtriumCoffer} from './atrium-coffer-ceiling.js';")
s=replace(s,'brooklynContext=null,receptionSeating=null','brooklynContext=null,atriumCoffer=null,receptionSeating=null')
a=" const brooklynPromise=optionalStart(()=>loadBrooklynContext(loader,entryWait),disposeBrooklynContext).then(v=>{if(entry.phase!=='loading'){disposeBrooklynContext(v);return null}if(!v&&!visualQueue)missingVisuals++;brooklynContext=v;return v});"
s=replace(s,a,a+"\n const cofferPromise=optionalStart(()=>loadAtriumCoffer(loader,entryWait),disposeAtriumCoffer).then(v=>{if(entry.phase!=='loading'){disposeAtriumCoffer(v);return null}if(!v&&!visualQueue)missingVisuals++;atriumCoffer=v;return v});")
s=replace(s,'[landscapePromise,detailsPromise,oakPromise,pairPromise,brooklynPromise]','[landscapePromise,detailsPromise,oakPromise,pairPromise,brooklynPromise,cofferPromise]')
s=replace(s,'disposeBrooklynContext(brooklynContext);brooklynContext=null;disposePlanterOak','disposeBrooklynContext(brooklynContext);brooklynContext=null;disposeAtriumCoffer(atriumCoffer);atriumCoffer=null;disposePlanterOak')
s=replace(s,'disposeBrooklynContext(brooklynContext);disposePlanterOak','disposeBrooklynContext(brooklynContext);disposeAtriumCoffer(atriumCoffer);disposePlanterOak')
a="brooklynContext=null;configureScene(hospital);"
b="brooklynContext=null;if(atriumCoffer){const result=mountAtriumCoffer(hospital.scene,atriumCoffer,scene,reflectionLayer);if(!result.ok){missingVisuals++;console.warn('Optional atrium ceiling unavailable:',result.reason);disposeAtriumCoffer(atriumCoffer)}if(localRenderQA)renderer.domElement.dataset.qaAtriumCoffer=JSON.stringify({mounted:result.ok,triangles:result.triangles||0,instances:result.instances||0,draws:result.draws||0,retired:result.retired||0});}else if(localRenderQA)renderer.domElement.dataset.qaAtriumCoffer=JSON.stringify({mounted:false,triangles:0,instances:0,draws:0,retired:0});atriumCoffer=null;configureScene(hospital);"
s=replace(s,a,b);p.write_text(s)
p=target/'index.html';s=p.read_text();a='selective warm windows and compact textures; not an endorsement.'
s=replace(s,a,a+' Atrium ceiling: <a href="https://sketchfab.com/3d-models/ceiling-design-pl-c4-low-poly-version-46856f6672f5479ebd0fe5d7083889be" target="_blank" rel="noopener noreferrer">Ceiling Design Pl-c4 Low-Poly version</a> by Decoright, CC BY 4.0. Original geometry fitted as six continuous suspended bays beneath existing framing, warm cream finish, source geometry simplified and its detail baked into compact shared textures. Three overlapping incidental light-strip meshes retired; pendants retained.')
p.write_text(s)
p=target/'package.json';g=json.loads(p.read_text());assert 'test-atrium-coffer-ceiling.mjs' not in g['scripts']['test'];g['scripts']['test']='node test-atrium-coffer-ceiling.mjs && '+g['scripts']['test'];p.write_text(json.dumps(g,indent=2)+'\n')
for n in ['atrium-coffer-ceiling.js','test-atrium-coffer-ceiling.mjs']:shutil.copyfile(here/n,target/n)
a=here/'atrium-suspended-ceiling-lod.glb';shutil.copyfile(a,target/'public/models'/a.name);b=a.read_bytes()
manifest=target/'rendered-asset-manifest.json'
if manifest.exists():
 g=json.loads(manifest.read_text());name='models/'+a.name;assert not any(r['path']==name for r in g['assets']);g['assets'].append({'path':name,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest()});g['assets'].sort(key=lambda r:r['path']);manifest.write_text(json.dumps(g,indent=2)+'\n')
print('coffer',len(b),hashlib.sha256(b).hexdigest())
