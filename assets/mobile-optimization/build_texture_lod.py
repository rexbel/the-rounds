"""Texture-only mobile GLB derivative builder for already approved public models.
Requires Pillow; copies every non-image bufferView payload exactly, preserving mesh,
matrices, skeleton, materials, role names, animations and accessor interpretation.
"""
import io,json,struct,hashlib
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[2]
MODELS=['hospital-completed-campus.glb','playable-doctor-rocketbox.glb','landscape.glb']
def sha(b):return hashlib.sha256(b).hexdigest()
def read(b):
 n=struct.unpack_from('<I',b,12)[0];return json.loads(b[20:20+n]),b[28+n:]
def packed(j,b):
 a=json.dumps(j,separators=(',',':')).encode();a+=b' '*(-len(a)%4);b+=b'\0'*(-len(b)%4)
 return struct.pack('<III',0x46546c67,2,12+8+len(a)+8+len(b))+struct.pack('<II',len(a),0x4e4f534a)+a+struct.pack('<II',len(b),0x004e4942)+b
manifest=[]
for name in MODELS:
 src=ROOT/'public/models'/name;orig=src.read_bytes();j,b=read(orig)
 assert len(j['buffers'])==1 and not j['buffers'][0].get('uri')
 imageviews={x['bufferView']:x for x in j.get('images',[])};changes=[];result=bytearray()
 for k,v in enumerate(j['bufferViews']):
  assert v.get('buffer',0)==0
  off=v.get('byteOffset',0);d=b[off:off+v['byteLength']]
  if k in imageviews:
   assert not any(a.get('bufferView')==k for a in j.get('accessors',[]))
   img=Image.open(io.BytesIO(d));before=img.size
   if max(before)>512:
    img.thumbnail((512,512),Image.Resampling.LANCZOS);buf=io.BytesIO();mime=imageviews[k]['mimeType']
    if mime=='image/jpeg':img.convert('RGB').save(buf,'JPEG',quality=86,optimize=True)
    elif mime=='image/png':img.save(buf,'PNG',optimize=True)
    elif mime=='image/webp':img.save(buf,'WEBP',quality=82,method=6)
    else:raise ValueError(mime)
    nd=buf.getvalue()
    if len(nd)<len(d):
     changes.append({'view':k,'before':list(before),'after':list(img.size),'bytes_before':len(d),'bytes_after':len(nd)});d=nd
  result+=b'\0'*(-len(result)%4);v['byteOffset']=len(result);v['byteLength']=len(d);result+=d
 j['buffers'][0]['byteLength']=len(result)
 output=packed(j,bytes(result));target=ROOT/'public/models/mobile'/name;target.write_bytes(output)
 manifest.append({'source':'public/models/'+name,'output':'public/models/mobile/'+name,'source_sha256':sha(orig),'output_sha256':sha(output),'source_bytes':len(orig),'output_bytes':len(output),'textures':changes})
(ROOT/'assets/mobile-optimization/texture-lod-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
for m in manifest:print(m['source'],m['source_bytes'],'->',m['output_bytes'],len(m['textures']),'resized')
