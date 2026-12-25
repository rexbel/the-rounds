// D2: Replays the full campus and retained D1b release and actual scanned slate evidence.
// No diagnostic hooks are included in the production build.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const [tracePath,corePath='qa/d2-core-native-report.json',projectPath='qa/d2-project-native-report.json',fallbackPath='qa/d2-fallback-campus-missing.json',scanMissingPath='qa/d2-fallback-scan-missing.json',scanWrongPath='qa/d2-fallback-scan-wrong.json']=process.argv.slice(2);
assert(tracePath,'supply exact recorded native trace');
const raw=read(tracePath), core=read(corePath), project=read(projectPath), fallback=read(fallbackPath);
function run(args){const r=spawnSync(process.execPath,args,{encoding:'utf8',maxBuffer:16*1024*1024});assert.equal(r.status,0,r.stderr+' '+r.stdout);return r.stdout;}
const campus=JSON.parse(run(['qa/verify-campus-release.mjs',tracePath,corePath,projectPath]));
assert.equal(campus.status,'PASS');
const unit=JSON.parse(run(['test-d1b-material.mjs']));assert.equal(unit.protectedShaders,13);
const slate=JSON.parse(run(['test-d2-slate.mjs']));assert.equal(slate.selectedMaterials,6);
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
verify(raw.metadata.actualD1b,'trace',true);verify(core.actualD1b,'core',true);verify(project.actualD1b,'project',true);verify(fallback.actualD1b,'fallback',true);
for(const f of Object.keys(raw.metadata).filter(k=>typeof raw.metadata[k]==='string'&&/^[0-9a-f]{64}$/.test(raw.metadata[k])&&fs.existsSync(k)))assert.equal(fallback.hashes[f],hash(f),'fallback stale source '+f);
assert(fallback.success===true&&fallback.error==null&&fallback.checks.length===17&&new Set(fallback.checks).size===17,'fallback workflow failure');
assert.equal(fallback.actualCampus?.mounted,false);assert.equal(fallback.actualCampus?.roleTriangles,0);
assert.deepEqual(fallback.actualCampus.physics,[]);assert.deepEqual(fallback.actualCampus.camera,[]);
assert.deepEqual(fallback.visitEvidence.initial,[]);assert.deepEqual(fallback.visitEvidence.reset,[]);
for(const visits of Object.values(fallback.visitEvidence.direct))assert.deepEqual(visits,[],'fallback stamped direct review');

const scanMissing=read(scanMissingPath),scanWrong=read(scanWrongPath);
const scanPath='public/environment/d2-slate-scan.png';
const scanHash='15ff092b70203dad10e013d440929541a3679370246831632544011bfe2a6e9e';
assert.equal(hash(scanPath),scanHash);assert.equal(slate.asset,scanHash);
const keys40=Object.keys(raw.metadata).filter(k=>typeof raw.metadata[k]==='string'&&/^[0-9a-f]{64}$/.test(raw.metadata[k])&&fs.existsSync(k));
assert.equal(keys40.length,40);assert(keys40.includes(scanPath));
for(const file of keys40){assert.equal(raw.metadata[file],hash(file));for(const r of [core,project,fallback,scanMissing,scanWrong])assert.equal(r.hashes[file],hash(file),'stale D2 source '+file)}
function receipt(m,ready,label){
 assert(m?.compiled===true&&m.activeAtlas===true&&m.activeReady===true&&m.ready===ready,label+' shader or readiness');
 const t=m.texture;assert(t&&t.colorSpace==='',label+' expected data texture');
 if(ready){assert.equal(t.name,'D2 scanned slate tangent normal roughness neutral luminance');assert.deepEqual(t.dimensions,[768,512]);assert.equal(t.anisotropy,4);assert.equal(t.flipY,true);}
 else {assert.equal(t.name,'');assert.deepEqual(t.dimensions,[1,1]);assert.equal(t.anisotropy,1);assert.equal(t.flipY,false);}
}
function actual(p,ready,label){
 assert(p&&p.slabs===936&&p.topTriangles===1872,label+' exact mounted slab geometry');
 assert.deepEqual(p.wrongRoles,[],label+' wrong-role treatment');
 assert.deepEqual(Object.keys(p.materials).sort(),Array.from({length:6},(_,i)=>'Bluestone pavers '+i),label+' six actual materials');
 for(const [name,m] of Object.entries(p.materials)){
   assert(m.name===name&&m.cache.endsWith('-d2-scanned-slab'),label+' wrong cache '+name);
   receipt(m,ready,label+' '+name);
   assert(p.programs?.some(k=>typeof k==='string'&&k.includes(m.cache)),label+' missing actual paver program');
 }
 const r=p.reflector;receipt(r,ready,label+' actual reflector');
 assert(r.name==='RoundsWetCourt'&&r.visible&&r.transparent&&r.depthWrite===false&&r.gridMask&&r.contactMask,label+' reflector lost true joint/contact mask or depth behavior');
 assert.deepEqual(r.position,[0,.074,7],label+' reflector moved');
}
actual(raw.metadata.actualD2,1,'motion');actual(core.actualD2,1,'core');actual(project.actualD2,1,'projects');actual(fallback.actualD2,1,'campus missing');
const checks=['Actual scan missing retains original six slate materials and real geometry','Original reflector active without optional scan','Directory preserves full completed campus','Existing core route reaches atrium'];
for(const [label,r] of [['missing scan',scanMissing],['wrong sized scan',scanWrong]]){
 assert(r.success===true&&r.error==null,label+' failure');
 assert.deepEqual(r.checks,checks,label+' fallback workflow mismatch');
 assert.equal(r.actualCampus?.mounted,true,label+' completed campus unavailable');
 verify(r.actualD1b,label,true);actual(r.actualD2,0,label);
}
assert.notEqual(scanMissing.started,scanWrong.started,'same capture substituted for two distinct fault tests');
console.log(JSON.stringify({...campus,sourceInputs:40,protectedShaderFingerprints:13,actualCeilingFaces:4,actualFasciaFaces:24,actualGlassMeshes:2,actualPaverMaterials:6,slabs:936,slabTopTriangles:1872,fallbackChecks:25,traceSamples:raw.samples.length},null,2));
