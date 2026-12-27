import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {projectActions,renderProjectActions,renderProjectPreview} from './project-actions.js';
import {TOUR_STEPS,mountQuickTour} from './quick-tour.js';
const expected={
 'west-enlace':['https://raw.githubusercontent.com/General-Catalyst-Team-11/hackathon-project/main/docs/video/demo-intro.mp4','https://github.com/General-Catalyst-Team-11/hackathon-project'],
 'west-off-chart':['https://github.com/rexbel/Off-the-Charts'],
 'west-rise':['https://github.com/rexbel/Rise'],
 'project-library':['https://raw.githubusercontent.com/General-Catalyst-Team-11/hackathon-project/main/docs/video/demo-intro.mp4','https://github.com/General-Catalyst-Team-11/hackathon-project','https://github.com/rexbel/Off-the-Charts','https://github.com/rexbel/Rise'],
 'enlace':['https://raw.githubusercontent.com/General-Catalyst-Team-11/hackathon-project/main/docs/video/demo-intro.mp4','https://github.com/General-Catalyst-Team-11/hackathon-project'],
 'crowd-dx':['https://crowd-dx.vercel.app','https://github.com/rexbel/crowd-dx','https://supabase.com/builderday/city/new-york/p/crowd-dx-diagnose-a-mystery-patient-tog','https://github.com/rexbel/crowd-dx#screenshots'],
 'molt':['https://molt.nextrex.health/'],
 'landingpad':['https://github.com/rexbel/landingpad-travel-recovery'],
 'metric-lab':['https://cognitive-healthtech-brief.rexbelgarde.chatgpt.site'],
 'rooftop-ideas':[],
 'profile':[],
 'unknown':[]
};
class El{constructor(){this.attrs={};this.children=[];this.dataset={}}append(...c){this.children.push(...c)}replaceChildren(...c){this.children=c}setAttribute(k,v){this.attrs[k]=v}removeAttribute(k){delete this.attrs[k]}focus(){}}
const doc={createElement:()=>new El()},root=new El();
for(const [id,urls] of Object.entries(expected)){
 assert.deepEqual(projectActions(id).map(a=>a.url),urls);
 assert.equal(renderProjectActions(root,id,doc),!!urls.length);
 assert.equal(root.hidden,!urls.length);
 assert.deepEqual(root.children.map(a=>a.href),urls);
 for(const [i,a] of root.children.entries()){assert.equal(a.target,'_blank');assert.equal(a.rel,'noopener noreferrer');assert.match(a.attrs['aria-label'],/opens in a new tab/);assert.match(a.className,i===0?/primary/:/secondary/)}
}
const selectors=new Map(),tourRoot=new El(),nav=Array.from({length:4},(_,i)=>Object.assign(new El(),{dataset:{tourStep:String(i)}}));tourRoot.ownerDocument=doc;tourRoot.querySelector=s=>{if(!selectors.has(s))selectors.set(s,new El());return selectors.get(s)};tourRoot.querySelectorAll=()=>nav;mountQuickTour(tourRoot);
for(const [i,step] of TOUR_STEPS.entries()){nav[i].onclick();const links=tourRoot.querySelector('#tour-links').children.map(a=>a.href);const top=tourRoot.querySelector('#tour-actions-links').children.map(a=>a.href);assert.deepEqual(top,expected[step.id]);assert.equal(new Set([...top,...links]).size,top.length+links.length)}
const html=readFileSync('index.html','utf8');
for(const [a,b] of [['id="project-actions"','id="project-story"'],['id="enlace-actions"','id="enlace-story"'],['id="tour-actions-links"','id="tour-details"']])assert(html.indexOf(a)>=0&&html.indexOf(a)<html.indexOf(b));
assert(!html.includes('id="project-links"'));
assert(html.indexOf('story-source-links')>html.indexOf('id="handoff-board"'));
const source=readFileSync('project-actions.js','utf8');assert(!/fetch\(|localStorage|sessionStorage|innerHTML|location\.|\.visit\(/.test(source));
console.log('Project actions: verified all exact destinations, external safety, no duplicate links, no phantom rooftop or unverified demos, top hierarchy and Quick Tour isolation PASS');

for(const invalid of ['constructor','toString','__proto__','unknown',null,undefined])assert.deepEqual(projectActions(invalid),[],'unknown project returns no actions');

const heading=new El(),description=new El(),copy=new El();
copy.querySelector=s=>s==='h3'?heading:description;
let decorated=false;
const section={querySelector:()=>copy,classList:{toggle:(name,on)=>{assert.equal(name,'project-original-preview');decorated=on}}};
assert(renderProjectPreview(section,'enlace'));assert(decorated&&!copy.hidden);assert.match(heading.textContent,/Enlace/);assert.match(description.textContent,/public live application is not available/);
assert(renderProjectPreview(section,'crowd-dx'));assert.match(description.textContent,/Join or Host/);
for(const id of ['molt','landingpad','metric-lab','rooftop-ideas','constructor',null]){assert(!renderProjectPreview(section,id));assert(copy.hidden&&!decorated);assert.equal(heading.textContent,'');assert.equal(description.textContent,'')}
for(const [preview,board] of [['enlace-preview','handoff-board'],['project-preview','project-demo']])assert(html.indexOf('id="'+preview+'"')<html.indexOf('id="'+board+'"'));
assert(!/fetch\(|<video|<iframe|autoplay/.test(source));
console.log('Original project preview: exact targets, contextual reset, safe links only, game order PASS');
