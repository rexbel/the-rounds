import assert from 'node:assert/strict';
import {EntryTurntable,wrapAngle} from './entry-turntable.js';
const speeds=[];
for(const hz of [30,60,120]){const turn=new EntryTurntable();assert.equal(turn.advance(1/hz),0);turn.turn(Math.PI/2);let before=0;for(let k=0;k<hz/2;k++){const angle=turn.advance(1/hz);assert(angle>=before&&angle<=Math.PI/2);before=angle}speeds.push(turn.angle);for(let k=0;k<hz*2;k++)turn.advance(1/hz);assert(!turn.moving);assert(Math.abs(turn.angle-Math.PI/2)<1e-10);turn.reset();assert.equal(turn.advance(1/hz,true),0);assert.equal(turn.speed,0)}
assert(Math.max(...speeds)-Math.min(...speeds)<1e-8);
const turn=new EntryTurntable();turn.turn(Math.PI-.01);turn.advance(.016,true);turn.turn(.03);assert(wrapAngle(turn.target-turn.angle)>0);const before=turn.angle;turn.advance(.016);assert(wrapAngle(turn.angle-before)>0);turn.turn(NaN);const target=turn.target;turn.advance(NaN);assert.equal(turn.target,target);turn.reset();turn.advance(.016,true);assert.equal(turn.angle,0);
console.log('PASS entry-only deterministic easing at 30/60/120 Hz, short wrap, static rest and reduced-motion snap.');
