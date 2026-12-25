#!/usr/bin/env python3
"""Copy a clean source tree into a NEW isolated native QA workspace and instrument only that copy."""
import argparse,hashlib,json,shutil
from pathlib import Path
a=argparse.ArgumentParser();a.add_argument('source',type=Path);a.add_argument('workspace',type=Path);a.add_argument('--name',default='candidate');a.add_argument('--mode',choices=['trace','high','original-trace'],default='trace')
a=a.parse_args();src=a.source.resolve();base=a.workspace.resolve();p=base/a.name
if p.exists() or src==base or src in base.parents: raise SystemExit("Need a new isolated output workspace outside source")
base.mkdir(parents=True,exist_ok=True)
shutil.copytree(src,p,ignore=shutil.ignore_patterns('.git','node_modules','dist','qa-dist','facing-dist','.DS_Store'))
names=['main.js','player-motion.js','npc-behavior.js','facing.js','locomotion.js','public/models/doctor.glb'];meta={x:hashlib.sha256((p/x).read_bytes()).hexdigest() for x in names if (p/x).is_file()};meta['variant']=a.name;meta['collector']=a.mode
here=Path(__file__).resolve().parent;main=p/'main.js';s=main.read_text()
if 'traceBefore(' in s or 'recordQARender(' in s: raise SystemExit('Source is already instrumented')
if a.mode in ['trace','original-trace']:
  probe='facing-trace-original.js' if a.mode=='original-trace' else 'facing-trace.js';(p/'facing-trace.js').write_text('const BUILD_METADATA='+json.dumps(meta)+';\n'+(here/probe).read_text())
  s="import {traceBefore,traceAfter} from './facing-trace.js';\n"+s
  state='ready,stage,guided:guided.length>0,reduced,speed:actualSpeed'+(',simClock:clock,dt' if a.mode=='trace' else '')
  old=' if(dirty||(!modal&&active';new=' const trace=traceBefore(renderer,camera,doctor,rig,npcs,{'+state+'});\n if(trace||dirty||(!modal&&active'
  if s.count(old)!=1: raise SystemExit('Runtime draw signature changed, inspect before adapting')
  s=s.replace(old,new).replace('renderer.render(scene,camera);lastDraw','renderer.render(scene,camera);traceAfter(renderer);lastDraw')
  shutil.copy2(here/'trace-server.py',base/'trace-server.py')
else:
  shutil.copy2(here/'qa-probe.js',p/'qa-probe.js')
  s="import {recordQARender} from './qa-probe.js';\n"+s
  hook="renderer.render(scene,camera);recordQARender(renderer,{guided:guided.length>0,mode,stage,xyz:pos.toArray(),bearing:actualBearing,speed:actualSpeed,reduced,staff:npcs.map(n=>({role:n.behavior?.role||'desk',position:n.rig.root.position.toArray(),yaw:n.rig.root.rotation.y,mode:n.behavior?.mode||'desk'})),quality:quality?'high':'low',ready});lastDraw"
  s=s.replace('renderer.render(scene,camera);lastDraw',hook);server=(here/'qa-server.py').read_text().replace("root/'candidate'/'qa-dist'","root/"+repr(a.name)+"/'qa-dist'");(base/'qa-server.py').write_text(server)
main.write_text(s);(base/(a.name+'-source-hashes.json')).write_text(json.dumps(meta,indent=2));print(p)
