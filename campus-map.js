import {interiorRooms} from './interior-layout.js';
import {buildGuideRoute} from './guide-route.js';
import {PROJECTS} from './campus-projects.js';
let availableProjects=new Set();
export function setCampusMapProjects(ids,root=globalThis.document){availableProjects=new Set(ids);for(const n of root?.querySelectorAll?.('[data-campus-project]')||[])n.style.display=availableProjects.has(n.dataset.campusProject)?'':'none';for(const n of root?.querySelectorAll?.('[data-campus-project-name]')||[])n.style.display=availableProjects.has(n.dataset.campusProjectName)?'':'none'}
export const MAP_BOUNDS=Object.freeze([-16,-20,32,35]);
export const DIRECTORY=Object.freeze({x:-3.4,z:8.25,faceY:1.25,faceZ:.203,width:.96,height:.80,box:[-3.4,.98,8.25,1.2,1.8,.46]});
export const LANDMARKS=Object.freeze([
 {id:'entry',label:'Entrance',short:'ENTRY',x:0,z:-1.2,labelX:0,labelZ:-2.4},
 {id:'reception',label:'Reception / Career',short:'CAREER',x:interiorRooms.reception.anchor[0],z:interiorRooms.reception.anchor[2],labelX:-7.5,labelZ:-5.7},
 {id:'enlace',label:'Enlace evidence room',short:'ENLACE',x:interiorRooms.handoff.anchor[0],z:interiorRooms.handoff.anchor[2],labelX:6.2,labelZ:-10.1},
 {id:'ward',label:'Patient room / care context',short:'WARD',x:10.4,z:-15.4,labelX:10.1,labelZ:-15.4},
 {id:'directory',label:'Campus directory',short:'MAP',x:DIRECTORY.x,z:DIRECTORY.z,labelX:-6.7,labelZ:8.5}
]);
export const ROOM_BOUNDS=Object.freeze(['reception','handoff','nurseTouchdown','patientRoom'].map(k=>interiorRooms[k].bounds));
export const CANONICAL_ROUTES=Object.freeze([
 [[0,9.8],...buildGuideRoute({x:0,z:9.8},0).points],
 [[0,-1.2],...buildGuideRoute({x:0,z:-1.2},1).points],
 [[-3.45,-3.8],...buildGuideRoute({x:-3.45,z:-3.8},2).points]
]);
export function headingDegrees(yaw){return ((180-yaw*180/Math.PI)%360+360)%360}
export function regionAt(x,z){const contains=([minX,minZ,maxX,maxZ])=>x>=minX&&x<=maxX&&z>=minZ&&z<=maxZ;return z>-.5?'Arrival court':contains(interiorRooms.patientRoom.bounds)?'Patient room':contains(interiorRooms.handoff.bounds)?'Enlace care wing':contains(interiorRooms.nurseTouchdown.bounds)?'Nurse touchdown':contains(interiorRooms.reception.bounds)?'Reception':'Hospital street and atrium'}
const rectPath=b=>`M${b[0]} ${b[1]}H${b[2]}V${b[3]}H${b[0]}Z`;
const routePath=points=>'M'+points.map(p=>p.join(',')).join('L');
export function mapMarkup(){return `<path class="map-building" d="${rectPath([-13,-18.5,13,0])}"/><path class="map-room" d="${ROOM_BOUNDS.map(rectPath).join(' ')}"/><path class="map-walk" d="${rectPath([-13,1,13,14])}"/><path class="map-door" d="M-1.9 0H1.9"/><path class="map-guide-line" d="${CANONICAL_ROUTES.map(routePath).join(' ')}"/><polyline class="route-svg" points=""/><circle class="map-target" r=".78" cx="0" cy="-1.2"/><g class="map-player" transform="translate(0 9.8)"><path d="M0-1.25L.85.8L0 .47L-.85.8Z"/></g><g class="map-landmarks">${LANDMARKS.map(l=>`<text x="${l.labelX}" y="${l.labelZ}">${l.short}</text>`).join('')}${PROJECTS.filter(p=>p.id!=='crowd-dx').map(p=>`<text data-campus-project="${p.id}" style="display:none" x="${p.label[0]}" y="${p.label[1]}">${p.short}</text>`).join('')}</g>`}
export function mountCampusMaps(root=document){for(const svg of root.querySelectorAll('.map-svg')){svg.setAttribute('viewBox',MAP_BOUNDS.join(' '));svg.innerHTML=mapMarkup()}const list=root.querySelector('#map-destinations');if(list)list.replaceChildren(...LANDMARKS.map(l=>{const item=root.createElement('li');item.textContent=l.label+(['ward','directory'].includes(l.id)?' · explore on foot':'');return item}))}
export function createDirectoryCanvas(){const c=document.createElement('canvas');c.width=768;c.height=640;return c}
export function drawDirectory(canvas,{position,yaw=0,route=[],target=LANDMARKS[0],planned=false}){
 const g=canvas.getContext('2d');g.fillStyle='#18363b';g.fillRect(0,0,768,640);g.strokeStyle='#b99a62';g.lineWidth=3;g.strokeRect(13,13,742,614);
 g.fillStyle='#f0dfb8';g.textAlign='center';g.font='600 33px Georgia';g.fillText('CAMPUS DIRECTORY',384,45);g.font='500 19px system-ui';g.fillText('THE ROUNDS  /  AFTER HOURS',384,70);
 const tr=(x,z)=>[384+x*14.5,355+z*14.5];const box=(b,fill,stroke)=>{const p=tr(b[0],b[1]);g.fillStyle=fill;g.strokeStyle=stroke;g.lineWidth=2;g.fillRect(...p,(b[2]-b[0])*14.5,(b[3]-b[1])*14.5);g.strokeRect(...p,(b[2]-b[0])*14.5,(b[3]-b[1])*14.5)};
 box([-13,-18.5,13,0],'#334b4d','#dbc7a3');for(const b of ROOM_BOUNDS)box(b,'#43595a','#c6bda2');box([-13,1,13,14],'#213a3d','#8b9b90');
 const path=(points,stroke,width,dash)=>{g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.setLineDash(dash);g.beginPath();points.forEach(([x,z],i)=>{let p=tr(x,z);i?g.lineTo(...p):g.moveTo(...p)});g.stroke();g.setLineDash([])};
 for(const p of CANONICAL_ROUTES)path(p,'#a2987d',2,[5,7]);if(route.length)path([[position.x,position.z],...route.map(p=>[p.x,p.z])],'#f2cc85',5,[]);
 g.textAlign='center';g.font='700 19px system-ui';g.fillStyle='#f0e4c8';for(const l of LANDMARKS){const p=tr(l.labelX,l.labelZ);g.fillText(l.short,...p)}for(const item of PROJECTS)if(item.id!=='crowd-dx'&&availableProjects.has(item.id))g.fillText(item.short,...tr(...item.label));
 const [tx,tz]=tr(target.x,target.z);g.strokeStyle='#f1c27f';g.lineWidth=4;g.beginPath();g.arc(tx,tz,10,0,Math.PI*2);g.stroke();
 const [px,pz]=tr(position.x,position.z);g.save();g.translate(px,pz);g.rotate(headingDegrees(yaw)*Math.PI/180);g.fillStyle='#79dfd2';g.strokeStyle='#143039';g.lineWidth=2;g.beginPath();g.moveTo(0,-16);g.lineTo(11,10);g.lineTo(0,5);g.lineTo(-11,10);g.closePath();g.fill();g.stroke();g.restore();g.fillStyle='#79dfd2';g.font='700 19px system-ui';g.fillText(planned?'PLANNED ARRIVAL':'YOU ARE HERE',384,593);g.fillStyle='#eaddbd';g.font='500 18px system-ui';g.fillText(planned?'↑ N     •     OPEN DIRECTORY':'↑ N     •     E / TAP TO OPEN MAP',384,617);
}
