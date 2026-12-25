"""Extract only head/hand polygons/UVs from pinned official MakeHuman MPFB core OBJ.
Input from https://raw.githubusercontent.com/makehumancommunity/mpfb2/30c159e4632ce72a6c0c6ec9650987cf432608cc/src/mpfb/data/3dobjs/base.obj
CC0. No raw whole-body geometry emitted; joints used as numerical landmarks only.
Run python assets/extract_rounds_staff_anatomy.py <downloaded base.obj>
"""
import collections,json,hashlib,sys
from pathlib import Path
import numpy as np
source=Path(sys.argv[1]);sha=hashlib.sha256(source.read_bytes()).hexdigest()
assert sha=='8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c',sha
V=[];UV=[];G=collections.defaultdict(list);g=''
for line in source.read_text().splitlines():
 p=line.split()
 if not p:continue
 if p[0]=='v':V.append(tuple(map(float,p[1:4])))
 elif p[0]=='vt':UV.append(tuple(map(float,p[1:3])))
 elif p[0]=='g':g=p[1]
 elif p[0]=='f':G[g].append([(int(x.split('/')[0])-1,int(x.split('/')[1])-1) for x in p[1:]])
V=np.array(V);mean=lambda group:V[sorted(set(i for f in G[group] for i,u in f))].mean(0)
w=mean('joint-l-hand');k=np.mean([mean('joint-l-finger-'+str(i)+'-1') for i in range(2,6)],axis=0)
L=k-w;L/=np.linalg.norm(L)
W=mean('joint-l-finger-2-1')-mean('joint-l-finger-5-1');W-=L*np.dot(W,L);W/=np.linalg.norm(W);N=np.cross(L,W);C=(V-w)@np.array([L,W,N]).T
def extract(fs):
 ids=sorted(set(i for f in fs for i,u in f));mp={i:j for j,i in enumerate(ids)}
 return dict(vertices=[V[i].tolist() for i in ids],faces=[[mp[i] for i,u in f] for f in fs],uv=[[UV[u] for i,u in f] for f in fs],upstreamIndices=ids)
head=extract([f for f in G['body'] if all(V[i,1]>5.74 and abs(V[i,0])<1.03 for i,u in f)])
hand=extract([f for f in G['body'] if all(V[i,0]>3.82 and C[i,0]>-.14 for i,u in f)])
data=dict(license='CC0 1.0',source='https://raw.githubusercontent.com/makehumancommunity/mpfb2/30c159e4632ce72a6c0c6ec9650987cf432608cc/src/mpfb/data/3dobjs/base.obj',sourceSHA256=sha,head=head,hand=hand,handBasis=dict(wrist=w.tolist(),longitudinal=L.tolist(),across=W.tolist(),normal=N.tolist()),eyeCenters=[mean('helper-l-eye').tolist(),mean('helper-r-eye').tolist()])
Path(__file__).with_name('rounds-staff-anatomy.json').write_text(json.dumps(data,separators=(',',':')))
