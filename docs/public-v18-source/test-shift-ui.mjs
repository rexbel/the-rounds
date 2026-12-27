import assert from 'node:assert/strict';
import {mountShiftUI} from './shift-ui.js';
class E{
 constructor(doc,tag){this.doc=doc;this.tag=tag;this.children=[];this.attributes={};this.hidden=false;this.disabled=false;this.events={};this.className='';this.parent=null;this.local='';this.classList={add:(s)=>{if(!this.className.split(' ').includes(s))this.className+=(this.className?' ':'')+s},remove:s=>this.className=this.className.split(' ').filter(x=>x!==s).join(' '),toggle:(s,on)=>on?this.classList.add(s):this.classList.remove(s),contains:s=>this.className.split(' ').includes(s)}}
 get isConnected(){return !!this.parent||this===this.doc.root}
 append(...n){for(const x of n){x.parent=this;this.children.push(x)}}
 insertBefore(n,ref){n.parent=this;const i=this.children.indexOf(ref);if(i<0)this.children.push(n);else this.children.splice(i,0,n)}
 replaceChildren(...n){for(const x of this.children)x.parent=null;this.children=[];this.append(...n)}
 remove(){if(this.parent){this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null}}
 set textContent(v){this.local=String(v);this.children=[]}
 get textContent(){return this.local+this.children.map(x=>x.textContent).join('')}
 setAttribute(k,v){this.attributes[k]=String(v)}
 getAttribute(k){return this.attributes[k]??null}
 removeAttribute(k){delete this.attributes[k]}
 matches(s){return s.split(',').some(x=>x[0]==='#'?this.id===x.slice(1):x[0]==='.'?this.classList.contains(x.slice(1)):x==='[hidden]'?this.hidden:x==='[inert]'?this.inert:x===this.tag)}
 querySelector(s){for(const x of this.children){if(x.matches(s))return x;const r=x.querySelector(s);if(r)return r}return null}
 contains(n){return this===n||this.children.some(x=>x.contains(n))}
 closest(s){for(let n=this;n;n=n.parent)if(n.matches(s))return n;return null}
 addEventListener(e,f){this.events[e]=f}
 click(){this.events.click?.({})}
 focus(){this.doc.activeElement=this}
}
const doc={createElement(tag){return new E(doc,tag)},querySelector(s){return this.root.querySelector(s==='#hud-layer .controls'?'.controls':s)}};
doc.root=doc.createElement('main');
const make=(tag,id,cls,parent=doc.root)=>{const n=doc.createElement(tag);n.id=id;n.className=cls||'';parent.append(n);return n};
const controls=make('div','controls','controls');make('button','reset','',controls);const route=make('section','r','route-hud');route.setAttribute('aria-label','Current waypoint');const meta=make('div','meta','route-meta',route);meta.hidden=true;const rl=make('div','rl','route-line',route),guide=make('div','guide','guide',route),auto=make('button','auto','',guide);
const map=make('aside','map');map.hidden=true;const title=make('h2','map-title','',map);title.textContent='Navigation';const scroll=make('div','scroll','nav-scroll',map);const footer=make('div','footer','nav-footer',map),navResume=make('button','nav-resume','',footer);const profile=make('section','portfolio');make('button','open-case','',profile);
let accepted=0,guideCalls=[],start=0,pause=0,resume=0,cancel=0,open=0,close=0,lastSource=null;
const ui=mountShiftUI({document:doc,onAccept:()=>accepted++,onGuide:id=>guideCalls.push(id),onStart:()=>start++,onPause:()=>pause++,onResume:()=>resume++,onCancel:()=>cancel++,onPassport:source=>{open++;lastSource=source},onClosePassport:()=>close++});
const q=s=>doc.querySelector(s);
const snapshot={status:'idle',stops:[{id:'crowd-dx',name:'Crowd Dx',area:'Teaching Ward',delivered:false},{id:'molt',name:'MOLT',area:'Product Operations',delivered:false},{id:'landingpad',name:'LandingPad',area:'Innovation Lab',delivered:false}],nextId:'crowd-dx',received:0,total:3,pickupEligible:false,guideEligible:false,guideActive:false,resumeEligible:false,playing:true,ready:true,relayAvailable:true,showPager:false,passport:{physical:[{id:'a',name:'Exhibit',visited:false,available:true}],challenges:[{id:'b',name:'Challenge',completed:false}],doctors:[{id:'who',name:'SECRET TEST NAME',hint:'Try an upper district.',found:false,status:'ready'},{id:'robotnik',name:'HIDDEN ERROR NAME',hint:'Private area',found:false,status:'error'},{id:'manhattan',name:'SEALED TEST THREE',hint:'Another broad district',found:false,status:'loading'},{id:'doom',name:'SEALED TEST FOUR',hint:'Another district',found:false,status:'idle'}],coreReview:false}};
const makeS=(x={})=>({...snapshot,...x});
ui.sync(makeS({journalEntryVisible:true}));const hudJournal=q('#shift-journal-hud');assert(hudJournal&&!hudJournal.hidden);assert.equal(hudJournal.getAttribute('aria-haspopup'),'dialog');assert.equal(hudJournal.textContent,'Field journal');hudJournal.click();assert.equal(open,1);assert.equal(lastSource,hudJournal);open=0;
ui.sync(makeS({journalEntryVisible:false}));assert(hudJournal.hidden);hudJournal.click();assert.equal(open,0);

ui.sync(snapshot);assert(q('#shift-pager').hidden);assert(!rl.hidden&&meta.hidden);assert(q('#shift-pickup').hidden);q('#shift-pickup').children.at(-1).click();assert.equal(accepted,0);
ui.sync(makeS({pickupEligible:true}));q('#shift-pickup').children.at(-1).click();assert.equal(accepted,1);
q('#shift-map-actions').children[0].click();assert.equal(start,1);ui.sync(makeS({relayAvailable:false}));assert(q('#shift-map-actions').children[0].hidden);q('#shift-map-actions').children[0].click();assert.equal(start,1);ui.sync(makeS({status:'complete'}));assert(q('#shift-map-actions').children[0].hidden);
auto.focus();const active=makeS({status:'active',showPager:true,guideEligible:true});ui.sync(active);assert(rl.hidden&&guide.hidden);assert(route.classList.contains('shift-pager-active'));assert.equal(doc.activeElement,q('.shift-strip'));assert(q('#shift-menu').hidden);assert.equal(q('.shift-strip').getAttribute('aria-expanded'),'false');
q('.shift-strip').click();assert(!q('#shift-menu').hidden);assert.equal(q('.shift-strip').getAttribute('aria-expanded'),'true');
q('#shift-menu').children[1].click();assert.deepEqual(guideCalls,['crowd-dx']);assert(q('#shift-menu').hidden);
ui.sync({...active,guideActive:true,guideEligible:false});ui.setExpanded(true);assert.equal(q('#shift-menu').children[1].textContent,'Stop guide');q('#shift-menu').children[1].click();assert.equal(guideCalls.length,2);
ui.setExpanded(true);q('#shift-menu').children[2].click();assert.equal(pause,1);
ui.sync({...active,status:'paused',resumeEligible:true,guideEligible:false});ui.setExpanded(true);q('#shift-menu').children[2].click();assert.equal(resume,1);
ui.setExpanded(true);q('#shift-menu').children[3].click();assert.equal(open,1);
assert.equal(ui.openPassport(),false);
map.hidden=false;ui.sync({...active,showPager:false});q('#shift-map-actions').children[1].click();assert(!q('#shift-passport-panel').hidden);assert(scroll.hidden&&footer.hidden);assert.equal(title.textContent,'Field journal');const pass=q('#shift-passport-panel');assert(!pass.textContent.includes('SECRET TEST NAME'));assert(!pass.textContent.includes('HIDDEN ERROR NAME'));assert(pass.textContent.includes('Unavailable'));assert(pass.textContent.includes('0 / 4 discovered'));assert.equal(pass.querySelector('.shift-hint-text').textContent,'');pass.querySelector('.shift-hint').click();assert(pass.textContent.includes('Try an upper district.'));assert(!pass.textContent.includes('Private area'));
const found={...active,showPager:false,passport:{...active.passport,doctors:active.passport.doctors.map((d,i)=>i===0?{...d,found:true}:d)}};ui.sync(found);assert(pass.textContent.includes('SECRET TEST NAME'));assert(!pass.textContent.includes('HIDDEN ERROR NAME'));
const getFound=()=>pass.querySelector('.shift-found-seal'),achievement=q('#shift-doctor-hunter');
assert(getFound()&&getFound().textContent==='FOUND');assert(achievement.hidden);assert(pass.textContent.includes('1 / 4 discovered'));
const withDoctors=doctors=>({...found,passport:{...found.passport,doctors}});
const all=found.passport.doctors.map(d=>({...d,found:true}));
ui.sync(withDoctors(all));assert(!achievement.hidden);assert(achievement.textContent.includes('Doctor Hunter'));assert(achievement.textContent.includes('All four doctors discovered'));assert(pass.textContent.includes('4 / 4 discovered'));
assert.equal(pass.querySelector('.shift-slots').children.filter(n=>n.classList.contains('is-found')).length,4);
// A previously earned receipt survives a later missing model; absence alone cannot earn it.
ui.sync(withDoctors(all.map((d,i)=>i===3?{...d,status:'error'}:d)));assert(!achievement.hidden);
ui.sync(withDoctors(all.map((d,i)=>i===3?{...d,status:'error',found:false}:d)));assert(achievement.hidden);assert(pass.textContent.includes('3 / 4 discovered'));assert(!pass.textContent.includes('SEALED TEST FOUR'));
// Invalid duplicate, unknown, missing and truthy nonboolean rows must never award Hunter.
ui.sync(withDoctors([all[0],all[0],all[1],all[2]]));assert(achievement.hidden);assert(pass.textContent.includes('3 / 4 discovered'));assert.equal(pass.querySelector('.shift-slots').children.filter(n=>n.classList.contains('is-found')).length,3);
ui.sync(withDoctors([...all,{id:'unrecognized',found:true,name:'UNRECOGNIZED TEST'}]));assert(achievement.hidden);assert(!pass.textContent.includes('UNRECOGNIZED TEST'));
ui.sync(withDoctors([all[0],all[1],all[2]]));assert(achievement.hidden);
ui.sync(withDoctors(all.map((d,i)=>i===3?{...d,found:1}:d)));assert(achievement.hidden);
ui.sync(withDoctors(snapshot.passport.doctors));assert(!getFound());assert(achievement.hidden);assert(pass.textContent.includes('0 / 4 discovered'));assert(!pass.textContent.includes('SECRET TEST NAME'));
ui.sync(found);
// Completion ink must follow the real independent state flags, never a challenge receipt.
const delivered={...found,received:1,nextId:'molt',stops:found.stops.map((x,i)=>({...x,delivered:i===0})),passport:{...found.passport,physical:found.passport.physical.map(x=>({...x,visited:true})),challenges:found.passport.challenges.map(x=>({...x,completed:true}))}};
ui.sync(delivered);const seal=pass.querySelector('.is-stamped');assert(seal&&seal.textContent.includes('DELIVERED'));assert.equal(seal.getAttribute('aria-hidden'),'true');assert.equal(pass.querySelector('.shift-visit-impression').textContent,'VISITED');assert(pass.textContent.includes('Stamped · delivered'));assert(pass.textContent.includes('Pending'));assert(pass.textContent.includes('receipt complete'));
ui.sync({...found,passport:{...found.passport,challenges:found.passport.challenges.map(x=>({...x,completed:true}))}});assert(!pass.querySelector('.is-stamped'));assert(!pass.querySelector('.shift-visit-impression'));assert(pass.textContent.includes('receipt complete'));
ui.sync(found);assert(!pass.querySelector('.is-stamped'));assert(!pass.querySelector('.shift-visit-impression'));assert(!pass.textContent.includes('DELIVERED'));
map.hidden=true;ui.sync(found);assert(!pass.hidden,'nested map suspend should preserve Passport');map.hidden=false;ui.closePassport();assert(!scroll.hidden&&!footer.hidden);assert.equal(title.textContent,'Navigation');assert(pass.hidden);assert.equal(doc.activeElement,q('#shift-map-actions').children[1]);
ui.sync(makeS());assert(meta.hidden&&!rl.hidden&&!guide.hidden);assert(q('#shift-pager').hidden);assert.equal(route.getAttribute('aria-label'),'Current waypoint');
ui.destroy();assert(!q('#shift-pager'));assert(!q('#shift-passport-panel'));assert(!q('#shift-pickup'));assert(!q('#shift-journal-hud'));
console.log('PASS actual UI module isolated DOM: inert physical award authority, hidden route restoration, focus, expand/collapse, guide stop, pause/resume, map journal open/close, nested suspend, status and safe hint/identity reveal.');

// Actual shared toast setter and journal CSS: no expiry or status semantics change.
import fs from 'node:fs';
const src=fs.readFileSync(new URL('./main.js',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('./shift.css',import.meta.url),'utf8');
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
const toastSource=src.split('\n').find(line=>line.startsWith('function toast(text,relay=false)'));
assert(toastSource);
const toastNode=make('div','toast');toastNode.setAttribute('role','status');let pending;
const emit=Function('$','setTimeout','clearTimeout',`let toastTimer;const liftTrip={active:false};${toastSource};return toast`)(()=>toastNode,fn=>{pending=fn;return 1},()=>{});
emit('Relay delivered',true);assert(toastNode.classList.contains('shift-delivery-toast'));assert.equal(toastNode.getAttribute('role'),'status');assert(!toastNode.hidden);assert.equal(toastNode.textContent,'Relay delivered');
emit('Ordinary notification');assert(!toastNode.classList.contains('shift-delivery-toast'));assert.equal(toastNode.textContent,'Ordinary notification');pending();assert(toastNode.hidden);
assert.match(html,/<div id="toast" role="status" hidden>/);
const guard=css.match(/#game:has\(#map\.shift-passport-open:not\(\[hidden\]\)\) #toast\.shift-delivery-toast\{([^}]+)\}/);assert(guard);assert(guard[1].includes('clip-path:inset(50%)'));assert(!/display:|visibility:|aria-hidden/.test(guard[1]));
assert(src.includes("projectById(next.nextId).name+'.',true);soundCue('confirm')"));
console.log('PASS journal-only relay toast visual guard, live status retained, ordinary toast restores class and normal expiry');
