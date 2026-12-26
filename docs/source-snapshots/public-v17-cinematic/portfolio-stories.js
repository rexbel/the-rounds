/** Portfolio case-study summaries. No remote data, storage or visit side effects.
 * Public exhibits deliberately omit owner-only project URLs and private plans. */
const story=(status,problem,contribution,evidence,outcome)=>Object.freeze({status,problem,contribution,evidence,outcome});
const stories=Object.freeze({
 enlace:story('TEAM HACKATHON · MERGED CONTRIBUTIONS',
 'A transfer team needs trustworthy evidence that a caregiver can provide the supervision discussed in a discharge plan.',
 'I authored Handoff Witness and the shared clinical design language for our Team 11 prototype. The interface separates AI suggestions from nurse confirmation; exact quotes and speaker rules constrain what can be recorded.',
 'My merged PR #21 adds the bilingual synthetic caregiver call, deterministic quote checks and human review; it includes 25 focused tests. My merged PR #20 adds reusable accessible components, contrast testing and a live gallery.',
 'A working synthetic handoff prototype, not clinical deployment or a demonstrated patient outcome.'),
 'crowd-dx':story('SOLO BUILD · 90 MINUTES',
 'How do you make a room of learners reason together, rather than wait for a presenter to reveal an answer?',
 'I built a host-led mystery game with sequential fictional clues and replaceable votes. Supabase anonymous auth, Realtime and row-level security support the room experience.',
 'The public repo documents host and mobile player screens, one-vote-per-clue rules, and three fictional cases. The screenshots use test data.',
 'A 90-minute solo prototype built at Builder Day NYC, with the documented demo in the repo; adoption and clinical impact have not been established.'),
 landingpad:story('HACKATHON PROTOTYPE · TRAVEL',
 'A disrupted traveler needs a recovery decision quickly, even if voice or a data provider is unavailable.',
 'I worked on a voice-first recovery prototype with text fallback. Three ranked alternatives make cost, timing and uncertainty inspectable; booking requires explicit approval.',
 'The public repo documents a five-screen JFK fixture, source labels, deterministic fallback and an offline demo mode that contacts no providers.',
 'An end-to-end prototype documented in the source, not a travel booking service or proof of real traveler outcomes.'),
});
const publicMolt=story('ILLUSTRATIVE EXHIBIT · PRODUCT OPERATIONS',
 'An operational update can look polished while burying its priority or introducing unsupported information.',
 'This local exhibit explores an editorial review workflow: test a candidate against evidence, clarity and human approval requirements before explicit promotion.',
 'Run the six deterministic checks on a fictional weekly update, compare the candidate, and exercise the approval and rollback controls.',
 'An independent local illustration, not a deployed clinical or operational product or proof of improvement.');
const publicBrief=story('WEEKLY RESEARCH AND REAL WORLD HEALTHTECH NEWS',
 'Clinical research signals need context before they can inform product decisions.',
 'I maintain a weekly digest of real world healthtech news, cognitive health research, care workflows and related product implications.',
 'Read the current edition and archive on the separate Cognitive Healthtech Brief website.',
 'A research and product strategy digest, not clinical advice or a claim of clinical outcomes.');
const publicRoof=story('IDEA STUDIO · FICTIONAL CONCEPTS',
 'A broad idea is hard to evaluate until its next test is small, specific and measurable.',
 'This studio illustrates the product habit of translating an idea into a first concrete experiment.',
 'Explore fictional concept cards and choose a testable next step. Nothing is submitted or sent externally.',
 'An idea-planning exercise, not completed products, event registrations or commitments.');
export function caseStudyFor(id,privateEdition=false){
 if(id==='molt')return publicMolt;
 if(id==='metric-lab')return publicBrief;
 if(id==='rooftop-ideas')return publicRoof;
 return stories[id]||null;
}
const el=(doc,tag,text,klass)=>{const node=doc.createElement(tag);if(text)node.textContent=text;if(klass)node.className=klass;return node};
export function renderCaseStudy(root,story,doc=root?.ownerDocument){
 if(!root||!story||!doc)return false;
 root.replaceChildren();
 const status=el(doc,'p',story.status,'story-status');
 const details=el(doc,'details',null,'story-details');details.open=true;
 details.append(el(doc,'summary','Project story','story-heading'));
 const grid=el(doc,'div',null,'story-grid');
 for(const [label,body] of [['The problem',story.problem],['Role & design',story.contribution],['Evidence',story.evidence],['Outcome & limits',story.outcome]]){
  const row=el(doc,'section',null,'story-item');row.append(el(doc,'h3',label),el(doc,'p',body));grid.append(row);
 }
 details.append(grid);root.append(status,details);return true;
}
