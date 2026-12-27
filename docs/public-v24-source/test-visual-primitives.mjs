import assert from 'node:assert/strict';
import {WEST_PATH_PULSE,westPathPulseGain,sourceSlateColor} from './west-path-visual-primitives.js';

const p=WEST_PATH_PULSE;
for(let i=0;i<=720;i++){
 const t=i*.01, g=westPathPulseGain(1,t);
 assert.ok(g>=p.minimum-1e-9 && g<=p.maximum+1e-9);
 assert.ok(Math.abs(g-westPathPulseGain(1,t+p.period))<1e-9);
 assert.equal(westPathPulseGain(1,t,true),p.staticGain);
}
assert.ok(westPathPulseGain(p.wavelength*.25,p.period*.25)>p.maximum-1e-9);
const cell={colors:[[.48,.52,.55,1],[.71,.74,.76,1],[.89,.9,.92,1],[1,1,1,1]]};
const close=(a,b)=>assert.ok(a.every((v,i)=>Math.abs(v-b[i])<1e-9));
close(sourceSlateColor(cell,0,0),cell.colors[0]);
close(sourceSlateColor(cell,0,1),cell.colors[1]);
close(sourceSlateColor(cell,1,0),cell.colors[2]);
close(sourceSlateColor(cell,1,1),cell.colors[3]);
close(sourceSlateColor(cell,.5,.5),cell.colors[0].map((v,i)=>(v+cell.colors[3][i])*.5));
close(sourceSlateColor(cell,.5,.5-1e-10),sourceSlateColor(cell,.5,.5+1e-10));
close(sourceSlateColor(null,.2,.3),[1,1,1,1]);
console.log('PASS: bounded periodic travel, reduced-motion static, exact RGBA corners and source diagonal continuity.');
