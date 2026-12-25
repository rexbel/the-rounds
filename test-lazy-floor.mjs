import assert from 'node:assert/strict';import {LazyFloor} from './lazy-floor.js';
let prepared=0,mounted=0,disposed=0,resolve;const f=new LazyFloor(),g=new LazyFloor();const ops={prepare:()=>{prepared++;return new Promise(r=>resolve=r)},mount:()=>{mounted++;return true},dispose:()=>disposed++};
const a=f.request(ops),b=f.request(ops);assert.equal(a,b);assert.equal(f.state,'loading');await Promise.resolve();assert.equal(prepared,1);assert.equal(g.state,'idle');f.cancel();resolve({});assert.equal(await a,false);assert.equal(f.state,'idle');assert.equal(disposed,1);assert.equal(mounted,0);
assert.equal(await f.request({...ops,prepare:()=>null}),false);assert.equal(f.state,'error');
assert.equal(await f.request({...ops,prepare:()=>({})}),true);assert.equal(f.state,'ready');assert.equal(await f.request(ops),true);assert.equal(mounted,1);
assert.equal(await g.request({...ops,prepare:()=>({}),mount:()=>false}),false);assert.equal(g.state,'error');assert.equal(disposed,2);assert.equal(f.state,'ready');
console.log('PASS independent deferred floors, shared promise, cancellation, missing/retry, mount failure and ready cache');
