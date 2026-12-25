/** Rocketbox actual native release evidence. No reference-image similarity claim.
 * npm run qa:rocketbox-release -- <raw trace JSON> [intro.json] [world.json] [workflow report.json]
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const tracePath=process.argv[2];assert(tracePath,'Supply exact native telemetry JSON');
const intro=read(process.argv[3]??'qa/rocketbox-native-intro-identity.json');
const world=read(process.argv[4]??'qa/rocketbox-native-game-identity.json');
const report=read(process.argv[5]??'qa/rocketbox-native-report.json');
const raw=read(tracePath);
// The previous Golden 30 motion inputs + current optional player source/model
// and four additional unchanged visual textures. All actual proofs must bind
// to the same current bytes; an optional fallback may have identical hashes.
const motionFiles=Object.keys(read('qa/native-golden-collector/native-test/source-hashes.json')).filter(k=>k!=='variant'&&k!=='collector').concat(['playable-doctor.js','public/models/playable-doctor.glb','rocketbox-motion.js','rocketbox-hero.js','public/models/playable-doctor-rocketbox.glb']);
const visualFiles=motionFiles.concat(['public/environment/material-atlas.webp','public/environment/window-atlas.webp','public/environment/modern_evening_street_1k.hdr','public/environment/tree-bark.webp']);
assert.equal(motionFiles.length,35);
assert.equal(visualFiles.length,39);
for(const f of visualFiles){
 const h=hash(f);assert.equal(intro.hashes?.[f],h,'stale intro input '+f);assert.equal(world.hashes?.[f],h,'stale world input '+f);if(motionFiles.includes(f)){assert.equal(raw.metadata?.[f],h,'stale motion input '+f);assert.equal(report.hashes?.[f],h,'stale native workflow input '+f);}
}
const COAT='Rocketbox authored white coat teal textile skin';
const dielectricNames=[COAT,'Rocketbox stethoscope','Rocketbox shoe sole','Rocketbox leather shoes','Rocketbox 04 teal V-neck scrub cloth'];
function requireActualPBR(a,label){
 const p=a?.donorPBR;
 assert(p&&Object.keys(p).length===dielectricNames.length,label+' missing actual donor materials');
 for(const n of dielectricNames)assert(p[n]?.metalness===0&&p[n]?.metalnessMap===false,label+' invalid mounted dielectric material '+n);
}
const hero=a=>a?.vertices===13031&&a.joints===80&&[COAT,'Rocketbox shoe sole','Rocketbox leather shoes','Hero skin PBR','Hero dark curl groom'].every(m=>a.materials?.includes(m))&&!a.materials?.includes('White lab cotton')&&!a.materials?.includes('Rounds navy clinic cotton')&&a.meshes?.some(m=>m.vertices>500&&m.materials?.includes(COAT));
assert(intro.actualMounted===true&&hero(intro.actor),'actual new intro hero required; fallback is not success');
assert(hero(world.actor),'actual new world hero required; fallback is not success');
requireActualPBR(intro.actor,'intro');requireActualPBR(world.actor,'world');requireActualPBR(report.modelIdentity?.introHero,'workflow intro');requireActualPBR(report.modelIdentity?.hero,'workflow world');
assert.deepEqual([...intro.actor.materials].sort(),[...world.actor.materials].sort(),'intro/world material mismatch');
for(const [role,n,material] of [['reception',26147,'White lab cotton'],['nurse',26147,'White lab cotton'],['consultant',26147,'White lab cotton'],['rounds',22936,'Rounds navy clinic cotton']]){
 const a=world.actualNPcs?.[role];assert(a?.vertices===n&&a.materials?.includes(material)&&!a.materials?.includes(COAT)&&a.joints===13,'unexpected NPC actual identity '+role);
}
const expectedGold=['Golden bough bark','Golden canopy broadleaf','Golden understory leaf','Golden natural stem','Golden hydrangea bloom','Golden hydrangea pollen','Golden entrance glazing dark gasket','Golden entrance bronze detail','Golden entrance warm cove'];
assert.equal(world.actualGold?.length,9,'actual Golden required');
assert.deepEqual(world.actualGold.map(x=>x.material).sort(),expectedGold.sort(),'actual Golden materials');
assert.equal(world.actualGold.reduce((n,x)=>n+x.triangles,0),25854,'actual Golden triangles');
for(const k of ['material','window','slateAlbedo','slateDetail','court'])assert.equal(world.textureFlags?.[k],1,'Golden texture not ready '+k);
assert.equal(world.textureFlags?.HDRI,true);
const tex={slateAlbedo:[512,512,'srgb','Original Golden Entrance slate albedo'],slateDetail:[512,512,'','Golden slate original tone height wet roughness'],window:[1024,1024,'srgb','Original Blue Hour four window interiors'],court:[512,288,'','Baked original world-space court irradiance'],environment:[768,1024,'srgb-linear','PMREM.cubeUv']};
for(const [k,[w,h,c,n]] of Object.entries(tex)){const x=world.textures?.[k];assert(x?.ready===true&&x.width===w&&x.height===h&&x.colorSpace===c&&x.name===n,'actual Golden texture binding '+k)}
const goldTrace=raw.metadata?.actualGolden;
assert(goldTrace,'missing actual Golden trace-start identity');
assert.equal(goldTrace.triangles,25854,'motion capture actual Golden geometry');
assert.equal(goldTrace.meshes?.length,9,'motion capture actual mounted Golden meshes');
assert.deepEqual(goldTrace.meshes.map(x=>x.material).sort(),expectedGold,'motion capture actual Golden material identity');
assert.equal(goldTrace.meshes.reduce((n,x)=>n+x.triangles,0),25854,'motion capture actual Golden mesh sum');
// Native measured flags are independently required in the companion and trace.
const flags=goldTrace.flags;
for(const k of ['material','window','slateAlbedo','slateDetail','court'])assert.equal(flags?.[k],1,'motion trace Golden texture fallback '+k);
assert.equal(flags?.HDRI,true);
const requiredChecks=["Entry résumé and case shortcuts", "Physical intro kiosk face is projected", "Prestart planned map has no live movement or Guide", "Entry directory is an isolated accessible dialog", "Hidden prestart Guide cannot activate gameplay", "Intro kiosk directly opens résumé", "Résumé closes to same directory and invoking focus", "Directory close restores intro kiosk, no Begin", "Entry E shortcut accessible", "Honest entry progress 100 only when start ready", "Actual intro hero identity", "Entry direct résumé usable", "Entry résumé focus restored", "Entry direct case usable", "Reduced entry selected", "Begin on reduced motion cuts immediately", "Same actual selected playable model in world and intro", "Neutral legacy desk and consultant, rounds separate", "Actual Golden Entrance details mounted", "Actual expected rounds geometry and identity", "Other people retain original model", "Manual High selected", "Physical map location accurate", "World kiosk View résumé", "World kiosk résumé returns to map", "Accessible destinations in shared map", "Directory close restores valid focus", "Repeat kiosk interaction opens same map", "M key opens same map", "Map pauses actual guide motion", "Guide remains paused and preserved through nested résumé", "Closing map resumes route", "high reception profile", "Opaque modal render paced", "high invented fact rejection", "high review unavailable after rejected fact", "high source quote verified", "high human review", "high direct resume access", "Patient room reached via actual key input", "Guide returned from patient room", "Reduced motion accepted", "Reduced motion preserved through reset", "Normal motion restored", "low quality selectable", "auto quality selectable", "Context loss while nested résumé restores planned directory, no live guide", "Loss restores fallback directory focus and Start disabled"];
assert(report.success===true&&report.error==null&&report.checks?.length===48&&new Set(report.checks).size===48,'native workflow absent/stale/not passed');
assert.deepEqual([...report.checks].sort(),[...requiredChecks].sort(),'exact all native workflow checks required');
for(const [role,n,material,joints] of [['hero',13031,COAT,80],['introHero',13031,COAT,80],['reception',26147,'White lab cotton',13],['nurse',26147,'White lab cotton',13],['consultant',26147,'White lab cotton',13],['rounds',22936,'Rounds navy clinic cotton',13]]){
 const a=report.modelIdentity?.[role];assert(a?.meshesVertices===n&&a.materials?.includes(material)&&((a.joints??a.jointCount)===joints),'native workflow actual identity mismatch '+role);
}
for(const [role,material,joints] of [['player',COAT,80],['rounds','Rounds navy clinic cotton',13],['consultant','White lab cotton',13]]){
 const samples=raw.samples?.filter(s=>s.actor===role)??[];
 assert(samples.length>100&&samples.every(s=>s.jointCount===joints&&s.anatomyMaterial===material),'native real actor sample identity mismatch '+role);
 if(role==='player')assert(samples.every(s=>Array.isArray(s.feet)&&s.feet.length===2&&s.feet.every(f=>Number.isFinite(f.actualSupportMinY)&&f.actualSupportMinY>=.065)),'native actual donor floor support rejected');
}
const result=spawnSync(process.execPath,['qa/verify-native.mjs',tracePath],{encoding:'utf8',maxBuffer:16*1024*1024});assert.equal(result.status,0,'motion gate failed: '+result.stderr+' '+result.stdout);assert.equal(JSON.parse(result.stdout).status,'PASS');
console.log(JSON.stringify({status:'PASS',motionSourceInputs:35,visualSourceInputs:39,actualIntroAndWorldHeroVertices:13031,actualHeroJoints:80,preservedNPCs:4,actualGoldenMeshes:9,actualGoldenTriangles:25854,nativeWorkflowChecks:report.checks.length},null,2));
