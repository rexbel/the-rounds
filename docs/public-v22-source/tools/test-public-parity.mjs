import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {PROJECTS,METRIC_LAB,ROOFTOP_IDEAS} from '../campus-projects.js';
import {IDEAS} from '../idea-board.js';
import {MOBILE_MODELS} from '../mobile-profile.js';import {loadingActivity} from '../loading-activity.js';
import {projectActions} from '../project-actions.js';import {WEST_STOPS} from '../west-wing.js';
import {quickTourSteps} from '../quick-tour.js';import {cinematicChapters,cinematicDuration} from '../cinematic-tour.js';
const hash=b=>createHash('sha256').update(b).digest('hex'),manifest=JSON.parse(fs.readFileSync('rendered-asset-manifest.json')).assets;
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const launch=JSON.parse(fs.readFileSync('launch-static-manifest.json')).assets;assert.equal(manifest.length,60);assert.deepEqual(manifest.filter(a=>a.sourceOnly).map(a=>a.path),['models/rooftop-bridge-mobile-private.glb']);assert.equal(launch.length,3);assert.deepEqual(walk('public').map(x=>x.slice(7)).sort(),[...manifest,...launch].map(x=>x.path).sort());for(const a of launch){const b=fs.readFileSync('public/'+a.path);assert.equal(b.length,a.bytes);assert.equal(hash(b),a.sha256)}
const forbidden=/appgprj_|devpost\.com|dev\.nebius\.com|Registered · deadline|\/Users\/|\/workspace\/|[\w.+-]+@hotmail\.com|localStorage|sessionStorage|sendBeacon|XMLHttpRequest/i;
const approved=new Set(JSON.parse(fs.readFileSync('tools/public-url-allowlist.json','utf8')));
const publicBrief='https://cognitive-healthtech-brief.rexbelgarde.chatgpt.site';
const urls=s=>s.match(/https?:\/\/[^\s"'\x60<>\\()]+/g)||[];
for(const row of manifest){const bytes=fs.readFileSync('public/'+row.path);assert.equal(bytes.length,row.bytes);assert.equal(hash(bytes),row.sha256);assert(!/\.(?:mp4|mov|webm|m4v|wav|blend|zip)$/i.test(row.path),'non-runtime media/source asset');if(row.path.endsWith('.glb')){const n=bytes.readUInt32LE(12),json=JSON.parse(bytes.subarray(20,20+n));assert(!forbidden.test(JSON.stringify(json)),row.path+' private content');for(const rec of [...json.buffers||[],...json.images||[]])assert(!rec.uri||rec.uri.startsWith('data:'),'external model URI');for(const u of urls(JSON.stringify(json)).filter(u=>u.includes('.chatgpt.site')))assert.equal(u,publicBrief);if(row.path.endsWith('project-library-wing.glb')){assert(!Object.hasOwn(json.asset.extras,'privatePreviewOnly'));assert(json.asset.extras.authoredLoungeChairs.license.includes('publicdomain/zero'))}}}
assert(!fs.existsSync('public/models/distant-expanded-landscape.glb'));for(const f of Object.values(MOBILE_MODELS))assert(fs.existsSync('public'+f),'selected mobile variant missing');assert(fs.existsSync('public/models/rooftop-bridge-mobile-private.glb'));
for(const f of fs.readdirSync('.').filter(x=>x.endsWith('.js')||x==='index.html')){
 const source=fs.readFileSync(f,'utf8');assert(!forbidden.test(source),f+' forbidden content');
 for(const u of urls(source))assert(approved.has(u),f+' unapproved runtime URL '+u);
 for(const u of urls(source).filter(x=>x.includes('.chatgpt.site')))assert(u===publicBrief||f==='index.html'&&['https://the-rounds-portfolio.rexbelgarde.chatgpt.site/','https://the-rounds-portfolio.rexbelgarde.chatgpt.site/rounds-social.jpg'].includes(u),f+' unapproved Site URL');
 if(f==='campus-projects.js')assert.equal(source.split(publicBrief).length,2,'exactly one approved Brief URL in project definition');
}
const html=fs.readFileSync('index.html','utf8');for(const part of ["default-src 'none'","script-src 'self' 'wasm-unsafe-eval'","connect-src 'self' blob:","object-src 'none'","base-uri 'none'","form-action 'none'",'name="referrer" content="no-referrer"'])assert(html.includes(part),part);for(const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi))assert(/rel="noopener noreferrer"/.test(m[0]));
assert(!/<(?:iframe|video)\b|\bautoplay\b/i.test(html));
assert.equal(METRIC_LAB.url,publicBrief);assert.equal(ROOFTOP_IDEAS.url,undefined);assert(PROJECTS.every(p=>!p.demo));assert(IDEAS.length===3&&IDEAS.every(p=>p.status==='Example · not a planned event'&&!p.url&&!p.resource));
assert.deepEqual(WEST_STOPS.map(s=>s.id),['west-enlace','west-off-chart','west-rise']);for(const s of WEST_STOPS){assert.equal(s.url,projectActions(s.id)[0].url);assert(projectActions(s.id).every(a=>approved.has(a.url)))}
assert.equal(projectActions('project-library').length,4);assert.equal(quickTourSteps({includeLibrary:true,libraryAvailable:false}).length,5);assert.equal(cinematicChapters({libraryAvailable:true}).length,9);assert.equal(cinematicDuration(cinematicChapters({libraryAvailable:true})),112);assert.equal(cinematicChapters({libraryAvailable:true})[8].link.url,projectActions('west-enlace')[1].url);
assert(loadingActivity({phase:'playing',floorStates:{'metric-lab':'loading'},floorProgress:{'metric-lab':50}}).label.includes('50%'));assert.equal(loadingActivity({phase:'playing',floorStates:{'metric-lab':'ready'}}),null);
console.log('PASS exact public assets including source-only rollback and decoder attribution, approved original sources, fictional rooftop, public Brief, no owner-only gallery/media/data, exact CSP and no storage/telemetry.');
