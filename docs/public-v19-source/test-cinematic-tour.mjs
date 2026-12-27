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

// Public optional real library chapter. No change to baseline timeline.
const {LIBRARY_CHAPTER,cinematicChapters,cinematicDuration}=await import('./cinematic-tour.js');
const {activateWestWingCamera,setCampusCameraBoxes}=await import('./camera-rig.js');
const {WEST_ART}=await import('./west-wing-art.js');
const {WEST_CAMERA_EXTRA,WEST_ALLEY_END}=await import('./west-wing.js');
assert.equal(cinematicChapters({libraryAvailable:false}),CHAPTERS);
const complete=cinematicChapters({libraryAvailable:true});
assert.equal(complete.length,9);assert.deepEqual(complete.slice(0,8),CHAPTERS);
assert.equal(cinematicDuration(complete),112);assert.equal(cinematicDuration(),100);
assert.equal(complete[8],LIBRARY_CHAPTER);assert.deepEqual(LIBRARY_CHAPTER.link,{label:'View Enlace team project repository',url:'https://github.com/General-Catalyst-Team-11/hackathon-project'});assert.equal(LIBRARY_CHAPTER.floor,undefined);assert.equal(LIBRARY_CHAPTER.shots.length,2);
// Old brownstone camera blocks the library interior before mount.
assert.equal(validateShot(LIBRARY_CHAPTER),false);
activateWestWingCamera();setCampusCameraBoxes([...WEST_ART.camera,...WEST_CAMERA_EXTRA,WEST_ALLEY_END]);
assert(validateShot(LIBRARY_CHAPTER),'actual mounted art camera boxes must permit both shots');
for(let part=0;part<2;part++){
 const p=shotPose(8,(part+.01)/2,complete);assert.equal(p.part,part);
 assert(p.eye.distanceTo(shotPose(8,(part+.49)/2,complete).eye)<1);
}
const extended=createCinematicTimeline({chapters:complete});for(let i=0;i<8;i++)extended.next();
assert.equal(extended.state.index,8);assert.equal(extended.state.offset,100);assert.equal(extended.state.remaining,12);
extended.frame(0);extended.frame(60000,true);assert.equal(extended.state.elapsed,0);
extended.frame(60100);assert(extended.state.elapsed<=.2);extended.back();assert.equal(extended.state.index,7);assert.equal(extended.state.offset,85);
extended.next();extended.next();assert(extended.state.finished);assert.equal(extended.state.offset,112);
const staticExtended=createCinematicTimeline({reduced:true,chapters:complete});for(let i=0;i<8;i++)staticExtended.next();staticExtended.frame(0);staticExtended.frame(20000);assert.equal(staticExtended.state.elapsed,0);assert(staticExtended.state.paused);
const original=createCinematicTimeline();for(let i=0;i<8;i++)original.next();assert.equal(original.state.index,7);assert.equal(original.state.offset,100);
console.log('Public optional ninth library chapter / actual mounted camera proxy / 112s and original 100s fallback PASS');
