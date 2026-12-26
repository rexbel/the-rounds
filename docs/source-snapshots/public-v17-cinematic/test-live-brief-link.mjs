import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {METRIC_LAB} from './campus-projects.js';
import {caseStudyFor} from './portfolio-stories.js';
assert.equal(METRIC_LAB.name,'Cognitive Healthtech Brief');
assert.equal(METRIC_LAB.url,'https://cognitive-healthtech-brief.rexbelgarde.chatgpt.site');
assert.equal(METRIC_LAB.link,'Read the weekly Cognitive Healthtech Brief');
assert.match(caseStudyFor('metric-lab').evidence,/separate Cognitive Healthtech Brief website/);
if(existsSync('cinematic-tour.js')){const {CHAPTERS}=await import('./cinematic-tour.js');const chapter=CHAPTERS.find(c=>c.floor==='metric-lab');assert.equal(chapter.name,'Cognitive Healthtech Brief');assert.match(chapter.kicker,/REAL WORLD HEALTHTECH NEWS/);assert.match(chapter.copy,/real world healthtech news/);assert(!/sample|fictional/i.test(chapter.copy));}
const files=['campus-projects.js','control-navigation.js','campus-project-ui.js','portfolio-stories.js','main.js','index.html'];for(const f of files){const s=readFileSync(f,'utf8');assert(!/sample brief|brief · sample|fictional research terminal|renderSampleBrief\(demo\)/i.test(s),f)}
const html=readFileSync('index.html','utf8');if(existsSync('cinematic-tour.js'))assert.match(html,/id="cinematic-brief-link" hidden target="_blank" rel="noopener noreferrer"/);
const ui=readFileSync('campus-project-ui.js','utf8');assert.match(ui,/a\.href=href;a\.target='_blank';a\.rel='noopener noreferrer'/);
console.log('Live weekly brief config, safe links, actual cinematic label and no sample UI PASS');
