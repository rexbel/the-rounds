import assert from 'node:assert/strict';import fs from 'node:fs';
import {Object3D,PerspectiveCamera,Vector3} from 'three';
import {DirectoryFlow} from './directory-flow.js';
import {EntryState,projectDirectoryFace} from './entry-experience.js';
const entry=new EntryState(),directory=new DirectoryFlow();
assert(directory.open(false));assert.equal(directory.phase,'entry');assert(directory.active);assert(!directory.canGuide,'Planned directory must not guide');assert(!directory.open(true),'Duplicate trigger rejected');
assert(directory.suspend());assert(directory.suspended);assert(!directory.active);assert(!directory.canGuide);assert(directory.resume());assert(directory.active);assert.equal(directory.phase,'entry');assert(!directory.canGuide);assert(!entry.playing);
directory.close();assert(!directory.resume());assert(!directory.active);
for(const name of ['hospital','doctor','landscape','streetscape','directory','physics','vignette'])entry.complete(name);
assert(entry.ready());assert(entry.start());assert(directory.open(entry.playing));assert(directory.canGuide);
assert(directory.suspend());assert(!directory.canGuide);assert(directory.resume());assert(directory.canGuide);directory.suspend();directory.fallback();assert(directory.suspended);assert.equal(directory.phase,'entry');assert(directory.resume());assert(!directory.canGuide,'Context loss must never expose live guide');directory.close();assert(!directory.canGuide);
const marker=new Object3D();marker.position.set(-1.28039,1.33,-.25931);marker.rotation.y=.35;
let tested=0;for(const [width,height] of [[1920,963],[1440,810],[390,844],[390,700]]){const aspect=width/height,camera=new PerspectiveCamera(aspect<1?58:43,aspect,.1,40);camera.position.set(3,2.8,aspect<1?Math.max(7.5,4.9/(2*Math.tan(29*Math.PI/180)*aspect)):5.5);camera.lookAt(0,.85,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();const rect=projectDirectoryFace(marker,camera,width,height);assert(rect,'Actual kiosk face projection missing');assert(rect.width>=44&&rect.height>=44);assert(rect.left>=0&&rect.top>=0&&rect.left+rect.width<=width&&rect.top+rect.height<=height);const center=marker.getWorldPosition(new Vector3()).project(camera),cx=width*(center.x*.5+.5),cy=height*(.5-center.y*.5);assert(cx>=rect.left&&cx<=rect.left+rect.width&&cy>=rect.top&&cy<=rect.top+rect.height);tested++;}
const html=fs.readFileSync('index.html','utf8');assert.equal((html.match(/id="map"/g)||[]).length,1,'Single shared directory dialog');assert(html.indexOf('id="map"')>html.indexOf('id="loading"'),'Directory must not live within inert world HUD');assert(html.includes('id="entry-directory"'));assert(html.includes('id="map-resume">View résumé'));assert(html.includes('id="fast-route" hidden disabled'));
console.log({directoryFlow:'pass',beforeStartNeverGuides:'pass',suspendedResumeRestores:'pass',responsiveProjectionCases:tested,singleMap:'pass'});
