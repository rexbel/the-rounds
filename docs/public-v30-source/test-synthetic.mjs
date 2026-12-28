import assert from 'node:assert/strict';
import {createHash,webcrypto} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {decodeStartupGzip,fetchStartupBytes} from './startup-gzip.js';
import {progressStartupLoader} from './startup-alternatives.js';

const sha=b=>createHash('sha256').update(b).digest('hex');
const ab=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
// Synthetic GLB-shaped bytes, not a real model. Test transport independently of artwork.
const raw=Buffer.alloc(1024,0x41);raw.write('glTF');
const gz=gzipSync(raw);
const row={url:'/models/synthetic.glb.gz',bytes:raw.length,gzipBytes:gz.length,sha256:sha(raw),gzipSha256:sha(gz)};
const signal=new AbortController().signal;
const options={signal,subtle:webcrypto.subtle};
assert(Buffer.from(await decodeStartupGzip(ab(gz),row,options)).equals(raw));
assert(Buffer.from(await decodeStartupGzip(ab(raw),row,options)).equals(raw));
const corrupt=Buffer.from(gz);corrupt[12]^=1;await assert.rejects(decodeStartupGzip(ab(corrupt),row,options),/integrity mismatch/);
const larger=gzipSync(Buffer.alloc(raw.length+1,0x41));await assert.rejects(decodeStartupGzip(ab(larger),{...row,gzipBytes:larger.length,gzipSha256:sha(larger)},options));
const seen=[];
const plain=await fetchStartupBytes('/models/synthetic.glb',{signal,Decompress:null,fetcher:async(u,o)=>{seen.push(u);assert.equal(o.credentials,'same-origin');return new Response(raw)}});
assert.deepEqual(seen,['/models/synthetic.glb']);assert(Buffer.from(plain).equals(raw));
const c=new AbortController();
let resolveParse,disposed=0;
const loader=progressStartupLoader({parseAsync:async()=>new Promise(r=>resolveParse=r)},{signal:c.signal,fetcher:async()=>new Response(raw),compressionOptions:{Decompress:null},idleMs:1000,absoluteMs:2000,dispose:()=>disposed++});
const pending=loader.loadAsync('/models/synthetic.glb');while(!resolveParse)await new Promise(r=>setTimeout(r,1));
c.abort();await assert.rejects(pending);resolveParse({scene:{}});await pending.drain;assert.equal(disposed,1);
console.log('PASS exact gzip and host-decoded identity, integrity rejection, inflate bound, original-only unsupported transport, cancellation and late parse disposal.');
