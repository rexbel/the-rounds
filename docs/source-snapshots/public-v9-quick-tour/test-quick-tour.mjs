import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOUR_STEPS,tourStep,mountQuickTour} from './quick-tour.js';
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
