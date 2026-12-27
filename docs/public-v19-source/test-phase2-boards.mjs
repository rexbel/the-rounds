import assert from 'node:assert/strict';
import {newHandoff,handoffStep,handoffReceipt,HANDOFF_CLAIMS,HANDOFF_EVIDENCE,handoffReviewAllowed} from './handoff-detective.js';
import {newMystery,mysteryStep,mysteryResult,sustainedPeerLead,MYSTERY_CASE,MYSTERY_PEERS} from './crowd-mystery.js';
import {mountHandoffBoard,mountCrowdMystery} from './phase2-boards.js';
let h=newHandoff();assert.equal(handoffStep(h,'review'),h);assert.equal(handoffStep(h,'match','supported'),h);assert.equal(handoffStep(h,'inspect','fake'),h);
for(const e of HANDOFF_EVIDENCE)h=handoffStep(h,'inspect',e.id);
assert.equal(h.read.length,3);h=handoffStep(h,'inspect','note');const wrongSource=handoffStep(h,'match','needs-confirmation');assert.equal(wrongSource.matches.length,0);assert.match(wrongSource.feedback,/Choose the source/);
h=handoffStep(h,'inspect','call');const wrongVerdict=handoffStep(h,'match','supported');assert.equal(wrongVerdict.matches.length,0);assert.match(wrongVerdict.feedback,/not confirmed/);assert.equal(handoffReceipt(h),null);
h=handoffStep(h,'match','needs-confirmation');assert.equal(h.matches.length,1);assert.equal(handoffStep(h,'inspect','call',0),h);assert.equal(handoffStep(h,'match','supported',0),h);assert.equal(handoffStep(h,'review'),h);
h=handoffStep(h,'inspect','note');h=handoffStep(h,'match','supported');h=handoffStep(h,'inspect','interpreter');h=handoffStep(h,'match','supported');assert.equal(h.phase,'review');assert.equal(handoffReceipt(h),null);
let back=handoffStep(h,'back');assert.equal(back.phase,'evidence');assert.equal(back.matches.length,2);assert.equal(handoffStep(back,'review'),back);back=handoffStep(back,'inspect','interpreter');h=handoffStep(back,'match','supported');
h=handoffStep(h,'review');assert.equal(h.phase,'complete');assert.equal(handoffStep(h,'review'),h);const receipt=handoffReceipt(h);assert.equal(receipt.Status,'Needs confirmation');assert.match(receipt['Source quote'],/earlier coverage is not confirmed/);assert.match(receipt.Action,/No real chart/);assert.equal(handoffReceipt({...h,matches:[...h.matches.slice(0,2),{...h.matches[2],verdict:'needs-confirmation'}]}),null);
const authority={state:h,session:7,currentSession:7,active:true,physical:true,playing:true,atStation:true,visible:true};
assert(handoffReviewAllowed(authority));
for(const not of [{session:6},{session:null,currentSession:null},{active:false},{physical:false},{playing:false},{atStation:false},{visible:false},{completedHere:true},{state:newHandoff()}])assert(!handoffReviewAllowed({...authority,...not}));
assert.equal(HANDOFF_CLAIMS.length,3);
let c=newMystery();assert.equal(mysteryStep(c,'reveal'),c);assert.equal(mysteryStep(c,'next'),c);assert.equal(mysteryStep(c,'vote',99),c);
c=mysteryStep(c,'vote',3);c=mysteryStep(c,'vote',0);c=mysteryStep(c,'next');assert.equal(c.votes[1],null);assert.equal(mysteryStep(c,'next'),c);assert.equal(mysteryStep(c,'vote',3,1),c);c=mysteryStep(c,'keep');assert.equal(c.votes[1],0);assert.equal(mysteryStep(c,'keep'),c);c=mysteryStep(c,'vote',3);c=mysteryStep(c,'next');assert.equal(c.votes[2],null);c=mysteryStep(c,'vote',0);c=mysteryStep(c,'next');assert.equal(c.votes[3],null);assert.equal(mysteryResult(c).answer,null);assert.equal(mysteryStep(c,'reveal'),c);c=mysteryStep(c,'vote',3);c=mysteryStep(c,'reveal');assert.equal(mysteryResult(c).personalFrom,4);assert.equal(mysteryResult(c).roomFrom,3);assert.equal(mysteryResult(c).peerCorrect,8);assert.equal(mysteryResult(c).peerTotal,10);assert.equal(mysteryStep(c,'vote',0),c);
assert.equal(sustainedPeerLead([[2,0,0,2,0],[0,0,0,4,0]],3,2),2);assert.equal(sustainedPeerLead([[1,0,0,4,0],[0,0,0,0,0],[0,0,0,3,0]],3,3),1);assert.equal(sustainedPeerLead([[0,0,0,4,0],[2,0,0,2,0]],3,2),null);
assert(MYSTERY_PEERS.every(row=>row.length===5&&row.reduce((a,b)=>a+b,0)===10));assert.equal(MYSTERY_CASE.clues.length,4);assert.equal(MYSTERY_CASE.choices.length,5);
// DOM harness: actual view module with browser-like attachment, focus and events; not a native visual claim.
class E{
 constructor(doc,tag){this.doc=doc;this.tag=tag;this.children=[];this.attributes={};this.hidden=false;this.disabled=false;this.events={};this.className='';this.parent=null;this.local='';this.dataset={};this.style={};this.classList={toggle:(s,on)=>{const list=this.className.split(' ').filter(Boolean);this.className=(on?[...new Set([...list,s])]:list.filter(x=>x!==s)).join(' ')},contains:s=>this.className.split(' ').includes(s)}}
 get isConnected(){return this===this.doc.root||!!this.parent?.isConnected}
 append(...n){for(const x of n){x.parent=this;this.children.push(x)}}
 replaceChildren(...n){for(const x of this.children)x.parent=null;this.children=[];this.local='';this.append(...n)}
 set textContent(v){this.replaceChildren();this.local=String(v)}
 get textContent(){return this.local+this.children.map(x=>x.textContent).join('')}
 setAttribute(k,v){this.attributes[k]=String(v)}
 getAttribute(k){return this.attributes[k]??null}
 matches(s){return s.split(',').some(x=>x[0]==='.'?this.classList.contains(x.slice(1)):x==='[hidden]'?this.hidden:x==='[inert]'?this.inert:x.startsWith('[data-phase2-action="')?this.dataset.phase2Action===x.slice(21,-2):x===this.tag)}
 querySelector(s){for(const n of this.children){if(n.matches(s))return n;const found=n.querySelector(s);if(found)return found}return null}
 closest(s){for(let x=this;x;x=x.parent)if(x.matches(s))return x;return null}
 addEventListener(name,fn){this.events[name]=fn}
 click(){this.events.click?.()}
 focus(){this.doc.activeElement=this}
 scrollIntoView(){}
}
const doc={createElement(tag){return new E(doc,tag)}};doc.root=doc.createElement('main');globalThis.document=doc;
const host=doc.createElement('section');doc.root.append(host);let active=true,awarded=0,attempts=[];
const hb=mountHandoffBoard(host,{isActive:()=>active,onReview:(_s,attempt)=>{awarded++;attempts.push(attempt)}});
const action=a=>{const b=host.querySelector('[data-phase2-action="'+a+'"]');assert(b,a);return b};
assert(action('match-supported').disabled);action('match-supported').click();assert.equal(hb.state().matches.length,0);
for(const id of ['call','note','interpreter'])action('source-'+id).click();
action('source-call').click();const stale=action('match-needs-confirmation');stale.click();assert.equal(hb.state().matches.length,1);stale.click();assert.equal(hb.state().matches.length,1);
action('source-note').click();action('match-supported').click();action('source-interpreter').click();action('match-supported').click();assert.equal(hb.state().phase,'review');assert.equal(awarded,0);assert.equal(host.querySelector('.phase2-progress').children.at(-1).getAttribute('aria-current'),'step');
active=false;action('review').click();assert.equal(awarded,0);active=true;const human=action('review');human.click();assert.equal(awarded,1);human.click();assert.equal(awarded,1);assert(host.querySelector('.phase2-progress').children.every(n=>n.dataset.complete==='true'&&n.getAttribute('aria-current')===null));assert.match(host.textContent,/Needs confirmation/);assert.match(host.textContent,/REVIEWED/);action('replay').click();assert.equal(hb.state().matches.length,0);assert.equal(hb.attempt(),2);assert.deepEqual(attempts,[1]);assert.equal(awarded,1);hb.destroy();assert.equal(host.children.length,0);
let crowdAward=0;
const cb=mountCrowdMystery(host,{isActive:()=>active,onComplete:()=>crowdAward++});assert(!host.textContent.includes(MYSTERY_CASE.teaching));assert(action('next').disabled);action('vote-1').click();action('vote-3').click();const oldVote=action('vote-3');action('next').click();assert.equal(cb.state().votes[1],null);oldVote.click();assert.equal(cb.state().votes[1],null);action('keep').click();assert.equal(cb.state().votes[1],3);action('next').click();action('vote-3').click();action('next').click();assert(action('reveal').disabled);action('vote-3').click();active=false;action('reveal').click();assert.equal(crowdAward,0);active=true;action('reveal').click();assert.equal(crowdAward,1);assert(host.querySelector('.phase2-progress').children.every(n=>n.dataset.complete==='true'&&n.getAttribute('aria-current')===null));assert.match(host.textContent,/scripted case the intended answer/);assert.match(host.textContent,/No live players/);assert.match(host.textContent,/Challenge receipt earned/);action('replay').click();assert(!host.textContent.includes(MYSTERY_CASE.teaching));assert.equal(crowdAward,1);const staleRound=action('vote-3');cb.destroy();const reopened=mountCrowdMystery(host,{isActive:()=>active,onComplete:()=>crowdAward++});staleRound.click();assert.deepEqual(reopened.state().votes,[null,null,null,null]);assert.equal(crowdAward,1);reopened.destroy();
console.log('PASS Phase2 pure evidence/role/verdict/review, stale session/step rejection, cue/replace/keep/explicit reveal, sustained lead/tie and actual DOM state/receipt/replay/focus guards');
// Actual CSS declarations and WCAG AA contrast for both selected/unselected evidence buttons.
import {readFileSync} from 'node:fs';
const sheet=readFileSync(new URL('./phase2.css',import.meta.url),'utf8');
const fgPairs={false:{bg:'#173a47',foregrounds:['#f8f1e3','#e9c58a','#c8d7d8','#8ce0d0']},true:{bg:'#eee0be',foregrounds:['#203934','#4e6057','#205c50']}};
const luminance=hex=>{const rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]};
const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
for(const [state,{bg,foregrounds}] of Object.entries(fgPairs)){
 const prefix='#case .handoff-detective .phase2-evidence>button.phase2-evidence-card[aria-pressed="'+state+'"]';
 const lines=sheet.split('\n').filter(line=>line.startsWith(prefix));
 assert(lines.some(line=>line.includes('background:'+bg)));
 for(const fg of foregrounds){assert(lines.some(line=>line.includes('color:'+fg)));assert(contrast(bg,fg)>=4.5)}
}
for(const fg of fgPairs.false.foregrounds)assert(contrast('#254955',fg)>=4.5);
console.log('PASS state-specific evidence card CSS and calculated small text contrast (minimum 5.12:1)');
assert(sheet.includes('.phase2-match-lanes button:not(:disabled){background:#173a47;color:#f8f1e3;'));
assert(sheet.includes('.phase2-match-lanes button:disabled{background:#253943;color:#adbec3;'));
assert(sheet.includes('.phase2-receipt[data-complete="true"] .phase2-kicker{color:#4e6057}'));
assert(contrast('#253943','#adbec3')>=4.5);assert(contrast('#eee0be','#4e6057')>=4.5);
