from pathlib import Path
import shutil,sys
p=Path(sys.argv[1]); src=Path(__file__).parent
def edit(file,pairs):
 q=p/file;s=q.read_text()
 for a,b in pairs:
  assert s.count(a)==1,(file,a,s.count(a))
  s=s.replace(a,b)
 q.write_text(s)
edit('index.html',[
 ('<section id="loading" aria-labelledby="entry-title">','<section id="loading" aria-labelledby="entry-title" data-controls-expanded="false">'),
 ('<div id="entry-rotation-controls" role="group"','<div id="entry-rotation-controls" hidden role="group"'),
 ('>Quick Tour</button></div><div class="entry-links">','>Quick Tour</button><button id="entry-controls-toggle" aria-expanded="false" aria-controls="entry-secondary-controls entry-rotation-controls" aria-label="Show arrival controls and directory">Controls <span class="disclosure-mark" aria-hidden="true">⌄</span></button></div><div id="entry-secondary-controls" class="entry-links" hidden>')])
edit('main.js',[
 ("import './quick-tour.css';","import './quick-tour.css';\nimport {mountArrivalControls} from './compact-arrival.js';\nimport './compact-arrival.css';"),
 ("const progress=(text,p)=>", "const arrivalControls=mountArrivalControls($('#loading'),()=>{entryDirty=true});\nfunction entryDirectorySource(){return arrivalControls.expanded?$('#entry-directory'):$('#entry-controls-toggle')}\nconst progress=(text,p)=>"),
 ("compact=isCompactArrival(viewport.clientWidth,viewport.clientHeight)&&machineReady;b.dataset.anchored=String(!!rect&&!compact);hot.hidden=!compact||!rect;if(!rect)return;const target=compact?hot:b;", "compact=isCompactArrival(viewport.clientWidth,viewport.clientHeight)&&machineReady,useHotspot=compact||!arrivalControls.expanded;b.dataset.anchored=String(!!rect&&!useHotspot);hot.dataset.showLabel=String(!compact);hot.hidden=!useHotspot||!rect;if(!rect)return;const target=useHotspot?hot:b;"),
 ("entry.start())return false;syncSoundState();","entry.start())return false;arrivalControls.set(false);syncSoundState();"),
 ("if(mapFlow.phase!=='closed')mapFocusReturn=$('#entry-directory');","if(mapFlow.phase!=='closed')mapFocusReturn=entryDirectorySource();"),
 ("else if(!mapFlow.active&&!canFocus(document.activeElement))$('#entry-directory').focus({preventScroll:true})","else if(!mapFlow.active&&!canFocus(document.activeElement))entryDirectorySource().focus({preventScroll:true})"),
 ("const boot=entry.phase==='loading';$('#load-text').toggleAttribute('data-loading',boot);","const boot=entry.phase==='loading',entryReady=entry.phase==='await-start';$('#load-text').toggleAttribute('data-loading',boot);$('#load-text').dataset.ready=String(entryReady);$('.load-track').dataset.ready=String(entryReady);"),
 ("function reset(){if(!ready)return;interactionAudio","function reset(){if(!ready)return;arrivalControls.set(false);interactionAudio"),
 ("mapFocusReturn||(entry.playing?$('#map-toggle'):$('#entry-directory'))","mapFocusReturn||(entry.playing?$('#map-toggle'):entryDirectorySource())"),
 ("?target:entry.playing?$('#map-toggle'):$('#entry-directory'))","?target:entry.playing?$('#map-toggle'):entryDirectorySource())"),
 ("e.preventDefault();openMap($('#entry-directory'));return}","e.preventDefault();openMap(entryDirectorySource());return}"),
 ("!isCompactArrival(viewport.clientWidth,viewport.clientHeight))openMap($('#entry-directory'))","!isCompactArrival(viewport.clientWidth,viewport.clientHeight))openMap(entryDirectorySource())")])
for file in ('compact-arrival.js','compact-arrival.css','test-compact-arrival.mjs'):shutil.copyfile(src/file,p/file)
q=p/'package.json';s=q.read_text();anchor='"test": "';assert s.count(anchor)==1;q.write_text(s.replace(anchor,anchor+'node test-compact-arrival.mjs && '))
