import {Vector3} from 'three';
import {mountCampusMaps,headingDegrees,regionAt} from './campus-map.js';

const $=selector=>document.querySelector(selector);
const $$=selector=>[...document.querySelectorAll(selector)];
mountCampusMaps();
const mapPlayers=$$('.map-player'), mapTargets=$$('.map-target'), mapRoutes=$$('.route-svg');
const point=new Vector3();
const cardinal=['N','NE','E','SE','S','SW','W','NW'];
export function formatHeading(yaw){const heading=headingDegrees(yaw);return cardinal[Math.round(heading/45)%8];}
const fmt=(n)=>n.toFixed(2);
export function setRouteMission(data,stage){
 $('#chapter').textContent=data.chapter;
 $('#objective-text').textContent=data.objective;
 $('#round-count').textContent=stage===3?'COMPLETE':`${String(stage+1).padStart(2,'0')} / 03`;
 $('#route-announcement').textContent=`${data.chapter}. ${data.objective}. ${data.text}`;
}
export function setGuideLabel(walking,atTarget){const label=walking?'Stop guide':atTarget?'Interact':'Guide me',button=$('#auto');if(button.textContent!==label)button.textContent=label;}
export function setDirectoryPhase(playing,plannedPosition,plannedTarget){
 const panel=$('#map');panel.dataset.phase=playing?'world':'entry';
 $('#map-player-label').textContent=playing?'You / heading':'Planned spawn / heading';
 $('#fast-route').hidden=!playing;$('#map-begin').hidden=playing;
 panel.querySelector('.map-svg').setAttribute('aria-label',playing?'North-oriented campus map with your current position':'North-oriented campus map with planned arrival position, not live navigation');
 if(!playing){for(const marker of mapPlayers)marker.setAttribute('transform',`translate(${fmt(plannedPosition.x)} ${fmt(plannedPosition.z)}) rotate(0)`);for(const marker of mapTargets){marker.setAttribute('cx',fmt(plannedTarget.x));marker.setAttribute('cy',fmt(plannedTarget.z));}for(const path of mapRoutes)path.setAttribute('points','');$('#map-status').textContent='Planned start: Arrival court · Heading N. Live navigation begins after Begin rounds.';}
}
export function updateRouteHUD({data,stage,pos,yaw,waypoints,context,modal,camera,projectDestination=null}){
 const distance=Math.hypot(pos.x-data.target.x,pos.z-data.target.z), near=distance<(stage===1?1.50:1.35);
 const walking=waypoints.length>0;
 const distanceLabel=stage===3&&!projectDestination?'Evidence reviewed':near?'Destination reached':`${Math.max(1,Math.round(distance))} m ${walking?'· underway':'away'}`;
 if($('#distance').textContent!==distanceLabel)$('#distance').textContent=distanceLabel;
 setGuideLabel(walking,near&&stage!==0);
 const facing=headingDegrees(yaw);
 const playerTransform=`translate(${fmt(pos.x)} ${fmt(pos.z)}) rotate(${fmt(facing)})`;
 for(const marker of mapPlayers)marker.setAttribute('transform',playerTransform);
 for(const marker of mapTargets){marker.setAttribute('cx',fmt(data.target.x));marker.setAttribute('cy',fmt(data.target.z));}
 const routePoints=walking?[pos,...waypoints].map(p=>`${fmt(p.x)},${fmt(p.z)}`).join(' '):'';
 for(const path of mapRoutes)if(path.getAttribute('points')!==routePoints)path.setAttribute('points',routePoints);
 const region=regionAt(pos.x,pos.z);
 const mapStatus=`${region} · Facing ${formatHeading(yaw)}${stage===3&&!projectDestination?' · Evidence reviewed':` · ${distanceLabel}`}${walking&&!$('#map').hidden?' · Guide paused while map is open':''}`;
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
 if(point.z>1||point.z< -1||Math.abs(point.x)>1.05||Math.abs(point.y)>1.05){if(context.kind==='directory'||context.kind==='project'){act.hidden=true;return}x=w*.50;y=h*.72;}
 const margin=Math.min(w*.48,124);
 act.style.left=`${Math.max(margin,Math.min(w-margin,x))}px`;
 const topSafe=narrow?Math.min(222,h*.58):112;act.style.top=`${Math.max(topSafe,Math.min(h-105,y))}px`;
}
