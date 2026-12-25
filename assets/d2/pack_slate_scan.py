"""CPU-only actual CC0 scan crop to seam-free 3x2 channel-packed atlas. No mesh, shader or project changes."""
from pathlib import Path
import os,bpy,numpy as np,struct,zlib,hashlib,json
R=Path(__file__).resolve().parent
SRC=Path(os.environ.get('ROUNDS_D1_SCAN_SOURCE',str(R.parent/'phase-d1-study/source')))
M=256; PAD=16; C=M-2*PAD
# Verified visually inside original scan slab boundaries; pixel coordinates top-left.
PIX=[(90,90,260,240),(430,400,540,500),(1160,300,1320,460),(1770,115,1915,255),(835,1250,980,1370),(1700,1020,1850,1160)]
RECT=[(x0/2048,1-y1/2048,x1/2048,1-y0/2048) for x0,y0,x1,y1 in PIX]
def load(n):
 p=SRC/n;im=bpy.data.images.load(str(p),check_existing=False);im.colorspace_settings.name='Non-Color';w,h=im.size;v=np.empty(w*h*4,np.float32);im.pixels.foreach_get(v);return v.reshape(h,w,4),hashlib.sha256(p.read_bytes()).hexdigest()
def sample(a,r):
 b=np.linspace(r[0]*(a.shape[1]-1),r[2]*(a.shape[1]-1),C);c=np.linspace(r[1]*(a.shape[0]-1),r[3]*(a.shape[0]-1),C)
 x,y=np.meshgrid(b,c);x0=x.astype(int);y0=y.astype(int);x1=np.minimum(x0+1,a.shape[1]-1);y1=np.minimum(y0+1,a.shape[0]-1)
 tx=(x-x0)[...,None];ty=(y-y0)[...,None]
 return (a[y0,x0]*(1-tx)+a[y0,x1]*tx)*(1-ty)+(a[y1,x0]*(1-tx)+a[y1,x1]*tx)*ty
def lin(a): return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
D,hd=load('slate_floor_diff_2k.jpg');N,hn=load('slate_floor_nor_gl_2k.jpg');Q,hq=load('slate_floor_rough_2k.jpg')
tiles=[]
for r in RECT:
 d=sample(D,r);n=sample(N,r);q=sample(Q,r)
 # Diffuse-only luma in linear light, no illumination painted; preserve natural variation.
 lum=lin(d[...,:3])@np.array([.2126,.7152,.0722])
 tiles.append((n[...,:2],q[...,0],lum))
all_luma=np.concatenate([v[2].ravel()for v in tiles]);p05,p95=np.quantile(all_luma,[.05,.95])
out=np.empty((M*2,M*3,4),np.float32);preview=np.empty((M*2,M*3,3),np.float32);stats=[]
for i,(normal,rough,lum) in enumerate(tiles):
 tone=np.clip(.25+(lum-p05)/max(.0001,p95-p05)*.50,.19,.81)
 tile=np.concatenate([normal,rough[...,None],tone[...,None]],axis=-1)
 row,col=divmod(i,3)
 out[row*M:(row+1)*M,col*M:(col+1)*M]=np.pad(tile,[(PAD,PAD),(PAD,PAD),(0,0)],mode='edge')
 # Purely diagnostic channel preview: neutral blue-grey tone not material or scene.
 tint=np.stack([tone*.79,tone*.85,tone*.91],-1)
 preview[row*M:(row+1)*M,col*M:(col+1)*M]=np.pad(tint,[(PAD,PAD),(PAD,PAD),(0,0)],mode='edge')
 stats.append({'tile':i,'row_from_bottom':row,'column':col,'rough_min_mean_max':[float(rough.min()),float(rough.mean()),float(rough.max())],'tone_min_mean_max':[float(tone.min()),float(tone.mean()),float(tone.max())],'normal_rg_min_max':[[float(normal[...,k].min()),float(normal[...,k].max())]for k in range(2)]})
def png(path,a):
 b=np.round(np.clip(a[::-1],0,1)*255).astype(np.uint8);h,w,c=b.shape
 # PNG low-level unpremultiplied bytes with no color profile. DataTexture/NoColorSpace.
 def chunk(t,d):return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
 data=b''.join(b'\0'+row.tobytes() for row in b)
 path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',w,h,8,6 if c==4 else 2,0,0,0))+chunk(b'IDAT',zlib.compress(data,9))+chunk(b'IEND',b''))
p=R/'d2-slate-scan-atlas.png';png(p,out);png(R/'d2-slate-tone-preview.png',preview)
meta={'license':'CC0 https://polyhaven.com/license','asset':'https://polyhaven.com/a/slate_floor','source_original_sha256':{'slate_floor_diff_2k.jpg':hd,'slate_floor_nor_gl_2k.jpg':hn,'slate_floor_rough_2k.jpg':hq},'format':'PNG RGBA8, unpremultiplied, linear/data (NoColorSpace), 768x512; tile 256, gutter16 on each side; content224x224 inclusive pixel 16..239','channels':'RG=raw OpenGL tangent normal XY encoded [0,1], B=raw scanned roughness [0,1], A=derived neutral luminance scaled globally p05..95 to .25..75 (not alpha/opacity), normal sign must flip when UV reflected','p05_p95_linear_luminance':[float(p05),float(p95)],'source_rectangles_bottomleft':RECT,'tiles':stats,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size}
(R/'d2-slate-scan-atlas.json').write_text(json.dumps(meta,indent=2))
print(json.dumps(meta))
