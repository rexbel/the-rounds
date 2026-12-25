import json,sys,pathlib,subprocess,re,copy
work=pathlib.Path(sys.argv[1]); base=['node','qa/verify-d2-release.mjs',str(work/'motion.json')]; core='qa/d2-core-native-report.json';project='qa/d2-project-native-report.json';fallback='qa/d2-fallback-campus-missing.json';missing='qa/d2-fallback-scan-missing.json';wrong='qa/d2-fallback-scan-wrong.json'
P=json.load(open(project)); M=json.load(open(missing)); cases=[]
def mutate(name,fn,expected,slot=1,source=P):
 x=copy.deepcopy(source); fn(x); p=work/(name+'.json'); p.write_text(json.dumps(x)); a=[core,project,fallback,missing,wrong]; a[slot]=str(p); cases.append((name,a,expected))
mutate('stale-atlas-source',lambda x:x['hashes'].__setitem__('public/environment/d2-slate-scan.png','0'*64),'stale D2 source')
mutate('missing-slab',lambda x:x['actualD2'].__setitem__('slabs',935),'exact mounted slab geometry')
mutate('omitted-role',lambda x:x['actualD2']['materials'].pop('Bluestone pavers 0'),'six actual materials')
mutate('stale-compiled-program',lambda x:x['actualD2'].__setitem__('programs',[]),'missing actual paver program')
mutate('wrong-atlas-dimensions',lambda x:x['actualD2']['materials']['Bluestone pavers 0']['texture'].__setitem__('dimensions',[1,1]),'AssertionError')
mutate('wrong-target-role',lambda x:x['actualD2'].__setitem__('wrongRoles',['Asphalt']),'wrong-role treatment')
mutate('removed-seam-mask',lambda x:x['actualD2']['reflector'].__setitem__('gridMask',False),'reflector lost true joint/contact mask')
mutate('lost-glass-transparency',lambda x:x['actualD1b']['glass'][0].__setitem__('transparent',False),'invalid glass identity')
cases.append(('actual-campus-fallback-as-success',[core,fallback,fallback,missing,wrong],'actual campus not mounted'))
mutate('actual-scan-fallback-as-success',lambda x:x.__setitem__('actualD2',copy.deepcopy(M['actualD2'])),'shader or readiness')
cases.append(('duplicate-fallback',[core,project,fallback,missing,missing],'same capture substituted'))
mutate('healthy-scan-as-fallback',lambda x:x.__setitem__('actualD2',copy.deepcopy(P['actualD2'])),'shader or readiness',3,M)
results=[]
for name,args,expected in cases:
 r=subprocess.run(base+args,capture_output=True,text=True); log=r.stdout+r.stderr; hit=next((line for line in log.splitlines() if 'AssertionError' in line),''); print(name,r.returncode,hit,flush=True); assert r.returncode!=0 and expected in log,(name,expected,log[-1000:]); results.append({'name':name,'exit':r.returncode,'assertion':hit})
(work/'d2-negative-summary.json').write_text(json.dumps(results,indent=2))
