import assert from 'node:assert/strict';
import {mountArrivalControls} from './compact-arrival.js';
import {readFileSync} from 'node:fs';
const doc={activeElement:null},el=()=>({attrs:{},hidden:false,contains(x){return x===this.child},setAttribute(k,v){this.attrs[k]=v},focus(){doc.activeElement=this}});
const toggle=el(),links=el(),rotation=el(),nodes={'#entry-controls-toggle':toggle,'#entry-secondary-controls':links,'#entry-rotation-controls':rotation},root={dataset:{},ownerDocument:doc,querySelector:s=>nodes[s]};
let changed=0;const c=mountArrivalControls(root,()=>changed++);assert(!c.expanded&&links.hidden&&rotation.hidden);assert.equal(toggle.attrs['aria-expanded'],'false');toggle.onclick();assert(c.expanded&&!links.hidden&&!rotation.hidden);assert.equal(toggle.attrs['aria-expanded'],'true');links.child={};doc.activeElement=links.child;c.set(false);assert.equal(doc.activeElement,toggle);assert.equal(changed,3);
const html=readFileSync('index.html','utf8'),main=readFileSync('main.js','utf8'),css=readFileSync('compact-arrival.css','utf8');
assert(html.includes('data-controls-expanded="false"'));assert(html.includes('aria-controls="entry-secondary-controls entry-rotation-controls"'));assert(html.includes('id="entry-secondary-controls" class="entry-links" hidden'));assert(html.includes('id="entry-rotation-controls" hidden'));assert(main.includes("useHotspot=compact||!arrivalControls.expanded"));assert(main.includes("entryReady=entry.phase==='await-start'"));assert(css.includes('#load-text[data-ready=true]'));assert(!css.includes('#load-text[data-loading]'));assert(main.match(/arrivalControls\.set\(false\)/g).length>=2);
console.log('Default compact, disclosure ARIA/focus/reset, actual ready-only status minimization, physical monitor independently available PASS');
