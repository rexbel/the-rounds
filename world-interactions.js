import {Vector3} from 'three';
import {DIRECTORY} from './campus-map.js';
export const directoryPoint=()=>new Vector3(DIRECTORY.x,DIRECTORY.faceY,DIRECTORY.z+DIRECTORY.faceZ+.18);
export function directoryEligible({player,camera,wasNear=false,clearDistance,point=directoryPoint()}){
 const distance=Math.hypot(player.x-DIRECTORY.x,player.z-DIRECTORY.z);
 if(distance>(wasNear?2.10:1.80)||player.z<DIRECTORY.z+.23)return false;
 const cp=camera.position;if(cp.z<point.z)return false;
 const view=point.clone().project(camera);if(view.z<-1||view.z>1||Math.abs(view.x)>.92||Math.abs(view.y)>.89)return false;
 const playerEye=new Vector3(player.x,1.48,player.z);
 if(clearDistance(playerEye,point,false)<playerEye.distanceTo(point)-.16)return false;
 if(clearDistance(cp,point,false)<cp.distanceTo(point)-.16)return false;
 return true;
}

/** Pointer selection is intentionally wider than the walk-up E prompt. The
 * player can select the visible directory screen from the arrival viewpoint,
 * but not a distant, hidden or rear-facing kiosk. The actual scene ray is
 * checked after the camera proxy so foreground people/props are respected. */
export const DIRECTORY_POINTER_RANGE=6;
export function pointerTap(drag,event){return !!drag&&drag.id===event.pointerId&&!drag.moved&&Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)<=6}
function renderedOpaque(hit){const o=hit.object,m=Array.isArray(o.material)?o.material[hit.face?.materialIndex??0]:o.material;if(!m||m.visible===false)return false;
 // The doctor uses transparent=true for the silhouette compositing pass even
 // on opaque skin/cloth; retain full-opacity subjects. Clear glass and
 // translucent reflection/glow helpers must not hide an otherwise visible map.
 return !m.transparent||m.opacity>=.86||m.alphaTest>0;
}
export function directoryPointerHit({player,camera,screen,scene,ndc,clearDistance,raycaster}){
 if(!screen?.visible||!scene||Math.hypot(player.x-DIRECTORY.x,player.z-DIRECTORY.z)>DIRECTORY_POINTER_RANGE)return null;
 if(Math.abs(ndc.x)>1||Math.abs(ndc.y)>1)return null;
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 const origin=screen.getWorldPosition(new Vector3());if(camera.position.z<=origin.z)return null;
 raycaster.setFromCamera(ndc,camera);
 const priorFar=raycaster.far;
 try{
  raycaster.far=camera.far;
  const hit=raycaster.intersectObject(screen,false)[0];if(!hit)return null;
  // The kiosk’s own conservative proxy is .027m ahead of the real face.
  // Account for that exact depth projected along the ray plus solver inset,
  // capped to .22m for grazing angles; rendered geometry below is the final
  // occlusion gate even for a real object immediately in front of the face.
  const selfDepth=Math.max(0,DIRECTORY.z+DIRECTORY.box[5]/2-origin.z);
  const selfTolerance=Math.min(.22,.115+selfDepth/Math.max(.1,Math.abs(raycaster.ray.direction.z)));
  if(clearDistance(camera.position,hit.point,false)<camera.position.distanceTo(hit.point)-selfTolerance)return null;
  // Actual rendering uses a depth buffer. Model occlusion independently with
  // a short camera ray, including skinned people and instanced foliage/props.
  const candidates=[];scene.traverseVisible(o=>{if(o.isMesh&&o!==screen&&o.geometry&&o.name!=='Occlusion silhouette'&&!o.userData?.pointerPassthrough)candidates.push(o)});
  raycaster.far=Math.max(raycaster.near,hit.distance-.018);
  if(raycaster.intersectObjects(candidates,false).some(renderedOpaque))return null;
  return hit;
 }finally{raycaster.far=priorFar}
}
