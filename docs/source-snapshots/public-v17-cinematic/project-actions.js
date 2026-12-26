/** Verified public destinations, distinct from local fictional exercises.
 * No links are inferred from project names or private edition planning data. */
const action=(label,url)=>Object.freeze({label,url});
const ACTIONS=Object.freeze({
 enlace:Object.freeze([action('View team project repository','https://github.com/General-Catalyst-Team-11/hackathon-project')]),
 'crowd-dx':Object.freeze([action('Open live demo','https://crowd-dx.vercel.app'),action('View repository','https://github.com/rexbel/crowd-dx')]),
 molt:Object.freeze([action('Open MOLT','https://molt.nextrex.health/')]),
 landingpad:Object.freeze([action('View repository','https://github.com/rexbel/landingpad-travel-recovery')]),
 'metric-lab':Object.freeze([action('Read the weekly brief','https://cognitive-healthtech-brief.rexbelgarde.chatgpt.site')]),
});
const EMPTY=Object.freeze([]);
export function projectActions(id){return Object.hasOwn(ACTIONS,id)?ACTIONS[id]:EMPTY}
export function renderProjectActions(root,id,doc=root?.ownerDocument){
 if(!root||!doc)return false;
 const list=projectActions(id);root.hidden=list.length===0;
 root.replaceChildren(...list.map(({label,url},i)=>{
  const a=doc.createElement('a');a.className='project-launch '+(i===0?'project-launch-primary':'project-launch-secondary');
  a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label+' ↗';a.setAttribute('aria-label',label+' (opens in a new tab)');return a;
 }));
 return list.length>0;
}
