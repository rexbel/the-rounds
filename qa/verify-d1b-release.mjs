// Replays the full campus release and source-bound actual material evidence.
// No diagnostic hooks are included in the production build.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const [tracePath,corePath='qa/d1b-core-native-report.json',projectPath='qa/d1b-project-native-report.json',fallbackPath='qa/d1b-fallback-missing.json']=process.argv.slice(2);
assert(tracePath,'supply exact recorded native trace');
const raw=read(tracePath), core=read(corePath), project=read(projectPath), fallback=read(fallbackPath);
function run(args){const r=spawnSync(process.execPath,args,{encoding:'utf8',maxBuffer:16*1024*1024});assert.equal(r.status,0,r.stderr+' '+r.stdout);return r.stdout;}
const campus=JSON.parse(run(['qa/verify-campus-release.mjs',tracePath,corePath,projectPath]));
assert.equal(campus.status,'PASS');
const unit=JSON.parse(run(['test-d1b-material.mjs']));assert.equal(unit.protectedShaders,12);
const roleProof=[['American walnut',4,124,'-d1b-deck'],['Brushed brass',24,36.18079507751463,'-d1b-fascia']];
const keys=['Ivory limestone','Marquee warm copper','Powder coated metal','Bluestone pavers 0','Timber highlight','Amber interior glow','Facade tinted glass','Terrazzo pale','Warm plaster','Cool lit glass','Golden entrance bronze detail'];
function verify(p,label,compiled){
  assert(p?.targets&&p?.glass&&p?.protectedMaterials,label+' lacks actual mounted materials');
  assert.equal(p.exposure,1,label+' exposure changed');
  for(const [name,count,area,suffix] of roleProof){const t=p.targets[name];assert.equal(t?.triangles,count,label+' actual role count '+name);assert(Math.abs(t.area-area)<.001,label+' actual role area '+name);assert(t.materials?.length>0&&t.materials.every(m=>m.name===name&&m.cache.endsWith(suffix)&&m.opacity===1&&m.depthWrite===true&&m.transparent===false),label+' incorrect material implementation '+name);if(compiled)assert(p.programs?.some(k=>k.includes(t.materials[0].cache)),label+' no actual compiled '+name);}
  assert.equal(p.glass.length,2,label+' actual architectural/sliding glass absent');
  assert(p.glass.some(m=>m.name==='Atrium Glass'),label+' named atrium glass absent');
  for(const m of p.glass)assert(m.cache==='rounds architectural fresnel glass d1b optical v3'&&m.roughness===.16&&m.metalness===0&&m.opacity===.135&&m.transparent===true&&m.depthWrite===false&&m.envMapIntensity===.72,label+' invalid glass identity');
  if(compiled)assert(p.programs?.some(k=>k.includes(p.glass[0].cache)),label+' no actual compiled glass');
  for(const name of keys){const mats=p.protectedMaterials[name];assert(mats?.length>0&&mats.every(m=>m.name===name&&!m.cache.includes('d1b')),label+' protected material changed '+name);}
}
verify(raw.metadata.actualD1b,'trace',false);verify(core.actualD1b,'core',true);verify(project.actualD1b,'project',true);verify(fallback.actualD1b,'fallback',true);
for(const f of Object.keys(raw.metadata).filter(k=>typeof raw.metadata[k]==='string'&&/^[0-9a-f]{64}$/.test(raw.metadata[k])&&fs.existsSync(k)))assert.equal(fallback.hashes[f],hash(f),'fallback stale source '+f);
assert(fallback.success===true&&fallback.error==null&&fallback.checks.length===17&&new Set(fallback.checks).size===17,'fallback workflow failure');
assert.equal(fallback.actualCampus?.mounted,false);assert.equal(fallback.actualCampus?.roleTriangles,0);
assert.deepEqual(fallback.actualCampus.physics,[]);assert.deepEqual(fallback.actualCampus.camera,[]);
assert.deepEqual(fallback.visitEvidence.initial,[]);assert.deepEqual(fallback.visitEvidence.reset,[]);
for(const visits of Object.values(fallback.visitEvidence.direct))assert.deepEqual(visits,[],'fallback stamped direct review');
console.log(JSON.stringify({...campus,protectedShaderFingerprints:12,actualCeilingFaces:4,actualFasciaFaces:24,actualGlassMeshes:2,fallbackChecks:17,traceSamples:raw.samples.length},null,2));
