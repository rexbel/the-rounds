"""Compress an original GLB's embedded PNG foliage atlas to WebP with alpha.
The separate authoring PNG and editable Blender file remain unchanged. This is
asset encoding, not a different rendering or an altered design. Requires ImageMagick.
"""
import json, os, struct, subprocess, tempfile, pathlib
p=pathlib.Path(__file__).resolve().parents[1]/'public/models/landscape.glb'
b=p.read_bytes();size,typ=struct.unpack_from('<II',b,12);assert typ==0x4e4f534a
j=json.loads(b[20:20+size]);blen,btyp=struct.unpack_from('<II',b,20+size);assert btyp==0x004e4942
binary=b[28+size:28+size+blen]
images=j.get('images',[])
for idx,img in enumerate(images):
 if img.get('mimeType')!='image/png':continue
 v=j['bufferViews'][img['bufferView']];start=v.get('byteOffset',0);length=v['byteLength'];end=start+((length+3)//4)*4
 for i,other in enumerate(j['bufferViews']):
  if i==img['bufferView']:continue
  q=other.get('byteOffset',0);assert q>=end or q+other['byteLength']<=start,'Overlapping image buffer view'
 with tempfile.TemporaryDirectory() as d:
  a=pathlib.Path(d)/'atlas.png';c=pathlib.Path(d)/'atlas.webp';a.write_bytes(binary[start:start+length]);subprocess.run(['magick',str(a),'-define','webp:alpha-quality=100','-quality','91',str(c)],check=True)
  desc=subprocess.check_output(['magick','identify','-format','%[channels]',str(c)]).decode();assert 'a' in desc,desc
  webp=c.read_bytes();assert webp[:4]==b'RIFF' and webp[8:12]==b'WEBP'
 encoded=webp+b'\x00'*((-len(webp))%4);delta=len(encoded)-(end-start);binary=binary[:start]+encoded+binary[end:]
 for i,other in enumerate(j['bufferViews']):
  if i!=img['bufferView'] and other.get('byteOffset',0)>=end:other['byteOffset']=other.get('byteOffset',0)+delta
 v['byteLength']=len(webp);img['mimeType']='image/webp'
 for t in j.get('textures',[]):
  if t.get('source')==idx:t.setdefault('extensions',{})['EXT_texture_webp']={'source':idx};del t['source']
 for key in ('extensionsUsed','extensionsRequired'):
  vals=j.setdefault(key,[])
  if 'EXT_texture_webp' not in vals:vals.append('EXT_texture_webp')
 print('Embedded botanical alpha texture',length,'→',len(webp),'bytes')
j['buffers'][0]['byteLength']=len(binary);data=json.dumps(j,separators=(',',':')).encode();data+=b' '*((-len(data))%4)
out=struct.pack('<III',0x46546c67,2,12+8+len(data)+8+len(binary))+struct.pack('<II',len(data),0x4e4f534a)+data+struct.pack('<II',len(binary),0x004e4942)+binary
p.write_bytes(out);print('Landscape GLB',len(b),'→',len(out),'bytes')
