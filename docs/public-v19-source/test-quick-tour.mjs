import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOUR_STEPS,tourStep,mountQuickTour} from './quick-tour.js';
import {projectActions} from './project-actions.js';
import {caseStudyFor} from './portfolio-stories.js';
assert.deepEqual(TOUR_STEPS.map(x=>x.id),['profile','enlace','crowd-dx','landingpad']);
for(const step of TOUR_STEPS.slice(1)){
 const s=caseStudyFor(step.id,false);
 assert.deepEqual(step.rows.map(x=>x[1]),[s.problem,s.contribution,s.evidence,s.outcome]);
 assert(step.links.every(x=>new URL(x[1]).host==='github.com'));
}
assert.equal(tourStep(-1).id,'profile');assert.equal(tourStep(100).id,'landingpad');assert.equal(tourStep(NaN).id,'profile');
class El {constructor(){this.attrs={};this.children=[];this.dataset={}}append(...c){this.children.push(...c)}replaceChildren(...c){this.children=c}setAttribute(k,v){this.attrs[k]=v}removeAttribute(k){delete this.attrs[k]}focus(){this.focused=true}}
const selectors=new Map(),root=new El(),nav=Array.from({length:4},(_,i)=>Object.assign(new El(),{dataset:{tourStep:String(i)}}));root.ownerDocument={createElement:()=>new El()};root.querySelector=s=>{if(!selectors.has(s))selectors.set(s,new El());return selectors.get(s)};root.querySelectorAll=()=>nav;
let exits=0;let tour=mountQuickTour(root,{onExit:()=>exits++});const q=root.querySelector;
assert.equal(tour.index,0);assert(q('#tour-back').disabled);q('#tour-next').onclick();assert.equal(tour.index,1);assert.equal(nav[1].attrs['aria-current'],'step');assert(q('#quick-tour-title').focused);q('#tour-back').onclick();assert.equal(tour.index,0);nav[3].onclick();assert.equal(tour.index,3);assert.equal(q('#tour-next').textContent,'Return to Explore');q('#tour-next').onclick();assert.equal(exits,1);tour.reset();assert.equal(tour.index,0);q('#tour-exit').onclick();assert.equal(exits,2);assert(q('#tour-links').children.every(a=>a.rel==='noopener noreferrer'));
const main=readFileSync('main.js','utf8'),html=readFileSync('index.html','utf8');
for(const id of ['quick-tour','entry-quick-tour','nav-quick-tour','tour-position','tour-exit','tour-next','tour-back'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
assert(main.includes("$('#quick-tour').hidden=sel!=='#quick-tour'"));assert(main.includes("$('#quick-tour').hidden=true;physicalCase=false"));
assert(!readFileSync('quick-tour.js','utf8').match(/\.visit\(|localStorage|fetch\(|challengeSnapshot|innerHTML/));
console.log('Quick Tour: 4 exact curated stops, bounds, focus/actions, source links, reset and read-only isolation PASS');

const {quickTourSteps}=await import('./quick-tour.js');
assert.equal(quickTourSteps(),TOUR_STEPS);
const privateMissing=quickTourSteps({includeLibrary:true,libraryAvailable:false}),privateReady=quickTourSteps({includeLibrary:true,libraryAvailable:true});
assert.equal(privateMissing.length,5);assert.deepEqual(privateMissing.slice(0,4),TOUR_STEPS);
assert(privateMissing[4].rows[0][1].includes('not currently available'));assert(privateReady[4].rows[0][1].includes('mounted'));
assert.equal(privateReady[4].id,'project-library');assert.equal(projectActions('project-library').length,4);
let enabled=true,available=false,privateExits=0;
const privateRoot=new El(),privateSelectors=new Map(),privateNav=Object.assign(new El(),{children:Array.from({length:4},(_,i)=>Object.assign(new El(),{dataset:{tourStep:String(i)}}))});
privateNav.append=function(...nodes){for(const node of nodes){this.children.push(node);node.remove=()=>{this.children=this.children.filter(x=>x!==node)}}};
privateRoot.ownerDocument={createElement:()=>new El()};
privateRoot.querySelector=s=>{if(s==='.tour-stepper')return privateNav;if(!privateSelectors.has(s))privateSelectors.set(s,new El());return privateSelectors.get(s)};
privateRoot.querySelectorAll=()=>privateNav.children;
const privateTour=mountQuickTour(privateRoot,{onExit:()=>privateExits++,includeLibrary:()=>enabled,libraryAvailable:()=>available});const pq=privateRoot.querySelector;
assert.equal(privateTour.length,5);assert.equal(privateNav.children.length,5);
privateNav.children[4].onclick();assert.equal(privateTour.index,4);assert.equal(pq('#tour-position').textContent,'Stop 5 of 5');
assert.equal(pq('#quick-tour-title').textContent,'Project Library');assert(pq('#quick-tour-title').focused);assert.equal(privateNav.children[4].attrs['aria-current'],'step');
assert(pq('#tour-details').children[0].children[1].textContent.includes('not currently available'));
const cta=pq('#tour-actions-links').children[0];assert.equal(cta.href,projectActions('project-library')[0].url);assert.equal(cta.target,'_blank');assert.equal(cta.rel,'noopener noreferrer');assert.equal(pq('#tour-actions-links').hidden,false);
assert.equal(pq('#tour-next').textContent,'Return to Explore');pq('#tour-next').onclick();assert.equal(privateExits,1);
available=true;privateTour.reset();assert.equal(privateNav.children.length,5);privateNav.children[4].onclick();assert(pq('#tour-details').children[0].children[1].textContent.includes('mounted'));
enabled=false;privateTour.reset();assert.equal(privateTour.length,4);assert.equal(privateNav.children.length,4);assert.equal(privateTour.index,0);
console.log('Public Quick Tour library direct access / unavailable fallback / dynamic accessible nav / original four-stop isolation PASS');
