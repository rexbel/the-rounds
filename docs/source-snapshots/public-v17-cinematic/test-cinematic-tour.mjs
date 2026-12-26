import assert from 'node:assert/strict';
import {CHAPTERS,TOUR_SECONDS,createCinematicTimeline,validateShot,shotPose} from './cinematic-tour.js';
for(const c of CHAPTERS)assert(validateShot(c),c.name);
assert.equal(TOUR_SECONDS,100);assert.equal(CHAPTERS.length,8);
assert.deepEqual(CHAPTERS.map(c=>c.floor||null),[null,null,null,null,null,null,'metric-lab','rooftop-ideas']);
let a=createCinematicTimeline();a.frame(0);for(let i=1;i<=121;i++)a.frame(i*100);assert.equal(a.state.index,1);a.toggle();let t=a.state.elapsed;a.frame(20000);a.frame(20100);assert.equal(a.state.elapsed,t);a.suspend();a.toggle();a.frame(99999);assert.equal(a.state.elapsed,t);a.next();assert.equal(a.state.index,2);a.back();assert.equal(a.state.index,1);
while(a.state.index<6)a.next();assert.equal(a.state.offset,70);a.frame(1);a.frame(60000,true);a.frame(60100,true);assert.equal(a.state.elapsed,0);assert.equal(a.state.remaining,15);a.frame(60200);assert(a.state.elapsed<.2);a.pause();a.frame(60210);a.frame(60220);assert(a.state.elapsed<.2);a.next();assert.equal(a.state.offset,85);
const reduced=createCinematicTimeline({reduced:true});for(let i=0;i<300;i++)reduced.frame(i*100);assert.equal(reduced.state.index,0);reduced.next();assert.equal(reduced.state.index,1);assert(reduced.state.paused);
for(let i=0;i<6;i++)assert(shotPose(i,0).eye.distanceTo(shotPose(i,1).eye)<1);
for(let i=6;i<8;i++)for(let p=0;p<CHAPTERS[i].shots.length;p++){const n=CHAPTERS[i].shots.length;assert.equal(shotPose(i,(p+.01)/n).part,p)}
console.log('Eight-chapter timeline / pause/loading / camera proxy tests PASS');
