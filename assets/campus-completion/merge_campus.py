import json,struct,hashlib,copy,os
R=os.path.dirname(os.path.abspath(__file__))
def load(p):
 b=open(p,'rb').read();n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);return j,b[28+n:]
a,ab=load(os.environ.get('CAMPUS_BASE',R+'/hospital-base-trimmed.glb'));d,db=load(os.environ.get('CAMPUS_DETAILS',R+'/teaching-ward-details.glb'));base=copy.deepcopy(a);offs={k:len(a.get(k,[])) for k in ('nodes','meshes','accessors','bufferViews','materials','textures','images','samplers')};off=len(ab);assert off%4==0 and not any(k in d for k in ('skins','animations','cameras','extensions'))
for k in offs:a.setdefault(k,[])
for v in d['bufferViews']:v['buffer']=0;v['byteOffset']=v.get('byteOffset',0)+off;a['bufferViews'].append(v)
for ac in d['accessors']:ac['bufferView']+=offs['bufferViews'];a['accessors'].append(ac)
for im in d.get('images',[]):assert 'uri' not in im;im['bufferView']+=offs['bufferViews'];a['images'].append(im)
for s in d.get('samplers',[]):a['samplers'].append(s)
for t in d.get('textures',[]):t['source']+=offs['images'];t['sampler']+=offs['samplers'];a['textures'].append(t)
def remap_tex(v):
 if isinstance(v,dict):
  for k,value in v.items():
   if k=='index' and isinstance(value,int):v[k]+=offs['textures']
   else:remap_tex(value)
 elif isinstance(v,list):
  for x in v:remap_tex(x)
for m in d['materials']:remap_tex(m);a['materials'].append(m)
for m in d['meshes']:
 for p in m['primitives']:
  p['indices']+=offs['accessors'];p['material']+=offs['materials'];p['attributes']={k:v+offs['accessors'] for k,v in p['attributes'].items()}
 a['meshes'].append(m)
for n in d['nodes']:
 if 'mesh' in n:n['mesh']+=offs['meshes']
 if 'children' in n:n['children']=[i+offs['nodes'] for i in n['children']]
 a['nodes'].append(n)
for i in d['scenes'][d.get('scene',0)]['nodes']:a['scenes'][a.get('scene',0)]['nodes'].append(i+offs['nodes'])
a['extensionsUsed']=sorted(set(a.get('extensionsUsed',[])+d.get('extensionsUsed',[])));b=ab+db;b+=b'\0'*((-len(b))%4);a['buffers'][0]['byteLength']=len(b)
for key,k in offs.items():assert a[key][:k]==base.get(key,[]),(key,'base prefix changed')
assert all('uri' not in x for x in a['buffers']+a.get('images',[]));j=json.dumps(a,separators=(',',':')).encode();j+=b' '*((-len(j))%4);out=struct.pack('<4sII',b'glTF',2,28+len(j)+len(b))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b;open(os.environ.get('CAMPUS_OUTPUT',R+'/hospital-teaching-ward.glb'),'wb').write(out)
print('COMBINED SHA',hashlib.sha256(out).hexdigest(),'bytes',len(out),'original trimmed binary preserved',len(ab),'new nodes',len(d['nodes']),'original refs preserved',[(n['name'],n.get('translation'))for n in a['nodes'] if n.get('name','').startswith('ref')])
