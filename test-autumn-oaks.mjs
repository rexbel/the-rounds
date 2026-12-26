import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const summer='2e28e81293986b01b6d43f71b9fe3eac4b8c0312deb32187fa1540eff886f3da',autumn='05b55a70836bc988f384aad30889a0e06fc4e5b3cdf8284d471498be5f89e958';
function check(file,accessorHash,placementHash,roles){
 const b=fs.readFileSync(file),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n);
 const view=i=>{const v=j.bufferViews[i];return bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)};
 const geo=crypto.createHash('sha256');
 for(const a of j.accessors){geo.update(JSON.stringify(a));geo.update(view(a.bufferView))}
 assert.equal(geo.digest('hex'),accessorHash,'every original accessor and binary geometry stream exact');
 const placement={nodes:j.nodes.map(({extras,...r})=>r),meshes:j.meshes.map(m=>({...m,primitives:m.primitives.map(({material,...r})=>r)})),scenes:j.scenes,scene:j.scene};
 assert.equal(sha(JSON.stringify(placement)),placementHash,'original topology/transforms/scene assignments exact');
 const img=mat=>{const t=j.textures[mat.pbrMetallicRoughness.baseColorTexture.index];return sha(view(j.images[t.extensions?.EXT_texture_webp?.source??t.source].bufferView))};
 for(const node of j.nodes){if(node.mesh===undefined)continue;const role=node.extras?.role||'planter',leaf=j.meshes[node.mesh].primitives.map(p=>j.materials[p.material]).find(m=>m.alphaMode==='MASK');assert(roles[role]);assert.equal(img(leaf),roles[role]);assert(Math.abs(leaf.alphaCutoff-.45)<.001&&leaf.doubleSided)}
 console.log('PASS',file,'exact immutable geometry/placement and actual seasonal base-color image hashes',roles);
}
check('public/models/d3d-planter-oak.glb','8b189d731461209247f8536270b9ae619a88289a41d5796d4b8a8acd32262f1d','8c89b1d491b562e71d4ff344ebc1526239216102654439c3f8daa1b335e5b57f',{planter:autumn});
check('public/models/d3e-courtyard-oaks.glb','ef3ceb4efe0d3f93005cec8144727d149ec46d223a7b843c00c3ffef73b409a3','296bb48fbbfd776ffeddafdd9159f8c5c6b259478812f35a7ed182cf1ece48d7',{east:autumn,west:summer});
