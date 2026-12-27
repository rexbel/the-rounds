// Original contact-aware walking motion foundation for The Rounds.
// This animates the pose only. The Rapier/controller-owned actor transform is read,
// never overwritten. World-space shoe contacts use an analytic two-link leg solve.
import { Vector3, Quaternion, Euler } from 'three';

const TAU = Math.PI * 2;
const STANCE = .60;
const AXIS_X = new Vector3(1,0,0), AXIS_Y = new Vector3(0,1,0);
const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
const mix = (a,b,t) => a+(b-a)*t;
const ease = t => { t=clamp(t,0,1);return t*t*(3-2*t); };
const exp = (rate,dt) => 1-Math.exp(-rate*dt);
const wrap = x => x-Math.floor(x);
const yawDiff = (a,b) => Math.atan2(Math.sin(a-b),Math.cos(a-b));
const V = (x=0,y=0,z=0) => new Vector3(x,y,z);
const Q = () => new Quaternion();
const REQUIRED=['Root','Spine','Head','Hip_L','Hip_R','Knee_L','Knee_R','Foot_L','Foot_R','UpperArm_L','UpperArm_R','Forearm_L','Forearm_R'];
const HEEL_Z=-.108, TOE_Z=.224, SOLE_Y=.009;

// Cached skeleton references. Bind axes are read from the actual GLTF rather
// than assumed; each foot skin has a different rest quaternion relative to actor.
export function createMotionRig(root) {
  const bones={},rest={},restPos={};
  root.traverse(o => {
    if(o.isBone){bones[o.name]=o;rest[o.name]=o.quaternion.clone();restPos[o.name]=o.position.clone();}
    if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false;}
  });
  for (const name of REQUIRED) if (!bones[name]) throw new Error('Motion rig is missing '+name);
  root.updateMatrixWorld(true);
  const invRoot=root.matrixWorld.clone().invert(), actorQ=root.getWorldQuaternion(Q()).invert();
  const legs=['L','R'].map((s,i)=>{
    const hip=bones['Hip_'+s],knee=bones['Knee_'+s],foot=bones['Foot_'+s];
    const hipLocal=hip.getWorldPosition(V()).applyMatrix4(invRoot), ankleLocal=foot.getWorldPosition(V()).applyMatrix4(invRoot);
    return {s,i,hip,knee,foot,hipLocal,ankleLocal,restFootQ:actorQ.clone().multiply(foot.getWorldQuaternion(Q())),
      upperDir:knee.position.clone().normalize(),lowerDir:foot.position.clone().normalize(),
      l1:knee.position.length(),l2:foot.position.length(),
      anchor:V(),anchorYaw:0,locked:false,stance:false,lastPhase:0,pitch:0,
      ankleTarget:V(),neutral:V(),nominal:V(),flat:V(),swingCorrection:V(),start:V(),stopFrom:V(),stopYaw:0,stopPitch:0,stopLift:0,
      worldQ:Q(),yawQ:Q(),desiredYaw:0,solePoint:V(),
      H:V(),K:V(),A:V(),D:V(),pole:V(),refDir:V(),desiredDir:V(),offset:V(),
      hipWorldQ:Q(),kneeWorldQ:Q(),baseQ:Q(),deltaQ:Q(),invQ:Q(),
      lastContact:V(),debug:{phase:0,planted:false,pitch:0,contact:V(),anchor:V(),ankle:V(),heelY:0,toeY:0,drift:0,reachable:true}
    };
  });
  const rig={root,bones,rest,restPos,legs,phase:0,mode:'idle',motion:0,
    speed:0,stride:1.4,drop:.012,clock:0,stopTime:0,turnTime:0,turnStartYaw:0,
    initialized:false,wasReduced:false,frame:0,scale:1,lastYaw:0,
    settleLeg:-1,settleElapsed:0,settleDuration:.26,settleTarget:V(),settleYaw:0,
    idleSupport:0,weight:0,attention:0,accel:0,staffStyle:0,
    pos:V(),previousPos:V(),travel:V(),forward:V(0,0,1),side:V(1,0,0),
    rootQ:Q(),rootScale:V(1,1,1),pelvisQ:Q(),qScratch:Q(),qScratch2:Q(),euler:new Euler(0,0,0,'YXZ'),
    tmp:V(),tmp2:V(),tmp3:V(),yaw:0,turnBias:0,metrics:{state:'idle',speed:0,phase:0,stride:1.4,plantReleases:0,floorPenetration:0,maxPlantError:0}
  };
  return rig;
}
function resetBones(rig) {
  for(const name of REQUIRED){rig.bones[name].quaternion.copy(rig.rest[name]);rig.bones[name].position.copy(rig.restPos[name]);}
}
function boneDelta(rig,name,x,y=0,z=0) {
  rig.euler.set(x,y,z,'YXZ');rig.qScratch.setFromEuler(rig.euler);
  rig.bones[name].quaternion.copy(rig.rest[name]).multiply(rig.qScratch);
}
function contactPitch(p) {
  if(p<.09)return mix(-.13,0,ease(p/.09)); // heel strike then foot flat
  if(p<.43)return 0;
  if(p<STANCE)return .22*ease((p-.43)/(STANCE-.43)); // heel rises toward push-off
  const t=(p-STANCE)/(1-STANCE);return mix(.22,-.13,ease(t)); // swing recovery
}
function contactOffset(p,pitch,scale,out) {
  // Flat sole reference relative to ankle; select heel, center or toe
  // continuously during stance so the roll does not introduce sliding.
  // The lowest support point is the heel when the toe lifts, and the toe
  // when the heel lifts. Switching at zero pitch is continuous because the
  // flat-vs-rolled offset correction then vanishes.
  const z=pitch<-.001?HEEL_Z:pitch>.001?TOE_Z:.055;
  out.set(0,(SOLE_Y-.135)*scale,z*scale);return z;
}
function ankleForPlan(leg,rig,groundY,pitch,p,flatAnkle,lift,out) {
  // Resolve either grounded heel/toe rotation or swing sole clearance.
  // Rotation around the contact point rather than the ankle makes heel strike
  // and push-off coherent without additional Toe bones.
  const sc=rig.scale, z=contactOffset(p,pitch,sc,leg.offset);
  leg.flat.copy(flatAnkle);
  leg.yawQ.setFromAxisAngle(AXIS_Y,leg.desiredYaw);
  rig.qScratch.setFromAxisAngle(AXIS_X,pitch);
  leg.worldQ.copy(leg.yawQ).multiply(rig.qScratch);
  rig.tmp.copy(leg.offset).applyQuaternion(leg.yawQ);  // flat sole position relative to ankle
  rig.tmp2.copy(leg.offset).applyQuaternion(leg.worldQ); // rolled sole position
  out.copy(flatAnkle);
  out.x+=rig.tmp.x-rig.tmp2.x;out.z+=rig.tmp.z-rig.tmp2.z;
  out.y=groundY+SOLE_Y*sc-rig.tmp2.y+lift;
  // Foot's own bind orientation (used for skinning) is separate from the shoe
  // frame, which is actor-relative flat in the original bind pose.
  leg.worldQ.multiply(leg.restFootQ);
  return z;
}
function refreshActor(rig,groundY) {
  rig.root.updateMatrixWorld(true);
  rig.root.matrixWorld.decompose(rig.pos,rig.rootQ,rig.rootScale);
  rig.scale=Math.max(.01,Math.abs(rig.rootScale.y));
  rig.forward.set(0,0,1).applyQuaternion(rig.rootQ).setY(0).normalize();
  if(rig.forward.lengthSq()<.01)rig.forward.set(0,0,1);
  rig.yaw=Math.atan2(rig.forward.x,rig.forward.z);
  rig.side.set(rig.forward.z,0,-rig.forward.x);
  for(const leg of rig.legs){
    leg.neutral.copy(leg.ankleLocal).applyMatrix4(rig.root.matrixWorld);
    leg.neutral.y=groundY+leg.ankleLocal.y*rig.scale;
  }
}
function nominalForPhase(leg,rig,p,groundY) {
  // For 60% stance, displacement equals 0.60 stride. The balanced
  // forward/rear targets are symmetric around the hip in steady locomotion.
  const travel=rig.stride*rig.scale*Math.max(.30,rig.motion)*STANCE*.5;
  let along;
  if(p<STANCE)along=mix(travel,-travel,p/STANCE);
  else along=mix(-travel,travel,ease((p-STANCE)/(1-STANCE)));
  leg.nominal.copy(leg.neutral).addScaledVector(rig.forward,along);
  if(p>=STANCE)leg.nominal.addScaledVector(rig.side,(leg.i?1:-1)*.025*Math.sin(Math.PI*(p-STANCE)/(1-STANCE))*rig.motion);
  leg.nominal.y=groundY+leg.ankleLocal.y*rig.scale;
}
function startGait(rig) {
  rig.mode='start';rig.phase=.04;rig.stopTime=0;rig.turnTime=0;rig.settleLeg=-1;
  for(const leg of rig.legs){
    // Retain the loaded world contact at the first walking frame; only an
    // actual swing may reposition the shoe.
    leg.lastPhase=wrap(rig.phase+leg.i*.5);leg.swingCorrection.set(0,0,0);
  }
}
function beginStop(rig) {
  rig.mode='stop';rig.stopTime=0;rig.settleLeg=-1;
  // Keep the support foot fixed. A swing shoe completes its step first;
  // both shoes must never skate simultaneously toward the new idle stance.
  for(const leg of rig.legs){
    leg.anchor.copy(leg.flat);leg.anchorYaw=leg.desiredYaw;
    leg.locked=leg.stance;leg.stopLift=leg.stance?0:Math.max(0,Math.min(leg.debug.heelY,leg.debug.toeY)-rig.lastGround-SOLE_Y*rig.scale);
  }
}
function settleScore(leg,rig){
  return Math.hypot(leg.anchor.x-leg.neutral.x,leg.anchor.z-leg.neutral.z)/rig.scale+
    Math.abs(yawDiff(rig.yaw,leg.anchorYaw))*.16;
}
function chooseSettleStep(rig,turnRate){
  // Swing leg first, otherwise whichever foot is furthest out of neutral.
  // Slow heading changes accumulate until a real step is warranted.
  const [a,b]=rig.legs;
  const scoreA=settleScore(a,rig),scoreB=settleScore(b,rig);
  const leg=!a.locked?a:!b.locked?b:scoreA>scoreB?a:b;
  if(leg.locked&&Math.max(scoreA,scoreB)<(Math.abs(turnRate)>.07?.105:.055))return false;
  rig.settleLeg=leg.i;rig.settleElapsed=0;
  // Complete a genuine short step, not simultaneous interpolated shoes.
  rig.settleDuration=clamp(.20+settleScore(leg,rig)*.24,.20,.32);
  leg.stopFrom.copy(leg.flat);leg.stopYaw=leg.desiredYaw;leg.stopPitch=leg.pitch;
  const other=rig.legs[1-leg.i];
  if(!leg.locked)leg.stopLift=Math.max(0,Math.min(leg.debug.heelY,leg.debug.toeY)-rig.lastGround-SOLE_Y*rig.scale);
  else leg.stopLift=0;
  other.locked=true;other.stance=true;
  // Slightly anticipate the *measured* yaw rate. Fixed target for a swing:
  // no continuing drag of the shoe underneath a rotating actor.
  rig.settleYaw=rig.yaw+clamp(turnRate*rig.settleDuration*.38,-.23,.23);
  rig.settleTarget.copy(leg.neutral).sub(rig.pos);
  rig.settleTarget.applyAxisAngle(AXIS_Y,yawDiff(rig.settleYaw,rig.yaw)).add(rig.pos);
  leg.locked=false;leg.stance=false;
  return true;
}
function planIdleStop(rig,dt,groundY,turnRate){
  rig.stopTime+=dt;
  if(rig.settleLeg<0){
    if(chooseSettleStep(rig,turnRate)){
      if(rig.mode==='idle')rig.mode='turn';
    }else if(rig.mode!=='idle'){
      rig.mode='idle';rig.phase=0;
    }
  }
  if(rig.settleLeg>=0)rig.settleElapsed+=dt;
  for(const leg of rig.legs){
    if(leg.i===rig.settleLeg){
      const t=clamp(rig.settleElapsed/rig.settleDuration,0,1),w=ease(t);
      leg.nominal.copy(leg.stopFrom).lerp(rig.settleTarget,w);
      leg.desiredYaw=leg.stopYaw+yawDiff(rig.settleYaw,leg.stopYaw)*w;
      const dist=Math.hypot(leg.stopFrom.x-rig.settleTarget.x,leg.stopFrom.z-rig.settleTarget.z);
      const yawTravel=Math.abs(yawDiff(rig.settleYaw,leg.stopYaw));
      const lift=leg.stopLift*(1-w)+Math.min(.079*rig.scale,Math.max(.035*rig.scale,dist*.24+yawTravel*.025))*Math.sin(Math.PI*t);
      leg.pitch=leg.stopPitch*(1-w)+.08*Math.sin(TAU*t);
      ankleForPlan(leg,rig,groundY,leg.pitch,.25,leg.nominal,lift,leg.ankleTarget);
      leg.debug.reachable=true;
      if(t>=1){leg.anchor.copy(leg.nominal);leg.anchorYaw=leg.desiredYaw;leg.locked=true;leg.stance=true;leg.pitch=0;}
    }else{
      leg.desiredYaw=leg.anchorYaw;
      // Hold load-bearing shoe's flat world anchor while rolling it down.
      leg.pitch=mix(leg.pitch,0,exp(22,dt));
      leg.locked=true;leg.stance=true;leg.debug.reachable=true;
      ankleForPlan(leg,rig,groundY,leg.pitch,.25,leg.anchor,0,leg.ankleTarget);
    }
  }
  if(rig.settleLeg>=0&&rig.settleElapsed>=rig.settleDuration)rig.settleLeg=-1;
}
function planWalking(rig,dt,groundY,turn) {
  const sc=rig.scale;
  for(const leg of rig.legs){
    const p=wrap(rig.phase+leg.i*.5),stance=p<STANCE;
    nominalForPhase(leg,rig,p,groundY);
    const wrapped=p+0.01<leg.lastPhase;
    if(stance&&(!leg.stance||!leg.locked||wrapped)){
      // New contact. Capture a flat-foot anchor in world space; on start
      // motion ramps into the nominal strike, avoiding a full-stride teleport.
      leg.anchor.copy(leg.nominal);leg.anchorYaw=rig.yaw;leg.locked=true;
      leg.lastContact.copy(leg.anchor);
    }
    if(!stance){
      // Anchor continuity across toe-off, especially when acceleration changes
      // the target stride mid-stance. At launch use the prior planted point;
      // blend the small residual out over swing to reach the planned strike.
      if(leg.stance||leg.locked)leg.swingCorrection.copy(leg.flat).sub(leg.nominal).setY(0);
      const swingProgress=clamp((p-STANCE)/(1-STANCE),0,1);
      leg.nominal.addScaledVector(leg.swingCorrection,1-ease(swingProgress));
      leg.locked=false;
    }else leg.swingCorrection.set(0,0,0);
    if(stance&&leg.locked){
      // A large change of heading or impossible reach is not a planted stride:
      // release the constraint gradually (and report it) rather than wrenching
      // the knee or forcing a movement of the collision capsule.
      const headingError=Math.abs(yawDiff(rig.yaw,leg.anchorYaw));
      const reach=rig.tmp.copy(leg.anchor).sub(leg.neutral).setY(0).length();
      if(headingError>.64||Math.abs(turn)>.16||reach>.54*sc){
        const w=exp(18,dt);
        leg.anchor.lerp(leg.nominal,w);
        leg.anchorYaw+=yawDiff(rig.yaw,leg.anchorYaw)*w;
        leg.debug.reachable=false;rig.metrics.plantReleases++;
      }else leg.debug.reachable=true;
    }else leg.debug.reachable=true;
    leg.desiredYaw=stance&&leg.locked?leg.anchorYaw:rig.yaw;
    leg.pitch=contactPitch(p)*rig.motion;
    const swing=clamp((p-STANCE)/(1-STANCE),0,1),lift=stance?0:Math.sin(Math.PI*swing)*(.070+.025*clamp(rig.speed/1.7,0,1))*sc*rig.motion;
    const flat=stance&&leg.locked?leg.anchor:leg.nominal;
    ankleForPlan(leg,rig,groundY,leg.pitch,p,flat,lift,leg.ankleTarget);
    leg.lastPhase=p;leg.stance=stance;leg.debug.phase=p;
  }
}
function posePelvis(rig,dt) {
  // Determine reachable pelvis height from both planned feet; a small downward
  // visual shift provides natural knee flexion and prevents near-full extension
  // at first/last contact. Never translate the actor/capsule horizontally.
  const sc=rig.scale,m=rig.motion,theta=rig.phase*TAU;
  let required=0;
  for(const leg of rig.legs){
    rig.tmp.copy(leg.hipLocal).applyMatrix4(rig.root.matrixWorld);
    const dx=leg.ankleTarget.x-rig.tmp.x,dz=leg.ankleTarget.z-rig.tmp.z;
    const l=(leg.l1+leg.l2)*sc-.010*sc;
    const h=Math.sqrt(Math.max(.05,l*l-dx*dx-dz*dz));
    required=Math.max(required,(rig.tmp.y-leg.ankleTarget.y-h)/sc+.007);
  }
  const base=.011+m*(.021+.013*(.5+.5*Math.cos(theta*2)));
  // Downward reach takes precedence immediately, upward is damped to avoid
  // knee popping. Bound to the visible range the tailored coat can support.
  const desired=clamp(Math.max(base,required),.006,.165);
  rig.drop=Math.max(desired,mix(rig.drop,desired,exp(12,dt)));
  const support=rig.settleLeg>=0?(rig.settleLeg===0?1:-1):0;
  const stableShift=(1-m)*(.010*Math.sin(rig.clock*.65)+support*.020);
  const sway=m*Math.sin(theta)*.018+stableShift;
  rig.weight=mix(rig.weight,sway,exp(12,dt));
  const twist=m*Math.cos(theta)*.052+rig.turnBias*.16;
  const breathing=(1-m)*.0014*Math.sin(rig.clock*1.9);
  const lean=clamp(.018*m+.009*rig.accel,-.025,.053);
  rig.bones.Root.position.copy(rig.restPos.Root);
  rig.bones.Root.position.x+=rig.weight;rig.bones.Root.position.y-=rig.drop-breathing;
  boneDelta(rig,'Root',lean,twist,m*Math.sin(theta)*.016-rig.turnBias*.09);
  boneDelta(rig,'Spine',-.009*m+.006*(1-m)*Math.sin(rig.clock*1.9),-twist*.78+rig.turnBias*.27,-rig.weight*.78+rig.turnBias*.18);
  boneDelta(rig,'Head',-.009*(1-m),rig.turnBias*.62+rig.attention,-rig.weight*.3);
  const a=(.205-.035*rig.staffStyle)*m*Math.cos(theta-.19);
  const asym=m*(.007+.017*rig.staffStyle);
  boneDelta(rig,'UpperArm_L',a+asym,.018*m+rig.turnBias*.11,-.009*m-rig.turnBias*.07);
  boneDelta(rig,'UpperArm_R',-a+asym,-.014*m+rig.turnBias*.09,.009*m-rig.turnBias*.06);
  boneDelta(rig,'Forearm_L',-.075-.09*m*(.5+.5*Math.sin(theta-.50)));
  boneDelta(rig,'Forearm_R',-.08-.095*m*(.5-.5*Math.sin(theta-.40)));

}
function solveLeg(leg,rig,groundY) {
  const hip=leg.hip,knee=leg.knee,foot=leg.foot,sc=rig.scale;
  const l1=leg.l1*sc,l2=leg.l2*sc;
  leg.H.setFromMatrixPosition(hip.matrixWorld);
  leg.D.copy(leg.ankleTarget).sub(leg.H);let dist=leg.D.length();
  if(dist<.0001){leg.D.set(0,-1,0);dist=.01;}else leg.D.multiplyScalar(1/dist);
  const reachable=clamp(dist,Math.abs(l1-l2)+.008*sc,l1+l2-.004*sc);
  if(Math.abs(reachable-dist)>.012*sc)leg.debug.reachable=false;
  leg.A.copy(leg.H).addScaledVector(leg.D,reachable);
  // Knee pole follows the current visual facing. Projection perpendicular to
  // hip-ankle segment ensures anatomical forward flexion on both legs.
  leg.pole.copy(rig.forward).addScaledVector(rig.side,(leg.i?1:-1)*.055);
  leg.pole.addScaledVector(leg.D,-leg.pole.dot(leg.D));
  if(leg.pole.lengthSq()<1e-6){leg.pole.copy(rig.side).addScaledVector(leg.D,-rig.side.dot(leg.D));}
  leg.pole.normalize();
  const along=(l1*l1-l2*l2+reachable*reachable)/(2*reachable);
  const height=Math.sqrt(Math.max(0,l1*l1-along*along));
  leg.K.copy(leg.H).addScaledVector(leg.D,along).addScaledVector(leg.pole,height);
  // Orient each segment from its bind quaternion and actual child direction,
  // preserving anatomical twist rather than assuming +/- actor axes.
  leg.baseQ.copy(rig.pelvisQ).multiply(rig.rest[hip.name]);
  leg.refDir.copy(leg.upperDir).applyQuaternion(leg.baseQ);
  leg.desiredDir.copy(leg.K).sub(leg.H).normalize();
  leg.deltaQ.setFromUnitVectors(leg.refDir,leg.desiredDir);
  leg.hipWorldQ.copy(leg.deltaQ).multiply(leg.baseQ);
  hip.quaternion.copy(leg.invQ.copy(rig.pelvisQ).invert()).multiply(leg.hipWorldQ);
  leg.baseQ.copy(leg.hipWorldQ).multiply(rig.rest[knee.name]);
  leg.refDir.copy(leg.lowerDir).applyQuaternion(leg.baseQ);
  leg.desiredDir.copy(leg.A).sub(leg.K).normalize();
  leg.deltaQ.setFromUnitVectors(leg.refDir,leg.desiredDir);
  leg.kneeWorldQ.copy(leg.deltaQ).multiply(leg.baseQ);
  knee.quaternion.copy(leg.invQ.copy(leg.hipWorldQ).invert()).multiply(leg.kneeWorldQ);
  foot.quaternion.copy(leg.invQ.copy(leg.kneeWorldQ).invert()).multiply(leg.worldQ);
  leg.debug.ankle.copy(leg.A);
}
function measureContact(rig,groundY) {
  const sc=rig.scale;let floorPen=0,maxError=0;
  for(const leg of rig.legs){
    const d=leg.debug;d.planted=rig.mode!=='reduced'&&leg.stance&&leg.locked;d.pitch=leg.pitch;
    d.ankle.setFromMatrixPosition(leg.foot.matrixWorld);
    // Foot world rotation without bind; heel/toe real model-space probes.
    leg.foot.matrixWorld.decompose(rig.tmp,rig.qScratch,rig.tmp3);
    rig.qScratch.multiply(rig.qScratch2.copy(leg.restFootQ).invert());
    rig.tmp.set(0,(SOLE_Y-.135)*sc,HEEL_Z*sc).applyQuaternion(rig.qScratch).add(d.ankle);d.heelY=rig.tmp.y;
    rig.tmp.set(0,(SOLE_Y-.135)*sc,TOE_Z*sc).applyQuaternion(rig.qScratch).add(d.ankle);d.toeY=rig.tmp.y;
    floorPen=Math.max(floorPen,groundY+SOLE_Y*sc-Math.min(d.heelY,d.toeY));
    contactOffset(leg.lastPhase,leg.pitch,sc,leg.offset);
    d.contact.copy(leg.offset).applyQuaternion(rig.qScratch).add(d.ankle);
    // Compare the selected contact point against its expected flat-foot
    // world anchor. Ignore the intentional release/replant on impossible reach.
    d.anchor.copy(leg.offset).applyQuaternion(leg.yawQ).add(leg.anchor);
    d.anchor.y=groundY+SOLE_Y*sc;
    d.drift=d.planted&&d.reachable?Math.hypot(d.contact.x-d.anchor.x,d.contact.z-d.anchor.z):0;
    maxError=Math.max(maxError,d.drift);
  }
  rig.metrics.floorPenetration=floorPen;rig.metrics.maxPlantError=maxError;
  rig.metrics.state=rig.mode;rig.metrics.speed=rig.speed;rig.metrics.phase=rig.phase;rig.metrics.stride=rig.stride;
}

// speed: actual world m/s provided by the collision controller. The actor's
// planar displacement additionally drives phase, making standing at a wall
// or an interrupted guide stop rather than cycling in place.
export function updateMotionRig(rig,speed,dt,{reduced=false,turnDelta=null,groundY=.08,attentionYaw=0,style='default'}={}) {
  if(!rig?.root)return;
  dt=clamp(Number.isFinite(dt)?dt:0,0,.25);
  if(dt<=0)return;
  speed=clamp(Number.isFinite(speed)?speed:0,0,4.0);
  rig.clock+=dt;rig.frame++;rig.lastGround=groundY;refreshActor(rig,groundY);
  const actualDist=rig.initialized?Math.hypot(rig.pos.x-rig.previousPos.x,rig.pos.z-rig.previousPos.z):0;
  const actorTurn=rig.initialized?yawDiff(rig.yaw,rig.lastYaw):0;
  const teleport=!rig.initialized||actualDist>Math.max(.76,speed*dt*2+.26)||rig.wasReduced!==reduced;
  rig.previousPos.copy(rig.pos);rig.lastYaw=rig.yaw;rig.initialized=true;rig.wasReduced=reduced;
  if(teleport){
    rig.phase=0;rig.motion=0;rig.speed=0;rig.mode='idle';rig.drop=.011;rig.stopTime=0;rig.turnBias=0;rig.settleLeg=-1;rig.weight=0;rig.attention=0;rig.accel=0;
    for(const leg of rig.legs){leg.anchor.copy(leg.neutral);leg.ankleTarget.copy(leg.neutral);leg.stopFrom.copy(leg.neutral);leg.stopYaw=rig.yaw;leg.desiredYaw=rig.yaw;leg.lastPhase=0;leg.pitch=0;leg.flat.copy(leg.neutral);leg.anchorYaw=rig.yaw;leg.locked=true;leg.stance=true;leg.stopLift=0;}
  }
  if(reduced){
    // User-requested reduced motion: preserve static, grounded bind silhouette
    // while all essential actor movement and interactions remain in the caller.
    resetBones(rig);rig.root.updateMatrixWorld(true);
    rig.mode='reduced';rig.phase=0;rig.motion=0;rig.speed=0;rig.metrics.state='reduced';rig.metrics.speed=0;rig.metrics.phase=0;rig.metrics.floorPenetration=0;rig.metrics.maxPlantError=0;
    for(const leg of rig.legs){leg.debug.planted=false;leg.debug.pitch=0;leg.locked=false;leg.stance=false;}
    return;
  }
  const dist=teleport?0:actualDist, traveledSpeed=dist/Math.max(dt,.008);
  // Distance is authoritative. The speed hint smooths tiny numerical fluctuations,
  // but cannot start an in-place gait if the actor didn't actually move.
  const measured=traveledSpeed>.035?Math.min(3.3,mix(traveledSpeed,speed,.10)):0;
  const priorSpeed=rig.speed;
  rig.speed=mix(rig.speed,measured,exp(measured>rig.speed?15:12,dt));
  rig.accel=mix(rig.accel,clamp((rig.speed-priorSpeed)/dt,-3,3),exp(7,dt));
  rig.attention=mix(rig.attention,clamp(Number.isFinite(attentionYaw)?attentionYaw:0,-.48,.48),exp(6,dt));
  rig.staffStyle=mix(rig.staffStyle,style==='staff'?1:0,exp(4,dt));
  const moving=measured>.09;
  rig.motion=mix(rig.motion,moving?clamp(rig.speed/.72,0,1):0,exp(moving?8:10,dt));
  rig.turnBias=mix(rig.turnBias,clamp((Number.isFinite(turnDelta)?turnDelta:actorTurn)/Math.max(dt,.017)*.055,-.21,.21),exp(10,dt));
  if(moving){
    if(rig.mode==='idle'||rig.mode==='stop'||rig.mode==='turn')startGait(rig);
    // 1.35–1.55 m/s normal walk: roughly 1.35–1.52 m per full cycle.
    // At slowly accelerating speed, shorten the stride rather than freezing.
    const strideTarget=clamp(.64+rig.speed*.55,.68,1.63);
    rig.stride=mix(rig.stride,strideTarget,exp(9,dt));
    if(rig.mode==='start'&&rig.motion>.80)rig.mode='walk';
    // Use the same world-scaled effective stride as the foot targets.
    // This prevents the swing from jumping after a longer world-locked stance
    // when a small NPC or a slowly moving actor has a shortened stride.
    rig.phase=wrap(rig.phase+dist/(rig.stride*rig.scale*Math.max(.30,rig.motion)));
    planWalking(rig,dt,groundY,actorTurn);
  }else {
    if(rig.mode==='start'||rig.mode==='walk')beginStop(rig);
    // Actual heading changes, including slow pivots, build up an angular
    // mismatch to the fixed feet; the settle planner chooses discrete steps.
    planIdleStop(rig,dt,groundY,actorTurn/dt);
  }
  // Reset only skeletal transforms. The actor root position/quaternion remains
  // available for world collision and camera anchoring exactly as supplied.
  resetBones(rig);posePelvis(rig,dt);
  rig.root.updateMatrixWorld(true);
  rig.bones.Root.matrixWorld.decompose(rig.tmp,rig.pelvisQ,rig.tmp3);
  for(const leg of rig.legs)solveLeg(leg,rig,groundY);
  rig.root.updateMatrixWorld(true);measureContact(rig,groundY);
}
