import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Object3D,PerspectiveCamera,Vector3} from 'three';
import {createPublicControlRoom,controlRoomCamera,PUBLIC_STAGE} from './public-control-room.js';
import {projectDirectoryFace} from './entry-experience.js';
import {DIRECTORY} from './campus-map.js';
const room=createPublicControlRoom();let nodes=0;
room.root.traverse(o=>{if(o.isMesh){nodes++;assert(o.geometry);assert(!o.material.map);assert(["CylinderGeometry","RingGeometry","CircleGeometry"].includes(o.geometry.type),"Only circular deck and contact surfaces allowed")}});
assert.equal(nodes,15);assert.equal(room.root.children.filter(o=>o.geometry.type==="CylinderGeometry").length,2);assert(PUBLIC_STAGE.radius>=1.65);
for(const [x,z] of [[-2.15,.04],[-.55,-.34]])assert(Math.hypot(x-PUBLIC_STAGE.centerX,z-PUBLIC_STAGE.centerZ)<PUBLIC_STAGE.radius-.65,"Actor and public kiosk remain inside presentation deck");
const marker=new Object3D();marker.position.set(-.55,DIRECTORY.faceY+.14,-.34+DIRECTORY.faceZ);
for(const [w,h] of [[1920,963],[1280,720],[844,390],[760,800],[390,844],[390,700],[320,568]]){
 const spec=controlRoomCamera(w,h),camera=new PerspectiveCamera(spec.fov,w/h,.1,40);camera.position.set(...spec.position);camera.lookAt(...spec.target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const rect=projectDirectoryFace(marker,camera,w,h);assert(rect,'Directory visible');assert(rect.width>=44&&rect.height>=44);
 assert(rect.left>=0&&rect.top>=0&&rect.left+rect.width<=w&&rect.top+rect.height<=h);
 const hero=new Vector3(-2.15,1.2,.04).project(camera);assert(Math.abs(hero.x)<1&&Math.abs(hero.y)<1);
 assert(w<=760?rect.top+rect.height<h*.45:rect.left+rect.width<w*.59,'Target outside navigation overlay');
}
room.dispose();assert.equal(room.root.children.length,0);
const html=fs.readFileSync('index.html','utf8');for(const id of ['map','begin-rounds','map-begin','map-resume','stage-directory','entry-directory','skip-load'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
assert(html.includes('map-scroll')&&html.includes('map-actions')&&html.includes('entry-start'));
console.log({originalStageMeshes:nodes,entryProjectionViewports:7,singleDirectory:true,mobileStickyLayout:true});
