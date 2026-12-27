import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera,Mesh,MeshBasicMaterial,PlaneGeometry,BoxGeometry,Vector2,Vector3,Raycaster} from 'three';
import {DIRECTORY} from './campus-map.js';
import {directoryPointerHit,pointerTap,directoryEligible,DIRECTORY_POINTER_RANGE} from './world-interactions.js';
import {cameraCandidate,clearDistance} from './camera-rig.js';
const scene=new Scene(),screen=new Mesh(new PlaneGeometry(DIRECTORY.width,DIRECTORY.height),new MeshBasicMaterial());screen.position.set(DIRECTORY.x,DIRECTORY.faceY+.08,DIRECTORY.z+DIRECTORY.faceZ);scene.add(screen);
const player=new Vector3(0,.08,9.8),raycaster=new Raycaster();
function cameraAt(width,height,yaw){const mobile=width<=760,c=new PerspectiveCamera(mobile?67:66,width/height,.08,160);c.position.copy(cameraCandidate(player,yaw,false,mobile).position);const dx=c.position.x-player.x,dz=c.position.z-player.z,bearing=Math.atan2(dx,dz),horizontal=Math.hypot(dx,dz),lead=Math.min(.60,horizontal*.14),heightAim=1.56+Math.min(1,Math.max(0,(horizontal-3.25)/1.03))*(mobile?.38:.50);c.lookAt(player.clone().add(new Vector3(-Math.sin(bearing)*lead,heightAim,-Math.cos(bearing)*lead)));c.updateProjectionMatrix();c.updateMatrixWorld(true);return c}
function center(c){const p=screen.position.clone().project(c);return new Vector2(p.x,p.y)}
let checked=0;for(const [width,height] of [[747,933],[1920,963],[390,844]])for(const yaw of [0,.13,.26,.52,.8,1.05]){const camera=cameraAt(width,height,yaw),ndc=center(camera);if(Math.abs(ndc.x)>1||Math.abs(ndc.y)>1)continue;assert(directoryPointerHit({player,camera,screen,scene,ndc,clearDistance,raycaster}),'Visible directory should be clickable from spawn '+width+' '+yaw+' '+ndc.toArray()+' clear '+clearDistance(camera.position,screen.position,false)+' dist '+camera.position.distanceTo(screen.position));checked++;}
assert(checked>=8);console.log('visible projections',checked);
const camera=cameraAt(747,933,.52),ndc=center(camera);const args={player,camera,screen,scene,ndc,clearDistance,raycaster};
assert(!directoryEligible({player,camera,clearDistance}),'Existing E stays proximity only');assert(DIRECTORY_POINTER_RANGE>=3.74);
assert(!directoryPointerHit({...args,clearDistance:()=>0}),'Opaque wall proxy blocks selection');assert(!directoryPointerHit({...args,ndc:new Vector2(.95,.95)}),'Miss cannot select');
assert(!directoryPointerHit({...args,player:new Vector3(15,.08,9.8)}),'Distant actor cannot remotely select');
const rear=new PerspectiveCamera(67,1,.08,160);rear.position.set(-3.4,2.4,5.2);rear.lookAt(screen.position);rear.updateMatrixWorld(true);assert(!directoryPointerHit({...args,camera:rear,ndc:center(rear)}),'Rear face must not select');
const block=new Mesh(new BoxGeometry(.45,.45,.45),new MeshBasicMaterial({color:0x293833}));block.position.copy(camera.position).lerp(screen.position,.50);scene.add(block);assert(!directoryPointerHit(args),'Actual foreground mesh blocks even with clear proxy');
block.visible=false;assert(directoryPointerHit(args),'Hidden foreground mesh must not block');block.visible=true;block.material.transparent=true;block.material.opacity=.15;assert(directoryPointerHit(args),'Clear glass remains see-through');block.material.opacity=1;assert(!directoryPointerHit(args),'Fully opaque cloned actor material blocks');
block.name='Occlusion silhouette';assert(directoryPointerHit(args),'Nonphysical silhouette helper is not target obstruction');scene.remove(block);
const drag={id:3,startX:10,startY:10,moved:false};assert(pointerTap(drag,{pointerId:3,clientX:13,clientY:13}));assert(!pointerTap(drag,{pointerId:3,clientX:20,clientY:20}));assert(!pointerTap({...drag,moved:true},{pointerId:3,clientX:10,clientY:10}));assert(!pointerTap(drag,{pointerId:8,clientX:10,clientY:10}));
console.log({visibleSpawnProjections:checked,proxyWall:'rejected',realForeground:'rejected',backface:'rejected',far:'rejected',drag:'rejected',transparentGlass:'pass',nearE:'unchanged'});
