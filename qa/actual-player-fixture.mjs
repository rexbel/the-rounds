// Independent geometry fixture for the actual selected Rocketbox player.
// Does not read runtime support lists, declared forward, or its gait metrics.
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {loadGeometry} from '../test-gltf-loader.mjs';
import {selectRocketboxHero} from '../rocketbox-hero.js';
import {updateRocketboxRig} from '../rocketbox-motion.js';
import {createMotionRig,updateMotionRig as oldUpdate} from '../locomotion.js';
import fs from 'node:fs';
const raw=await loadGeometry('public/models/playable-doctor-rocketbox.glb');
const legacy=await loadGeometry('public/models/doctor.glb');
const COAT='Rocketbox authored white coat teal textile skin';
export function measureIdentity(root){
 let vertices=0,coatVertices=0,joints=new Set(),materials=new Set();
 root.traverse(o=>{if(o.isBone)joints.add(o.name);if(o.isSkinnedMesh){const n=o.geometry.attributes.position.count;vertices+=n;for(const m of Array.isArray(o.material)?o.material:[o.material]){materials.add(m.name);if(m.name===COAT)coatVertices+=n}}});
 return {vertices,coatVertices,joints:joints.size,materials:[...materials]};
}
export function makeActor(scale=1){
 const candidate={scene:clone(raw.scene)};
 const selected=selectRocketboxHero(legacy,null,candidate,reason=>{throw Error(reason)});
 assert.equal(selected.root,candidate.scene);assert.equal(selected.variant,'rocketbox-hero');assert.equal(selected.rig.root,selected.root);
 const id=measureIdentity(selected.root);assert(id.joints===80&&id.vertices===13031&&id.coatVertices>500&&id.materials.includes('Hero skin PBR')&&id.materials.includes('Hero dark curl groom'),'actual full rig and donor body required');
 selected.root.scale.setScalar(scale);selected.root.position.y=.08;
 return {root:selected.root,rig:selected.rig,role:'player',selection:selected};
}
export function freshSelected(legacyAsset=legacy){
 const candidate={scene:clone(raw.scene)};
 const selected=selectRocketboxHero(legacyAsset,null,candidate,reason=>{throw Error(reason)});
 assert.equal(selected.root,candidate.scene);assert.equal(selected.variant,'rocketbox-hero');assert.equal(selected.rig.root,selected.root);
 return selected;
}
export function updatePose(rig,speed,dt,opts={}){
 return rig.kind==='rocketbox'?updateRocketboxRig(rig,speed,dt,{groundY:.08,...opts}):oldUpdate(rig,speed,dt,opts);
}
export function actualShoeSamples(a){
 let soles=[],v=new Vector3();a.root.updateMatrixWorld(true);
 a.root.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='Rocketbox shoe sole')soles.push(o)});
 assert(soles.length>0,'actual donor sole mesh required');
 return ['L','R'].map(s=>{
  const verts=[],center=new Vector3(),ankle=a.rig.bones['Foot_'+s].getWorldPosition(new Vector3()),ids=new Set(['Bip01_'+s+'_Foot','Bip01_'+s+'_Toe0']);
  for(const o of soles){o.skeleton.update();const i=o.geometry.attributes.skinIndex,w=o.geometry.attributes.skinWeight;
    for(let j=0;j<i.count;j++){let weight=0;for(let c=0;c<4;c++)if(ids.has(o.skeleton.bones[i.getComponent(j,c)].name))weight+=w.getComponent(j,c);
      if(weight<.95)continue;o.getVertexPosition(j,v).applyMatrix4(o.matrixWorld);verts.push(v.clone());center.add(v);}
  }
  assert(verts.length>30,'actual fully foot/toe weighted geometry missing '+s);
  const centroid=center.divideScalar(verts.length),axis=centroid.clone().sub(ankle).setY(0).normalize(),sorted=verts.sort((x,y)=>x.dot(axis)-y.dot(axis));
  const floor=Math.min(...verts.map(p=>p.y)),n=verts.length;
  return {ankle,centroid,forward:axis,minY:floor,heel:sorted[0],toe:sorted.at(-1),n,locked:a.rig.legs[s==='L'?0:1].locked,phase:a.rig.legs[s==='L'?0:1].lastPhase};
 });
}
export function actualAnatomy(a){
 const eyes=new Vector3(),v=new Vector3();let count=0;
 a.root.updateMatrixWorld(true);
 a.root.traverse(o=>{if(!o.isSkinnedMesh||o.material.name!=='Eye whites')return;o.skeleton.update();const n=o.geometry.attributes.position.count;for(let i=0;i<n;i++){o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld);eyes.add(v);count++;}});
 assert(count>100,'actual approved eye geometry required');const head=a.rig.bones.Head.getWorldPosition(new Vector3()),face=eyes.divideScalar(count).sub(head).setY(0).normalize();
 const shoes=actualShoeSamples(a);return {face,toes:shoes.map(x=>x.forward)};
}
