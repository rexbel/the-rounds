from pathlib import Path
import hashlib,sys
root=Path(sys.argv[1]);here=Path(__file__).resolve().parent
p=root/'main.js';s=p.read_text()
assert hashlib.sha256(p.read_bytes()).hexdigest()=='666c6185f9b003c29048f8546b5e9fc16a6473a9bc23839389863e5cb33a31d2','exact V17+two prior overlays required'
a="doctors:DISCOVERIES.map(d=>({name:d.name,hint:d.hint,found:collection.found.has(d.id),status:collection.states.get(d.id)||'idle'}))"
b="doctors:DISCOVERIES.map(d=>({id:d.id,name:collection.found.has(d.id)?d.name:null,hint:d.hint,found:collection.found.has(d.id),status:collection.states.get(d.id)||'idle'}))"
assert s.count(a)==1
p.write_text(s.replace(a,b))
for k in ['shift-ui.js','shift.css','test-shift-ui.mjs','test-shift-integration.mjs']:
 (root/k).write_bytes((here/k).read_bytes())
print('Exact Doctor Hunter correction main',hashlib.sha256(p.read_bytes()).hexdigest())
