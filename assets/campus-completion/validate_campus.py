import os,sys,struct,json,hashlib,numpy as np,collections,math
R=os.path.dirname(os.path.abspath(__file__));BASE=os.environ['ROUNDS_HOSPITAL_GLB'];FINAL=R+'/hospital-completed-campus.glb'
def read(p):
 raw=open(p,'rb').read();n=struct.unpack_from('<I',raw,12)[0];return raw,json.loads(raw[20:20+n]),raw[28+n:]
ra,a,ab=read(BASE);rb,b,bb=read(FINAL);assert bb[:len(ab)]==ab,'base binary changed';assert hashlib.sha256(ra).hexdigest()=='9ea2caa020c5d8632301ceda9084a608285c582c665b6b924ac3f4183120c2a7';
for key in ('accessors','bufferViews','materials'):assert b[key][:len(a[key])]==a[key],(key,'baseline changed')
report=json.load(open(R+'/trim-report-all.json'));allowed={p['node']:p for p in report['changed_primitives']};before=after=0;changed=[]
for i,n in enumerate(a['nodes']):
 new=b['nodes'][i]
 if n.get('name') not in allowed:assert n==new,(n.get('name'),'legacy node changed')
 elif 'mesh' not in new:assert allowed[n['name']]['remaining']==0
 else:assert n==new
 if 'mesh' not in n:continue
 orig=a['meshes'][n['mesh']]['primitives'][0];before+=a['accessors'][orig['indices']]['count']//3
 if 'mesh' not in new:continue
 p=b['meshes'][new['mesh']]['primitives'][0];after+=b['accessors'][p['indices']]['count']//3
 if n['name'] not in allowed:assert a['meshes'][n['mesh']]==b['meshes'][new['mesh']],(n['name'],'unrelated mesh changed')
 else:
  assert {k:v for k,v in orig.items() if k!='indices'}=={k:v for k,v in p.items() if k!='indices'}
  assert a['accessors'][orig['indices']]['count']//3-b['accessors'][p['indices']]['count']//3==allowed[n['name']]['removed']
assert before==120243 and before-after==2747 and after==117496
nodes=b['nodes'];parents={c:i for i,n in enumerate(nodes)for c in n.get('children',[])};ct={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'};dim={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4};world={}
def acc(i):
 a=b['accessors'][i];v=b['bufferViews'][a['bufferView']];dt=np.dtype(ct[a['componentType']]);size=dim[a['type']];x=np.ndarray((a['count'],size),dtype=dt,buffer=bb,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',size*dt.itemsize),dt.itemsize)).copy();assert np.isfinite(x).all(),i;return x
def local(n):
 if 'matrix'in n:return np.array(n['matrix']).reshape(4,4).T
 x,y,z,w=n.get('rotation',[0,0,0,1]);m=np.eye(4);m[:3,:3]=np.array([[1-2*y*y-2*z*z,2*x*y-2*z*w,2*x*z+2*y*w],[2*x*y+2*z*w,1-2*x*x-2*z*z,2*y*z-2*x*w],[2*x*z-2*y*w,2*y*z+2*x*w,1-2*x*x-2*y*y]])@np.diag(n.get('scale',[1]*3));m[:3,3]=n.get('translation',[0]*3);return m
def W(i):
 if i not in world:world[i]=(W(parents[i]) if i in parents else np.eye(4))@local(nodes[i])
 return world[i]
for i in range(len(b['accessors'])):acc(i)
assert not any('uri' in x for x in b['buffers']+b.get('images',[]));assert 'skins' not in b and 'animations' not in b and 'cameras' not in b
refs={n['name']:{'point':W(i)[:3,3].tolist(),'forward':W(i)[:3,:3]@np.array([0,0,1])}for i,n in enumerate(nodes)if n.get('name','').startswith('ref')};assert len(refs)==11
for n,p,normal in [('refCrowdDx',[9.25,.08,-14.25],[0,0,1]),('refCrowdDxSign',[7.87,1.64,-15.85],[1,0,0]),('refMolt',[9.794,.08,-5.095],[0,0,1]),('refMoltSign',[9.8,.82,-6.205],[0,0,1]),('refLandingPad',[-6.056,.08,-11.999],[0,0,1]),('refLandingPadSign',[-7.45,1.15,-12],[1,0,0])]:
 assert np.max(np.abs(np.array(refs[n]['point'])-p))<1e-5,(n,refs[n]);assert np.max(np.abs(np.array(refs[n]['forward'])-normal))<1e-5,(n,refs[n]);refs[n]['forward']=refs[n]['forward'].tolist()
for n in refs:
 if not isinstance(refs[n]['forward'],list):refs[n]['forward']=refs[n]['forward'].tolist()
roles={'ward':[],'molt':[],'landingpad':[]};node_stats=[];tris=0;draws=0
for i,n in enumerate(nodes[len(a['nodes']):],len(a['nodes'])):
 if 'mesh' not in n:continue
 name=n['name'];role='molt' if name.startswith('MOLT') else 'landingpad' if name.startswith('LandingPad') else 'ward';allp=[];t=0;materials=[]
 for q in b['meshes'][n['mesh']]['primitives']:
  v=acc(q['attributes']['POSITION']);p=(np.c_[v,np.ones(len(v))]@W(i).T)[:,:3];assert np.isfinite(p).all();allp.append(p);t+=b['accessors'][q['indices']]['count']//3;draws+=1;materials.append(b['materials'][q['material']]['name'])
 p=np.concatenate(allp);tri=[p.min(0).tolist(),p.max(0).tolist()];node_stats.append({'node':name,'role':role,'triangles':t,'world_bounds':tri,'materials':materials});roles[role].append(p);tris+=t
# All added geometry within scoped areas, no route floor outliers.
bounds={}
for role,vs in roles.items():
 p=np.concatenate(vs);lo=p.min(0);hi=p.max(0);bounds[role]=[lo.tolist(),hi.tolist()];print('ROLE',role,'bounds',lo,hi,'triangles',sum(n['triangles']for n in node_stats if n['role']==role))
 if role=='ward':assert lo[0]>7.65 and hi[0]<12.56 and lo[2]>-18.26 and hi[2]<-12.50 and lo[1]>=.075 and hi[1]<3.15
 if role=='molt':assert lo[0]>8.25 and hi[0]<11.30 and lo[2]>-7.30 and hi[2]<-6.15 and lo[1]>.60 and hi[1]<1.46
 if role=='landingpad':assert lo[0]>-8.24 and hi[0]<-7.44 and lo[2]>-13.05 and hi[2]<-10.95 and lo[1]>=.075 and hi[1]<1.61
assert len(roles['ward'])>=12 and len(roles['molt'])>=6 and len(roles['landingpad'])>=9
out={'sha256':hashlib.sha256(rb).hexdigest(),'base_sha256':hashlib.sha256(ra).hexdigest(),'bytes':len(rb),'base_binary_prefix_identical':len(ab),'base_node_count':len(a['nodes']),'base_original_triangles':before,'retired_exact_triangles':before-after,'retained_original_triangles':after,'added_triangles':tris,'added_draw_primitives':draws,'new_mesh_nodes':len(node_stats),'refs':refs,'role_bounds':bounds,'new_nodes':node_stats};open(R+'/campus-geometry-contract.json','w').write(json.dumps(out,indent=2));print('PASS actual baseline binary/indices/attributes/ref and scoped variant',json.dumps({k:v for k,v in out.items() if k not in ('refs','new_nodes')}))
