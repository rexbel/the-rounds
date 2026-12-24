import {Vector3} from 'three';

const $=selector=>document.querySelector(selector);
const $$=selector=>[...document.querySelectorAll(selector)];
const mapPlayers=$$('.map-player'), mapTargets=$$('.map-target'), mapRoutes=$$('.route-svg');
const point=new Vector3();
const cardinal=['N','NE','E','SE','S','SW','W','NW'];
export function formatHeading(yaw){const heading=((180-yaw*180/Math.PI)%360+360)%360;return cardinal[Math.round(heading/45)%8];}
const fmt=(n)=>n.toFixed(2);
export function setRouteMission(data,stage){
 $('#chapter').textContent=data.chapter;
 $('#objective-text').textContent=data.objective;
 $('#round-count').textContent=stage===3?'COMPLETE':`${String(stage+1).padStart(2,'0')} / 03`;
 $('#route-announcement').textContent=`${data.chapter}. ${data.objective}. ${data.text}`;
}
export function setGuideLabel(walking,atTarget){const label=walking?'Stop guide':atTarget?'Interact':'Guide me',button=$('#auto');if(button.textContent!==label)button.textContent=label;}
export function updateRouteHUD({data,stage,pos,yaw,waypoints,context,modal,camera}){
 const distance=Math.hypot(pos.x-data.target.x,pos.z-data.target.z), near=distance<(stage===1?1.50:1.35);
 const walking=waypoints.length>0;
 const distanceLabel=stage===3?'Evidence reviewed':near?'Destination reached':`${Math.max(1,Math.round(distance))} m ${walking?'· underway':'away'}`;
 if($('#distance').textContent!==distanceLabel)$('#distance').textContent=distanceLabel;
 setGuideLabel(walking,near&&stage!==0);
 const facing=((180-yaw*180/Math.PI)%360+360)%360;
 const playerTransform=`translate(${fmt(pos.x)} ${fmt(pos.z)}) rotate(${fmt(facing)})`;
 for(const marker of mapPlayers)marker.setAttribute('transform',playerTransform);
 for(const marker of mapTargets){marker.setAttribute('cx',fmt(data.target.x));marker.setAttribute('cy',fmt(data.target.z));}
 const routePoints=walking?[pos,...waypoints].map(p=>`${fmt(p.x)},${fmt(p.z)}`).join(' '):'';
 for(const path of mapRoutes)if(path.getAttribute('points')!==routePoints)path.setAttribute('points',routePoints);
 const region=pos.z>-.5?'Arrival court':pos.z< -10.25&&pos.x>2.9?'Enlace care wing':'Reception and atrium';
 const mapStatus=`${region} · Facing ${formatHeading(yaw)}${stage===3?' · Evidence reviewed':` · ${distanceLabel}`}`;
 if($('#map-status').textContent!==mapStatus)$('#map-status').textContent=mapStatus;
 const act=$('#action');act.hidden=modal||!context;
 if(!context||modal)return;
 if($('#action-label').textContent!==context.label)$('#action-label').textContent=context.label;
 act.setAttribute('aria-label',`${context.label}. Press E or select to interact.`);
 // Grounded prompt: project a point over the physical exhibit, but clamp to
 // the unobscured screen area when the station is close or behind the camera.
 point.set(context.position.x,context.height??2.55,context.position.z).project(camera);
 const game=$('#game'),w=game.clientWidth,h=game.clientHeight;
 const narrow=w<=760;
 let x=w*(point.x*.5+.5),y=h*(.5-point.y*.5);
 if(point.z>1||point.z< -1||Math.abs(point.x)>1.05||Math.abs(point.y)>1.05){x=w*.50;y=h*.72;}
 const margin=Math.min(w*.48,124);
 act.style.left=`${Math.max(margin,Math.min(w-margin,x))}px`;
 const topSafe=narrow?Math.min(222,h*.58):112;act.style.top=`${Math.max(topSafe,Math.min(h-105,y))}px`;
}
