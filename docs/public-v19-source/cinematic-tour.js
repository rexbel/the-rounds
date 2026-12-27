import {Vector3,Box3} from 'three';
import {cameraSolids,clearDistance} from './camera-rig.js';
import {BASEMENT_CAMERA_BOXES} from './basement-level.js';
import {METRIC_LAB,ROOFTOP_IDEAS,projectById} from './campus-projects.js';
import {projectActions} from './project-actions.js';
const shot=(eye,end,aim,fov)=>({eye,end,aim,fov});
export const CHAPTERS=Object.freeze([
 {name:'The arrival',kicker:'MEDICINE / PRODUCT / AI',copy:'I’m Rex Belgarde, a physician and product builder. My work connects clinical teams, product decisions and evidence.',...shot([1.1,2.65,14.1],[.65,2.55,13.4],[0,2.0,2.0],56),seconds:12,zone:'courtyard'},
 {name:'Start with the human',kicker:'RECEPTION',copy:'From care delivery to cognitive health, I build by understanding the people who use the workflow.',...shot([.7,2.5,-2.2],[.25,2.5,-2.6],[-5.5,1.85,-5.4],58),seconds:12},
 {name:'Make evidence visible',kicker:'ENLACE / HANDOFF WITNESS',copy:'Our team prototyped care transitions. I built evidence-first handoff review: check the source, record uncertainty, and let a nurse decide.',...shot([6.45,2.5,-7.45],[6.45,2.45,-7.95],[6.5,1.8,-12],52),seconds:12},
 {name:'Learn by building',kicker:'TEACHING WARD / CROWD DX',copy:'A solo hackathon prototype explored collaborative reasoning through fictional clues. Explore the demo, not a deployed clinical system.',...shot([10.4,2.15,-13.05],[10.4,2.15,-13.35],[8.7,1.5,-14.45],60),seconds:12},
 {name:'Make work understandable',kicker:'PRODUCT OPERATIONS / MOLT',copy:projectById('molt').intro+' Clear interfaces and deliberate review make operational decisions easier to inspect.',...shot([8.3,2.1,-3.7],[8.55,2.1,-3.9],[9.79,1.4,-5.8],60),seconds:10},
 {name:'Make options transparent',kicker:'INNOVATION LAB / LANDINGPAD',copy:'A travel recovery prototype compared ranked options with visible sources and explicit human approval. This is a nonclinical example of the same product principles.',...shot([-5.2,2.2,-10.9],[-5.1,2.2,-11.35],[-7.85,1.4,-12],60),seconds:12},
 {name:'Cognitive Healthtech Brief',kicker:'BASEMENT B1 · WEEKLY RESEARCH AND REAL WORLD HEALTHTECH NEWS',copy:'The weekly Cognitive Healthtech Brief covers real world healthtech news, research and implications for cognitive care and clinical product strategy.',...shot([.75,2.5,-45.75],[.75,2.4,-46.2],[0,2.4,-52.66],64),seconds:15,zone:'basement',floor:'metric-lab',shots:[shot([.75,2.5,-45.75],[.75,2.4,-46.2],[0,2.4,-52.66],64),shot([.4,1.9,-44.85],[.3,1.9,-44.95],[-.85,1.45,-46.24],62)]},
 {name:'The Command Deck',kicker:'ROOFTOP / '+ROOFTOP_IDEAS.name.toUpperCase(),copy:ROOFTOP_IDEAS.intro,...shot([3,1.95,-97.8],[2.8,1.95,-97.9],[0,1.35,-102.5],62),seconds:15,zone:'roof',floor:'rooftop-ideas',shots:[shot([3,1.95,-97.8],[2.8,1.95,-97.9],[0,1.35,-102.5],62),shot([0,1.45,-103.8],[0,1.45,-103.6],[0,1.55,-97.4],62),shot([4.22,1.85,-93.58],[4.22,1.85,-93.38],[0,1.3,-93.0],62)]}
]);
export const TOUR_SECONDS=CHAPTERS.reduce((n,c)=>n+c.seconds,0);
// Public West Wing uses the existing mounted campus scene only. The original
// eight chapters remain identical for the unavailable/other-edition fallback.
export const LIBRARY_CHAPTER=Object.freeze({
 name:'The Project Library',kicker:'WEST WING / PROJECT LIBRARY',
 copy:'The West Wing gathers Enlace, Off the Charts and Rise / RehabNinja public project sources. Browse the reading room and its three project stations, or select the original project links from the campus directory. Viewing the tour does not award visits or receipts.',
 ...shot([-22,2.60,7.20],[-22.5,2.50,6.60],[-24.7,3.40,1.90],58),
 seconds:12,zone:'interior',library:true,link:Object.freeze({label:'View Enlace team project repository',url:projectActions('west-enlace')[1].url}),
 shots:Object.freeze([
  Object.freeze(shot([-22,2.60,7.20],[-22.5,2.50,6.60],[-24.7,3.40,1.90],58)),
  Object.freeze(shot([-21.8,2.25,1.0],[-22,2.22,.30],[-25,3.0,-7.50],60))
 ])
});
const LIBRARY_CHAPTERS=Object.freeze([...CHAPTERS,LIBRARY_CHAPTER]);
export function cinematicChapters({libraryAvailable=false}={}){return libraryAvailable===true?LIBRARY_CHAPTERS:CHAPTERS;}
export function cinematicDuration(chapters=CHAPTERS){return chapters.reduce((n,c)=>n+c.seconds,0);}

const v=a=>new Vector3(...a),clamp=n=>Math.max(0,Math.min(1,n));
export function shotPose(i,f=0,chapters=CHAPTERS){const c=chapters[i],parts=c.shots||[c],p=Math.min(parts.length-1,Math.floor(clamp(f)*parts.length)),s=parts[p],t=clamp(f*parts.length-p),ease=t*t*(3-2*t);return {eye:v(s.eye).lerp(v(s.end),ease),aim:v(s.aim),fov:s.fov,part:p};}
export function validateShot(c){
 if(c.floor==='metric-lab')return (c.shots||[c]).every(s=>BASEMENT_CAMERA_BOXES.every(([x,y,z,w,h,d])=>{const box=new Box3(v([x-w/2,y-h/2,z-d/2]),v([x+w/2,y+h/2,z+d/2])).expandByScalar(.12);return !box.containsPoint(v(s.eye))&&!box.containsPoint(v(s.end))}));
 if(c.floor==='rooftop-ideas')return (c.shots||[c]).every(s=>[s.eye,s.end].every(([x,y,z])=>Math.abs(x)<5.8&&y>.7&&y<2.25&&z>-106&&z<-90));
 return (c.shots||[c]).every(s=>{const a=v(s.eye),b=v(s.end);return !cameraSolids.some(box=>box.clone().expandByScalar(.18).containsPoint(a)||box.clone().expandByScalar(.18).containsPoint(b))&&clearDistance(a,b)>=a.distanceTo(b)-.01;});
}
export function createCinematicTimeline({reduced=false,chapters=CHAPTERS}={}){
 // Keep a stable per-session chapter list as floor/optional asset state changes.
 const sequence=Object.freeze([...chapters]);
 let index=0,elapsed=0,last=null,paused=reduced,finished=false;
 return {get state(){return {index,elapsed,paused,finished,reduced,remaining:Math.max(0,Math.ceil(sequence[index].seconds-elapsed)),offset:sequence.slice(0,index).reduce((n,c)=>n+c.seconds,0)+elapsed,progress:clamp(elapsed/sequence[index].seconds)}},
  frame(now,hold=false){if(last===null||hold){last=now;return false}const dt=Math.min(.20,Math.max(0,(now-last)/1000));last=now;if(paused||finished||reduced)return false;elapsed+=dt;if(elapsed>=sequence[index].seconds){if(index===sequence.length-1){elapsed=sequence[index].seconds;finished=true;paused=true}else{index++;elapsed=0}}return true},
  suspend(){last=null},pause(){paused=true;last=null},toggle(){if(!reduced&&!finished)paused=!paused;last=null},next(){if(index===sequence.length-1){finished=true;paused=true;elapsed=sequence[index].seconds}else{index++;elapsed=0}last=null},
  back(){index=Math.max(0,index-1);elapsed=0;finished=false;last=null}
 }
}
