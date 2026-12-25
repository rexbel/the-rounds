// Actual native campus release gate: no route declaration or asset hash alone is enough.
// npm run qa:campus-release -- <raw trace> <core report> <campus report>
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {loadGeometry} from '../test-gltf-loader.mjs';
import {PROJECTS,CAMPUS_CAMERA_BOXES,CAMPUS_PHYSICS_BOXES} from '../campus-projects.js';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const [tracePath,corePath='qa/campus-core-native-report.json',projectPath='qa/campus-project-native-report.json']=process.argv.slice(2);
assert(tracePath,'supply exact native trace');const raw=read(tracePath),core=read(corePath),project=read(projectPath);
const motionFiles=Object.keys(read('qa/native-golden-collector/native-test/source-hashes.json')).filter(k=>k!=='variant'&&k!=='collector').concat(['playable-doctor.js','public/models/playable-doctor.glb','rocketbox-motion.js','rocketbox-hero.js','public/models/playable-doctor-rocketbox.glb','campus-projects.js','campus-project-routes.js','campus-project-ui.js','public/models/hospital-completed-campus.glb']);
assert.equal(motionFiles.length,39);
for(const f of motionFiles){const h=hash(f);for(const [label,observed] of [['motion',raw.metadata?.[f]],['core workflow',core.hashes?.[f]],['project workflow',project.hashes?.[f]]])assert.equal(observed,h,label+' stale input '+f)}
const contract=read('assets/campus-completion/campus-geometry-contract.json');
assert.equal(hash('public/models/hospital-completed-campus.glb'),contract.sha256);
const actualAsset=await loadGeometry('public/models/hospital-completed-campus.glb'),roles=[];
actualAsset.scene.traverse(o=>{if(o.isMesh&&/^(hospital-bed|Teaching_ward|Crowd_Dx|MOLT_|LandingPad_)/.test(o.name))roles.push({name:o.name,triangles:(o.geometry.index?.count??o.geometry.attributes.position.count)/3,material:o.material.name})});
assert.equal(roles.length,35);assert.equal(roles.reduce((n,o)=>n+o.triangles,0),35696);
const sorted=a=>[...a].sort((x,y)=>x.name.localeCompare(y.name));
function closeArray(a,b,label,tol=1e-4){assert(Array.isArray(a)&&a.length===b.length,label+' vector size');assert(a.every((v,i)=>Number.isFinite(v)&&Math.abs(v-b[i])<tol),label+' vector mismatch '+JSON.stringify(a));}
function boxesMatch(actual,expected,label){
 assert(Array.isArray(actual)&&actual.length===expected.length,label+' proxy count');
 for(const e of expected)assert(actual.some(a=>Array.isArray(a)&&a.length===e.length&&a.every((v,i)=>Number.isFinite(v)&&Math.abs(v-e[i])<.001)),label+' actual proxy missing '+e);
}
function requireActualCampus(c,label){
 assert(c?.mounted===true,label+' actual campus not mounted; fallback not success');
 assert.equal(c.roleTriangles,35696,label+' actual role triangle sum');
 assert(Array.isArray(c.roles),label+' actual role meshes absent');
 assert.deepEqual(sorted(c.roles),sorted(roles),label+' actual mounted role identity');
 for(const p of PROJECTS)for(const name of [p.marker,p.sign]){
  const r=c.refs?.[name],expected=contract.refs[name];assert(r,label+' actual missing marker '+name);
  closeArray(r.position,expected.point,label+' marker '+name);closeArray(r.normal,expected.forward,label+' normal '+name);
 }
 boxesMatch(c.physics,CAMPUS_PHYSICS_BOXES,label+' physical');boxesMatch(c.camera,CAMPUS_CAMERA_BOXES,label+' camera');
}
requireActualCampus(raw.metadata?.actualCampus,'native trace');requireActualCampus(core.actualCampus,'core workflow');requireActualCampus(project.actualCampus,'project workflow');
const COAT='Rocketbox authored white coat teal textile skin',dielectricNames=[COAT,'Rocketbox stethoscope','Rocketbox shoe sole','Rocketbox leather shoes','Rocketbox 04 teal V-neck scrub cloth'];
for(const [role,n,material,joints] of [['hero',13031,COAT,80],['introHero',13031,COAT,80],['reception',26147,'White lab cotton',13],['nurse',26147,'White lab cotton',13],['consultant',26147,'White lab cotton',13],['rounds',22936,'Rounds navy clinic cotton',13]]){
 for(const [context,r] of [['core',core],['project',project]]){const a=r.modelIdentity?.[role];assert(a?.meshesVertices===n&&a.materials?.includes(material)&&a.joints===joints,context+' actual actor identity mismatch '+role);
 if(joints===80){assert(a.actualRocketboxCoat===true,'actual donor coat required');assert.equal(Object.keys(a.donorPBR??{}).length,5);for(const name of dielectricNames){const p=a.donorPBR?.[name];assert(p?.metalness===0&&p?.metalnessMap===false,'incorrect actual hero material '+role+' '+name);}}}
}
const expectedGold=['Golden bough bark','Golden canopy broadleaf','Golden understory leaf','Golden natural stem','Golden hydrangea bloom','Golden hydrangea pollen','Golden entrance glazing dark gasket','Golden entrance bronze detail','Golden entrance warm cove'];
const gold=raw.metadata?.actualGolden;assert(gold&&gold.triangles===25854&&gold.meshes?.length===9,'actual Golden missing');assert.deepEqual(gold.meshes.map(x=>x.material).sort(),expectedGold.slice().sort());assert.equal(gold.meshes.reduce((n,x)=>n+x.triangles,0),25854);
for(const k of ['material','window','slateAlbedo','slateDetail','court'])assert.equal(gold.flags?.[k],1,'missing actual Golden texture '+k);assert.equal(gold.flags?.HDRI,true);
for(const [role,mat,joints] of [['player',COAT,80],['rounds','Rounds navy clinic cotton',13],['consultant','White lab cotton',13]]){
 const samples=raw.samples?.filter(s=>s.actor===role)??[];assert(samples.length>100&&samples.every(s=>s.jointCount===joints&&s.anatomyMaterial===mat),'actual measured actor trace mismatch '+role);
 if(role==='player')assert(samples.every(s=>Array.isArray(s.feet)&&s.feet.length===2&&s.feet.every(f=>Number.isFinite(f.actualSupportMinY)&&f.actualSupportMinY>=.065)),'actual donor support not evidenced');
}
const oldChecks=read('qa/rocketbox-native-report.json').checks;
assert(core.success===true&&core.error==null&&core.checks?.length===48&&new Set(core.checks).size===48,'core report not passed');assert.deepEqual([...core.checks].sort(),[...oldChecks].sort(),'all exact original core workflow checks required');
assert(project.success===true&&project.error==null&&Array.isArray(project.checks)&&new Set(project.checks).size===project.checks.length,'project workflow missing or failed');
// Project check names and visit evidence validated below against exact final collector schema.
const expectedProjectChecks=read('qa/campus-project-required-checks.json');assert.deepEqual([...project.checks].sort(),[...expectedProjectChecks].sort(),'all exact new campus workflow checks required');
// Additional native state assertions use the exact final collector fields (not labels).
const visit=project.visitEvidence;
assert(visit,'actual direct/physical visit state snapshots missing');
assert.deepEqual(visit.initial,[],'initial discovery must be empty');
for(const [i,p] of PROJECTS.entries()){
 assert.deepEqual(visit.direct?.[p.id],[],'direct reading falsely marked physical visit '+p.id);
 const v=visit.physical?.[p.id];assert(v&&Array.isArray(v.visited),'missing actual physical visit '+p.id);
 assert.deepEqual(v.visited,PROJECTS.slice(0,i+1).map(p=>p.id),'incorrect cumulative physical visits '+p.id);
 assert(Array.isArray(v.position)&&v.position.length===3&&v.position.every(Number.isFinite),'physical visit position absent '+p.id);
 assert(Math.hypot(v.position[0]-p.anchor[0],v.position[2]-p.anchor[2])<=1.50,'visit outside physical proximity '+p.id);
 assert.equal(v.stage,2,'optional project changed core case stage');
}
assert.deepEqual(visit.reset,[],'reset must clear discovery stamps');
assert(project.coreEvidence?.reviewedDirect===true&&project.coreEvidence?.stageAfterDirectReview===0&&project.coreEvidence?.stageAfterPhysicalReview===3,'direct evidence review falsely completed core rounds or physical review failed');

const result=spawnSync(process.execPath,['qa/verify-native.mjs',tracePath],{encoding:'utf8',maxBuffer:16*1024*1024});assert.equal(result.status,0,'motion gate failed: '+result.stderr+' '+result.stdout);assert.equal(JSON.parse(result.stdout).status,'PASS');
console.log(JSON.stringify({status:'PASS',sourceInputs:39,coreChecks:core.checks.length,campusChecks:project.checks.length,actualCampusRoleTriangles:35696,actualProjects:3,actualHeroJoints:80,actualGoldenTriangles:25854},null,2));
