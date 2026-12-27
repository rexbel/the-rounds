import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex');
const audit=JSON.parse(fs.readFileSync('asset-repack-audit.json','utf8'));
let bytes=0,aliases=0,views=0,images=0;
for(const row of audit.files){
 const raw=fs.readFileSync('public/models/'+row.file);
 assert.equal(raw.length,row.afterBytes,row.file);assert.equal(sha(raw),row.afterSHA,row.file);
 assert.equal(raw.toString('ascii',0,4),'glTF');assert.equal(raw.readUInt32LE(4),2);assert.equal(raw.readUInt32LE(8),raw.length);
 const n=raw.readUInt32LE(12);assert.equal(raw.readUInt32LE(16),0x4e4f534a);
 const j=JSON.parse(raw.subarray(20,20+n));assert.equal(raw.readUInt32LE(24+n),0x004e4942);const bin=raw.subarray(28+n);assert.equal(raw.readUInt32LE(20+n),bin.length);
 const view=i=>{const v=j.bufferViews[i],o=v.byteOffset||0;assert.equal(v.buffer,0);assert.equal(o%4,0);assert(o+v.byteLength<=j.buffers[0].byteLength);return bin.subarray(o,o+v.byteLength)};
 assert.equal(j.bufferViews.length,row.viewCount);assert.equal(j.accessors.length,row.accessorCount);assert.equal((j.images||[]).length,row.imageCount);
 const h=createHash('sha256');let total=0;
 for(let i=0;i<j.bufferViews.length;i++){const v=view(i),header=Buffer.alloc(8);header.writeUInt32LE(i,0);header.writeUInt32LE(v.length,4);h.update(header).update(v);total+=v.length}
 assert.equal(total,row.viewBytes);assert.equal(h.digest('hex'),row.orderedViewSHA,'all source view bytes '+row.file);
 assert.deepEqual((j.images||[]).map(im=>sha(view(im.bufferView))),row.imageSHA,'every original compressed image byte '+row.file);
 const offsets=new Set(j.bufferViews.map(v=>v.byteOffset||0));assert.equal(j.bufferViews.length-offsets.size,row.aliases);
 bytes+=row.beforeBytes-row.afterBytes; aliases+=row.aliases;views+=row.viewCount;images+=row.imageCount;
}
// Launch metadata is intentionally outside this asset-only repack.
console.log('LOSSLESS PACKING PASS: '+audit.files.length+' GLBs, '+views+' logical views, '+images+' image streams, '+aliases+' exact aliases, '+bytes+' source bytes saved');
