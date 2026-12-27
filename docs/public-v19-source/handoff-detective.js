/** Fixed fictional evidence puzzle; no model, chart, orders, or clinical action. */
export const HANDOFF_EVIDENCE=Object.freeze([
 Object.freeze({id:'call',label:'Caregiver call',speaker:'Family caregiver',kind:'Fictional transcript',quote:'Daughter can arrive after 6; earlier coverage is not confirmed.'}),
 Object.freeze({id:'note',label:'Coordinator note',speaker:'Discharge coordinator',kind:'Fictional note',quote:'Earlier coverage is pending family response.'}),
 Object.freeze({id:'interpreter',label:'Interpreter checklist',speaker:'Care team',kind:'Fictional checklist',quote:'Interpreter requested; confirmation pending.'})
]);
export const HANDOFF_CLAIMS=Object.freeze([
 Object.freeze({id:'coverage',text:'Caregiver coverage before 6 PM is confirmed.',evidence:'call',verdict:'needs-confirmation',why:'The caregiver source explicitly says earlier coverage is not confirmed. Keep that question open.'}),
 Object.freeze({id:'coordinator',text:'The coordinator reports that earlier coverage is pending.',evidence:'note',verdict:'supported',why:'The coordinator note records pending family response, not confirmed coverage.'}),
 Object.freeze({id:'interpreter',text:'An interpreter has been requested.',evidence:'interpreter',verdict:'supported',why:'The checklist records a request only. Availability is still unconfirmed.'})
]);
const claimAt=s=>HANDOFF_CLAIMS[s.matches.length];
export const newHandoff=()=>({read:[],selected:null,matches:[],phase:'evidence',feedback:'',reviewed:false});
export function handoffStep(s,action,value,expectedClaim=s?.matches.length){
 if(!s||expectedClaim!==s.matches.length||s.phase==='complete')return s;
 if(action==='inspect'&&s.phase==='evidence'&&HANDOFF_EVIDENCE.some(e=>e.id===value))
  return {...s,read:s.read.includes(value)?s.read:[...s.read,value],selected:value,feedback:''};
 if(action==='match'&&s.phase==='evidence'){
  const claim=claimAt(s);if(!claim||s.read.length!==HANDOFF_EVIDENCE.length||!s.selected||!['supported','needs-confirmation'].includes(value))return s;
  if(s.selected!==claim.evidence)return {...s,feedback:'Choose the source that directly records this claim, not a related statement.'};
  if(value!==claim.verdict)return {...s,feedback:claim.why+' Try the other verdict.'};
  const matches=[...s.matches,{id:claim.id,evidence:s.selected,verdict:value}];
  return {...s,matches,selected:null,phase:matches.length===HANDOFF_CLAIMS.length?'review':'evidence',feedback:claim.why};
 }
 if(action==='back'&&s.phase==='review')return {...s,phase:'evidence',matches:s.matches.slice(0,-1),selected:null,feedback:'Review the final claim again.'};
 if(action==='review'&&s.phase==='review'&&s.matches.length===HANDOFF_CLAIMS.length&&s.matches.every((m,i)=>m.id===HANDOFF_CLAIMS[i].id&&m.evidence===HANDOFF_CLAIMS[i].evidence&&m.verdict===HANDOFF_CLAIMS[i].verdict))
  return {...s,phase:'complete',reviewed:true,feedback:'Synthetic human review recorded. Earlier coverage remains unresolved.'};
 return s;
}
export function handoffReceipt(s){
 if(!s?.reviewed||s.phase!=='complete'||s.matches.length!==HANDOFF_CLAIMS.length||!s.matches.every((m,i)=>m.id===HANDOFF_CLAIMS[i].id&&m.evidence===HANDOFF_CLAIMS[i].evidence&&m.verdict===HANDOFF_CLAIMS[i].verdict))return null;
 return Object.freeze({'Human review recorded':'Synthetic exercise only','Source check':'3 / 3 evidence matches','Source quote':'“'+HANDOFF_EVIDENCE[0].quote+'”','Status':'Needs confirmation','Unresolved question':'Who can confirm coverage before 6 PM?','Follow-up owner':'Discharge nurse, for human confirmation','Interpreter':'Requested; confirmation pending','Action':'No real chart, placement, treatment or clinical action was changed.'});
}
/** Authority is bound to the same opened physical session and the explicit review. */
export function handoffReviewAllowed({state,session,currentSession,active,physical,playing,atStation,visible,completedHere=false}){
 return !!(state?.reviewed&&state.phase==='complete'&&handoffReceipt(state)&&Number.isSafeInteger(session)&&session>0&&session===currentSession&&active&&physical&&playing&&atStation&&visible&&!completedHere);
}
