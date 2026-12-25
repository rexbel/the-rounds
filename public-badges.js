export const BADGE_IDS=Object.freeze(['enlace','crowd-dx','molt','landingpad']);
export class DepartmentBadges {
 constructor(){this.ids=new Set()}
 collect(id,physical,explicit){if(!physical||!explicit||!BADGE_IDS.includes(id))return false;this.ids.add(id);return true}
 reset(){this.ids.clear()}
 get count(){return this.ids.size}
 has(id){return this.ids.has(id)}
}
export const badges=new DepartmentBadges();
export function syncBadges(){const label=document.querySelector('#badge-progress');if(label)label.textContent='Department signals: '+badges.count+' / 4 collected on foot. Direct exhibits cannot award signals.'}
export function renderBadgeButton(root,id,physical){if(!physical||!BADGE_IDS.includes(id))return;const b=document.createElement('button');b.type='button';b.textContent=badges.has(id)?'Department signal collected':'Collect department signal ◈';b.disabled=badges.has(id);b.onclick=()=>{if(badges.collect(id,physical,true)){b.textContent='Department signal collected';b.disabled=true;syncBadges()}};root.append(b)}
