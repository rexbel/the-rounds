/** Verify exact native browser telemetry against this clean source checkout.
 * Usage: npm run qa:live -- /path/to/native-motion-telemetry.json
 * Must be collected from the separately instrumented test copy, not shipped app.
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import {assessMotion} from './motion-verdict.mjs';
const required=['main.js','player-motion.js','npc-behavior.js','facing.js','locomotion.js','public/models/doctor.glb'];
if(fs.existsSync('entry-experience.js'))required.push('entry-experience.js','campus-map.js','world-interactions.js','index.html','style.css','camera-rig.js','guide-route.js','hud.js','public/models/b1-arrival.glb','public/models/b1-directory.glb');
if(fs.existsSync('directory-flow.js'))required.push('directory-flow.js');
const b21=fs.existsSync('rounds-staff.js');
if(b21)required.push('rounds-staff.js','public/models/rounds-staff.glb');
if(fs.existsSync('golden-lighting.js'))required.push('lookdev.js','surface-atlas.js','court-lighting.js','golden-lighting.js','public/models/golden-entrance-details.glb','public/environment/golden-slate-albedo.webp','public/environment/golden-slate-detail.png','public/environment/court-irradiance.png','public/models/hospital.glb','public/models/landscape.glb','public/models/urban-context.glb');
const heroEnabled=fs.existsSync('playable-doctor.js');
if(heroEnabled)required.push('playable-doctor.js','public/models/playable-doctor.glb');
const rocketbox=fs.existsSync('rocketbox-hero.js');
if(rocketbox)required.push('rocketbox-motion.js','rocketbox-hero.js','public/models/playable-doctor-rocketbox.glb');
if(fs.existsSync('campus-projects.js'))required.push('campus-projects.js','campus-project-routes.js','campus-project-ui.js','public/models/hospital-completed-campus.glb');
const scenarios=['staff-side','player-reversal','guided-entrance','reduced'];
const failures=[];
const add=(code,detail,recommendedFix)=>failures.push({code,detail,recommendedFix});
try{
 const path=process.argv[2];if(!path)throw Error('Supply exact native telemetry JSON.');
 const input=JSON.parse(fs.readFileSync(path,'utf8'));
 for(const f of required){const expected=crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'),observed=input.metadata?.[f];if(observed!==expected)add('BUILD_FINGERPRINT_MISMATCH',{file:f,expected,observed},'Re-capture on an instrumented copy of this exact clean source; never reuse another build trace.');}
 for(const s of scenarios)if(!input.samples?.some(x=>x.scenario===s))add('MISSING_SCENARIO',s,'Capture real native courtyard travel, rapid player reversals, guided entry and reduced-motion segment.');
 if(b21){
 const expectedMaterial={player:rocketbox?'Rocketbox authored white coat teal textile skin':heroEnabled?'Hero white tailored cotton':'White lab cotton',rounds:'Rounds navy clinic cotton',consultant:'White lab cotton'};
 for(const [actor,expected] of Object.entries(expectedMaterial)){
  const samples=input.samples?.filter(x=>x.actor===actor)??[];
  if(!samples.length||samples.some(x=>x.anatomyMaterial!==expected||(rocketbox&&x.jointCount!==(actor==='player'?80:13))))add('ACTUAL_ACTOR_VISUAL_MISMATCH',{actor,expected,observed:[...new Set(samples.map(x=>x.anatomyMaterial))],sampleCount:samples.length},'Capture the actual standalone rounds mesh with its measured jacket material; player and consultant must retain the original mesh. Fallback is not a B2 release success.');
 }
 }
 const scored=assessMotion(input);const result={status:failures.length||scored.status!=='PASS'?'FAIL':'PASS',identityAndCoverageFailures:failures,semantic:scored,stillRequired:'Independent native visual playback, camera and actual device performance; owner approval before stable release.'};
 console.log(JSON.stringify(result,null,2));process.exitCode=result.status==='PASS'?0:1;
}catch(e){console.error(JSON.stringify({status:'FAIL',code:'CAPTURE_INVALID',detail:e.message,recommendedFix:'Obtain actual native telemetry with source fingerprints from the test-only collector; do not mark release ready.'},null,2));process.exitCode=1;}
