import os,sys,json,struct,hashlib,math,numpy as np
R=os.path.dirname(os.path.abspath(__file__));f=R+'/playable-doctor-rocketbox.glb';raw=open(f,'rb').read();ln=struct.unpack_from('<I',raw,12)[0];g=json.loads(raw[20:20+ln]);bb=raw[20+ln+8:];assert g['asset']['version']=='2.0';assert all('uri' not in x for x in g.get('images',[])+g.get('buffers',[]));assert len(g['skins'])==1;skin=g['skins'][0];assert len(skin['joints'])==80
ct={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};dim={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];dt=np.dtype(ct[a['componentType']]);n=dim[a['type']];s=v.get('byteStride',n*dt.itemsize);o=v.get('byteOffset',0)+a.get('byteOffset',0);x=np.ndarray((a['count'],n),dtype=dt,buffer=bb,offset=o,strides=(s,dt.itemsize)).copy();assert np.isfinite(x).all(),('nonfinite accessor',i);return x
for i in range(len(g['accessors'])):acc(i)
donor_names={'Rocketbox authored white coat teal textile skin','Rocketbox stethoscope','Rocketbox shoe sole','Rocketbox leather shoes','Rocketbox 04 teal V-neck scrub cloth'}
donor=[m for m in g['materials'] if m.get('name') in donor_names];assert set(m['name'] for m in donor)==donor_names
for m in donor:
 pbr=m.get('pbrMetallicRoughness',{});assert 'metallicFactor' in pbr and pbr['metallicFactor']==0,(m['name'],'glTF default is metallic 1.0');assert abs(pbr['roughnessFactor']-(.57 if 'shoe' in m['name'].lower() else .7))<.001
print('PASS all five explicit nonmetal donor PBR factors and unchanged expected roughness')
def local(n):
 if 'matrix'in n:return np.array(n['matrix']).reshape(4,4).T
 x,y,z,w=n.get('rotation',[0,0,0,1]);a=np.eye(4);a[:3,:3]=[[1-2*y*y-2*z*z,2*x*y-2*z*w,2*x*z+2*y*w],[2*x*y+2*z*w,1-2*x*x-2*z*z,2*y*z-2*x*w],[2*x*z-2*y*w,2*y*z+2*x*w,1-2*x*x-2*y*y]];a[:3,:3]=a[:3,:3]@np.diag(n.get('scale',[1]*3));a[:3,3]=n.get('translation',[0]*3);return a
nodes=g['nodes'];parents={c:i for i,n in enumerate(nodes) for c in n.get('children',[])};world={}
def W(i):
 if i not in world:world[i]=(W(parents[i]) if i in parents else np.eye(4))@local(nodes[i])
 return world[i]
for i in range(len(nodes)):W(i)
ib=acc(skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);J=np.array([W(i) for i in skin['joints']]);bones=[{'name':nodes[i]['name'],'node':i,'parent':nodes[parents[i]].get('name','') if i in parents else None,'local':{k:nodes[i][k] for k in ('translation','rotation','scale','matrix') if k in nodes[i]},'actor_position':W(i)[:3,3].tolist(),'actor_matrix':W(i).tolist()} for i in skin['joints']];print('BONES',len(bones),'root',next(x for x in bones if x['name']=='Bip01 Pelvis')['actor_position'])
M=J@ib;allv=[];stats={};tri_count=0;mesh_count=0;maxerr=0;support={'L':[],'R':[]};eyes=[];bodyv=[]
for ni,n in enumerate(nodes):
 if 'mesh' not in n:continue
 mesh_count+=1;assert n.get('skin')==0,(n['name'],n.get('skin'))
 for pi,p in enumerate(g['meshes'][n['mesh']]['primitives']):
  a=p['attributes'];v=acc(a['POSITION']);normal=acc(a['NORMAL']);assert np.isfinite(normal).all();js=acc(a['JOINTS_0']);ws=acc(a['WEIGHTS_0']).astype(float);wa=g['accessors'][a['WEIGHTS_0']];
  if wa.get('normalized'):ws/=np.iinfo(acc(a['WEIGHTS_0']).dtype).max
  assert np.all(js<80);err=abs(ws.sum(1)-1).max();maxerr=max(maxerr,err);assert err<.002,(ni,pi,err)
  X=np.concatenate([v,np.ones((len(v),1))],axis=1);P=np.einsum('vjab,vb,vj->va',M[js],X,ws)[:,:3];assert np.isfinite(P).all();allv.append(P)
  t=len(acc(p['indices']))//3;tri_count+=t;mat=g['materials'][p['material']]['name'];stats.setdefault(mat,{'verts':0,'tris':0,'bounds_min':[1e5]*3,'bounds_max':[-1e5]*3});st=stats[mat];st['verts']+=len(v);st['tris']+=t;st['bounds_min']=np.minimum(st['bounds_min'],P.min(0)).tolist();st['bounds_max']=np.maximum(st['bounds_max'],P.max(0)).tolist()
  if mat=='Eye whites':eyes.extend(P.tolist())
  if mat.startswith('Rocketbox authored') or mat.startswith('Rocketbox shoe') or mat.startswith('Rocketbox leather'):bodyv.extend(P.tolist())
  if mat in ('Rocketbox shoe sole','Rocketbox leather shoes'):
   for vi,pt in enumerate(P):
    if pt[1]<.125:
     s='L' if pt[0]>0 else 'R';support[s].append({'mesh_node':ni,'primitive':pi,'vertex':vi,'actor_position':pt.tolist(),'dominant_bone':bones[int(js[vi,np.argmax(ws[vi])])]['name']})
P=np.concatenate(allv);print('REST MESHES',mesh_count,'TRIS',tri_count,'verts',len(P),'bounds',P.min(0),P.max(0),'weights max err',maxerr)
assert -.004<=P.min(0)[1]<=.005 and 2.05<P.max(0)[1]<2.18,(P.min(0),P.max(0))
rest_foot={}
for side,pts in support.items():
 p=np.array([x['actor_position'] for x in pts]);assert len(p)>50;foot=next(x for x in bones if x['name']=='Bip01 '+side+' Foot');r=p-np.array(foot['actor_position']); print('FOOT',side,len(p),'world bounds',p.min(0),p.max(0),'relative to ankle',r.min(0),r.max(0));rest_foot[side]={'count':len(p),'actor_bounds':[p.min(0).tolist(),p.max(0).tolist()],'ankle_relative_bounds':[r.min(0).tolist(),r.max(0).tolist()]}
E=np.array(eyes);print('EYES',len(E),E.mean(0),'range',E.min(0),E.max(0));assert E.mean(0)[2]>.05 and E.mean(0)[1]>1.8
out={'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'mesh_count':mesh_count,'triangles':tri_count,'exported_vertices':len(P),'rest_bounds':[P.min(0).tolist(),P.max(0).tolist()],'max_weight_sum_error':maxerr,'bones':bones,'material_stats':stats,'foot_support':support,'foot_extents':rest_foot,'eye_bounds':[E.min(0).tolist(),E.max(0).tolist()]};open(R+'/rocketbox-bind-contract.json','w').write(json.dumps(out,indent=2));print('PASS finite buffers, one 80-joint skin, normalized weights, ground, +Z eyes, embedded maps',out['sha256'])
