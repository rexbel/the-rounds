/** Offline fictional exercise modeled on the Handoff Witness approval boundary.
 * A successful exercise verifies the evidence gap, never confirms coverage. */
export const SOURCE_QUOTE='Daughter can arrive after 6; earlier coverage is not confirmed.';
export function handoffDecision(choice){
 if(choice==='exact')return {verified:true,coverageConfirmed:false,feedback:'Verified: the source says earlier coverage is not confirmed. Keep the handoff marked Needs confirmation.'};
 return {verified:false,coverageConfirmed:false,feedback:'Rejected: “can arrive after 6” does not establish earlier coverage. Do not mark coverage confirmed. Check the quote and try again.'};
}
export function reviewReceipt(verified){
 if(!verified)return null;
 return {'Human review recorded':'Synthetic exercise only','Source quote':'“'+SOURCE_QUOTE+'”','Status':'Needs confirmation','Unresolved question':'Who can provide coverage before 6?','Follow-up owner':'Discharge nurse, for human confirmation','Action':'No patient data, placement or care action was changed.'};
}
