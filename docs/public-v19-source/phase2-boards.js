import {HANDOFF_EVIDENCE,HANDOFF_CLAIMS,newHandoff,handoffStep,handoffReceipt} from './handoff-detective.js';
import {MYSTERY_CASE,MYSTERY_PEERS,newMystery,mysteryStep,mysteryResult} from './crowd-mystery.js';
const el=(tag,text='',className='')=>{const n=document.createElement(tag);if(text)n.textContent=text;if(className)n.className=className;return n};
function btn(text,action,onClick,cls='phase2-action-secondary',disabled=false){const b=el('button',text,cls);b.type='button';b.dataset.phase2Action=action;b.disabled=disabled;b.addEventListener('click',()=>{if(b.isConnected&&!b.disabled)onClick()});return b}
const label=(t)=>el('small',t,'phase2-kicker');
function target(node){node.tabIndex=-1;return node}
function focus(node){if(node?.isConnected&&!node.disabled&&!node.closest('[hidden],[inert]'))node.focus({preventScroll:true})}
function group(labelText,cls){const n=el('section','',cls);n.setAttribute('aria-label',labelText);return n}
function frame(root,mode){root.replaceChildren();const board=el('div','','phase2-board '+mode),body=el('div','','phase2-content'),live=el('p','','phase2-result');live.setAttribute('role','status');live.setAttribute('aria-live','polite');live.setAttribute('aria-atomic','true');board.append(body,live);root.append(board);return {board,body,live};}
function progress(n,total,desc,done=false){const box=el('ol','','phase2-progress');box.setAttribute('aria-label',done?desc+' sequence complete':desc+' '+n+' of '+total);for(let i=1;i<=total;i++){const p=el('li','','phase2-progress-segment');const complete=done||i<n;p.classList.toggle('is-complete',complete);p.dataset.complete=String(complete);p.textContent=String(i);p.setAttribute('aria-label',desc+' '+i+(complete?' completed':''));if(!done&&i===n)p.setAttribute('aria-current','step');box.append(p)}return box}
function receipt(data){const box=group('Exercise receipt','phase2-receipt'),list=el('dl');box.dataset.complete='true';for(const [k,v] of Object.entries(data)){list.append(el('dt',k),el('dd',v))}const stamp=el('span','REVIEWED','phase2-stamp');stamp.dataset.complete='true';box.append(label('Exercise receipt'),stamp,list);return box}
const safety=()=>el('p','Fictional educational exercise. Not medical advice.','phase2-source-note');
export function mountHandoffBoard(root,{isActive=()=>true,onReview=()=>{}}={}){
 const {board,body,live}=frame(root,'handoff-detective');let state=newHandoff(),active=true,attempt=1;
 const allowed=()=>active&&board.isConnected&&isActive();
 function apply(action,value,claimIndex=state.matches.length){
  if(!allowed())return;
  const before=state,next=handoffStep(state,action,value,claimIndex);if(next===state)return;
  state=next;
  if(action==='review'&&before.phase==='review'&&state.reviewed)onReview(state,attempt);
  redraw(action,value,before);
 }
 function redraw(action='',value='',before=null){
  body.replaceChildren();const header=target(el('h3',state.phase==='complete'?'Human review recorded':state.phase==='review'?'Source check result':'Match the evidence','phase2-title'));
  body.append(label(state.phase==='evidence'?'Evidence '+(state.matches.length+1)+' of 3':state.phase==='review'?'Human review':'Review complete'),header,progress(state.phase==='evidence'?state.matches.length+1:3,3,'Claim',state.phase==='complete'));
  if(state.phase==='evidence'){
   const claimIndex=state.matches.length,claim=HANDOFF_CLAIMS[claimIndex];
   const draft=group('Unverified draft','phase2-claim');draft.append(label('Unverified draft'),el('strong',claim.text));body.append(draft);
   const evidence=group('Inspect all three sources','phase2-evidence');const head=el('div','','phase2-section-head');head.append(el('h4','Inspect all three sources'),el('strong',state.read.length+' / '+HANDOFF_EVIDENCE.length+' read','phase2-counter'));evidence.append(head);
   for(const source of HANDOFF_EVIDENCE){
    const b=btn('', 'source-'+source.id,()=>apply('inspect',source.id,claimIndex),'phase2-evidence-card');
    b.setAttribute('aria-pressed',String(state.selected===source.id));b.classList.toggle('is-read',state.read.includes(source.id));b.classList.toggle('is-selected',state.selected===source.id);b.dataset.selected=String(state.selected===source.id);
    b.append(label(source.label),el('span',source.speaker+' · '+source.kind,'phase2-source-note'),el('span','“'+source.quote+'”','phase2-quote'));
    if(state.selected===source.id)b.append(el('small','✓ Exact quote selected','phase2-counter'));else if(state.read.includes(source.id))b.append(el('small','Read','phase2-counter'));
    evidence.append(b);
   }
   body.append(evidence,el('h4','What does the selected quote support?'),el('p','Match the full source and its speaker to the current claim.','phase2-source-note'));
   const lanes=group('Match verdict','phase2-match-lanes');const disabled=state.read.length!==3||!state.selected;
   for(const [v,t,cls] of [['needs-confirmation','Mark Needs confirmation','phase2-action-primary'],['supported','Verify as stated','phase2-action-secondary']]){
    const b=btn(t,'match-'+v,()=>apply('match',v,claimIndex),cls,disabled);b.dataset.verdict=v;lanes.append(b)
   }
   body.append(lanes);
   if(state.matches.length){const history=el('details','','phase2-vote-history');history.append(el('summary','Review '+state.matches.length+' matched claim'+(state.matches.length===1?'':'s')));for(const m of state.matches){const c=HANDOFF_CLAIMS.find(x=>x.id===m.id),p=el('p',c.text+' · '+(m.verdict==='supported'?'Supported':'Needs confirmation'));p.dataset.verdict=m.verdict;history.append(p)}body.append(history)}
   const note=group('Evidence before action','phase2-claim');note.append(label('Evidence before action'),el('p','A recorded human review is required to complete this challenge.'));body.append(note,safety());
  }else if(state.phase==='review'){
   const result=group('Source check result','phase2-claim');result.dataset.verdict='needs-confirmation';result.append(label('Source check result'),el('strong','Needs confirmation'),el('p','All three claims matched. Earlier coverage remains unconfirmed.'));body.append(result);
   const stamp=el('span','NEEDS CONFIRMATION','phase2-stamp');stamp.dataset.verdict='needs-confirmation';result.append(stamp);const evidence=group('Selected caregiver source','phase2-evidence-card');evidence.append(label('Source selected · Caregiver call'),el('p','“'+HANDOFF_EVIDENCE[0].quote+'”','phase2-quote'),el('small','Speaker: family caregiver'));body.append(evidence);
   const gap=group('Unresolved question','phase2-claim');gap.append(label('Unresolved question'),el('strong','Who can confirm coverage before 6 PM?'));body.append(gap);
   const review=group('Human reviewer','phase2-evidence-card');review.append(label('Human reviewer'),el('strong','Discharge nurse'),el('small','Fictional role · no personal information'));body.append(review);
   const pending=group('Pending review','phase2-claim');pending.append(label('Pending review'),el('p','Confirm the evidence gap remains unresolved. This is not approval to discharge or take a clinical action.'));body.append(pending);
   const controls=group('Review controls','phase2-controls');controls.append(btn('Record human review','review',()=>apply('review'),'phase2-action-primary'),btn('Back to evidence','back',()=>apply('back')));body.append(controls,safety());
  }else{
   body.append(receipt(handoffReceipt(state)),btn('Replay exercise','replay',()=>{if(!allowed())return;attempt++;state=newHandoff();redraw('replay')},'phase2-action-primary'),safety());
  }
  live.dataset.status=action==='match'?(before?.matches.length===state.matches.length?'incorrect':'correct'):state.phase==='complete'?'correct':'neutral';live.textContent=state.feedback||(state.phase==='evidence'?'Inspect and select the source.':state.phase==='review'?'Review the unresolved question before recording.':'Review recorded.');
  if(action==='inspect')focus(body.querySelector('[data-phase2-action="source-'+value+'"]'));
  else if(action==='match'&&before?.matches.length===state.matches.length)focus(body.querySelector('[data-phase2-action="match-'+value+'"]'));
  else if(action){focus(header);header.scrollIntoView?.({block:'start',behavior:'auto'})}
 }
 redraw();return {destroy(){active=false;root.replaceChildren()},state:()=>state,attempt:()=>attempt};
}
export function mountCrowdMystery(root,{isActive=()=>true,onComplete=()=>{}}={}){
 const {board,body,live}=frame(root,'crowd-mystery');let state=newMystery(),active=true;
 const allowed=()=>active&&board.isConnected&&isActive();
 function apply(action,value,step=state.step){if(!allowed())return;const before=state,next=mysteryStep(state,action,value,step);if(next===state)return;state=next;if(action==='reveal'&&!before.revealed&&mysteryResult(state).complete)onComplete();redraw(action,value);}
 function redraw(action='',value=null){
  const currentStep=state.step,priorDetails=body.querySelector('.phase2-vote-history');const earlierOpen=!!priorDetails?.open;
  body.replaceChildren();const r=mysteryResult(state),header=target(el('h3',state.revealed?'Scripted answer revealed':MYSTERY_CASE.title,'phase2-title'));
  body.append(label(state.revealed?'Round complete':'Clue '+state.step+' of 4'),header,el('p',MYSTERY_CASE.opener,'phase2-source-note'),progress(state.step,4,'Clue',state.revealed));
  if(!state.revealed){
   const clue=group('Current clue','phase2-claim phase2-clues');clue.append(label('Clue '+String(state.step).padStart(2,'0')+' · '+(state.step===4?'Final evidence':'New evidence')),el('strong',MYSTERY_CASE.clues[state.step-1]));body.append(clue);
   if(state.step>1){const history=el('details','','phase2-vote-history');history.open=earlierOpen;history.append(el('summary','Review earlier clues'));const list=el('ol');for(let i=0;i<state.step-1;i++)list.append(el('li',MYSTERY_CASE.clues[i]));history.append(list);body.append(history)}
   const vote=state.votes[state.step-1];body.append(el('h4',state.step===4?'Final vote · still replaceable':vote===null?'New clue. Cast a fresh vote.':'Your vote · replace until next clue'));
   if(vote===null&&state.step>1&&state.votes[state.step-2]!==null)body.append(btn('Keep last: '+MYSTERY_CASE.choices[state.votes[state.step-2]],'keep',()=>apply('keep',undefined,currentStep)));
   const choices=group('Choose one fictional diagnosis','phase2-choice-list');
   MYSTERY_CASE.choices.forEach((t,i)=>{const b=btn(t,'vote-'+i,()=>apply('vote',i,currentStep));b.setAttribute('aria-pressed',String(vote===i));choices.append(b)});
   body.append(choices);
   if(vote!==null)body.append(el('p','✓ Current vote: '+MYSTERY_CASE.choices[vote]+' · replaceable','phase2-counter'));
  }else{
   const result=group('Scripted training answer','phase2-claim');result.dataset.verdict=r.complete?'supported':'needs-confirmation';result.append(label(r.complete?'Correct final pick':'Different final pick'),el('strong',MYSTERY_CASE.choices[r.answer]),el('p',r.teaching));body.append(result);
   const score=el('div','','phase2-score');score.append(label(r.complete?'Correct final pick':'Different final pick'),el('strong',r.peerCorrect+' / '+r.peerTotal,'phase2-score-main'),el('small','simulated peers selected the scripted answer'));const details=el('div','','phase2-receipt');details.dataset.complete=String(r.complete);details.append(label(r.complete?'Challenge receipt earned':'No challenge receipt'),el('p','Your final pick: '+MYSTERY_CASE.choices[r.finalVote]),el('p',r.personalFrom?'Your sustained correct pick: clue '+r.personalFrom+'.':'Your final pick differs from the scripted answer.'),el('p',r.roomFrom?'Simulated peers sustained an outright lead from clue '+r.roomFrom+'.':'Simulated peers never settled on an outright correct lead.'),el('p','At the final clue: '+r.peerCorrect+' of '+r.peerTotal+' simulated peer votes for the scripted answer.'));body.append(score,details);
   const votes=el('details','','phase2-vote-history');votes.append(el('summary','Review your four votes'));for(let i=0;i<4;i++)votes.append(el('p','Clue '+(i+1)+': '+MYSTERY_CASE.choices[state.votes[i]]));body.append(votes);
  }
  const counts=MYSTERY_PEERS[state.step-1],total=counts.reduce((a,b)=>a+b,0);const chart=group('Simulated peer votes','phase2-peer-chart');chart.append(label('Simulated peers · '+total+' votes'));
  if(state.step>1){const prev=MYSTERY_PEERS[state.step-2],lead=counts.indexOf(Math.max(...counts));chart.append(el('p',MYSTERY_CASE.choices[lead]+' '+prev[lead]+' → '+counts[lead]+' since clue '+(state.step-1),'phase2-counter'))}
  counts.forEach((n,i)=>{const row=el('div','','phase2-peer-row'),name=el('span',MYSTERY_CASE.choices[i]),bar=el('span','','phase2-bar'),fill=el('span','','phase2-bar-fill');fill.style.width=(total?n/total*100:0)+'%';bar.setAttribute('aria-hidden','true');bar.append(fill);row.append(name,bar,el('strong',String(n)));row.classList.toggle('is-leading',n===Math.max(...counts)&&counts.filter(x=>x===n).length===1);chart.append(row)});
  chart.append(el('p','Your vote is separate. No live players.','phase2-source-note'));body.append(chart);
  const controls=group('Round controls','phase2-controls');
  if(state.revealed)controls.append(btn('Replay mystery round','replay',()=>{if(!allowed())return;state=newMystery();redraw('replay')},'phase2-action-primary'));
  else if(state.step<4)controls.append(btn(state.votes[state.step-1]===null?'Vote to reveal clue '+(state.step+1):'Reveal clue '+(state.step+1),'next',()=>apply('next',undefined,currentStep),'phase2-action-primary',state.votes[state.step-1]===null));
  else {controls.append(btn('Reveal answer','reveal',()=>apply('reveal',undefined,currentStep),'phase2-action-primary',state.votes[3]===null));controls.append(el('small','Reveal locks your final vote.'))}
  body.append(controls,safety());
  live.textContent=state.revealed?(r.complete?'Correct scripted answer. Challenge receipt earned.':'Scripted answer revealed. Replay to try again.'):state.votes[state.step-1]===null?'Clue '+state.step+' ready. Cast a fresh vote.':'Your vote: '+MYSTERY_CASE.choices[state.votes[state.step-1]]+'. You can replace it.';
  if(action==='vote')focus(body.querySelector('[data-phase2-action="vote-'+value+'"]'));
  else if(action==='keep')focus(body.querySelector('[data-phase2-action="vote-'+state.votes[state.step-1]+'"]'));
  else if(action){focus(header);header.scrollIntoView?.({block:'start',behavior:'auto'})}
 }
 redraw();return {destroy(){active=false;root.replaceChildren()},state:()=>state};
}
