from pathlib import Path
import sys,json,hashlib,shutil
target=Path(sys.argv[1]).resolve(); here=Path(__file__).resolve().parent
def replace(s,a,b):
 assert s.count(a)==1, 'anchor not unique '+a[:100]
 return s.replace(a,b,1)
p=target/'main.js';s=p.read_text()
anchor="import {loadEntranceWindowTrim,disposeEntranceWindowTrim,mountEntranceWindowTrim} from './entrance-window-trim.js';"
s=replace(s,anchor,anchor+"\nimport {loadBrooklynContext,disposeBrooklynContext,mountBrooklynContext} from './brooklyn-context.js';")
s=replace(s,"entranceTrim=null,receptionSeating=null","entranceTrim=null,brooklynContext=null,receptionSeating=null")
anchor=" const landscapePromise=optionalStart(()=>loader.loadAsync('/models/landscape.glb').catch(e=>{console.warn('Optional landscape unavailable',e);return null}),disposeBasement);"
s=replace(s,anchor,anchor+"\n const brooklynPromise=optionalStart(()=>loadBrooklynContext(loader,entryWait),disposeBrooklynContext).then(v=>{if(entry.phase!=='loading'){disposeBrooklynContext(v);return null}if(!v&&!visualQueue)missingVisuals++;brooklynContext=v;return v});")
s=replace(s,"[landscapePromise,detailsPromise,oakPromise,pairPromise]","[landscapePromise,detailsPromise,oakPromise,pairPromise,brooklynPromise]")
s=replace(s,"disposeEntranceWindowTrim(entranceTrim);entranceTrim=null;disposePlanterOak","disposeEntranceWindowTrim(entranceTrim);entranceTrim=null;disposeBrooklynContext(brooklynContext);brooklynContext=null;disposePlanterOak")
s=replace(s,"disposeEntranceWindowTrim(entranceTrim);disposePlanterOak","disposeEntranceWindowTrim(entranceTrim);disposeBrooklynContext(brooklynContext);disposePlanterOak")
a="configureScene(hospital);if(trim)"
b="if(brooklynContext){const result=mountBrooklynContext(hospital.scene,brooklynContext,scene,reflectionLayer);if(!result.ok){missingVisuals++;console.warn('Optional Brooklyn context unavailable:',result.reason);disposeBrooklynContext(brooklynContext)}if(localRenderQA)renderer.domElement.dataset.qaBrooklynContext=JSON.stringify({mounted:result.ok,triangles:result.triangles||0,retired:result.retired||0,draws:result.draws||0});}else if(localRenderQA)renderer.domElement.dataset.qaBrooklynContext=JSON.stringify({mounted:false,triangles:0,retired:0,draws:0});brooklynContext=null;configureScene(hospital);if(trim)"
s=replace(s,a,b)
p.write_text(s)
p=target/'index.html';s=p.read_text();a='isolated original stone cornice and sill, fitted placements and compact textures.'
s=replace(s,a,a+' West streetscape: <a href="https://sketchfab.com/3d-models/brooklyn-street-row-buildings-low-poly-370ca970f4cd4c638f95fe17617d0bc1" target="_blank" rel="noopener noreferrer">Brooklyn Street Row Buildings Low Poly</a> by B0rn2D13, CC BY 4.0. Selected source storefront section, fitted placement, fictional storefront names, selective warm windows and compact textures; not an endorsement.')
p.write_text(s)
p=target/'package.json';g=json.loads(p.read_text());assert 'test-brooklyn-context.mjs' not in g['scripts']['test'];g['scripts']['test']='node test-brooklyn-context.mjs && '+g['scripts']['test'];p.write_text(json.dumps(g,indent=2)+'\n')
for name in ['brooklyn-context.js','test-brooklyn-context.mjs']:
 shutil.copyfile(here/name,target/name)
asset=here/'brooklyn-west-context.glb';out=target/'public/models'/asset.name
shutil.copyfile(asset,out);b=asset.read_bytes()
manifest=target/'rendered-asset-manifest.json'
if manifest.exists():
 g=json.loads(manifest.read_text());name='models/'+asset.name;assert not any(a['path']==name for a in g['assets']);g['assets'].append({'path':name,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest()});g['assets'].sort(key=lambda v:v['path']);manifest.write_text(json.dumps(g,indent=2)+'\n')
print('Brooklyn asset',len(b),hashlib.sha256(b).hexdigest())
