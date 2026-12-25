/** Independent game-motion release gate. Runs current working tree, never a live service.
 * npm run qa:motion — a semantic/code pass only; native visual sign-off remains required.
 */
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const root=process.cwd();
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'rounds-motion-qa-'));
const trace=path.join(tmp,'player-trace.json');
const specs=[
 {name:'semantic scoring mutation controls',args:['qa/test-motion-verdict.mjs'],recommend:'Inspect scoring/threshold contract; deliberately wrong-facing and missing actor examples must fail.'},
 {name:'actual geometry + shared-world NPC motion',args:['qa/anatomy-regression.mjs',root],recommend:'Inspect anatomical eye/chest/foot geometry in world coordinates. Correct axis mapping only if measured axis disagrees; inspect steering before changing asset.'},
 {name:'actual player KCC reverse / collision',args:['qa/player-kcc-trace.mjs',root,trace],recommend:'Brake and pivot before reversing. Verify collision-resolved translation aligns with anatomy and the guide can still exit rooms.'},
 {name:'semantic score from actual player trace',args:['qa/motion-verdict.mjs',trace,'player'],recommend:'Read structured diagnostics above. Wrong-way: align heading before travel. Side-slip: inspect steering/collision or author a specific side gait.'},
 {name:'actual heading / shared KCC guide and room egress',args:['qa/actual-guide-kcc-regression.mjs',root],recommend:'Reproduce blocked route using actual turn guard and shared collision. Correct wayfinding or heading before release.'},
 {name:'actual KCC collision recovery with new input',args:['qa/player-kcc-recovery.mjs',root],recommend:'Verify visitor can change heading and exit collision; never force a sideways/backwards visual slide.'},
 {name:'actual skinned feet / acceleration transitions',args:['qa/ankle-temporal-regression.mjs',root],recommend:'Inspect stance-to-swing boundary, planted world anchor and stride-length normalization; preserve launch continuity while avoiding foot skating.'},
 {name:'negative control: deliberately inverted visual asset (must fail)',args:['qa/anatomy-regression.mjs',root,'--invert-visual'],expectFailure:true,recommend:'If this inverted actor passes, the test oracle is circular or broken. Inspect independent facial/sole landmarks and alignment thresholds.'},
];
if(fs.existsSync(path.join(root,'rounds-staff.js')))specs.push({name:'negative control: deliberately inverted actual standalone rounds visual (must fail only rounds)',args:['qa/anatomy-regression.mjs',root,'--invert-rounds-visual'],expectFailure:true,roundsOnly:true,recommend:'The new mesh must fail its own anatomical oracle without causing the hero or legacy consultant to fail. Inspect actual geometry and model selection.'});
if(fs.existsSync(path.join(root,'playable-doctor.js')))specs.push({name:'negative control: deliberately inverted actual playable hero (must fail only player)',args:['qa/anatomy-regression.mjs',root,'--invert-player-visual'],expectFailure:true,playerOnly:true,recommend:'Verify the actual mounted hero anatomy independent of the declared heading and preserve NPC identity.'});
if(fs.existsSync(path.join(root,'entry-experience.js')))specs.push({name:'independent B1 entry, map and kiosk mutation controls',args:['qa/b1-independent.mjs',root],recommend:'Check real resource readiness, canonical landmarks and orientation data, visible front-side line of sight, exact GLB face and four-side collision recovery; fix source rather than suppressing failing mutation.'});
const results=[];
try{
 for(const s of specs){
  const r=spawnSync(process.execPath,s.args,{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024});
  let ok=s.expectFailure?r.status===1:r.status===0;
  if(s.expectFailure&&ok){try{const first=r.stdout.indexOf('{');const report=JSON.parse(r.stdout.slice(first));ok=Array.isArray(report.report)&&report.report.length>0&&(s.roundsOnly?report.report.some(x=>x.label==='staff rounds'&&x.pass===false)&&report.report.filter(x=>x.label!=='staff rounds').every(x=>x.pass===true):s.playerOnly?report.report.some(x=>x.label.startsWith('player ')&&x.pass===false)&&report.report.filter(x=>x.label.startsWith('player ')).every(x=>x.pass===false)&&report.report.filter(x=>!x.label.startsWith('player ')).every(x=>x.pass===true):report.report.every(x=>x.pass===false));}catch{ok=false;}}
  console.log('\n=== '+s.name+' '+(ok?'PASS':'FAIL')+' ===');
  if(r.stdout)console.log(r.stdout.trim());
  if(r.stderr)console.error(r.stderr.trim());
  if(!ok)console.error('Recommended corrective action: '+s.recommend);
  results.push({test:s.name,status:ok?'PASS':'FAIL',exit:r.status,recommendedFix:ok?null:s.recommend});
 }
 console.log('\n'+JSON.stringify({status:results.every(x=>x.status==='PASS')?'AUTOMATED_PASS':'FAIL',results,nativeVisualReview:'REQUIRED (front/side/rear, normal-speed footage, target GPU and owner approval)'},null,2));
 process.exitCode=results.every(x=>x.status==='PASS')?0:1;
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
