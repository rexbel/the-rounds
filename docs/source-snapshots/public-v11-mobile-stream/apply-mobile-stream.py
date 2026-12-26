#!/usr/bin/env python3
"""Apply one small mobile loader optimization to an isolated checkout."""
import json,sys
from pathlib import Path
root=Path(sys.argv[1]).resolve()
origin=Path(__file__).resolve().parent
p=root/'mobile-profile.js';s=p.read_text()
old="""   if(onProgress&&response.body){const reader=response.body.getReader(),chunks=[];let loaded=0,total=Number(response.headers.get('Content-Length'))||0;while(true){const {done,value}=await reader.read();if(done)break;loaded+=value.byteLength;if(loaded>32*1024*1024){controller.abort();throw Error('Mobile model exceeds transfer budget')}chunks.push(value);onProgress({loaded,total,lengthComputable:total>0})}const bytes=new Uint8Array(loaded);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength}data=bytes.buffer;}"""
new="""   if(onProgress&&response.body)data=await assembleMobileModel(response,{controller,onProgress});"""
old_pre="""if(!response.ok)throw Error('Model HTTP '+response.status);let data;"""
new_pre="""if(!response.ok)throw Error('Model HTTP '+response.status);abortIfNeeded(controller.signal);let data;"""
old_post="""if(data.byteLength>32*1024*1024)throw Error('Mobile model exceeds transfer budget');return await loader.parseAsync(data,'/models/');"""
new_post="""if(data.byteLength>MOBILE_MODEL_LIMIT)throw Error('Mobile model exceeds transfer budget');abortIfNeeded(controller.signal);return await loader.parseAsync(data,'/models/');"""
for a,b in [(old,new),(old_pre,new_pre),(old_post,new_post)]:
 if s.count(a)!=1:raise SystemExit('Unexpected loader anchor: '+a[:100])
 s=s.replace(a,b,1)
first=s.index('\n')
s=s[:first+1]+"import {assembleMobileModel,abortIfNeeded,MOBILE_MODEL_LIMIT} from './mobile-model-stream.js';\n"+s[first+1:]
pkg=json.loads((root/'package.json').read_text())
script='test:core' if 'test:core' in pkg['scripts'] else 'test'
assert 'test-mobile-model-stream.mjs' not in pkg['scripts'][script]
pkg['scripts'][script]+=' && node test-mobile-model-stream.mjs'
p.write_text(s)
(root/'package.json').write_text(json.dumps(pkg,indent=2)+'\n')
for name in ('mobile-model-stream.js','test-mobile-model-stream.mjs'):
 (root/name).write_bytes((origin/name).read_bytes())
print('Scoped mobile GLB stream allocation patch applied.')
