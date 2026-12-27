import fs from 'node:fs';
import assert from 'node:assert/strict';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
export async function loadGeometry(file){
 let b=fs.readFileSync(file);const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString());
 // Node lacks browser ImageBitmap decoding. Verify embedded texture buffers,
 // then strip material texture references only from the in-memory test copy
 // to load the actual geometry, joints and weights. Browser QA checks textures.
 if(j.images?.length){const binStart=20+n+8;
  for(const img of j.images){const v=j.bufferViews[img.bufferView];assert(v&&v.byteLength>16,'Invalid embedded texture view');const start=binStart+(v.byteOffset||0), magic=b.subarray(start,start+12);if(img.mimeType==='image/png')assert.equal(magic.subarray(0,8).toString('hex'),'89504e470d0a1a0a');else if(img.mimeType==='image/jpeg')assert.equal(magic.subarray(0,2).toString('hex'),'ffd8');else if(img.mimeType==='image/webp')assert(magic.toString('ascii',0,4)==='RIFF'&&magic.toString('ascii',8,12)==='WEBP');else throw Error('Unexpected embedded image format '+img.mimeType);}
  function strip(o){if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){if(/texture$/i.test(k))delete o[k];else strip(o[k]);}}
  for(const m of j.materials||[])strip(m);delete j.images;delete j.textures;delete j.samplers;for(const k of ['extensionsUsed','extensionsRequired'])if(j[k])j[k]=j[k].filter(v=>v!=='EXT_texture_webp'&&v!=='KHR_texture_basisu');
  const json=Buffer.from(JSON.stringify(j)),pad=(4-json.length%4)%4,padded=Buffer.concat([json,Buffer.alloc(pad,32)]),body=b.subarray(20+n);const header=Buffer.alloc(20);header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(20+padded.length+body.length,8);header.writeUInt32LE(padded.length,12);header.writeUInt32LE(0x4e4f534a,16);b=Buffer.concat([header,padded,body]);
 }
 return await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
}
