import assert from 'node:assert/strict';
import {Vector3,PerspectiveCamera} from 'three';
import {loadGeometry} from './test-gltf-loader.mjs';
import {cameraCandidate,clearDistance,setCampusCameraBoxes} from './camera-rig.js';
import {projectGeometryClear,CAMPUS_CAMERA_BOXES} from './campus-projects.js';
import {receptionVisible} from './shift-relay.js';
setCampusCameraBoxes(CAMPUS_CAMERA_BOXES);
const makeVector=(...a)=>new Vector3(...a);
for(const [file,mobile] of [['hospital-completed-campus.glb',false],['hospital-completed-campus-mobile.glb',true]]){
 const root=(await loadGeometry('public/models/'+file)).scene;root.updateMatrixWorld(true);
 const anchor=root.getObjectByName('refReception').getWorldPosition(new Vector3());
 let pass=0,anchorPass=0,negative=0;
 for(const [dx,dz] of [[0,0],[.30,0],[-.30,0],[0,.30],[0,-.30]])for(let n=0;n<24;n++){
  const player=anchor.clone().add(makeVector(dx,0,dz)),yaw=n*Math.PI/12;
  const camera=new PerspectiveCamera(mobile?67:64,mobile?390/844:1920/963,.08,160);
  const c=cameraCandidate(player,yaw,true,mobile);camera.position.copy(c.position);
  const x=c.position.x-player.x,z=c.position.z-player.z,lead=Math.min(1.3,Math.hypot(x,z)*.25),bearing=Math.atan2(x,z);
  camera.lookAt(player.clone().add(makeVector(-Math.sin(bearing)*lead,mobile?1.37:1.22,-Math.cos(bearing)*lead)));
  const options={context:{kind:'reception'},player,camera,anchor,root,clearDistance,geometryClear:projectGeometryClear,makeVector};
  if(receptionVisible(options)){pass++;if(!dx&&!dz)anchorPass++;assert(!receptionVisible({...options,geometryClear:()=>false}));negative++}
 }
 assert(anchorPass>0&&pass>=anchorPass,file+' no safe physical reception view');
 const badCamera=new PerspectiveCamera(64,1,.08,160);badCamera.position.set(-14,2,anchor.z);badCamera.lookAt(anchor.x,1.65,anchor.z);badCamera.updateProjectionMatrix();
 const bad={context:{kind:'reception'},player:anchor.clone(),camera:badCamera,anchor,root,clearDistance,geometryClear:projectGeometryClear,makeVector};
 assert(!receptionVisible(bad),file+' through actual outer wall must not allow pickup');
 console.log(file,'actual source visible pickup bearings',pass,'of 120, at exact reception anchor',anchorPass,'independent blocked mutations',negative);
}
