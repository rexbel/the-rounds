import assert from 'node:assert/strict';
import {handoffDecision,reviewReceipt,SOURCE_QUOTE} from './handoff-exercise.js';
import {completesCoreReview} from './campus-projects.js';
import {readFileSync} from 'node:fs';
const wrong=handoffDecision('invented');assert.equal(wrong.verified,false);assert.equal(wrong.coverageConfirmed,false);assert.equal(reviewReceipt(wrong.verified),null);assert.equal(handoffDecision('unknown').verified,false);
const right=handoffDecision('exact');assert.equal(right.verified,true);assert.equal(right.coverageConfirmed,false);const receipt=reviewReceipt(right.verified);assert.equal(receipt.Status,'Needs confirmation');assert.ok(receipt['Source quote'].includes(SOURCE_QUOTE));assert.equal(receipt['Follow-up owner'],'Discharge nurse, for human confirmation');
for(const flags of [{playing:false,physicalCase:true,atStation:true},{playing:true,physicalCase:false,atStation:true},{playing:true,physicalCase:true,atStation:false}])assert.equal(completesCoreReview({...flags,verified:true}),false);
assert.equal(completesCoreReview({playing:true,physicalCase:true,atStation:true,verified:false}),false);assert.equal(completesCoreReview({playing:true,physicalCase:true,atStation:true,verified:true}),true);
assert.ok(readFileSync('index.html','utf8').includes(SOURCE_QUOTE));console.log('PASS Handoff Witness choice, unresolved receipt, no confirmed coverage, direct/physical gates');
