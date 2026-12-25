"""Original periodic mineral tones and wet microdetail, no scan or external image.
Run with Python+numpy+Pillow. Input prior approved atlas only; replace slate quadrant.
Outputs original slate quadrant atlas and optional packed detail PNG (linear channels).
"""
import numpy as np
from PIL import Image
from pathlib import Path
import sys
root=Path(__file__).resolve().parent.parent; dest=root/'public/environment'
src=Path(sys.argv[1]);N=512; rng=np.random.default_rng(10931)
y,x=np.mgrid[0:N,0:N];u=x/N;v=y/N
def noise(n,m):
 a=rng.random((m,n));fx=u*n;fy=v*m;ix=fx.astype(int);iy=fy.astype(int);tx=fx-ix;ty=fy-iy
 tx=tx*tx*(3-2*tx);ty=ty*ty*(3-2*ty)
 return (1-ty)*((1-tx)*a[iy%m,ix%n]+tx*a[iy%m,(ix+1)%n])+ty*((1-tx)*a[(iy+1)%m,ix%n]+tx*a[(iy+1)%m,(ix+1)%n])
macro=noise(4,5);cloud=noise(9,8);mid=noise(21,17);grain=noise(61,53);micro=rng.random((N,N))
# Deformed mineral layering, irregular fine veins not square tile lines.
warp=noise(6,5);band=np.sin(2*np.pi*(u*3+v*2+warp*.53+cloud*.22))
fissure=np.exp(-np.abs(band)*20)*(.17+.83*noise(13,15))**2
cleft=np.exp(-np.abs(np.sin(2*np.pi*(u*7-v*5+mid*.37)))*39)*(.15+.85*noise(22,21))**3
pore=np.maximum(0,(micro-.985)/.015)*.24
wet=1-noise(6,7)*.75-cloud*.25
mineral=.43*macro+.29*cloud+.16*mid+.08*grain+.04*micro
tone=(mineral-.5)*46+fissure*11-cleft*5+pore*23
# Color intentionally neutral/cool compared to previous red-brown slate. Do not bake warm lighting.
rgb=np.stack([76+tone,83+tone*.96,89+tone*.92],axis=-1)
rgb=np.clip(rgb,43,139).astype('uint8')
tile=Image.fromarray(rgb,'RGB')
# Dedicated seamless atlas-slot override: original full atlas remains unchanged.
tile.save(dest/'golden-slate-albedo.webp',lossless=True,method=6)
tone_data=np.clip(.52+(mineral-.5)*1.05+fissure*.10-cleft*.065+pore*.16,0,1)
height=np.clip(.49+(mid-.5)*.32+(grain-.5)*.26+(micro-.5)*.085+fissure*.12-cleft*.07-pore*.07,0,1)
rough=np.clip(.16+wet*.44+grain*.11+cleft*.09,0,1)
Image.fromarray(np.round(np.stack([tone_data,height,rough],axis=-1)*255).astype('uint8'),'RGB').save(dest/'golden-slate-detail.png',optimize=True)
tile.save('/tmp/golden-slate-swatch.png')
print('slate mean',rgb.mean((0,1)),'std',rgb.std((0,1)))
