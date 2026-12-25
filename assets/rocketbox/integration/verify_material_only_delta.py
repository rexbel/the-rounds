"""Compare a prior GLB and explicit nonmetal correction, requiring every geometry/buffer byte and all unrelated JSON unchanged."""
import struct,json,hashlib,sys
from pathlib import Path

def load(p):
 b=Path(p).read_bytes();n=struct.unpack_from('<I',b,12)[0];return json.loads(b[20:20+n]),b[28+n:]
a,ab=load(sys.argv[1]);b,bb=load(sys.argv[2]);assert ab==bb,'BIN changed';assert len(a['materials'])==len(b['materials']);names={'Rocketbox authored white coat teal textile skin','Rocketbox stethoscope','Rocketbox shoe sole','Rocketbox leather shoes','Rocketbox 04 teal V-neck scrub cloth'}
found=set()
for x,y in zip(a['materials'],b['materials']):
 assert x['name']==y['name']
 if y['name'] in names:
  found.add(y['name']);assert y['pbrMetallicRoughness']['metallicFactor']==0;x['pbrMetallicRoughness']['metallicFactor']=0
assert found==names and a==b,'unrelated JSON changed'
print('PASS material-only delta, entire BIN identical',len(bb),hashlib.sha256(bb).hexdigest(), 'explicit nonmetals',sorted(found))
