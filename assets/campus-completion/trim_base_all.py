import struct,json,hashlib,os,numpy as np,collections,sys
R=os.path.dirname(os.path.abspath(__file__));BASE=os.environ['ROUNDS_HOSPITAL_GLB'];raw=open(BASE,'rb').read();n=struct.unpack_from('<I',raw,12)[0];g=json.loads(raw[20:20+n]);b=bytearray(raw[28+n:]);manifest=json.load(open(R+'/retire-manifest-all.json'))['objects'];
ct={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'};dim={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];dt=np.dtype(ct[a['componentType']]);size=dim[a['type']];return np.ndarray((a['count'],size),dtype=dt,buffer=b,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',size*dt.itemsize),dt.itemsize)).copy()
def local(o):
 if 'matrix'in o:return np.array(o['matrix']).reshape(4,4).T
 x,y,z,w=o.get('rotation',[0,0,0,1]);m=np.eye(4);m[:3,:3]=np.array([[1-2*y*y-2*z*z,2*x*y-2*z*w,2*x*z+2*y*w],[2*x*y+2*z*w,1-2*x*x-2*z*z,2*y*z-2*x*w],[2*x*z-2*y*w,2*y*z+2*x*w,1-2*x*x-2*y*y]])@np.diag(o.get('scale',[1]*3));m[:3,3]=o.get('translation',[0]*3);return m
parents={c:i for i,o in enumerate(g['nodes']) for c in o.get('children',[])}
def W(i):return (W(parents[i]) if i in parents else np.eye(4))@local(g['nodes'][i])
counts=collections.Counter();changed=[];before_tri=0;after_tri=0
for ni,node in enumerate(g['nodes']):
 if 'mesh' not in node:continue
 mesh=g['meshes'][node['mesh']];new=[]
 for pi,p in enumerate(mesh['primitives']):
  mat=g['materials'][p['material']]['name'];idx=acc(p['indices']).reshape(-1,3);before_tri+=len(idx);match=[x for x in manifest if x['material']==mat];
  if not match:new.append(p);after_tri+=len(idx);continue
  pos=acc(p['attributes']['POSITION']);pos=(np.c_[pos,np.ones(len(pos))]@W(ni).T)[:,:3];q=np.rint(pos*10000).astype(np.int64);keys=[tuple(x) for x in q];remove=np.zeros(len(idx),dtype=bool)
  for src in match:
   verts=set(map(tuple,src['vertices']));near={(x+dx,y+dy,z+dz) for x,y,z in verts for dx in [-1,0,1] for dy in [-1,0,1] for dz in [-1,0,1]};vhit=np.array([v in near for v in keys]);hit=vhit[idx].all(axis=1)
   # exact triangle signature or all vertices on exact model object (counts must be exact and disjoint)
   if hit.any():
    assert not (remove&hit).any(),(src['name'],'overlap');counts[src['name']]+=int(hit.sum());remove|=hit
  if not remove.any():new.append(p);after_tri+=len(idx);continue
  keep=idx[~remove].reshape(-1);after_tri+=len(keep)//3;changed.append({'node':node.get('name'),'primitive':pi,'material':mat,'removed':int(remove.sum()),'original':len(idx),'remaining':len(keep)//3})
  if len(keep)==0:continue
  orig=g['accessors'][p['indices']];dtype=np.dtype(ct[orig['componentType']]);data=keep.astype(dtype).tobytes();b.extend(b'\0'*((-len(b))%4));off=len(b);b.extend(data);vi=len(g['bufferViews']);g['bufferViews'].append({'buffer':0,'byteOffset':off,'byteLength':len(data),'target':34963});ai=len(g['accessors']);g['accessors'].append({'bufferView':vi,'componentType':orig['componentType'],'count':len(keep),'type':'SCALAR','min':[int(keep.min())],'max':[int(keep.max())]});p=dict(p);p['indices']=ai;new.append(p)
 if new:mesh['primitives']=new
 else:node.pop('mesh')
for p in manifest:
 print(p['name'],counts[p['name']],p['triangles']);assert counts[p['name']]==p['triangles'],(p['name'],counts[p['name']],p['triangles'])
assert sum(counts.values())==before_tri-after_tri;g['buffers'][0]['byteLength']=len(b);b.extend(b'\0'*((-len(b))%4));g['buffers'][0]['byteLength']=len(b)
def write(g,b,path):
 j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4);out=struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(b))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b;open(path,'wb').write(out)
write(g,b,R+'/hospital-base-trimmed-all.glb');report={'baseline_sha256':hashlib.sha256(raw).hexdigest(),'removed_source_counts':dict(counts),'before_triangles':before_tri,'after_triangles':after_tri,'removed_triangles':before_tri-after_tri,'changed_primitives':changed,'preserved_prefix_binary_bytes':len(raw)-28-n};open(R+'/trim-report-all.json','w').write(json.dumps(report,indent=2));print('PASS EXACT TRIM',json.dumps(report))
