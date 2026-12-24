/**
 * Semantic locomotion telemetry gate, independent of the steering convention.
 * Input forward vectors MUST be derived from the rendered asset's anatomical
 * landmarks, in world coordinates, rather than commanded yaw/desired velocity.
 * This gate does not replace footage inspection or the geometry-derived oracle.
 */
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
export const POLICY=Object.freeze({
  minimumMovingSpeedMps:.25, maxSampleGapS:.25, minCoverageM:.65, minCoverageS:.7,
  forwardDotTarget:Math.cos(Math.PI/4), minAlignedTravelFraction:.92,
  backwardDot:-.20, backwardRunS:.20, backwardRunM:.08, wrongWaySampleDot:-.35,
  maxPlausibleSpeedMps:2.8, stationaryTravelLimitM:.15, maxGapFraction:.05
});
const idle=new Set(['idle','dwell','reduced','stationary','stop']);
const turn=new Set(['turn','orient','pivot']);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const finiteVec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
const pair=(a,b)=>[b[0]-a[0],b[2]-a[2]];
const norm=(v)=>Math.hypot(...v);
function violation(code,actor,detail,fix){return {code,actor,detail,recommendedFix:fix};}
export function assessMotion(input,{requiredActors=['player','rounds','consultant'],policy=POLICY}={}){
  const samples=Array.isArray(input)?input:input?.samples;
  if(!Array.isArray(samples)||!samples.length) return {status:'FAIL',failures:[violation('NO_TELEMETRY','all','No live samples supplied.','Capture actual positions and anatomically measured world forward vectors during representative travel.')]};
  const failures=[], tracks=new Map(), perActor=new Map();
  for (const s of samples){
    if(!s||typeof s.actor!=='string'||!Number.isFinite(s.t)||!finiteVec(s.position)||!finiteVec(s.forward)||norm([s.forward[0],s.forward[2]])<.1){
      failures.push(violation('INVALID_SAMPLE',s?.actor||'unknown','Sample lacks a valid time, position or planar anatomical forward.','Repair collector; derive anatomical forward from independent face/chest/toe landmarks and matrixWorld.'));continue;
    }
    const key=JSON.stringify([s.actor,s.scenario||'default']);
    if(!tracks.has(key))tracks.set(key,[]);
    tracks.get(key).push(s);
  }
  for (const list of tracks.values()){
    const actor=list[0].actor, scenario=list[0].scenario||'default';
    const a=perActor.get(actor)||{actor,travelM:0,movingS:0,alignedM:0,backwardM:0,sideM:0,idleTravelM:0,turnTravelM:0,maxBackwardRunS:0,maxBackwardRunM:0,intervals:0,allIntervals:0,sampleGaps:0,scenarios:[]};
    if(!a.scenarios.includes(scenario))a.scenarios.push(scenario);
    let runS=0,runM=0,runStart=0,badRuns=[],wrongWay=[];
    const flush=(end)=>{if(runS>=policy.backwardRunS&&runM>=policy.backwardRunM)badRuns.push({startS:runStart,endS:end,durationS:runS,distanceM:runM});a.maxBackwardRunS=Math.max(a.maxBackwardRunS,runS);a.maxBackwardRunM=Math.max(a.maxBackwardRunM,runM);runS=runM=0;};
    for (let i=1;i<list.length;i++){
      const p=list[i-1],q=list[i],dt=q.t-p.t;
      if(dt<=0){failures.push(violation('NON_MONOTONIC_TIME',actor,{scenario,time:q.t},'Capture each actor/scenario on a monotonic simulation clock.'));flush(p.t);continue;}
      a.allIntervals++;
      if(dt>policy.maxSampleGapS){a.sampleGaps++;flush(p.t);continue;}
      const d=pair(p.position,q.position),m=norm(d),speed=m/dt;
      // Include actual displacement in every state: incorrect idle or turn labels
      // cannot hide prolonged backward travel. A distinct reset scenario begins a
      // new track rather than counting a legitimate teleport as walking.
      if(speed>policy.maxPlausibleSpeedMps){failures.push(violation('TELEPORT_OR_SPIKE',actor,{scenario,t:q.t,speedMps:speed},'Inspect discontinuity, collision correction or reset boundary; split intentional teleport into its own scenario.'));flush(p.t);continue;}
      if(speed<policy.minimumMovingSpeedMps){flush(p.t);continue;}
      a.travelM+=m;a.movingS+=dt;a.intervals++;
      if(idle.has(q.mode)&&idle.has(p.mode))a.idleTravelM+=m;
      if(turn.has(q.mode)||turn.has(p.mode))a.turnTravelM+=m;
      // Average endpoints for heading at the midpoint; if turning 180° within a
      // single sample, use the later measured forward (never a desired vector).
      let f=[p.forward[0]+q.forward[0],p.forward[2]+q.forward[2]],fn=norm(f);
      if(fn<.1){f=[q.forward[0],q.forward[2]];fn=norm(f);}
      const dot=clamp((d[0]*f[0]+d[1]*f[1])/(m*fn),-1,1);
      if(dot>=policy.forwardDotTarget)a.alignedM+=m;
      else if(dot<policy.backwardDot)a.backwardM+=m;
      else a.sideM+=m;
      if(dot<policy.wrongWaySampleDot)wrongWay.push({t:q.t,speedMps:speed,dot});
      if(dot<policy.backwardDot){if(runS===0)runStart=p.t;runS+=dt;runM+=m;}
      else flush(p.t);
    }
    flush(list.at(-1).t);
    if(badRuns.length) failures.push(violation('SUSTAINED_BACKWARD_TRAVEL',actor,{scenario,runs:badRuns.slice(0,8),count:badRuns.length},'Compare the GLB anatomical face/toe axis to steering yaw. Correct a single model-to-game forward transform; inspect gait sign and camera from front/side/back. Do not merely negate the diagnostic.'));
    if(wrongWay.length) failures.push(violation('WRONG_WAY_TRANSLATION',actor,{scenario,samples:wrongWay.slice(0,8),count:wrongWay.length},'Brake before a heading reversal; turn in place until the anatomy faces travel, then accelerate. A state label cannot excuse significant unintended reverse travel.'));
    perActor.set(actor,a);
  }
  for(const actor of requiredActors){
    const a=perActor.get(actor);
    if(!a||a.travelM<policy.minCoverageM||a.movingS<policy.minCoverageS)failures.push(violation('INSUFFICIENT_MOVING_COVERAGE',actor,a||'missing','Record ≥0.65m and ≥0.7s of actual travel for this actor, including steady motion.'));
  }
  for(const a of perActor.values()){
    a.alignedTravelFraction=a.travelM?a.alignedM/a.travelM:null;
    if(a.allIntervals&&a.sampleGaps/a.allIntervals>policy.maxGapFraction)failures.push(violation('SPARSE_TELEMETRY',a.actor,{gaps:a.sampleGaps,total:a.allIntervals},'Resample at interactive cadence (30Hz or more) and label separate reset/scenario boundaries; do not use sparse video frames to certify short transients.'));
    if(a.travelM>=policy.minCoverageM&&a.alignedTravelFraction<policy.minAlignedTravelFraction)
      failures.push(violation('HEADING_ALIGNMENT',a.actor,{fraction:a.alignedTravelFraction,required:policy.minAlignedTravelFraction,backwardTravelM:a.backwardM,sideTravelM:a.sideM},'Check anatomical axis and render transform first. For sideways travel, align movement and pose through turns or use an explicitly authored directional gait; inspect real footage.'));
    if(a.idleTravelM>policy.stationaryTravelLimitM)
      failures.push(violation('MOTION_IN_IDLE',a.actor,{distanceM:a.idleTravelM},'Verify the state transition contract, actual collision-resolved movement and reduced-motion behavior.'));
  }
  return {status:failures.length?'FAIL':'PASS',policy,actors:[...perActor.values()],failures,visualReview:'REQUIRED: assess front/side/back playback for toe roll, knee bend, foot slide, upper body, intersections and motion intent. Numeric PASS is not release approval.'};
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const file=process.argv[2];if(!file){console.error('Usage: node qa/motion-verdict.mjs <telemetry.json> [actor1,actor2,...]');process.exit(2);}
  try{const result=assessMotion(JSON.parse(fs.readFileSync(file,'utf8')),process.argv[3]?{requiredActors:process.argv[3].split(',')}:{});console.log(JSON.stringify(result,null,2));process.exitCode=result.status==='PASS'?0:1;}
  catch(e){console.error(String(e));process.exitCode=2;}
}
