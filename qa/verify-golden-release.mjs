/** Conjunctive native release evidence for the Golden Entrance benchmark.
 * npm run qa:golden-release -- <raw telemetry JSON> [identity JSON] [workflow report JSON]
 * The identity companion is a real separate native capture from the same exact
 * build; local file hashes/motion alone do not prove optional geometry loaded.
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const trace=process.argv[2];assert(trace,'Supply native telemetry JSON');
const proof=read(process.argv[3]??'qa/golden-native-mounted-identity.json');
const report=read(process.argv[4]??'qa/golden-native-report.json');
const visual=read('qa/golden-candidate-locked.json');
const manifest=read('qa/native-golden-collector/native-test/source-hashes.json');
const entries=Object.entries(manifest).filter(([,v])=>typeof v==='string'&&/^[0-9a-f]{64}$/.test(v));
assert.equal(entries.length,30,'Expected exact 30-input collector manifest');
for(const [f,h] of entries){assert.equal(hash(f),h,'stale collector input '+f);assert.equal(proof.hashes?.[f],h,'stale mounted companion '+f)}
for(const [f,h] of Object.entries(visual.visualHashes)){assert.equal(hash(f),h,'stale visual input '+f);assert.equal(proof.visualHashes?.[f],h,'stale mounted visual '+f)}
assert.equal(Object.keys(visual.visualHashes).length,18);
assert.equal(proof.quality,'high');
for(const k of ['material','window','slateAlbedo','slateDetail','court'])assert.equal(proof.flags?.[k],1,'runtime texture fallback: '+k);
assert.equal(proof.flags?.HDRI,true,'runtime HDRI fallback');
const mats=['Golden bough bark','Golden canopy broadleaf','Golden understory leaf','Golden natural stem','Golden hydrangea bloom','Golden hydrangea pollen','Golden entrance glazing dark gasket','Golden entrance bronze detail','Golden entrance warm cove'];
assert.equal(proof.actualMeshes?.length,9,'actual Golden missing/extra meshes');
assert.deepEqual([...new Set(proof.actualMeshes.map(x=>x.material))].sort(),mats.sort(),'actual Golden material mismatch');
assert(proof.actualMeshes.every(x=>x.visible===true&&Number.isInteger(x.triangles)&&x.triangles>0&&x.positionCount>0),'not actually visible Golden geometry');
assert.equal(proof.triangles,25854,'actual Golden triangle count');
assert.equal(proof.actualMeshes.reduce((s,x)=>s+x.triangles,0),25854,'actual Golden mesh triangle sum');
const tex={slateAlbedo:[512,512,'srgb','Original Golden Entrance slate albedo'],slateDetail:[512,512,'','Golden slate original tone height wet roughness'],brick:[512,512,'srgb','Original Blue Hour brick'],window:[1024,1024,'srgb','Original Blue Hour four window interiors'],court:[512,288,'','Baked original world-space court irradiance'],environment:[768,1024,'srgb-linear','PMREM.cubeUv']};
for(const [k,[w,h,c,n]] of Object.entries(tex)){const x=proof.textures?.[k];assert(x?.ready===true&&x.width===w&&x.height===h&&x.colorSpace===c&&x.name===n,'wrong actual texture binding '+k)}
for(const [actor,vertices,material] of [['player',26147,'White lab cotton'],['rounds',22936,'Rounds navy clinic cotton'],['consultant',26147,'White lab cotton']]){let x=proof.actors?.[actor];assert(x?.vertices===vertices&&x.materials?.includes(material),'actual actor identity '+actor)}
assert(report.success===true&&report.error==null&&report.checks?.length>=45&&report.checks.includes('Actual Golden Entrance details mounted'),'native workflow not passed');
assert(report.modelIdentity?.rounds?.actualRoundsJacket===true&&report.modelIdentity?.hero?.variant==='hero'&&report.modelIdentity?.consultant?.variant==='legacy-doctor','native report actor identity');
for(const [script,args] of [['qa/verify-native.mjs',[trace]],['qa/verify-golden-visual.mjs',[]]]){let r=spawnSync(process.execPath,[script,...args],{encoding:'utf8',maxBuffer:16*1024*1024});assert.equal(r.status,0,script+' failed: '+r.stderr+' '+r.stdout);assert.equal(JSON.parse(r.stdout).status,'PASS',script)}
console.log(JSON.stringify({status:'PASS',nativeMotionHashCount:30,visualHashCount:18,actualMountedMeshes:9,actualTriangles:25854,actualReadyTextures:6,workflowChecks:report.checks.length,comparison:'matched actual visual evidence; subjective art rubric still separate'},null,2));
