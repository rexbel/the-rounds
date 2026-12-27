import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';import {gzipSync} from 'node:zlib';
import {MeshoptEncoder} from 'meshoptimizer/encoder';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready]);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const parse=b=>{assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(8),b.length);const n=b.readUInt32LE(12);return {j:JSON.parse(b.subarray(20,20+n)),d:b.subarray(n+28)}};
const src=fs.readFileSync(process.argv[2]);const {j,d}=parse(src);assert.equal(j.buffers.length,1);const original=structuredClone(j);
const chunks=[];let offset=0,fallback=0,compressed=0,raw=0,totalOld=0,totalNew=0;
function append(b){const at=offset;chunks.push(b);offset+=b.length;const pad=(4-offset%4)%4;if(pad){chunks.push(Buffer.alloc(pad));offset+=pad}return at}
for(let i=0;i<j.bufferViews.length;i++){
 const v=j.bufferViews[i],bytes=d.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength),acc=j.accessors.filter(a=>a.bufferView===i);
 let count,stride,mode;if(acc.length===1&&!acc[0].sparse&&!acc[0].byteOffset){const a=acc[0];count=a.count;stride=bytes.length/count;if(v.target===34962&&stride>0&&stride%4===0&&stride<=256)mode='ATTRIBUTES';if(v.target===34963&&a.type==='SCALAR'&&[2,4].includes(stride))mode='INDICES'}
 const enc=mode?Buffer.from(MeshoptEncoder.encodeGltfBuffer(bytes,count,stride,mode)):null;
 if(enc&&enc.length+128<bytes.length){const decoded=Buffer.alloc(bytes.length);MeshoptDecoder.decodeGltfBuffer(decoded,count,stride,enc,mode,'NONE');assert(decoded.equals(bytes));const fo=fallback;fallback=(fallback+bytes.length+3)&~3;v.buffer=1;v.byteOffset=fo;v.extensions={...(v.extensions||{}),EXT_meshopt_compression:{buffer:0,byteOffset:append(enc),byteLength:enc.length,byteStride:stride,count,mode,filter:'NONE'}};compressed++;totalOld+=bytes.length;totalNew+=enc.length}
 else{v.buffer=0;v.byteOffset=append(bytes);raw++}
}
j.extensionsUsed=[...(j.extensionsUsed||[]),'EXT_meshopt_compression'];j.extensionsRequired=[...(j.extensionsRequired||[]),'EXT_meshopt_compression'];j.buffers=[{byteLength:offset},{byteLength:fallback,extensions:{EXT_meshopt_compression:{fallback:true}}}];
let json=Buffer.from(JSON.stringify(j));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);const h=Buffer.alloc(20);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+json.length+offset,8);h.writeUInt32LE(json.length,12);h.write('JSON',16);const bin=Buffer.alloc(8);bin.writeUInt32LE(offset,0);bin.write('BIN\0',4);const out=Buffer.concat([h,json,bin,...chunks]);
const c=parse(out);for(const k of Object.keys(original).filter(k=>!['buffers','bufferViews','extensionsUsed','extensionsRequired'].includes(k)))assert.deepEqual(c.j[k],original[k],k);
for(let i=0;i<original.bufferViews.length;i++){const a=original.bufferViews[i],b=c.j.bufferViews[i],x=d.subarray(a.byteOffset||0,(a.byteOffset||0)+a.byteLength),e=b.extensions?.EXT_meshopt_compression;let y;if(e){y=Buffer.alloc(a.byteLength);MeshoptDecoder.decodeGltfBuffer(y,e.count,e.byteStride,c.d.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter)}else y=c.d.subarray(b.byteOffset||0,(b.byteOffset||0)+b.byteLength);assert(x.equals(y),'exact view '+i)}
fs.writeFileSync(process.argv[3],out);console.log(JSON.stringify({original:src.length,encoded:out.length,originalSha:sha(src),encodedSha:sha(out),gzOriginal:gzipSync(src).length,gzEncoded:gzipSync(out).length,compressed,raw,totalOld,totalNew,compared:original.bufferViews.length},null,2));
