from pathlib import Path
import hashlib,sys
root=Path(sys.argv[1]);here=Path(__file__).resolve().parent
m=root/'main.js';s=m.read_text()
assert hashlib.sha256(m.read_bytes()).hexdigest()=='fb28a30c650f82d76cec46347cb40979055464407c54f8c90eaaeca65de346b4','expected exact V17+Phase1 shared main'
def edit(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
edit('function shiftSnapshot(){','function journalHUDVisible(){return !!(ready&&entry.phase!==\'fallback\'&&entry.playing&&!document.hidden&&!liftTrip.active&&!cinematic&&!modal&&mapFlow.phase===\'closed\'&&$(\'#settings\').hidden)}\nfunction shiftSnapshot(){')
edit('return {...r,playing,ready:readyWorld,relayAvailable:', 'return {...r,playing,ready:readyWorld,journalEntryVisible:journalHUDVisible(),relayAvailable:')
edit('function showShiftPassport(source){if(modal||liftTrip.active||cinematic)return;', "function showShiftPassport(source){if(modal||liftTrip.active||cinematic||source?.id==='shift-journal-hud'&&!journalHUDVisible())return;")
edit("else $(toggle).focus({preventScroll:true});syncSoundState();}", "else $(toggle).focus({preventScroll:true});syncSoundState();syncShiftUI(true);}")
m.write_text(s)
for k in ['shift-ui.js','shift.css','test-shift-ui.mjs','test-shift-integration.mjs']:
 (root/k).write_bytes((here/k).read_bytes())
print('Exact journal correction main',hashlib.sha256(m.read_bytes()).hexdigest())
