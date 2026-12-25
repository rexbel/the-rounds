import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Object3D,PerspectiveCamera,Vector3} from 'three';
import {createPublicControlRoom,controlRoomCamera,PUBLIC_STAGE,PUBLIC_WORDMARK_LAYOUT,wordmarkPlacement,overheadLampY} from './public-control-room.js';
import {projectDirectoryFace,frontFacingDirectoryProjection} from './entry-experience.js';
import {DIRECTORY} from './campus-map.js';
const room=createPublicControlRoom();let nodes=0;
room.root.traverse(o=>{if(o.isMesh){nodes++;assert(o.geometry);assert(!o.material.map);assert(["CylinderGeometry","RingGeometry","CircleGeometry","PlaneGeometry"].includes(o.geometry.type),"Only circular deck and contact surfaces allowed")}});
assert.equal(nodes,44);assert.equal(room.root.children.filter(o=>o.name.startsWith("Overhead")).length,4);assert.equal(room.pivot.children.filter(o=>o.geometry.type==="CylinderGeometry").length,2);assert(PUBLIC_STAGE.radius>=1.65);
for(const [x,z] of [[-2.15,.04],[-.55,-.34]])assert(Math.hypot(x-PUBLIC_STAGE.centerX,z-PUBLIC_STAGE.centerZ)<PUBLIC_STAGE.radius-.65,"Actor and public kiosk remain inside presentation deck");
const marker=new Object3D();marker.userData.entryBorrowed=true;room.mount(marker,-.55,DIRECTORY.faceY+.14,-.34+DIRECTORY.faceZ);
const heroAnchor=new Object3D();heroAnchor.userData.entryBorrowed=true;room.mount(heroAnchor,-2.15,.14,.04);
const lampMesh=room.root.children.find(o=>o.name==='Overhead brass housing');
const lampBefore=lampMesh.getWorldPosition(new Vector3());room.setAngle(Math.PI*.7,2,false);assert(lampMesh.getWorldPosition(new Vector3()).distanceTo(lampBefore)<1e-10);
room.pivot.updateWorldMatrix(true,true);assert(Math.abs(marker.getWorldPosition(new Vector3()).distanceTo(heroAnchor.getWorldPosition(new Vector3()))-Math.hypot(1.6,DIRECTORY.faceY,-.38+DIRECTORY.faceZ))<1e-8);
for(const child of room.pivot.children.filter(o=>o.name.startsWith('Clipped'))){child.updateWorldMatrix(true,false);const pos=child.geometry.attributes.position;for(let i=0;i<pos.count;i++){const p=new Vector3().fromBufferAttribute(pos,i).applyMatrix4(child.matrixWorld);assert(Math.hypot(p.x-PUBLIC_STAGE.centerX,p.z-PUBLIC_STAGE.centerZ)<PUBLIC_STAGE.radius-.18,'Every seam/trail vertex inside disc')}}
room.setAngle(0,0);
for(const [w,h] of [[1920,963],[1280,720],[844,390],[760,800],[390,844],[390,700],[320,568]]){
 const spec=controlRoomCamera(w,h),camera=new PerspectiveCamera(spec.fov,w/h,.1,40);camera.position.set(...spec.position);camera.lookAt(...spec.target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const word=wordmarkPlacement(w,h),label=new Object3D();label.position.set(...word.position);label.scale.setScalar(word.scale);label.rotation.y=PUBLIC_WORDMARK_LAYOUT.rotationY;
 label.updateMatrixWorld(true);const titlePixels=[];for(const x of [-PUBLIC_WORDMARK_LAYOUT.width/2,PUBLIC_WORDMARK_LAYOUT.width/2])for(const y of [-PUBLIC_WORDMARK_LAYOUT.height/2,PUBLIC_WORDMARK_LAYOUT.height/2]){const p=new Vector3(x,y,0).applyMatrix4(label.matrixWorld).project(camera);assert(Math.abs(p.x)<1&&Math.abs(p.y)<1,'Every title corner visible');titlePixels.push([(p.x+1)*w/2,(1-p.y)*h/2]);}
 const labelProjection=projectDirectoryFace(label,camera,w,h,PUBLIC_WORDMARK_LAYOUT.width,PUBLIC_WORDMARK_LAYOUT.height);assert(labelProjection,'Title in viewport');
 const lampPixels=[];for(let i=0;i<72;i++){const a=i*Math.PI*2/72,p=new Vector3(PUBLIC_STAGE.centerX+.90*Math.cos(a),overheadLampY(w,h),PUBLIC_STAGE.centerZ+.90*Math.sin(a)).project(camera);lampPixels.push((1-p.y)*h/2)}
 assert(Math.max(...lampPixels)+2<Math.min(...titlePixels.map(p=>p[1]))&&Math.min(...lampPixels)>=0,'Visible overhead lamp above the title');
 const rect=frontFacingDirectoryProjection(marker,camera,w,h);assert(rect,'Directory visible');assert(rect.width>=44&&rect.height>=44);
 assert(rect.left>=0&&rect.top>=0&&rect.left+rect.width<=w&&rect.top+rect.height<=h);
 const hero=new Vector3(-2.15,1.2,.04).project(camera);assert(Math.abs(hero.x)<1&&Math.abs(hero.y)<1);
 assert(w<=760?rect.top+rect.height<h*.45:rect.left+rect.width<w*.59,'Target outside navigation overlay');
 room.setAngle(Math.PI,0);assert(!frontFacingDirectoryProjection(marker,camera,w,h),'Back-facing directory target hidden');
 room.setAngle(-Math.PI/3,0);const moved=frontFacingDirectoryProjection(marker,camera,w,h);if(moved)assert(Math.abs(moved.left-rect.left)>5||Math.abs(moved.top-rect.top)>5,'Projected hit follows rotated kiosk');
 room.setAngle(0,0);
}
room.dispose();assert.equal(room.root.children.length,0);
const html=fs.readFileSync('index.html','utf8');for(const id of ['map','begin-rounds','map-begin','map-resume','stage-directory','entry-directory','skip-load','entry-left','entry-right','entry-reset'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
assert(html.includes('The Rounds / After Hours')&&html.includes('Interactive clinical product portfolio'));
assert(html.includes('map-scroll')&&html.includes('map-actions')&&html.includes('entry-start'));
console.log({originalStageMeshes:nodes,entryProjectionViewports:7,singleDirectory:true,mobileStickyLayout:true});
