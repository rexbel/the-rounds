import * as T from 'three';
import {EntryTurntable} from './entry-turntable.js';
import {createPublicControlRoom,controlRoomCamera,createPublicWordmark} from './public-control-room.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {DIRECTORY,LANDMARKS,createDirectoryCanvas,drawDirectory} from './campus-map.js';
export const ENTRY_RESOURCES=Object.freeze(['hospital','doctor','landscape','streetscape','directory','physics','vignette']);
export class EntryState{
 constructor(){this.phase='loading';this.completed=new Set();this.total=ENTRY_RESOURCES.length;this.progress=0;}
 complete(id){if(this.phase!=='loading'||!ENTRY_RESOURCES.includes(id))return this.progress;this.completed.add(id);this.progress=Math.min(.95,this.completed.size/this.total);return this.progress}
 ready(){if(this.phase!=='loading'||this.completed.size!==this.total)return false;this.phase='await-start';this.progress=1;return true}
 fail(){this.phase='fallback';return true}
 start(){if(this.phase!=='await-start')return false;this.phase='playing';return true}
 get playing(){return this.phase==='playing'}
}

/** Project the real map-face dimensions, not a guessed screen-space hotspot. */
export function projectDirectoryFace(marker,camera,width,height,faceWidth=DIRECTORY.width,faceHeight=DIRECTORY.height){
 if(!marker||!width||!height)return null;marker.updateWorldMatrix(true,false);camera.updateMatrixWorld(true);
 const corners=[];for(const x of [-faceWidth/2,faceWidth/2])for(const y of [-faceHeight/2,faceHeight/2]){const p=new T.Vector3(x,y,0).applyMatrix4(marker.matrixWorld).project(camera);if(p.z<-1||p.z>1)return null;corners.push([width*(p.x*.5+.5),height*(.5-p.y*.5)]);}
 let left=Math.min(...corners.map(p=>p[0])),right=Math.max(...corners.map(p=>p[0])),top=Math.min(...corners.map(p=>p[1])),bottom=Math.max(...corners.map(p=>p[1]));
 if(right<0||left>width||bottom<0||top>height)return null;const centerX=(left+right)/2,centerY=(top+bottom)/2,boxWidth=Math.max(44,right-left),boxHeight=Math.max(44,bottom-top);
 return {left:Math.max(1,Math.min(width-boxWidth-1,centerX-boxWidth/2)),top:Math.max(1,Math.min(height-boxHeight-1,centerY-boxHeight/2)),width:boxWidth,height:boxHeight};
}

export function frontFacingDirectoryProjection(marker,camera,width,height){
 if(!marker)return null;marker.updateWorldMatrix(true,false);camera.updateMatrixWorld(true);
 const normal=new T.Vector3(0,0,1).transformDirection(marker.matrixWorld),center=marker.getWorldPosition(new T.Vector3()),toCamera=camera.getWorldPosition(new T.Vector3()).sub(center).normalize();
 if(normal.dot(toCamera)<.18)return null;
 return projectDirectoryFace(marker,camera,width,height);
}
export function createEntryScene(renderer){
 const scene=new T.Scene();scene.background=new T.Color(0x020405);
 const camera=new T.PerspectiveCamera(43,1,.1,40);
 const stage=createPublicControlRoom(),wordmark=createPublicWordmark();scene.add(stage.root,wordmark.mesh);
 const hemi=new T.HemisphereLight(0xc4daef,0x31373d,1.65),key=new T.DirectionalLight(0xffd3a0,2.45),rim=new T.DirectionalLight(0x8fc4f5,2.65);key.position.set(-3,5,3);rim.position.set(4,4,-4);scene.add(hemi,key,rim);
 const lamp=new T.PointLight(0xffce94,9,5,2);lamp.position.set(-1.35,2.39,-.12);scene.add(lamp);
 const turntable=new EntryTurntable();let avatar=null,introDirectory=null,mapFace=null,mapTexture=null;
 function setDirectory(asset){if(introDirectory)return;introDirectory=asset.clone(true);introDirectory.userData.entryBorrowed=true;stage.mount(introDirectory,-.55,.14,-.34);
  const c=createDirectoryCanvas();drawDirectory(c,{position:{x:0,z:9.8},yaw:Math.PI,target:LANDMARKS[0],planned:true});mapTexture=new T.CanvasTexture(c);mapTexture.colorSpace=T.SRGBColorSpace;mapFace=new T.Mesh(new T.PlaneGeometry(DIRECTORY.width,DIRECTORY.height),new T.MeshBasicMaterial({map:mapTexture,toneMapped:false}));mapFace.userData.entryBorrowed=true;stage.mount(mapFace,-.55,DIRECTORY.faceY+.14,-.34+DIRECTORY.faceZ);
 }
 function directoryProjection(){const canvas=renderer.domElement;return frontFacingDirectoryProjection(mapFace,camera,canvas.clientWidth,canvas.clientHeight);}
 function setDoctor(model){if(avatar)return false;avatar=clone(model);avatar.userData.entryBorrowed=true;avatar.rotation.set(0,.18,0);stage.mount(avatar,-2.15,.14,.04);return true;}
 function render(progress,reduced,dt=1/60){stage.setAngle(turntable.advance(dt,reduced),turntable.speed,reduced);const canvas=renderer.domElement,w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const spec=controlRoomCamera(w,h);camera.aspect=w/h;camera.fov=spec.fov;camera.position.set(...spec.position);camera.lookAt(...spec.target);camera.updateProjectionMatrix();wordmark.place(w,h);lamp.position.y=stage.placeLamp(w,h)-.065;const priorShadow=renderer.shadowMap.enabled;renderer.shadowMap.enabled=false;renderer.render(scene,camera);renderer.shadowMap.enabled=priorShadow;}
 function close(){avatar?.removeFromParent();introDirectory?.removeFromParent();mapFace?.removeFromParent();scene.remove(stage.root,wordmark.mesh);wordmark.dispose();if(mapFace){mapFace.geometry.dispose();mapFace.material.dispose();mapTexture.dispose();}stage.dispose();}
 return {setDoctor,setDirectory,directoryProjection,render,close,rotate(delta){turntable.turn(delta)},resetRotation(){turntable.reset()},get moving(){return turntable.moving}};
}
