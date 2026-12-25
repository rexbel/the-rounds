/** Verify matched visual evidence for a review. Does not score image quality.
 * The renderer captures must be made on the isolated diagnostic copy.
 * Use: npm run qa:visual -- [baseline.json] [candidate.json]
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const a=JSON.parse(fs.readFileSync(process.argv[2]??'qa/golden-baseline-locked.json'));
const b=JSON.parse(fs.readFileSync(process.argv[3]??'qa/golden-candidate-locked.json'));
for(const k of ['viewport','render','export','fov','aspect','position','quaternion','matrix','view','projection','fixedTarget','exposure','quality','spawn'])assert.deepEqual(a[k],b[k],'Unmatched visual condition: '+k);
assert(Math.abs(a.simClock-b.simClock)<.002,'unmatched simulation time');
assert(a.materialAtlas===1&&a.windowAtlas===1&&a.court===1&&a.environment===true,'baseline not fully ready');
assert(b.materialAtlas===1&&b.windowAtlas===1&&b.court===1&&b.environment===true&&b.golden?.albedo===1&&b.golden?.detail===1&&b.golden?.geometry===true,'candidate maps or actual geometry not ready');
const required=['main.js','lookdev.js','surface-atlas.js','court-lighting.js','golden-lighting.js','public/models/hospital.glb','public/models/landscape.glb','public/models/urban-context.glb','public/models/doctor.glb','public/models/rounds-staff.glb','public/models/golden-entrance-details.glb','public/environment/golden-slate-albedo.webp','public/environment/golden-slate-detail.png','public/environment/court-irradiance.png','public/environment/material-atlas.webp','public/environment/window-atlas.webp','public/environment/modern_evening_street_1k.hdr','public/environment/tree-bark.webp'];
for(const f of required){let h=crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');assert.equal(h,b.visualHashes?.[f],'stale/missing visual input '+f)}
console.log(JSON.stringify({status:'PASS',cameraAndReadiness:true,visualInputs:required.length,simClockDelta:Math.abs(a.simClock-b.simClock),quality:'human review remains required; this gate proves comparable conditions, not subjective closeness'},null,2));
