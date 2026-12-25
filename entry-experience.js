import * as T from 'three';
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

export function createEntryScene(renderer){
 const scene=new T.Scene();scene.background=new T.Color(0x102331);scene.fog=new T.FogExp2(0x102331,.045);
 const camera=new T.PerspectiveCamera(43,1,.1,40);
 const hemi=new T.HemisphereLight(0xc4daef,0x806044,2.15),key=new T.DirectionalLight(0xffd3a0,2.1),rim=new T.DirectionalLight(0x8fc4f5,1.7);key.position.set(-3,5,3);rim.position.set(4,4,-4);scene.add(hemi,key,rim);const lamp=new T.PointLight(0xffc27a,4.7,4.2,2);lamp.position.set(.20,1.62,-1.85);scene.add(lamp);
 const ground=new T.Mesh(new T.CircleGeometry(2.35,80),new T.MeshStandardMaterial({color:0x33444c,roughness:.84}));ground.rotation.x=-Math.PI/2;ground.position.y=.075;scene.add(ground);
 const base=new T.Mesh(new T.CylinderGeometry(2.35,2.25,.22,80),new T.MeshStandardMaterial({color:0x23323b,roughness:.68,metalness:.13}));base.position.y=-.042;scene.add(base);
 const ringMat=new T.MeshBasicMaterial({color:0xf4ca83,toneMapped:false}),ringBack=new T.Mesh(new T.TorusGeometry(2.16,.017,8,128),new T.MeshBasicMaterial({color:0x516260}));ringBack.rotation.x=-Math.PI/2;ringBack.position.y=.085;scene.add(ringBack);
 const ring=new T.Mesh(new T.TorusGeometry(2.16,.036,8,128),ringMat);ring.rotation.x=-Math.PI/2;ring.rotation.z=-Math.PI/2;ring.position.y=.091;ring.geometry.setDrawRange(0,0);scene.add(ring);
 const contactCanvas=document.createElement('canvas');contactCanvas.width=contactCanvas.height=64;const cg=contactCanvas.getContext('2d'),fade=cg.createRadialGradient(32,32,1,32,32,32);fade.addColorStop(0,'rgba(8,15,20,.62)');fade.addColorStop(.55,'rgba(8,15,20,.32)');fade.addColorStop(1,'rgba(8,15,20,0)');cg.fillStyle=fade;cg.fillRect(0,0,64,64);const contactTexture=new T.CanvasTexture(contactCanvas),contact=new T.Mesh(new T.PlaneGeometry(.98,.66),new T.MeshBasicMaterial({map:contactTexture,transparent:true,depthWrite:false,toneMapped:false}));contact.rotation.x=-Math.PI/2;contact.position.y=.086;scene.add(contact);
 let avatar=null,art=null,directorySource=null,introDirectory=null,mapFace=null,mapMarker=null,mapTexture=null;
 function mountDirectory(){if(!art||!directorySource||introDirectory)return;const anchor=art.getObjectByName('refArrivalDirectory');const face=art.getObjectByName('refIntroMapFace');if(!anchor||!face)return;
  anchor.updateWorldMatrix(true,false);face.updateWorldMatrix(true,false);introDirectory=directorySource.clone(true);introDirectory.position.copy(anchor.getWorldPosition(new T.Vector3()));introDirectory.quaternion.copy(anchor.getWorldQuaternion(new T.Quaternion()));scene.add(introDirectory);
  const c=createDirectoryCanvas();drawDirectory(c,{position:{x:0,z:9.8},yaw:Math.PI,target:LANDMARKS[0],planned:true});mapTexture=new T.CanvasTexture(c);mapTexture.colorSpace=T.SRGBColorSpace;mapFace=new T.Mesh(new T.PlaneGeometry(DIRECTORY.width,DIRECTORY.height),new T.MeshBasicMaterial({map:mapTexture,toneMapped:false}));mapFace.position.copy(face.getWorldPosition(new T.Vector3()));mapFace.quaternion.copy(face.getWorldQuaternion(new T.Quaternion()));scene.add(mapFace);mapMarker=mapFace;
 }
 function setArt(asset){art=asset;scene.remove(base,ground);scene.add(asset);mountDirectory();}
 function setDirectory(asset){directorySource=asset;mountDirectory();}
 function directoryProjection(){const canvas=renderer.domElement;return projectDirectoryFace(mapMarker,camera,canvas.clientWidth,canvas.clientHeight);}

 function setDoctor(model){if(avatar)return false;avatar=clone(model);avatar.position.set(0,.08,0);avatar.rotation.set(0,.28,0);scene.add(avatar);return true;}
 function render(progress,reduced){const canvas=renderer.domElement,w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.fov=w/h<1?58:43;camera.position.set(3,2.8,w/h<1?Math.max(7.5,4.9/(2*Math.tan(29*Math.PI/180)*(w/h))):5.5);camera.lookAt(0,.85,0);camera.updateProjectionMatrix();ring.geometry.setDrawRange(0,Math.floor(progress*128)*8*6);const priorShadow=renderer.shadowMap.enabled;renderer.shadowMap.enabled=false;renderer.render(scene,camera);renderer.shadowMap.enabled=priorShadow;}
 function close(){if(art){const geometry=new Set(),materials=new Set(),textures=new Set();art.traverse(o=>{if(o.geometry)geometry.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:o.material?[o.material]:[])){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v)}});for(const g of geometry)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();}
 scene.remove(avatar,art,ring,ringBack,base,ground,contact);if(introDirectory)scene.remove(introDirectory);if(mapFace){scene.remove(mapFace);mapFace.geometry.dispose();mapFace.material.dispose();mapTexture.dispose();}contact.geometry.dispose();contact.material.dispose();contactTexture.dispose();for(const m of [ring,ringBack,base,ground]){m.geometry.dispose();m.material.dispose()}}
 return {setArt,setDoctor,setDirectory,directoryProjection,render,close};
}
