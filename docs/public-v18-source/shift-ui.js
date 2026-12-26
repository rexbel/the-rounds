/** View only: all award, availability, guide and interaction decisions belong to caller. */
const DOCTOR_IDS=Object.freeze(['who','robotnik','manhattan','doom']);
export function mountShiftUI({document:doc=globalThis.document,onStart,onAccept,onGuide,onPause,onResume,onCancel,onPassport,onClosePassport}={}){
 const q=s=>doc.querySelector(s),route=q('.route-hud'),map=q('#map'),profile=q('#portfolio'),navScroll=map?.querySelector('.nav-scroll'),navFooter=map?.querySelector('.nav-footer'),mapTitle=q('#map-title'),hudControls=q('#hud-layer .controls');
 if(!route||!map||!profile||!navScroll||!navFooter||!mapTitle||!hudControls)throw Error('Shift UI hosts unavailable');
 const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const btn=(text,fn,cls)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',()=>fn?.(b));return b};
 const focus=n=>{if(n?.isConnected&&!n.disabled&&!n.closest('[hidden],[inert]'))n.focus({preventScroll:true})};
 const baseRoute=[...route.children],baseTitle=mapTitle.textContent,baseRouteLabel=route.getAttribute('aria-label');
 let snapshot=null,expanded=false,open=false,routeHidden=null,mapHidden=null,returnFocus=null,passportKey='',hintShown=false,lastPagerToken='',lastSyncKey='';
 const pager=el('section','shift-pager'),strip=btn('',()=>setExpanded(!expanded),'shift-strip');
 pager.id='shift-pager';pager.hidden=true;strip.setAttribute('aria-expanded','false');strip.setAttribute('aria-controls','shift-menu');
 const mark=el('span','shift-packet','✉'),copy=el('span','shift-strip-copy'),label=el('small',null,'DISPATCH'),target=el('strong',null,''),dots=el('span','shift-dots'),count=el('span','shift-count','0/3'),chevron=el('span','shift-chevron','⌄');
 for(const n of [mark,dots,chevron])n.setAttribute('aria-hidden','true');
 copy.append(label,target);for(let i=0;i<3;i++)dots.append(el('i'));
 strip.append(mark,copy,dots,count,chevron);
 const menu=el('div','shift-menu');menu.id='shift-menu';menu.hidden=true;
 const description=el('p','shift-description');
 const guide=btn('Guide to next stop',()=>{if(snapshot?.guideEligible||snapshot?.guideActive){setExpanded(false,true);onGuide?.(snapshot.nextId)}},'shift-primary');
 const pause=btn('Pause shift',()=>{setExpanded(false,true);if(snapshot?.status==='active')onPause?.();else if(snapshot?.status==='paused'&&snapshot.resumeEligible)onResume?.()});
 const journal=btn('Field journal',()=>{setExpanded(false,true);onPassport?.(strip)});
 const cancel=btn('Exit shift',()=>{setExpanded(false,true);onCancel?.()});
 menu.append(description,guide,pause,journal,cancel);pager.append(strip,menu);route.append(pager);
 pager.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded){e.preventDefault();e.stopPropagation();setExpanded(false,true)}});
 function setExpanded(value,focusStrip=false){expanded=!!value&&!pager.hidden;menu.hidden=!expanded;strip.setAttribute('aria-expanded',String(expanded));if(focusStrip)focus(strip)}
 const pickup=el('section','shift-pickup');pickup.id='shift-pickup';pickup.hidden=true;
 pickup.append(el('h3',null,'After Hours dispatch'),el('p',null,'An optional three stop campus relay. No timer, no clinical task.'),btn('Carry dispatch packet',()=>{if(snapshot?.pickupEligible)onAccept?.()},'shift-primary'));
 const caseButton=profile.querySelector('#open-case');profile.insertBefore(pickup,caseButton||null);
 const mapActions=el('div','shift-map-actions'),start=btn('Start a shift',()=>{if(snapshot?.relayAvailable&&['idle','cancelled'].includes(snapshot.status))onStart?.()},'shift-primary'),passportButton=btn('Field journal',b=>openPassport(b));
 mapActions.id='shift-map-actions';mapActions.append(start,passportButton);map.insertBefore(mapActions,navFooter);
 const journalHUD=btn('Field journal',b=>{if(snapshot?.journalEntryVisible)onPassport?.(b)});
 journalHUD.id='shift-journal-hud';journalHUD.hidden=true;journalHUD.setAttribute('aria-haspopup','dialog');journalHUD.setAttribute('aria-controls','map');hudControls.append(journalHUD);
 const passport=el('section','shift-passport');passport.id='shift-passport-panel';passport.hidden=true;passport.setAttribute('aria-label','Shift field journal');
 const body=el('div','shift-passport-body'),kicker=el('small','shift-kicker','AFTER HOURS · FIELD JOURNAL');
 const relay=el('section','shift-card'),relayTitle=el('h3',null,'Relay stops'),relayRows=el('div','shift-seals'),relayStatus=el('p','shift-relay-status'),relayNext=el('p','shift-next');
 relay.append(relayTitle,relayRows,relayStatus,relayNext);
 const progress=el('div','shift-metrics'),physical=el('section'),challenge=el('section'),visitsText=el('strong'),challengeText=el('strong');
 physical.append(el('h3',null,'Physical visits'),visitsText);challenge.append(el('h3',null,'Challenge receipts'),challengeText);progress.append(physical,challenge);
 const note=el('p','shift-note','Read or play directly without earning a physical visit.');
 const evidence=el('details','shift-evidence'),summary=el('summary',null,'Exhibit and challenge record'),records=el('ul');evidence.append(summary,records);
 const hunt=el('section','shift-hunt'),huntTitle=el('h3',null,'Doctor Hunt'),huntCount=el('strong','shift-hunt-count'),slots=el('div','shift-slots');
 const hunter=el('section','shift-hunter-achievement');hunter.id='shift-doctor-hunter';hunter.hidden=true;
 const hint=btn('Reveal a broad hint',()=>{hintShown=!hintShown;renderHint()},'shift-hint'),hintText=el('p','shift-hint-text');hintText.hidden=true;hintText.setAttribute('role','status');hint.setAttribute('aria-expanded','false');
 hunt.append(huntTitle,huntCount,hunter,slots,el('p','shift-note','Unavailable cameos never block a shift.'),hint,hintText);
 body.append(kicker,relay,progress,note,evidence,hunt);
 const footer=el('footer','shift-passport-footer'),resume=btn('Return to campus',()=>{if(snapshot?.resumeEligible)onResume?.();else onClosePassport?.({returnToWorld:true})},'shift-primary'),exit=btn('Exit shift',()=>onCancel?.()),back=btn('Map',()=>{closePassport();onClosePassport?.({returnToWorld:false})}),resumeProfile=btn('Résumé',()=>{closePassport({focus:false});q('#nav-resume')?.click()});
 footer.append(resume,exit,back,resumeProfile);passport.append(body,footer);map.append(passport);
 function openPassport(source=passportButton){
  if(open||map.hidden)return false;
  open=true;returnFocus=source;hintShown=false;mapHidden=[navScroll,navFooter,mapActions].map(n=>[n,n.hidden]);
  for(const [n] of mapHidden)n.hidden=true;
  map.classList.add('shift-passport-open');mapTitle.textContent='Field journal';passport.hidden=false;body.scrollTop=0;renderPassport(true);focus(back);return true;
 }
 function closePassport({focus:restore=true}={}){
  if(!open)return false;
  open=false;passport.hidden=true;map.classList.remove('shift-passport-open');mapTitle.textContent=baseTitle;
  for(const [n,hidden] of mapHidden||[])n.hidden=hidden;mapHidden=null;hintShown=false;
  if(restore&&!map.hidden)focus(returnFocus?.closest('#map')?returnFocus:passportButton);
  returnFocus=null;return true;
 }
 function updateRoute(visible){
  if(visible===!pager.hidden)return;
  if(visible){routeHidden=baseRoute.map(n=>[n,n.hidden]);const hadFocus=baseRoute.some(n=>n.contains(doc.activeElement));for(const [n] of routeHidden)n.hidden=true;pager.hidden=false;route.classList.add('shift-pager-active');route.setAttribute('aria-label','Dispatch waypoint');if(hadFocus)focus(strip)}
  else{const hadFocus=pager.contains(doc.activeElement);setExpanded(false);pager.hidden=true;route.classList.remove('shift-pager-active');if(baseRouteLabel===null)route.removeAttribute('aria-label');else route.setAttribute('aria-label',baseRouteLabel);for(const [n,hidden] of routeHidden||[])n.hidden=hidden;routeHidden=null;if(hadFocus)focus(q('#auto'))}
 }
 const getNext=()=>snapshot?.stops?.find(s=>s.id===snapshot.nextId);
 function renderHint(){
  const available=snapshot?.passport?.doctors?.find(d=>!d.found&&!['error','unavailable'].includes(d.status)&&d.hint);
  hint.hidden=!available;hintText.hidden=!hintShown||!available;hint.textContent=hintShown?'Hide hint':'Reveal a broad hint';hint.setAttribute('aria-expanded',String(hintShown&&!!available));hintText.textContent=hintShown&&available?available.hint:'';
 }
 function renderPassport(force=false){
  if(!open||!snapshot)return;
  const p=snapshot.passport||{},s=snapshot,stops=s.stops||[],next=getNext(),physicalList=p.physical||[],challengeList=p.challenges||[],doctors=p.doctors||[];
  // Never serialize undiscovered names or exact geometry into the DOM or data attributes.
  const key=JSON.stringify([s.status,s.nextId,s.received,s.resumeEligible,s.relayAvailable,s.playing,stops.map(x=>x.delivered),physicalList.map(x=>[x.visited,x.available]),challengeList.map(x=>x.completed),doctors.map(x=>[x.id,x.found,x.status,x.found===true&&DOCTOR_IDS.includes(x.id)?x.name:null]),p.coreReview]);
  if(!force&&key===passportKey)return;passportKey=key;
  relayRows.replaceChildren(...stops.map((stop,i)=>{const item=el('div','shift-seal-item'),seal=el('span','shift-seal'+(stop.delivered?' is-stamped':'')),number=el('span','shift-seal-number',String(i+1).padStart(2,'0'));seal.append(number);if(stop.delivered)seal.append(el('span','shift-ink-impression','DELIVERED'));seal.setAttribute('aria-hidden','true');item.append(seal,el('b',null,stop.area||stop.name),el('small',null,stop.delivered?'Stamped · delivered':stop.id===s.nextId?'Next':'Pending'));return item}));
  relayStatus.textContent=s.received+' / '+s.total+' relay stops · '+(s.status==='complete'?'Complete':s.status==='active'||s.status==='paused'?'Packet carried':'No packet');
  relayNext.textContent=s.status==='complete'?'All dispatch stops stamped. Explore freely.':next?'Next: '+next.area+' / '+next.name:s.playing&&!s.relayAvailable?'Physical relay unavailable here. Direct projects remain available.':'Pick up a dispatch at Reception.';
  visitsText.textContent=physicalList.filter(x=>x.visited).length+' / '+physicalList.length+' exhibits';challengeText.textContent=challengeList.filter(x=>x.completed).length+' / '+challengeList.length+' complete';
  records.replaceChildren(...physicalList.map(x=>{const row=el('li','shift-visit-row');row.append(el('span',null,x.name+' · physical'),el('span',x.visited?'shift-visit-impression':'shift-visit-pending',x.visited?'VISITED':x.available?'Not visited':'Unavailable'));return row}),...challengeList.map(x=>el('li',null,x.name+' · receipt '+(x.completed?'complete':'not complete'))),el('li',null,'Core Enlace review · '+(p.coreReview?'recorded':'not recorded')));
  // Exact distinct canonical IDs and strict found authority, independent of later load state.
  const confirmed=new Set(doctors.filter(d=>DOCTOR_IDS.includes(d.id)&&d.found===true).map(d=>d.id));
  const allFour=doctors.length===DOCTOR_IDS.length&&new Set(doctors.map(d=>d.id)).size===DOCTOR_IDS.length&&DOCTOR_IDS.every(id=>confirmed.has(id));
  huntCount.textContent=confirmed.size+' / '+DOCTOR_IDS.length+' discovered';
  hunter.hidden=!allFour;hunter.replaceChildren();
  if(allFour){const seal=el('span','shift-hunter-seal','4/4');seal.setAttribute('aria-hidden','true');const words=el('div');words.append(el('strong',null,'Doctor Hunter'),el('span',null,'All four doctors discovered'));hunter.append(seal,words)}
  const stamped=new Set();
  slots.replaceChildren(...doctors.map((d,i)=>{
   const found=d.found===true&&confirmed.has(d.id)&&!stamped.has(d.id);if(found)stamped.add(d.id);
   const unavailable=!found&&(d.status==='error'||d.status==='unavailable'),card=el('article','shift-slot'+(found?' is-found':unavailable?' is-unavailable':'')),slotLabel=el('small',null,'FIELD SLOT '+String(i+1).padStart(2,'0')),icon=found?el('span','shift-found-seal','FOUND'):el('span','shift-silhouette');
   icon.setAttribute('aria-hidden','true');card.append(slotLabel,icon,el('b',null,found?d.name:unavailable?'Unavailable':'Undiscovered'),el('span','shift-note',found?'Found · discovered':unavailable?'Model unavailable':d.status==='loading'?'Preparing cameo':'Reveal in the world'));return card}));
  exit.hidden=!['active','paused'].includes(s.status);resume.textContent=s.status==='active'||s.resumeEligible?'Resume shift':'Return to campus';resume.disabled=!s.playing;renderHint();
 }
 function sync(s){
  snapshot=s;if(!s)return;
  const visible=!!s.showPager&&!!s.playing&&!!s.ready;updateRoute(visible);
  const next=getNext(),token=s.status+':'+s.received+':'+s.nextId;
  if(visible&&token!==lastPagerToken){setExpanded(false);lastPagerToken=token}
  if(!visible)lastPagerToken='';
  const uiKey=JSON.stringify([visible,s.status,s.nextId,s.received,s.total,s.guideEligible,s.guideActive,s.resumeEligible,s.pickupEligible,s.playing,s.ready,s.relayAvailable,s.pausedReason,s.journalEntryVisible]);
  if(uiKey!==lastSyncKey){lastSyncKey=uiKey;
  label.textContent=s.status==='paused'?'DISPATCH · PAUSED':s.status==='complete'?'DISPATCH COMPLETE':'DISPATCH';
  target.textContent=s.status==='complete'?'All stops stamped':next?.area||next?.name||'Reception';
  count.textContent=s.received+'/'+s.total;[...dots.children].forEach((n,i)=>n.classList.toggle('filled',i<s.received));
  strip.setAttribute('aria-label',(s.status==='paused'?'Paused dispatch':s.status==='complete'?'Dispatch complete':'Dispatch packet carried')+', '+target.textContent+', '+s.received+' of '+s.total+' relay stops');
  description.textContent=s.status==='paused'?s.pausedReason||'Shift paused. Resume when ready.':next?next.name+' checkpoint · optional route.':'Explore at your pace.';
  guide.hidden=!s.guideEligible&&!s.guideActive;guide.textContent=s.guideActive?'Stop guide':'Guide to next stop';pause.hidden=!['active','paused'].includes(s.status);pause.disabled=s.status==='paused'&&!s.resumeEligible;pause.textContent=s.status==='paused'?'Resume shift':'Pause shift';cancel.hidden=!['active','paused'].includes(s.status);
  pickup.hidden=!s.pickupEligible;journalHUD.hidden=!s.journalEntryVisible;
  start.hidden=!onStart||!s.relayAvailable||!['idle','cancelled'].includes(s.status);
  }
  renderPassport();
 }
 function destroy(){closePassport({focus:false});updateRoute(false);pager.remove();pickup.remove();mapActions.remove();passport.remove();journalHUD.remove()}
 return Object.freeze({sync,openPassport,closePassport,setExpanded,destroy});
}
