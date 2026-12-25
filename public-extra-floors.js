/** Independent original public exhibit rooms; direct access never moves campus player.
 * Lightweight procedural geometry, no imported art or private content. */
import * as T from 'three';
import {createRenderPending,setLoadingState} from './loading-wheel.js';
export const EXTRA_FLOORS=Object.freeze([
 Object.freeze({id:'learning-lab',label:'B1 · Learning lab',title:'Learning lab',description:'A fictional workspace for investigating an evidence-linked experiment.',stations:['Review source note','Inspect test bench','Record review'],question:'A prototype passes a synthetic test but the source is incomplete. What should happen?',choices:['Promote immediately','Hold for human review'],answer:1,receipt:'Review required. A missing source cannot authorize promotion.'}),
 Object.freeze({id:'ideas-studio',label:'Roof · Ideas terrace',title:'Ideas terrace',description:'A quiet original rooftop-inspired space for prioritizing a product experiment.',stations:['Visit garden','Inspect ideas desk','Choose next step'],question:'Two fictional ideas: one has a testable user need, one has only a vague promise. Which should be explored first?',choices:['Test the concrete user need','Choose the bigger promise'],answer:0,receipt:'Start with a testable user need and measurable evidence.'})
]);
export function floorById(id){return EXTRA_FLOORS.find(x=>x.id===id)}
export function checkFloorChoice(id,index){const floor=floorById(id);return !!floor&&index===floor.answer}
function makeScene(id){const scene=new T.Scene();scene.background=new T.Color(0x061423);scene.add(new T.HemisphereLight(0xcfe1ee,0x222e36,2));const key=new T.DirectionalLight(0xffd9a0,2);key.position.set(-3,8,5);scene.add(key);
 const mats=new Map();function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.78}));return mats.get(c)}
 function box(w,h,d,x,y,z,c){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));o.position.set(x,y,z);scene.add(o);return o}
 box(8,.25,6,0,-.14,0,0x283b46);for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++){box(.97,.02,.97,x,.01,z,(x+z)%2?0x38515c:0x304751)}
 if(id==='learning-lab'){box(8,2.35,.15,0,1.17,-2.95,0x304552);box(.15,2.35,6,-3.95,1.17,0,0x304552);for(let x of [-2.5,0,2.5]){box(1.8,.78,.70,x,.39,-1.3,0x394f5a);box(1.2,.6,.12,x,1.25,-1.48,0x0c2633);box(.91,.38,.025,x,1.26,-1.41,0x66bdc9);box(.58,.44,.6,x,.23,-.05,0x886c4e)}}
 else{for(let x of [-2.5,0,2.5]){box(1.3,.48,1.05,x,.24,-1.8,0x695a4b);for(let j=-1;j<=1;j++){const p=new T.Mesh(new T.IcosahedronGeometry(.35,0),mat(0x537c68));p.position.set(x+j*.32,.79,-1.8);scene.add(p)}}box(2,.15,.65,0,.56,.3,0xb59165);box(.15,.45,.6,-.8,.25,.3,0x56666a);box(.15,.45,.6,.8,.25,.3,0x56666a);box(8,.34,.15,0,.17,-2.95,0x53707c);for(let x of [-3.65,3.65])box(.15,.34,6,x,.17,0,0x53707c)}
 return {scene,dispose(){scene.traverse(o=>o.geometry?.dispose());for(const m of mats.values())m.dispose()}}
}
let activeCleanup=null;
export function disposeExtraFloor(){activeCleanup?.();activeCleanup=null}
export function populateExtraFloor(id){
 const f=floorById(id);if(!f)return false;disposeExtraFloor();
 document.querySelector('#project-title').textContent=f.title;document.querySelector('#project-tag').textContent='PUBLIC DIRECT ROOM · '+f.label;
 document.querySelector('#project-intro').textContent=f.description+' This direct exhibit is independent of physical campus visits.';
 document.querySelector('#project-facts').replaceChildren();document.querySelector('#project-links').replaceChildren();
 const panel=document.querySelector('#project-demo');panel.replaceChildren();
 const node=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
 const view=node('div',null,'extra-room-view'),status=node('p','Select a station to explore this room.','project-disclaimer');status.setAttribute('role','status');panel.append(view,status);
 let room=null,renderer=null,camera=null,observer=null,station=0,frame=null;
 const loading=node('div',null,'room-loading');loading.setAttribute('role','status');const wheel=node('span',null,'loading-wheel');wheel.setAttribute('aria-hidden','true');loading.append(wheel,node('span','Preparing room…','loading-label'));view.append(loading);
 const pending=createRenderPending({update:(state,label)=>{setLoadingState(loading,state,label);loading.hidden=state!=='loading';view.setAttribute('aria-busy',String(state==='loading'));}});let token=pending.start('Preparing room…');
 function unavailable(){pending.finish(token,'error','Room view unavailable');observer?.disconnect();room?.dispose();renderer?.dispose();renderer?.forceContextLoss();room=null;renderer=null;view.textContent='Illustrative room view unavailable. All stations and review controls are still available.'}
 function draw(){if(!renderer||!camera)return;try{const w=Math.max(1,Math.min(640,view.clientWidth)),h=Math.min(240,Math.round(w*.54));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();camera.position.set(-5+station*4,5.7,7);camera.lookAt(0,.25,0);renderer.render(room.scene,camera);pending.finish(token); }catch{unavailable()}}
 // The sheet first opens with a real pending first-render operation. Schedule
 // construction after the pending sheet has had one paint opportunity, without a timed delay.
 frame=requestAnimationFrame(()=>{if(!pending.pending)return;frame=requestAnimationFrame(()=>{frame=null;if(!pending.pending)return;try{room=makeScene(id);renderer=new T.WebGLRenderer({antialias:false,powerPreference:'low-power',alpha:false});renderer.setPixelRatio(.85);camera=new T.PerspectiveCamera(48,1,.1,35);view.append(renderer.domElement);renderer.domElement.setAttribute('aria-label','Original procedural room view');observer=new ResizeObserver(draw);observer.observe(view);draw()}catch{unavailable()}})});
 activeCleanup=()=>{pending.cancel();if(frame!==null)cancelAnimationFrame(frame);observer?.disconnect();room?.dispose();renderer?.dispose();renderer?.forceContextLoss();renderer=null;view.replaceChildren()};
 const stations=node('div',null,'extra-room-stations');f.stations.forEach((label,i)=>{const b=node('button',label);b.type='button';b.onclick=()=>{station=i;status.textContent='Station '+(i+1)+': '+label+'. Direct room exploration only.';draw()};stations.append(b)});panel.append(stations,node('h3','Local review'),node('p',f.question));
 const out=node('div',null,'result');out.setAttribute('role','status');f.choices.forEach((choice,i)=>{const b=node('button',choice);b.type='button';b.onclick=()=>{out.textContent=checkFloorChoice(id,i)?f.receipt:'Try again: choose the evidence-linked, reviewable option.'};panel.append(b)});panel.append(out);return true
}
