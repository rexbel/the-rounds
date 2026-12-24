/** Independent temporal regression of actual skinned shoe centroid movement and foot joint continuity.
 * node ankle-temporal-regression.mjs /absolute/candidate
 */
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
const dir=path.resolve(process.argv[2]||'../rounds-phase-a2-candidate'),M=p=>import(pathToFileURL(path.join(dir,p)).href);
const {Vector3}=await M('node_modules/three/build/three.module.js'),{GLTFLoader}=await M('node_modules/three/examples/jsm/loaders/GLTFLoader.js'),{clone}=await M('node_modules/three/examples/jsm/utils/SkeletonUtils.js'),{createMotionRig,updateMotionRig}=await M('locomotion.js');
globalThis.self=globalThis;globalThis.createImageBitmap??=async()=>({width:64,height:64,close(){}});globalThis.ProgressEvent??=class ProgressEvent{};
const b=fs.readFileSync(path.join(dir,'public/models/doctor.glb')),g=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
function actor(){let root=clone(g.scene);root.position.y=.08;return {root,rig:createMotionRig(root)}}
function sample(a){let soles;const pos=[],heel=[],toe=[];a.root.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='Shoe sole')soles=o});soles.skeleton.update();const idx=soles.geometry.attributes.skinIndex,w=soles.geometry.attributes.skinWeight,v=new Vector3();
for(const s of ['L','R']){const bone=a.rig.bones['Foot_'+s],center=new Vector3(),verts=[];let n=0,minY=Infinity;for(let i=0;i<idx.count;i++){let match=false;for(let k=0;k<4;k++)if(w.getComponent(i,k)>.99&&soles.skeleton.bones[idx.getComponent(i,k)].name===bone.name)match=true;if(!match)continue;soles.getVertexPosition(i,v);soles.localToWorld(v);center.add(v);verts.push(v.clone());minY=Math.min(minY,v.y);n++}
const joint=bone.getWorldPosition(new Vector3());const ankle=joint.clone(),centroid=center.divideScalar(n),dir=centroid.clone().sub(joint).setY(0).normalize();verts.sort((a,b)=>a.dot(dir)-b.dot(dir));pos.push({ankle,centroid,minY,heel:verts[0],toe:verts.at(-1),locked:a.rig.legs[s==='L'?0:1].locked,phase:a.rig.legs[s==='L'?0:1].lastPhase})}
return pos}
const reports=[];for(const speed of [.35,.55,.91,1.45])for(const hz of [30,60,120]){
const a=actor();let prev,prevMode,maxAnkle=0,maxSole=0,minGround=Infinity,violations=[],dt=1/hz,frames=0;
for(let t=0;t<9;t+=dt){const v=t<.6?speed*t/.6:t<6.5?speed:t<6.9?speed*(6.9-t)/.4:0;a.root.position.z+=v*dt;updateMotionRig(a.rig,v,dt,{style:'staff'});const p=sample(a);
if(prev){for(let j=0;j<2;j++){const cur=p[j],pr=prev[j],ankle=cur.ankle.distanceTo(pr.ankle),sole=cur.centroid.distanceTo(pr.centroid);maxAnkle=Math.max(maxAnkle,ankle);maxSole=Math.max(maxSole,sole);minGround=Math.min(minGround,cur.minY);
 // Broad continuity floor: 4m/s articulated shoe speed at sub-0.95m/s travel, plus 1cm tolerance. At 60Hz this permits up to 7.67cm. Faster walking is separately reported.
 if(speed<=.91&&(ankle>4*dt+.01||sole>4*dt+.01))violations.push({t:+t.toFixed(4),foot:j,ankle:+ankle.toFixed(5),sole:+sole.toFixed(5),mode:a.rig.mode,prevMode,phase:cur.phase,priorPhase:pr.phase,locked:cur.locked,priorLocked:pr.locked});
}}prev=p;prevMode=a.rig.mode;frames++}
reports.push({speed,hz,frames,maxAnkle:+maxAnkle.toFixed(5),maxSole:+maxSole.toFixed(5),minGround:+minGround.toFixed(5),violations:violations.length,examples:violations.slice(0,3)});
}
console.log(JSON.stringify({dir,reports},null,2));if(reports.some(r=>r.violations>0||r.minGround<.065))process.exitCode=1;
