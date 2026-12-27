// Rocketbox-specific contact-aware solver for the complete donor hierarchy.
// Reuses the accepted contact planner; no change to legacy locomotion.js.
// This animates the pose only. The Rapier/controller-owned actor transform is read,
// never overwritten. World-space shoe contacts use an analytic two-link leg solve.
import { Vector3, Quaternion, Euler, Box3, Matrix4 } from 'three';
import { WALK_CAPTURE } from './rocketbox-walk-capture.js';
import { LOWER_CAPTURE } from './rocketbox-lower-capture.js';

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
const CORE=['Root','Spine','Head','Hip_L','Hip_R','Knee_L','Knee_R','Foot_L','Foot_R','UpperArm_L','UpperArm_R','Forearm_L','Forearm_R'];
const semantic=Object.freeze({Root:'Bip01_Pelvis',Spine:'Bip01_Spine',Spine1:'Bip01_Spine1',Spine2:'Bip01_Spine2',Neck:'Bip01_Neck',Head:'Bip01_Head',Hip_L:'Bip01_L_Thigh',Hip_R:'Bip01_R_Thigh',Knee_L:'Bip01_L_Calf',Knee_R:'Bip01_R_Calf',Foot_L:'Bip01_L_Foot',Foot_R:'Bip01_R_Foot',Toe_L:'Bip01_L_Toe0',Toe_R:'Bip01_R_Toe0',Clavicle_L:'Bip01_L_Clavicle',Clavicle_R:'Bip01_R_Clavicle',UpperArm_L:'Bip01_L_UpperArm',UpperArm_R:'Bip01_R_UpperArm',Forearm_L:'Bip01_L_Forearm',Forearm_R:'Bip01_R_Forearm',Hand_L:'Bip01_L_Hand',Hand_R:'Bip01_R_Hand'});
export const ROCKETBOX_COAT='Rocketbox authored white coat teal textile skin';
export const ROCKETBOX_SHOE_MATERIALS=Object.freeze(['Rocketbox shoe sole','Rocketbox leather shoes']);
const finite=v=>[v.x,v.y,v.z].every(Number.isFinite);
const materialNames=o=>(Array.isArray(o.material)?o.material:[o.material]).filter(Boolean).map(m=>m.name);
const isFootBone=(n,s)=>n===semantic['Foot_'+s]||n===semantic['Toe_'+s];
/** Independent measured rest geometry, takes the complete 80-bone hierarchy.
 * No source-unit assumptions or legacy donor shoe dependency. */
export function analyzeRocketbox(root){
 if(!root?.isObject3D)throw Error('Rocketbox model missing');
 root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),all=new Map(),bones={},materials=new Set(),points={L:[],R:[]},eyes=V(),torso=V(),p=V();
 root.traverse(o=>{if(o.isBone){if(all.has(o.name))throw Error('duplicate donor bone');all.set(o.name,o)}if(o.isCamera||o.isLight)throw Error('unexpected camera/light')});
 if(all.size!==80)throw Error('expected full 80 donor bones');
 for(const [alias,name] of Object.entries(semantic)){const bone=all.get(name);if(!bone)throw Error('missing '+name);bones[alias]=bone}
 for(const side of ['L','R'])if(bones['Hip_'+side].parent!==bones.Spine||bones['Knee_'+side].parent!==bones['Hip_'+side]||bones['Foot_'+side].parent!==bones['Knee_'+side]||bones['Toe_'+side].parent!==bones['Foot_'+side])throw Error('unsupported donor leg hierarchy');
 const restPositions=new Map([...all].map(([n,b])=>[n,b.getWorldPosition(V()).applyMatrix4(inv)]));let total=0,eyeCount=0,coatCount=0,torsoCount=0,soleCount=0;const inverses=new Map();
 root.traverse(o=>{
 if(!o.isMesh)return;
 if(!o.isSkinnedMesh)throw Error('unbound mesh in donor');
 const a=o.geometry.attributes.position,si=o.geometry.attributes.skinIndex,sw=o.geometry.attributes.skinWeight,names=materialNames(o);
 names.forEach(n=>materials.add(n));if(!a||!si||!sw||a.count!==si.count||a.count!==sw.count||o.skeleton.bones.length!==80||!o.skeleton.bones.every(b=>all.get(b.name)===b))throw Error('invalid donor skin/skeleton');
 for(let j=0;j<80;j++){const bn=o.skeleton.bones[j].name,arr=o.skeleton.boneInverses[j]?.elements;if(!arr||!arr.every(Number.isFinite))throw Error('nonfinite inverse bind');const prev=inverses.get(bn);if(prev&&arr.some((v,k)=>Math.abs(v-prev[k])>1e-3))throw Error('inconsistent donor inverse bind');inverses.set(bn,arr.slice())}
 const isShoe=names.some(n=>ROCKETBOX_SHOE_MATERIALS.includes(n)),isEye=names.includes('Eye whites'),isCoat=names.includes(ROCKETBOX_COAT);total+=a.count;if(isCoat)coatCount+=a.count;
 for(let i=0;i<a.count;i++){
 let sum=0,footL=0,footR=0,sideL=0,sideR=0;
 for(let j=0;j<4;j++){const w=sw.getComponent(i,j),ix=si.getComponent(i,j);if(!Number.isFinite(w)||w<0||!Number.isInteger(ix)||ix<0||ix>=80)throw Error('invalid donor weights');sum+=w;const bn=o.skeleton.bones[ix].name;if(bn.includes('_L_'))sideL+=w;if(bn.includes('_R_'))sideR+=w;if(isFootBone(bn,'L'))footL+=w;if(isFootBone(bn,'R'))footR+=w}
 if(Math.abs(sum-1)>.025)throw Error('donor weights not normalized');
 if(!isShoe&&!isEye&&!isCoat)continue;
 o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld).applyMatrix4(inv);if(!finite(p))throw Error('invalid actual anatomy vertex');
 if(isEye){eyes.add(p);eyeCount++}
 if(isCoat&&p.y>1.32&&p.y<1.69&&Math.abs(p.x)<.20&&p.z>.045){torso.add(p);torsoCount++}
 if(isShoe){const side=sideL>sideR?'L':'R',weight=side==='L'?footL:footR;if(p.y<.045){if(weight<.95)throw Error('actual sole not bound to foot or toe');points[side].push({mesh:o,index:i,point:p.clone()});soleCount++}}
 }
 });
 if(total<3000||total>100000||eyeCount<100||coatCount<500||torsoCount<30||soleCount<100||inverses.size!==80||!materials.has('Hero skin PBR')||!materials.has('Hero dark curl groom')||!ROCKETBOX_SHOE_MATERIALS.every(n=>materials.has(n)))throw Error('missing distinct actual donor anatomy');
 const forward=eyes.divideScalar(eyeCount).sub(restPositions.get(semantic.Head)).setY(0).normalize();
 if(!finite(forward)||forward.z<.92)throw Error('anatomical face must point +Z');
 const bounds=new Box3().setFromObject(root,true),size=bounds.getSize(V());if(!finite(size)||size.y<1.85||size.y>2.22||size.x<1.10||size.x>1.80||size.z>.62||bounds.min.y<-.025||bounds.min.y>.025)throw Error('unsafe donor A-bind envelope');
 for(const side of ['L','R']){let s=points[side],ys=s.map(p=>p.point.y),zs=s.map(p=>p.point.z),ankle=restPositions.get(semantic['Foot_'+side]);if(s.length<45||Math.min(...ys)<-.025||Math.min(...ys)>.025||Math.min(...zs)-ankle.z>-.055||Math.max(...zs)-ankle.z<.12)throw Error('actual sole support incomplete');}
 return {all,bones,restPositions,points,materials,stats:{joints:all.size,vertices:total,eyeCount,coatCount,soleCount,torsoCount,forward:forward.toArray(),size:size.toArray(),bounds:[bounds.min.toArray(),bounds.max.toArray()]}};
}
/** Full donor skeleton. Semantic aliases are controller handles only; all bones keep
 * exact names and hierarchy, incl. eyes, jaw, fingers, toes and upper torso. */
export function createRocketboxRig(root,anatomy=analyzeRocketbox(root)){
 const {all,bones,restPositions,points}=anatomy,rest=new Map(),restPos=new Map(),restActorQ=new Map(),actorInv=root.getWorldQuaternion(Q()).invert();
 for(const [n,b] of all){rest.set(n,b.quaternion.clone());restPos.set(n,b.position.clone());restActorQ.set(n,actorInv.clone().multiply(b.getWorldQuaternion(Q())).normalize())}
 root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false}});
 const legs=['L','R'].map((s,i)=>{
 const hip=bones['Hip_'+s],knee=bones['Knee_'+s],foot=bones['Foot_'+s],hipLocal=restPositions.get(hip.name).clone(),ankleLocal=restPositions.get(foot.name).clone(),kneeLocal=restPositions.get(knee.name);
 const sole=points[s].map(a=>({...a,offset:a.point.clone().sub(ankleLocal)}));
 const heel=V(),toe=V();let nh=0,nt=0;
 for(const v of sole){if(v.offset.z<-.05){heel.add(v.offset);nh++}else if(v.offset.z>.10){toe.add(v.offset);nt++}}
 const shoeHeading=nh&&nt?Math.atan2(toe.x/nt-heel.x/nh,toe.z/nt-heel.z/nh):0;
 const shoeYawCorrection=clamp(Math.sign(hipLocal.x)*5*Math.PI/180-shoeHeading,-.20,.20);

 return {s,i,hip,knee,foot,hipLocal,ankleLocal,sole,restFootQ:restActorQ.get(foot.name).clone(),upperDir:knee.position.clone().normalize(),lowerDir:foot.position.clone().normalize(),shoeYawCorrection,l1:hipLocal.distanceTo(kneeLocal),l2:kneeLocal.distanceTo(ankleLocal),
 anchor:V(),anchorYaw:0,locked:false,stance:false,lastPhase:0,pitch:0,
 ankleTarget:V(),neutral:V(),nominal:V(),flat:V(),swingCorrection:V(),start:V(),stopFrom:V(),stopYaw:0,stopPitch:0,stopLift:0,worldQ:Q(),yawQ:Q(),desiredYaw:0,solePoint:V(),H:V(),K:V(),A:V(),D:V(),pole:V(),refDir:V(),desiredDir:V(),offset:V(),hipWorldQ:Q(),kneeWorldQ:Q(),baseQ:Q(),deltaQ:Q(),invQ:Q(),parentQ:Q(),lastContact:V(),debug:{phase:0,planted:false,pitch:0,contact:V(),anchor:V(),ankle:V(),heelY:0,toeY:0,drift:0,reachable:true}};
 });
 const rig={kind:'rocketbox',root,bones,all,rest,restPos,restActorQ,restPositions,anatomy,legs,phase:0,mode:'idle',motion:0,speed:0,stride:1.4,drop:.012,clock:0,stopTime:0,turnTime:0,turnStartYaw:0,initialized:false,wasReduced:false,frame:0,scale:1,lastYaw:0,settleLeg:-1,settleElapsed:0,settleDuration:.26,settleTarget:V(),settleYaw:0,idleSupport:0,weight:0,attention:0,accel:0,staffStyle:0,
 pos:V(),previousPos:V(),travel:V(),forward:V(0,0,1),side:V(1,0,0),rootQ:Q(),rootScale:V(1,1,1),pelvisQ:Q(),qScratch:Q(),qScratch2:Q(),actorAxisQ:Q(),euler:new Euler(0,0,0,'YXZ'),tmp:V(),tmp2:V(),tmp3:V(),matScratch:new Matrix4(),yaw:0,turnBias:0,metrics:{state:'idle',speed:0,phase:0,stride:1.4,plantReleases:0,floorPenetration:0,maxPlantError:0}};
 return rig;
}
function resetBones(rig){
 for(const [n,b] of rig.all){b.quaternion.copy(rig.rest.get(n));b.position.copy(rig.restPos.get(n))}
}
// Delta is in anatomical actor-rest axes, not the donor's local source X/Y/Z.
// Convert into each actual rest basis, while parent chains remain intact.
function boneDelta(rig,name,x,y=0,z=0){
 const b=rig.bones[name];if(!b)return;
 rig.euler.set(x,y,z,'YXZ');rig.actorAxisQ.setFromEuler(rig.euler);
 const q=rig.restActorQ.get(b.name);rig.qScratch.copy(q).invert().multiply(rig.actorAxisQ).multiply(q);
 b.quaternion.copy(rig.rest.get(b.name)).multiply(rig.qScratch).normalize();
}
const SOLE_Y=.003; // visual clearance over physical ground, not a legacy shoe dimension
function contactPitch(p) {
  if(p<.09)return mix(-.13,0,ease(p/.09)); // heel strike then foot flat
  if(p<.43)return 0;
  if(p<STANCE)return .22*ease((p-.43)/(STANCE-.43)); // heel rises toward push-off
  const t=(p-STANCE)/(1-STANCE);return mix(.22,-.13,ease(t)); // swing recovery
}
function contactOffset(leg,pitch,scale,out){
 // Independently measured real support vertices. The support point minimizing
 // rolled height determines the heel-toe pivot; no hardcoded old shoe lengths.
 const sn=Math.sin(pitch),cs=Math.cos(pitch);let best=Infinity,selected=leg.sole[0];
 for(const v of leg.sole){const q=v.offset,y=q.y*cs-q.z*sn;if(y<best){best=y;selected=v}}
 out.copy(selected.offset).multiplyScalar(scale);return selected;
}
function ankleForPlan(leg,rig,groundY,pitch,p,flatAnkle,lift,out){
 const sc=rig.scale;contactOffset(leg,pitch,sc,leg.offset);leg.flat.copy(flatAnkle);
 leg.yawQ.setFromAxisAngle(AXIS_Y,leg.desiredYaw+(lowerClipEnabled(rig)?leg.shoeYawCorrection:0));rig.qScratch.setFromAxisAngle(AXIS_X,pitch);leg.worldQ.copy(leg.yawQ).multiply(rig.qScratch);
 rig.tmp.copy(leg.offset).applyQuaternion(leg.yawQ);rig.tmp2.copy(leg.offset).applyQuaternion(leg.worldQ);
 out.copy(flatAnkle);out.x+=rig.tmp.x-rig.tmp2.x;out.z+=rig.tmp.z-rig.tmp2.z;out.y=groundY+SOLE_Y*sc-rig.tmp2.y+lift;
 if(rig.groundAt){
   // Optional authored stepped floor. Check real heel/toe/side support
   // extrema rather than binding both feet to the capsule's current level.
   if(!leg.terrainProbes){const rows=leg.sole.map(v=>v.offset);const extrema=[];for(const axis of ['x','y','z'])for(const sign of [-1,1])extrema.push(rows.reduce((best,p)=>p[axis]*sign>best[axis]*sign?p:best,rows[0]));leg.terrainProbes=[...new Set(extrema),...rows.filter((_,i)=>i%Math.max(1,Math.floor(rows.length/12))===0)];}
   let support=-Infinity;for(const offset of leg.terrainProbes){rig.tmp.copy(offset).multiplyScalar(sc).applyQuaternion(leg.worldQ);const y=rig.groundAt(out.x+rig.tmp.x,out.z+rig.tmp.z);if(Number.isFinite(y))support=Math.max(support,y+SOLE_Y*sc-rig.tmp.y);}
   if(Number.isFinite(support))out.y=support+lift;
 }
 leg.worldQ.multiply(leg.restFootQ).normalize();
}
// Only the playable Rocketbox uses this candidate. Explicit rollback retains
// the complete V52 leg planner, neutral placement, yaw and pelvis solver.
function lowerClipEnabled(rig){return rig.lowerCaptureEnabled!==false&&rig.staffStyle<=.01;}
function lowerSample(track,t){const u=clamp(t,0,1)*(track.length-1),i=Math.min(track.length-2,Math.floor(u));return mix(track[i],track[i+1],u-i);}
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
    if(lowerClipEnabled(rig)){
      // .20 m relaxed placement; true shoe inner edges still clear.
      // Derive normalized width from actual leg length, not scene units.
      const targetX=Math.sign(leg.hipLocal.x)*(leg.l1+leg.l2)*.108;
      leg.neutral.addScaledVector(rig.side,(targetX-leg.ankleLocal.x)*rig.scale);
    }
    leg.neutral.y=groundY+leg.ankleLocal.y*rig.scale;
  }
}
function nominalForPhase(leg,rig,p,groundY) {
  // For 60% stance, displacement equals 0.60 stride. The balanced
  // forward/rear targets are symmetric around the hip in steady locomotion.
  const travel=rig.stride*rig.scale*Math.max(.30,rig.motion)*STANCE*.5;
  let along;
  if(p<STANCE)along=mix(travel,-travel,p/STANCE);
  else {
    const t=(p-STANCE)/(1-STANCE),shape=lowerClipEnabled(rig)?mix(ease(t),lowerSample(LOWER_CAPTURE.slideFreeForward,t),.55):ease(t);
    along=mix(-travel,travel,shape);
  }
  leg.nominal.copy(leg.neutral).addScaledVector(rig.forward,along);
  if(lowerClipEnabled(rig)){
    // Conservative walking width .18 m vs source .10-.165 and old .27:
    // wider shoes and true visible clearances take priority over exact donor width.
    const inward=(leg.l1+leg.l2)*.011*rig.motion;
    leg.nominal.addScaledVector(rig.side,-Math.sign(leg.hipLocal.x)*inward*rig.scale);
    if(p>=STANCE){const t=(p-STANCE)/(1-STANCE);
      leg.nominal.addScaledVector(rig.side,Math.sign(leg.hipLocal.x)*lowerSample(LOWER_CAPTURE.lateralResidualM,t)*rig.scale*rig.motion*.6);}
  }else if(p>=STANCE)leg.nominal.addScaledVector(rig.side,(leg.i?1:-1)*.025*Math.sin(Math.PI*(p-STANCE)/(1-STANCE))*rig.motion);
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
    const capturedSwingPitch=lowerClipEnabled(rig)&&!stance?clamp(lowerSample(LOWER_CAPTURE.swingPitchResidualRad,(p-STANCE)/(1-STANCE))*.47,-.05,.29):0;
    leg.pitch=(contactPitch(p)+capturedSwingPitch)*rig.motion;
    const swing=clamp((p-STANCE)/(1-STANCE),0,1),proceduralLift=Math.sin(Math.PI*swing)*(.070+.025*clamp(rig.speed/1.7,0,1));
    const lift=stance?0:(lowerClipEnabled(rig)?mix(proceduralLift,lowerSample(LOWER_CAPTURE.toeClearanceM,swing)*(leg.l1+leg.l2)/LOWER_CAPTURE.sourceLegLengthM,.32):proceduralLift)*sc*rig.motion;
    const flat=stance&&leg.locked?leg.anchor:leg.nominal;
    ankleForPlan(leg,rig,groundY,leg.pitch,p,flat,lift,leg.ankleTarget);
    leg.lastPhase=p;leg.stance=stance;leg.debug.phase=p;
  }
}
// Source-derived actor-relative rotation vectors. Root translation/orientation,
// floor, phase, support planner and leg solver remain completely controller-owned.
const CAPTURE_LIMITS=Object.freeze({Spine1:.085,Spine2:.085,Clavicle_L:.035,Clavicle_R:.035,UpperArm_L:.28,UpperArm_R:.28,Forearm_L:.25,Forearm_R:.25,Hand_L:.09,Hand_R:.09});
const CAPTURE_TRACKS=Object.freeze(Object.entries(WALK_CAPTURE.rotationVectors));
// Periodic low-pass fit of the existing licensed 34-sample cycle. The source
// values are retained, but a short Fourier series gives continuous value,
// velocity and acceleration across every sample and the loop seam.
const UPPER_HARMONICS=Object.freeze([1,.86,.42]);
const SMOOTH_CAPTURE_TRACKS=Object.freeze(CAPTURE_TRACKS.map(([name,rows])=>{
 const n=rows.length-1,c=Array.from({length:3},()=>[0,0,0]),s=Array.from({length:3},()=>[0,0,0]),mean=[0,0,0];
 for(let i=0;i<n;i++)for(let a=0;a<3;a++){
  mean[a]+=rows[i][a]/n;
  for(let h=1;h<=3;h++){
   const phase=i/n*TAU*h,w=2/n*UPPER_HARMONICS[h-1];c[h-1][a]+=rows[i][a]*Math.cos(phase)*w;s[h-1][a]+=rows[i][a]*Math.sin(phase)*w;
  }
 }
 return [name,{mean,c,s}];
}));
function upperCaptureEnabled(rig){return rig.upperCaptureEnabled!==false&&rig.staffStyle<=.01;}
function sampleSmoothCapture(track,theta,out){
 const {mean,c,s}=track;let x=mean[0],y=mean[1],z=mean[2];
 for(let i=0;i<3;i++){const co=Math.cos(theta*(i+1)),si=Math.sin(theta*(i+1));x+=c[i][0]*co+s[i][0]*si;y+=c[i][1]*co+s[i][1]*si;z+=c[i][2]*co+s[i][2]*si;}
 return out.set(x,y,z);
}

function captureWeight(rig){return rig.captureEnabled===false||rig.staffStyle>.01?0:ease((rig.speed-.50)/.44)*(1-ease((rig.speed-1.75)/.45))*Math.min(1,rig.motion);}
function sampleCapture(track,phase,out){
 const u=wrap(phase)*(track.length-1),i=Math.floor(u),t=u-i,a=track[i],b=track[i+1];
 return out.set(mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t));
}
function captureSide(phase){
 const a=WALK_CAPTURE.pelvisSideMetres,u=wrap(phase)*(a.length-1),i=Math.floor(u);
 return mix(a[i],a[i+1],u-i);
}
function applyCapturedPose(rig,weight){
 if(weight<=0)return;
 const smooth=upperCaptureEnabled(rig);
 for(const [name,track] of (smooth?SMOOTH_CAPTURE_TRACKS:CAPTURE_TRACKS)){
  const b=rig.bones[name];if(!b)continue;
  const v=smooth?sampleSmoothCapture(track,rig.phase*TAU,rig.tmp3):sampleCapture(track,rig.phase,rig.tmp3);
  const length=v.length();if(length<1e-7)continue;
  const cap=CAPTURE_LIMITS[name],angle=(smooth?length/Math.pow(1+Math.pow(length/cap,4),.25):Math.min(length,cap))*weight;
  // Conjugation into actual target parent-rest basis. No skeleton position,
  // size, bone names or controller transform are written by imported data.
  rig.actorAxisQ.setFromAxisAngle(v.multiplyScalar(1/length),angle);
  const q=rig.restActorQ.get(b.name);
  rig.qScratch.copy(q).multiply(rig.qScratch2.copy(rig.rest.get(b.name)).invert());
  rig.qScratch2.copy(rig.qScratch).invert().multiply(rig.actorAxisQ).multiply(rig.qScratch);
  b.quaternion.premultiply(rig.qScratch2).normalize();
 }
}
// Stable relaxed neutral standing pose, also used by intro clone and reduced-motion.
function poseUpper(rig,m,theta){
 const capture=captureWeight(rig),pm=m*(1-(upperCaptureEnabled(rig)?.63:.80)*capture);
 const twist=m*Math.cos(theta)*.066+rig.turnBias*.13;
 const lean=clamp(.027*m+.009*rig.accel,-.025,.055);
 boneDelta(rig,'Root',lean*.38,twist*.45,m*Math.sin(theta)*.022-rig.turnBias*.06);
 boneDelta(rig,'Spine',lean*.38,-twist*.27,-rig.weight*.34);
 boneDelta(rig,'Spine1',lean*.22,-twist*.30*(1-.65*capture),-rig.weight*.28);
 boneDelta(rig,'Spine2',-.006*m,-twist*.31*(1-.65*capture)+rig.turnBias*.16,-rig.weight*.22+rig.turnBias*.10);
 boneDelta(rig,'Neck',-.006*m,rig.turnBias*.23,-rig.weight*.13);
 boneDelta(rig,'Head',-.008*m,rig.attention+rig.turnBias*.32,-rig.weight*.17);
 const swing=.24*pm*Math.cos(theta-.18);
 for(const [i,s] of ['L','R'].entries()){
  const sign=i?-1:1,a=sign*swing;
  boneDelta(rig,'Clavicle_'+s,0,-a*.11,-sign*.009*m);
  // Artist-reviewed neutral A-bind lowering exactly 38 degrees around actor -Z on left.
  boneDelta(rig,'UpperArm_'+s,a+.025*m,sign*.026*m,-sign*(38*Math.PI/180));
  boneDelta(rig,'Forearm_'+s,-.095-.13*pm*(.5+.5*Math.sin(theta-.5+i*Math.PI)));
  boneDelta(rig,'Hand_'+s,-.036*pm*Math.cos(theta+i*Math.PI),sign*.025*m,sign*.025);
  // Retain full finger chains. A small proximal curl on real local hinge, no
  // rigid finger remap, displacement remains tiny and is not animated at idle.
  for(let j=1;j<=4;j++){
   const b=rig.all.get('Bip01_'+s+'_Finger'+j);if(!b)continue;
   rig.qScratch.setFromAxisAngle(AXIS_X,sign*.018*m);
   b.quaternion.copy(rig.rest.get(b.name)).multiply(rig.qScratch).normalize();
  }
 }
 applyCapturedPose(rig,capture);
}
function smoothUpperFollow(rig,dt){
 if(!upperCaptureEnabled(rig))return;
 // The pelvis must follow actual leg reach. Filter only the presentation
 // above the thigh parent (Spine), not pelvis or shoe contacts. Distribute a
 // bounded axial correction over Spine1/Spine2, which have no leg descendants.
 if(!Number.isFinite(rig.upperDrop))rig.upperDrop=rig.drop;
 rig.upperDrop=mix(rig.upperDrop,rig.drop,exp(11,dt));
 const correction=.027*Math.tanh((rig.drop-rig.upperDrop)/.027)*rig.scale;
 for(const [name,fraction] of [['Spine1',.55],['Spine2',.45]]){
  const b=rig.bones[name];if(!b)continue;
  b.parent.updateWorldMatrix(true,false);b.updateWorldMatrix(true,false);
  rig.tmp.setFromMatrixPosition(b.matrixWorld);rig.tmp.y+=correction*fraction;
  b.position.copy(rig.tmp.applyMatrix4(rig.matScratch.copy(b.parent.matrixWorld).invert()));
 }
}
function posePelvis(rig,dt){
 const sc=rig.scale,m=rig.motion,theta=rig.phase*TAU;let required=0;
 for(const leg of rig.legs){rig.tmp.copy(leg.hipLocal).applyMatrix4(rig.root.matrixWorld);const dx=leg.ankleTarget.x-rig.tmp.x,dz=leg.ankleTarget.z-rig.tmp.z,l=(leg.l1+leg.l2)*sc-(lowerClipEnabled(rig)?.004:.012)*sc;const h=Math.sqrt(Math.max(.05,l*l-dx*dx-dz*dz));required=Math.max(required,(rig.tmp.y-leg.ankleTarget.y-h)/sc+(lowerClipEnabled(rig)?.001:.006))}
 const base=lowerClipEnabled(rig)?(.001+m*(.005+.004*(.5+.5*Math.cos(theta*2)))):.012+m*(.022+.013*(.5+.5*Math.cos(theta*2))),desired=clamp(Math.max(base,required),lowerClipEnabled(rig)?0:.008,.175);rig.drop=Math.max(desired,mix(rig.drop,desired,exp(12,dt)));
 const support=rig.settleLeg>=0?(rig.settleLeg===0?1:-1):0,stable=(1-m)*(.008*Math.sin(rig.clock*.63)+support*.018);const captured=captureWeight(rig),side=captured>0?mix(Math.sin(theta)*.022,captureSide(rig.phase),captured):Math.sin(theta)*.022;rig.weight=mix(rig.weight,m*side+stable,exp(12,dt));
 const breathing=(1-m)*.0012*Math.sin(rig.clock*1.9);
 // Donor pelvis parent is scaled and rotated. Convert actual actor-space
 // desired pelvis position into parent-local transform, not source units.
 const b=rig.bones.Root;rig.tmp.copy(rig.restPositions.get(b.name)).add(V(rig.weight,-rig.drop+breathing,0)).applyMatrix4(rig.root.matrixWorld);b.parent.updateWorldMatrix(true,false);b.position.copy(rig.tmp.applyMatrix4(rig.matScratch.copy(b.parent.matrixWorld).invert()));
 poseUpper(rig,m,theta);smoothUpperFollow(rig,dt);
}
/** True neutral pose for intro or reduced mode, actual shoes grounded. */
export function neutralRocketbox(rig,groundY=.08){
 resetBones(rig);refreshActor(rig,groundY);rig.motion=0;rig.weight=0;rig.turnBias=0;rig.accel=0;rig.attention=0;rig.drop=.01;rig.upperDrop=rig.drop;
 for(const leg of rig.legs){leg.desiredYaw=rig.yaw;ankleForPlan(leg,rig,groundY,0,.25,leg.neutral,0,leg.ankleTarget)}
 const b=rig.bones.Root;rig.tmp.copy(rig.restPositions.get(b.name)).add(V(0,lowerClipEnabled(rig)?-.003:-.014,0)).applyMatrix4(rig.root.matrixWorld);b.parent.updateWorldMatrix(true,false);b.position.copy(rig.tmp.applyMatrix4(rig.matScratch.copy(b.parent.matrixWorld).invert()));
 poseUpper(rig,0,0);rig.root.updateMatrixWorld(true);
 for(const leg of rig.legs)solveLeg(leg,rig,groundY);
 rig.root.updateMatrixWorld(true);return rig;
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
  leg.parentQ.copy(hip.parent.getWorldQuaternion(Q()));
  leg.baseQ.copy(leg.parentQ).multiply(rig.rest.get(hip.name));
  leg.refDir.copy(leg.upperDir).applyQuaternion(leg.baseQ);
  leg.desiredDir.copy(leg.K).sub(leg.H).normalize();
  leg.deltaQ.setFromUnitVectors(leg.refDir,leg.desiredDir);
  leg.hipWorldQ.copy(leg.deltaQ).multiply(leg.baseQ);
  hip.quaternion.copy(leg.invQ.copy(leg.parentQ).invert()).multiply(leg.hipWorldQ);
  leg.baseQ.copy(leg.hipWorldQ).multiply(rig.rest.get(knee.name));
  leg.refDir.copy(leg.lowerDir).applyQuaternion(leg.baseQ);
  leg.desiredDir.copy(leg.A).sub(leg.K).normalize();
  leg.deltaQ.setFromUnitVectors(leg.refDir,leg.desiredDir);
  leg.kneeWorldQ.copy(leg.deltaQ).multiply(leg.baseQ);
  knee.quaternion.copy(leg.invQ.copy(leg.hipWorldQ).invert()).multiply(leg.kneeWorldQ);
  foot.quaternion.copy(leg.invQ.copy(leg.kneeWorldQ).invert()).multiply(leg.worldQ);
  leg.debug.ankle.copy(leg.A);
}
function measureContact(rig,groundY){
 const sc=rig.scale;let floorPen=0,maxError=0;
 for(const leg of rig.legs){
 const d=leg.debug;d.planted=rig.mode!=='reduced'&&leg.stance&&leg.locked;d.pitch=leg.pitch;d.ankle.setFromMatrixPosition(leg.foot.matrixWorld);
 // Measure actual low skinned shoe vertices (both Foot and Toe donor weights).
 let minY=Infinity,heel=Infinity,toe=Infinity,terrainPen=0;const sample=contactOffset(leg,leg.pitch,sc,leg.offset);
 for(const v of leg.sole){v.mesh.getVertexPosition(v.index,rig.tmp).applyMatrix4(v.mesh.matrixWorld);minY=Math.min(minY,rig.tmp.y);if(v.offset.z<0)heel=Math.min(heel,rig.tmp.y);else toe=Math.min(toe,rig.tmp.y);if(v===sample)d.contact.copy(rig.tmp);if(rig.groundAt&&leg.terrainProbes?.includes(v.offset)){const terrain=rig.groundAt(rig.tmp.x,rig.tmp.z);if(Number.isFinite(terrain))terrainPen=Math.max(terrainPen,terrain-rig.tmp.y)}}
 d.heelY=heel;d.toeY=toe;floorPen=Math.max(floorPen,rig.groundAt?terrainPen:groundY-minY);
 d.anchor.copy(leg.offset).applyQuaternion(leg.yawQ).add(leg.anchor);d.anchor.y=groundY+SOLE_Y*sc;
 d.drift=d.planted&&d.reachable?Math.hypot(d.contact.x-d.anchor.x,d.contact.z-d.anchor.z):0;maxError=Math.max(maxError,d.drift);
 }
 rig.metrics.floorPenetration=floorPen;rig.metrics.maxPlantError=maxError;rig.metrics.state=rig.mode;rig.metrics.speed=rig.speed;rig.metrics.phase=rig.phase;rig.metrics.stride=rig.stride;
}
// speed: actual world m/s provided by the collision controller. The actor's
// planar displacement additionally drives phase, making standing at a wall
// or an interrupted guide stop rather than cycling in place.
export function updateRocketboxRig(rig,speed,dt,{reduced=false,turnDelta=null,groundY=.08,groundAt=null,attentionYaw=0,style='default'}={}) {
  if(!rig?.root)return;
  dt=clamp(Number.isFinite(dt)?dt:0,0,.25);
  if(dt<=0)return;
  speed=clamp(Number.isFinite(speed)?speed:0,0,4.0);
  rig.groundAt=typeof groundAt==='function'?groundAt:null;rig.clock+=dt;rig.frame++;rig.lastGround=groundY;refreshActor(rig,groundY);
  const actualDist=rig.initialized?Math.hypot(rig.pos.x-rig.previousPos.x,rig.pos.z-rig.previousPos.z):0;
  const actorTurn=rig.initialized?yawDiff(rig.yaw,rig.lastYaw):0;
  const teleport=!rig.initialized||actualDist>Math.max(.76,speed*dt*2+.26)||rig.wasReduced!==reduced;
  rig.previousPos.copy(rig.pos);rig.lastYaw=rig.yaw;rig.initialized=true;rig.wasReduced=reduced;
  if(teleport){
    rig.phase=0;rig.motion=0;rig.speed=0;rig.mode='idle';rig.drop=.011;rig.upperDrop=rig.drop;rig.stopTime=0;rig.turnBias=0;rig.settleLeg=-1;rig.weight=0;rig.attention=0;rig.accel=0;
    for(const leg of rig.legs){leg.anchor.copy(leg.neutral);leg.ankleTarget.copy(leg.neutral);leg.stopFrom.copy(leg.neutral);leg.stopYaw=rig.yaw;leg.desiredYaw=rig.yaw;leg.lastPhase=0;leg.pitch=0;leg.flat.copy(leg.neutral);leg.anchorYaw=rig.yaw;leg.locked=true;leg.stance=true;leg.stopLift=0;}
  }
  if(reduced){
    // User-requested reduced motion: preserve static, grounded bind silhouette
    // while all essential actor movement and interactions remain in the caller.
    neutralRocketbox(rig,groundY);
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
  // Actual thigh parent orientation obtained independently in solveLeg.
  for(const leg of rig.legs)solveLeg(leg,rig,groundY);
  rig.root.updateMatrixWorld(true);measureContact(rig,groundY);
}
