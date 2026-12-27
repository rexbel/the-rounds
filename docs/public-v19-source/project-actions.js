/** Verified public destinations, distinct from local fictional exercises.
 * No links are inferred from project names or private edition planning data. */
const action=(label,url)=>Object.freeze({label,url});
const ENLACE=Object.freeze([action('View demo introduction','https://raw.githubusercontent.com/General-Catalyst-Team-11/hackathon-project/main/docs/video/demo-intro.mp4'),action('View team project repository','https://github.com/General-Catalyst-Team-11/hackathon-project')]);
const OFF_CHART=Object.freeze([action('View Off the Charts repository','https://github.com/rexbel/Off-the-Charts')]);
const RISE=Object.freeze([action('View Rise / RehabNinja repository','https://github.com/rexbel/Rise')]);
const ACTIONS=Object.freeze({
 'west-enlace':ENLACE,
 'west-off-chart':OFF_CHART,
 'west-rise':RISE,
 'project-library':Object.freeze([action('View Enlace introduction',ENLACE[0].url),ENLACE[1],...OFF_CHART,...RISE]),
 enlace:ENLACE,
 'crowd-dx':Object.freeze([action('Open live demo','https://crowd-dx.vercel.app'),action('View repository','https://github.com/rexbel/crowd-dx'),action('Builder Day entry','https://supabase.com/builderday/city/new-york/p/crowd-dx-diagnose-a-mystery-patient-tog'),action('Gameplay screenshots','https://github.com/rexbel/crowd-dx#screenshots')]),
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

const PREVIEWS=Object.freeze({
 'west-enlace':Object.freeze({title:'Original Enlace project',description:'Open the public recorded introduction or the team source. No full public live application is claimed.'}),
 'west-off-chart':Object.freeze({title:'Original Off the Charts project',description:'Explore the public project repository. No publicly verified standalone live application or recording is claimed.'}),
 'west-rise':Object.freeze({title:'Original Rise / RehabNinja project',description:'Explore the public project repository. No publicly verified standalone live application or recording is claimed.'}),
 enlace:Object.freeze({title:'Original Enlace project',description:'Watch the recorded project introduction or explore the team repository. A public live application is not available; the exercise below is a local adaptation.'}),
 'crowd-dx':Object.freeze({title:'Original Crowd Dx project',description:'Open the live Join or Host experience, see the original gameplay screenshots, or read the Builder Day submission. The mystery below is a local adaptation.'})
});
export function renderProjectPreview(section,id){
 if(!section)return false;
 const preview=Object.hasOwn(PREVIEWS,id)?PREVIEWS[id]:null;
 const copy=section.querySelector('.project-preview-copy');
 section.classList.toggle('project-original-preview',!!preview);
 copy.hidden=!preview;
 copy.querySelector('h3').textContent=preview?.title??'';
 copy.querySelector('p').textContent=preview?.description??'';
 return !!preview;
}
