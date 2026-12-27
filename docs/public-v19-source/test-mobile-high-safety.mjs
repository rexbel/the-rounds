import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {usesMobileBudget,desktopEffects,mobileAdaptiveMode,mobileHighPressure,worldQualityLabel} from './high-quality-policy.js';
import {createMobileWorldQuality,worldRatioLimit} from './mobile-world-quality.js';
for(const boot of [false,true])for(const compact of [false,true])for(const mode of ['auto','high','low']){
 const budget=usesMobileBudget(compact,boot);
 assert.equal(desktopEffects(mode,budget),!budget&&mode!=='low');
 assert.equal(mobileAdaptiveMode(mode,budget),budget&&(mode!=='low'));
 if(budget)assert(!desktopEffects(mode,budget,false)&&!desktopEffects(mode,budget,true));
}
assert(desktopEffects('high',false,false));assert(!desktopEffects('auto',false,false));
assert.equal(worldQualityLabel('high',true,false),'Quality: high (mobile adaptive)');assert.equal(worldQualityLabel('high',false,true),'Quality: high (manual)');
assert(mobileHighPressure('high',true,.3));assert(!mobileHighPressure('high',false,.3));assert(!mobileHighPressure('auto',true,.3));assert(!mobileHighPressure('high',true,.17));
for(const [w,h] of [[320,568],[390,844],[844,390],[430,932],[1024,1366],[1200,1800]])for(const dpr of [1,2,3,4])for(const msaa of [false,true])for(const mode of ['auto','high']){
 const limit=worldRatioLimit(w,h,dpr,mode,msaa),q=createMobileWorldQuality(),start=q.configure(w,h,dpr,true,mode,msaa);assert(start<=limit+1e-9);assert(limit<=dpr);assert(limit<= (mode==='high'?1.35:1.45));assert(w*h*limit**2<=(msaa?750000:mode==='high'?1050000:1250000)+1);
 let now=100;for(let i=0;i<250;i++){now+=34;q.observe(now,16.7,4)}assert(q.ratio<=limit+1e-9);
 for(let i=0;i<250;i++){now+=45;q.observe(now,45,25)}assert(q.ratio<=Math.min(.72,limit)+1e-6);
}
const q=createMobileWorldQuality();assert.equal(q.configure(390,844,3,true,'high'),1.12);assert.equal(q.configure(390,844,3,false,'auto'),1);
const main=readFileSync('main.js','utf8');
for(const anchor of ['quality=desktopEffects(qualityMode,compactBudget(),desktopAutoHigh)','renderer.shadowMap.enabled=quality&&!compactBudget()','wetCourt.userData.high=quality&&!compactBudget()','weather.visible=quality&&!compactBudget()','halo.visible=quality&&!compactBudget()','mobileAdaptiveMode(qualityMode,compactBudget())',"const paced=adaptive&&active&&!modal&&!liftTrip.active&&!reduced&&$('#map').hidden&&firstPlayable.playable",'dirtyReady=dirty&&(paced?due:(!compactBudget()','mobileRenderPacing.drew(now,paced)','compactBudget()?4:9','Quick Tour, résumé and direct exhibits are still available.'])assert(main.includes(anchor),anchor);
console.log('Mobile High: desktop effect isolation, portrait/landscape/retina/MSAA caps, mode switching, sustained pressure downshift and safe cadence/fallback anchors PASS');
