import {projectActions,renderProjectActions} from './project-actions.js';
import {caseStudyFor} from './portfolio-stories.js';

const PROFILE=Object.freeze({
 id:'profile',title:'Rex Belgarde',subtitle:'Clinical product, medicine and AI systems',
 status:'PROFILE · CAREER',
 rows:[
  ['Mindspan','Senior Product Manager, cognitive health and clinical workflows.'],
  ['myLaurel & Cityblock Health','Founding Product Manager at myLaurel; Product Manager at Cityblock Health.'],
  ['Medical background','MD, medical school completed in 2017.']
 ],
 links:[['Professional profile','https://www.linkedin.com/in/rexbelgarde/'],['Public GitHub projects','https://github.com/rexbel']]
});
const DEFINITIONS=[
 ['enlace','Enlace','Evidence before action',[['Handoff Witness · merged PR #21','https://github.com/General-Catalyst-Team-11/hackathon-project/pull/21'],['Clinical design system · merged PR #20','https://github.com/General-Catalyst-Team-11/hackathon-project/pull/20']]],
 ['crowd-dx','Crowd Dx','Build collaborative reasoning together',[['View public source','https://github.com/rexbel/crowd-dx']]],
 ['landingpad','LandingPad','Make recovery choices transparent',[['View public source','https://github.com/rexbel/landingpad-travel-recovery']]]
];
export const TOUR_STEPS=Object.freeze([PROFILE,...DEFINITIONS.map(([id,title,subtitle,links])=>{
 const story=caseStudyFor(id,false);
 return Object.freeze({id,title,subtitle,status:story.status,rows:[['Problem',story.problem],['My contribution',story.contribution],['Evidence',story.evidence],['Outcome & limits',story.outcome]],links});
})]);
function libraryStep(available){
 return Object.freeze({
  id:'project-library',title:'Project Library',subtitle:'Three original projects · public sources',
  status:'WEST WING · PROJECT LIBRARY',
  rows:Object.freeze([
   Object.freeze(['The West Wing',available?'The mounted ground-floor reading room has separate Enlace, Off the Charts and Rise / RehabNinja project stations.':'The physical West Wing is not currently available here. You can still explore the original public project links directly.']),
   Object.freeze(['Original projects','Public Enlace introduction and team source, Off the Charts and Rise / RehabNinja repositories; no full public live app is claimed.']),
   Object.freeze(['Explore at your pace','Opening an original project link does not award a physical visit, challenge receipt, relay stop or discovery.'])
  ]),
  links:Object.freeze([])
 });
}
export function quickTourSteps({includeLibrary=false,libraryAvailable=false}={}){
 return includeLibrary===true?Object.freeze([...TOUR_STEPS,libraryStep(libraryAvailable===true)]):TOUR_STEPS;
}
export function tourStep(index,steps=TOUR_STEPS){return steps[Math.max(0,Math.min(steps.length-1,Number.isInteger(index)?index:0))]}
function element(doc,tag,text,cls){const e=doc.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
export function mountQuickTour(root,{onExit,includeLibrary=false,libraryAvailable=false}={}){
 const q=s=>root.querySelector(s),doc=root.ownerDocument,body=q('.tour-body'),title=q('#quick-tour-title'),position=q('#tour-position'),status=q('#tour-status'),subtitle=q('#tour-subtitle'),details=q('#tour-details'),links=q('#tour-links'),launches=q('#tour-actions-links'),prev=q('#tour-back'),next=q('#tour-next');
 let index=0,steps=TOUR_STEPS,libraryButton=null;
 function flag(value){return typeof value==='function'?value()===true:value===true}
 function configure(){
  steps=quickTourSteps({includeLibrary:flag(includeLibrary),libraryAvailable:flag(libraryAvailable)});
  if(steps.length>TOUR_STEPS.length&&!libraryButton){
   libraryButton=element(doc,'button','Library');libraryButton.type='button';libraryButton.dataset.tourStep=String(TOUR_STEPS.length);libraryButton.setAttribute('aria-label','Project Library stop');q('.tour-stepper').append(libraryButton);
   libraryButton.onclick=()=>show(TOUR_STEPS.length,true);
  }else if(steps.length===TOUR_STEPS.length&&libraryButton){libraryButton.remove();libraryButton=null;}
 }
 function show(i,focus=false){
  const step=tourStep(i,steps);index=steps.indexOf(step);
  position.textContent='Stop '+(index+1)+' of '+steps.length;
  title.textContent=step.title;subtitle.textContent=step.subtitle;status.textContent=step.status;
  details.replaceChildren(...step.rows.map(([label,text])=>{const row=element(doc,'section',null,'tour-row');row.append(element(doc,'h3',label),element(doc,'p',text));return row}));
  if(step.launch){const [label,url]=step.launch,a=element(doc,'a',label+' ↗','project-launch project-launch-primary');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',label+' (opens in a new tab)');launches.hidden=false;launches.replaceChildren(a);}else renderProjectActions(launches,step.id,doc);const launchURLs=new Set(projectActions(step.id).map(a=>a.url));links.replaceChildren(...step.links.filter(([,url])=>!launchURLs.has(url)).map(([label,url])=>{const a=element(doc,'a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}));
  for(const b of root.querySelectorAll('[data-tour-step]')){if(Number(b.dataset.tourStep)===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')}
  prev.disabled=index===0;next.textContent=index===steps.length-1?'Return to Explore':'Next: '+steps[index+1].title;
  body.scrollTop=0;if(focus)title.focus({preventScroll:true});
 }
 q('#tour-exit').onclick=()=>onExit?.();
 prev.onclick=()=>show(index-1,true);
 next.onclick=()=>index===steps.length-1?onExit?.():show(index+1,true);
 for(const b of root.querySelectorAll('[data-tour-step]'))b.onclick=()=>show(Number(b.dataset.tourStep),true);
 configure();show(0);return Object.freeze({reset:()=>{configure();show(0)},get index(){return index},get length(){return steps.length}});
}
