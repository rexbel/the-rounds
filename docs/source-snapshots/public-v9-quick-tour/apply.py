from pathlib import Path
import shutil,sys,json
p=Path(sys.argv[1]); src=Path(__file__).parent
def edit(file,pairs):
 q=p/file;s=q.read_text()
 for a,b in pairs:
  assert s.count(a)==1,(file,a,s.count(a))
  s=s.replace(a,b)
 q.write_text(s)
panel='''<section id="quick-tour" class="panel case" role="dialog" aria-modal="true" hidden tabindex="-1" aria-labelledby="quick-tour-title"><header class="tour-head"><div><div class="tag">QUICK TOUR · PORTFOLIO</div><p id="tour-position" class="tour-position" aria-live="polite"></p></div><button id="tour-exit">Exit tour</button></header><div class="tour-body"><p id="tour-status"></p><h2 id="quick-tour-title" tabindex="-1"></h2><p id="tour-subtitle"></p><div id="tour-details"></div><div id="tour-links"></div></div><footer class="tour-foot"><nav class="tour-stepper" aria-label="Tour stops"><button data-tour-step="0">Profile</button><button data-tour-step="1">Enlace</button><button data-tour-step="2">Crowd Dx</button><button data-tour-step="3">LandingPad</button></nav><div class="tour-actions"><button id="tour-back">Back</button><button id="tour-next" class="nav-primary">Next</button></div><p class="tour-reading-note">Read at your pace. No challenge or physical visit credit is awarded.</p></footer></section>'''
edit('index.html',[
 ('<button id="begin-rounds" disabled>Begin rounds <span aria-hidden="true">→</span></button>','<div class="entry-primary-actions"><button id="begin-rounds" disabled>Begin rounds <span aria-hidden="true">→</span></button><button id="entry-quick-tour" aria-haspopup="dialog" aria-controls="quick-tour">Quick Tour</button></div>'),
 ('<button id="nav-resume">Résumé</button>','<button id="nav-resume">Résumé</button><button id="nav-quick-tour" aria-haspopup="dialog" aria-controls="quick-tour">Quick Tour</button>'),
 ('<section id="portfolio" class="panel"',panel+'<section id="portfolio" class="panel"')])
edit('main.js',[
 ("import {headingYaw,turnTowards,resolvedForward} from './facing.js';","import {headingYaw,turnTowards,resolvedForward} from './facing.js';\nimport {mountQuickTour} from './quick-tour.js';\nimport './quick-tour.css';"),
 ("$('#project-panel').hidden=sel!=='#project-panel';let p=$(sel);","$('#project-panel').hidden=sel!=='#project-panel';$('#quick-tour').hidden=sel!=='#quick-tour';let p=$(sel);"),
 ("$('#project-panel').hidden=true;physicalCase=false;","$('#project-panel').hidden=true;$('#quick-tour').hidden=true;physicalCase=false;"),
 ("$('#resume').onclick=()=>openPanel('#portfolio',$('#resume'));","const quickTour=mountQuickTour($('#quick-tour'),{onExit:()=>closePanels()});\nfor(const id of ['entry-quick-tour','nav-quick-tour']){const button=$('#'+id);button.onclick=()=>{quickTour.reset();openPanel('#quick-tour',button)}}\n$('#resume').onclick=()=>openPanel('#portfolio',$('#resume'));")])
edit('control-navigation.js',[("row.append(actions);const status=", "row.append(actions);if(CHALLENGE_IDS.includes(item.id)){const hint=document.createElement('p');hint.className='nav-mode-hint';hint.textContent='Guide me: walk there · Play: read and try here';row.append(hint)}const status=")])
for file in ('quick-tour.js','quick-tour.css','test-quick-tour.mjs'):shutil.copyfile(src/file,p/file)
q=p/'package.json';s=q.read_text(); anchor='"test": "';assert s.count(anchor)==1;q.write_text(s.replace(anchor,anchor+'node test-quick-tour.mjs && '))
