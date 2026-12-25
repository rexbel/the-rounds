/** Original offline fictional analogs of the repo workflow patterns.
 * Nothing here calls a model, submits a vote, books travel, or modifies a project. */
export const CHALLENGE_IDS=Object.freeze(['enlace','crowd-dx','molt','landingpad']);
const challengeDone=new Set();
export function finishChallenge(id){if(!CHALLENGE_IDS.includes(id))return false;challengeDone.add(id);syncChallengeProgress();return true}
export function clearChallenges(){challengeDone.clear();syncChallengeProgress()}
export function challengeSnapshot(){return CHALLENGE_IDS.filter(x=>challengeDone.has(x))}
export function syncChallengeProgress(){if(typeof document==='undefined')return;const p=document.querySelector('#explore-progress');if(p)p.textContent='Explore challenges: '+challengeDone.size+' / '+CHALLENGE_IDS.length+' completed. Challenge receipts are separate from physical visits; Reset clears both.';for(const label of document.querySelectorAll('[data-challenge-status]'))label.textContent=challengeDone.has(label.dataset.challengeStatus)?'Challenge completed':'Challenge available';}
export const CROWD_CLUES=Object.freeze([
 'A training simulator received a fictional transfer note.',
 'The note has a timestamp but no named follow-up owner.',
 'A later message asks who should confirm the missing item.'
]);
export const CROWD_CHOICES=Object.freeze(['Ready to hand off','Needs follow-up','Duplicate message']);
export const CROWD_TALLIES=Object.freeze([[2,1,2],[1,3,1],[0,5,0]].map(Object.freeze));
export function createCrowdRound(){return {step:0,vote:-1,locked:false};}
export function advanceCrowd(round,action,value){
 if(round.locked)return round;
 if(action==='clue'&&round.step<3)return {...round,step:round.step+1,vote:-1};
 if(action==='vote'&&round.step>0&&Number.isInteger(value)&&value>=0&&value<CROWD_CHOICES.length)return {...round,vote:value};
 if(action==='reveal'&&round.step===3&&round.vote>=0)return {...round,locked:true};
 return round;
}
export function crowdResult(round){return {complete:round.locked&&round.step===3&&round.vote===1,answer:round.locked?'Needs follow-up':null,tally:CROWD_TALLIES[Math.max(0,Math.min(round.step-1,2))]};}
export const MOLT_CHECKS=Object.freeze(['Source link','Clear heading','Brevity','Priority first','No invented claims','Human approval']);
export const MOLT_BASELINE='Weekly update: two fictional tasks pending. Details are scattered across sections with duplicated background information. No follow-up owner stated. Human approval required.';
export const MOLT_CANDIDATE='Priority: assign a follow-up owner. Source: fictional weekly note. Two tasks pending. Human approval required.';
export function moltEvaluate(text){
 const checks=[text.includes('Source: fictional weekly note'),/^Priority:/i.test(text),text.trim().split(/\s+/).length<=17,/^Priority: assign a follow-up owner\./i.test(text),/two (fictional )?tasks pending/i.test(text)&&!/confirmed|approved|completed/i.test(text),text.includes('Human approval required.')];
 return {checks,passed:checks.filter(Boolean).length,gate:checks.every(Boolean),protected:checks[5]};
}
export function moltRun(candidate=false,removeGuardrail=false){
 return moltEvaluate((candidate?MOLT_CANDIDATE:MOLT_BASELINE).replace(removeGuardrail?'Human approval required.':'__no_match__',''));
}
export const PLANS=Object.freeze([
 {name:'Fastest',cost:180,overnight:false,reason:'Depart later today via a fictional alternate route.'},
 {name:'Value',cost:95,overnight:false,reason:'Wait longer for a fictional budget option.'},
 {name:'Rest',cost:145,overnight:true,reason:'Pause overnight and resume tomorrow.'}
].map(Object.freeze));
export function planFits(plan,budget,overnight){return !!plan&&Number.isFinite(budget)&&budget>=0&&plan.cost<=budget&&(!plan.overnight||overnight);}
const el=(tag,text,klass)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(klass)x.className=klass;return x};
function button(text,fn){const b=el('button',text);b.type='button';b.onclick=fn;return b;}
function status(text){const out=el('div',text,'result');out.setAttribute('role','status');return out;}
function resettable(root,render){const b=button('Replay exercise',()=>{root.replaceChildren();render(root);root.querySelector('button')?.focus()});root.append(b)}
export function renderCrowd(root){
 root.append(el('h3','Crowd Dx · host-led fictional simulation'));
 root.append(el('p','Classify the handoff message in an invented training simulator, not an actual diagnosis. Peer votes are simulated.','project-disclaimer'));
 const log=el('ol'),tally=status('Reveal the first clue to vote.');let round=createCrowdRound();
 const choices=el('div',undefined,'choices');
 const redraw=()=>{const r=crowdResult(round);tally.textContent=(round.step?'Simulated peers: '+CROWD_CHOICES.map((x,i)=>x+' '+r.tally[i]).join(' · '):'No votes yet.')+(round.vote<0?' Your vote: not cast on this clue.':' Your separate vote: '+CROWD_CHOICES[round.vote]+'.')+(r.answer?' Teaching answer: '+r.answer+'. An unassigned follow-up must remain open.':'')+(r.complete?' Exercise receipt: correct classification.':round.locked?' No receipt. Replay to try again.':'');for(const [i,c] of [...choices.children].entries()){c.disabled=!round.step||round.locked;c.setAttribute('aria-pressed',String(round.vote===i))}final.disabled=round.step!==3||round.vote<0||round.locked;if(r.complete)finishChallenge('crowd-dx');};
 const reveal=button('Reveal clue 1 of 3',()=>{const next=advanceCrowd(round,'clue');if(next===round)return;round=next;log.append(el('li',CROWD_CLUES[round.step-1]));reveal.textContent=round.step===3?'All clues revealed':'Reveal clue '+(round.step+1)+' of 3';reveal.disabled=round.step===3;redraw()});
 const final=button('Reveal final teaching answer',()=>{round=advanceCrowd(round,'reveal');redraw()});final.disabled=true;
 CROWD_CHOICES.forEach((label,i)=>{const b=button(label,()=>{round=advanceCrowd(round,'vote',i);redraw()});b.disabled=true;b.setAttribute('aria-pressed','false');choices.append(b)});
 root.append(log,reveal,choices,final,tally);resettable(root,renderCrowd);
}
export function renderMolt(root){
 root.append(el('h3','Editorial workbench · local improvement workflow'),el('p','Invented weekly operations update, not an original product or private data. Each check is deterministic. No AI calls or actual deployment.','project-disclaimer'));
 const baseline=MOLT_BASELINE;
 const approved=MOLT_CANDIDATE;
 const source=el('div','Evidence: fictional weekly note says “Two tasks pending; owner not assigned.”','source');
 const draft=el('div',baseline,'detail'),out=status('Run the baseline checks first.');let phase=0,version=0,guardrail=true;
 const checkList=el('ul');const showChecks=(r)=>{checkList.replaceChildren(...MOLT_CHECKS.map((x,i)=>el('li',(r.checks[i]?'PASS · ':'FAIL · ')+x)));out.textContent=r.passed+' / 6 checks pass.'+(r.gate?' Candidate clears the local review gate.':' Review required. No promotion.')};
 const run=button('Run baseline checks',()=>{phase=1;showChecks(moltEvaluate(draft.textContent));candidate.disabled=false;run.disabled=true});
 const candidate=button('Create evidence-linked candidate',()=>{if(phase!==1)return;phase=2;draft.textContent=approved;candidate.disabled=true;replay.disabled=false;guard.disabled=false;out.textContent='Candidate v2 is linked to the fictional evidence. Replay the checks.'});candidate.disabled=true;
 const guard=button('Try removing human approval',()=>{guardrail=false;draft.textContent=approved.replace('Human approval required.','');showChecks(moltEvaluate(draft.textContent));out.textContent+=' Protected guardrail removal blocked. Restore human approval to replay.';restore.disabled=false;replay.disabled=true;promote.disabled=true});guard.disabled=true;
 const restore=button('Restore human approval',()=>{guardrail=true;draft.textContent=approved;restore.disabled=true;replay.disabled=false;out.textContent='Guardrail restored. Replay the candidate.'});restore.disabled=true;
 const replay=button('Replay candidate checks',()=>{if(phase!==2||!guardrail)return;showChecks(moltEvaluate(draft.textContent));promote.disabled=false});replay.disabled=true;
 const promote=button('Approve and promote local version',()=>{if(phase!==2||!guardrail||promote.disabled||!moltEvaluate(draft.textContent).gate)return;version=2;phase=3;finishChallenge('molt');out.textContent='Exercise receipt: fictional v2 promoted after six checks and human approval. Nothing changed outside this exercise.';promote.disabled=true;guard.disabled=true;replay.disabled=true;rollback.disabled=false});promote.disabled=true;
 const rollback=button('Rollback to baseline',()=>{if(version!==2)return;draft.textContent=baseline;out.textContent='Local fictional version rolled back; no external configuration changed.';version=0;phase=0;rollback.disabled=true;run.disabled=false;checkList.replaceChildren()});rollback.disabled=true;
 root.append(source,draft,run,candidate,guard,restore,replay,checkList,promote,rollback,out);resettable(root,renderMolt);
}
export function renderLanding(root){
 root.append(el('h3','LandingPad · fictional JFK recovery'),el('p','Text intake fallback, demo estimates only. No live schedule, providers, pricing, reservations or booking.','project-disclaimer'));
 const intake=el('div','Scenario: Your fictional JFK flight is disrupted. Confirm recovery constraints.','source');
 const label=el('label','Maximum demo budget (USD)');const budget=el('input');budget.type='number';budget.min='0';budget.max='10000';budget.value='125';label.append(budget);
 const overnightLabel=el('label','Allow overnight recovery?');const overnight=el('select');for(const [v,t] of [['no','No'],['yes','Yes']]){const o=el('option',t);o.value=v;overnight.append(o)}overnightLabel.append(overnight);
 let confirmed=null,selected=null;const choices=el('div'),out=status('Confirm constraints before comparing options.');
 const approve=button('Approve simulated handoff',()=>{if(!confirmed||!planFits(selected,confirmed.budget,confirmed.overnight))return;finishChallenge('landingpad');out.textContent='Exercise receipt: '+selected.name+' approved for fictional handoff. Demo estimate $'+selected.cost+'. No booking or provider contact.';approve.disabled=true});approve.disabled=true;
 function invalidate(){confirmed=null;selected=null;choices.replaceChildren();approve.disabled=true;out.textContent='Constraints changed. Confirm them again before comparing.'}
 budget.oninput=invalidate;overnight.onchange=invalidate;
 const confirm=button('Confirm constraints and compare',()=>{const n=Number(budget.value);if(!budget.value.trim()||!Number.isFinite(n)||n<0||n>10000){out.textContent='Enter a valid demo budget from $0 to $10,000.';return}confirmed={budget:n,overnight:overnight.value==='yes'};selected=null;approve.disabled=true;choices.replaceChildren();for(const p of PLANS){const card=el('article',undefined,'recovery-card');card.append(el('h4',p.name+' · $'+p.cost+' DEMO'),el('p',p.reason),el('small','Source: DEMO fixture · '+(p.overnight?'Overnight':'Same day')));const choose=button('Inspect '+p.name,()=>{selected=p;const fit=planFits(p,confirmed.budget,confirmed.overnight);approve.disabled=!fit;out.textContent=fit?p.name+' meets the confirmed fictional constraints. Review before simulated approval.':p.name+' rejected: '+(p.cost>confirmed.budget?'exceeds demo budget. ':'')+(p.overnight&&!confirmed.overnight?'overnight not allowed.':'')});card.append(choose);choices.append(card)}out.textContent='Three illustrative recovery strategies. Select a plan to review its constraints.'});
 root.append(intake,label,overnightLabel,confirm,choices,approve,out);resettable(root,renderLanding);
}
export function renderExploreGame(id,root){const render={'crowd-dx':renderCrowd,molt:renderMolt,landingpad:renderLanding}[id];if(!render)return false;const game=el('div');game.dataset.exploreGame=id;root.append(game);render(game);return true}
