/** Fictional educational adaptation of Crowd Dx source case 1. Simulated peer votes, no backend. */
export const MYSTERY_CASE=Object.freeze({title:'The Breathless Barista',opener:'A fictional 34-year-old barista suddenly becomes breathless during work.',clues:Object.freeze([
 'The fictional record shows a heart rate of 118 and an oxygen saturation of 91% on room air.',
 'She took a long flight two days ago and uses estrogen-containing contraception in the fictional record.',
 'Her left calf is swollen, warm, and tender.',
 'Her chest X-ray is normal in the scripted case.'
]),choices:Object.freeze(['Panic attack','Asthma attack','Pneumonia','Pulmonary embolism','Heart attack']),answer:3,
 teaching:'In this scripted case the intended answer is pulmonary embolism. The combination of breathlessness, travel and estrogen exposure, and one-sided calf swelling raises suspicion; a normal chest X-ray does not rule it out. These clues cannot confirm PE or diagnose a real person. Real evaluation requires a clinician and appropriate testing.'});
export const MYSTERY_PEERS=Object.freeze([[4,3,2,1,0],[3,3,2,1,1],[1,2,1,6,0],[1,1,0,8,0]].map(Object.freeze));
export const newMystery=()=>({step:1,votes:[null,null,null,null],revealed:false});
const validVote=n=>Number.isInteger(n)&&n>=0&&n<MYSTERY_CASE.choices.length;
export function mysteryStep(s,action,value,expectedStep=s?.step){
 if(!s||expectedStep!==s.step||s.revealed)return s;
 if(action==='vote'&&validVote(value)){const votes=s.votes.slice();votes[s.step-1]=value;return {...s,votes};}
 if(action==='keep'&&s.step>1&&s.votes[s.step-1]===null&&validVote(s.votes[s.step-2]))return mysteryStep(s,'vote',s.votes[s.step-2]);
 if(action==='next'&&s.step<4&&validVote(s.votes[s.step-1]))return {...s,step:s.step+1};
 if(action==='reveal'&&s.step===4&&s.votes.every(validVote))return {...s,revealed:true};
 return s;
}
/** Mirrors original sustained final lead logic: strict outright lead, ties break; no invented live votes. */
export function sustainedPeerLead(tallies,answer,step){
 let from=null;for(let i=step-1;i>=0;i--){const row=tallies[i];if(!row||!row.some(n=>n>0))continue;if(row[answer]<=Math.max(0,...row.filter((_,j)=>j!==answer)))break;from=i+1;}return from;
}
export function mysteryResult(s){
 if(!s?.revealed||s.step!==4||!s.votes.every(validVote))return {complete:false,answer:null,teaching:null,personalFrom:null,roomFrom:null};
 const a=MYSTERY_CASE.answer;let personalFrom=null;
 for(let i=s.votes.length-1;i>=0;i--){if(s.votes[i]!==a)break;personalFrom=i+1;}
 return {complete:s.votes[3]===a,answer:a,teaching:MYSTERY_CASE.teaching,personalFrom,roomFrom:sustainedPeerLead(MYSTERY_PEERS,a,4),peerCorrect:MYSTERY_PEERS[3][a],peerTotal:MYSTERY_PEERS[3].reduce((x,y)=>x+y,0),finalVote:s.votes[3]};
}
