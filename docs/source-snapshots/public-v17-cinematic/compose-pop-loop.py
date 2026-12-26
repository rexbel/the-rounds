"""Original, deterministic upbeat video-game menu loop for The Rounds.
All sounds synthesized; no samples, borrowed melodies, or external music.
"""
from pathlib import Path
import numpy as np
from scipy.io.wavfile import write
from scipy.signal import lfilter
SR=44100; BPM=116; BEAT=60/BPM; BAR=4*BEAT; BARS=16
N=round(BARS*BAR*SR)
rng=np.random.default_rng(421926)
mix=np.zeros(N,np.float64); OUT=Path(__file__).parent
# Original voicings alternate bright major-sixth, minor-seventh and suspended colors.
harmony=[
 (38,[62,66,69,71]),(40,[64,66,69,73]),
 (43,[62,67,69,71]),(47,[62,66,69,71]),
 (40,[64,68,71,73]),(43,[62,66,67,71]),
 (45,[61,64,69,71]),(38,[62,66,69,71])
]
# Sparse original melodic cells in beat offsets; vary answers rather than repeat a hook.
motifs=[
 [(0.5,78),(1.5,76),(2.75,73),(3.5,74)],
 [(0.75,76),(2,73),(2.5,78)],
 [(0.5,79),(1.75,76),(3,74)],
 [(0.25,71),(1.5,74),(2.75,76),(3.5,73)],
 [(0.75,76),(2,80),(3.25,78)],
 [(0.5,74),(1.75,71),(2.5,78)],
 [(0.5,76),(1.5,73),(3,71)],
 [(0.75,74),(1.75,78),(3,76),(3.5,73)]
]
def hz(n):return 440*2**((n-69)/12)
def add(x,when,gain):
 i=round(when*SR); ix=(np.arange(len(x))+i)%N
 np.add.at(mix,ix,gain*x)
def pluck(n,d=.32,decay=8.5,color=1):
 t=np.arange(round(d*SR))/SR; f=hz(n)
 # rounded digital keys: only a few partials, soft attack, no sharp alarm character
 s=np.sin(2*np.pi*f*t)+.24*color*np.sin(4*np.pi*f*t)+.105*color*np.sin(6*np.pi*f*t)+.035*np.sin(8*np.pi*f*t)
 env=np.minimum(t/.009,1)**1.5*np.exp(-decay*t)*np.clip((d-t)/.045,0,1)
 return s*env
def bass(n,d=.28):
 t=np.arange(round(d*SR))/SR;f=hz(n)
 return (.93*np.sin(2*np.pi*f*t)+.19*np.sin(4*np.pi*f*t))*np.minimum(t/.012,1)*np.exp(-3.5*t)*np.clip((d-t)/.05,0,1)
def kick():
 t=np.arange(round(.18*SR))/SR; phase=2*np.pi*(57*t+49*.023*(1-np.exp(-t/.023)))
 return np.sin(phase)*np.minimum(t/.004,1)*np.exp(-22*t)*np.clip((.18-t)/.025,0,1)
def hat():
 t=np.arange(round(.08*SR))/SR; n=rng.normal(0,1,len(t)); n=np.diff(np.r_[n[0],n])
 return n*np.minimum(t/.003,1)*np.exp(-53*t)*np.clip((.08-t)/.01,0,1)*.27
def clap():
 t=np.arange(round(.14*SR))/SR;n=rng.normal(0,1,len(t)); n=lfilter([1,-.6],[1],n)
 env=(np.exp(-((t-.012)/.009)**2)+.6*np.exp(-((t-.032)/.013)**2)+.2*np.exp(-((t-.060)/.027)**2))
 return n*env*.28
for b in range(BARS):
 root,chord=harmony[b//2]; base=b*BAR
 for k,beat in enumerate([0,.75,1.5,2.0,2.75,3.5]):
  nn=root if k in [0,2,3,5] else root+7
  add(bass(nn),base+beat*BEAT,.13*(.86 if k%2 else 1))
 for k,beat in enumerate([.5,1.5,2.5,3.5]):
  for j,n in enumerate(chord):
   add(pluck(n+12 if j==3 else n,.30,9.3,.72),base+beat*BEAT+j*.003,.026*(.86 if k%2 else 1))
 for k,beat in enumerate([0,2] if b%4!=3 else [0,1.75,2.5]):
  add(kick(),base+beat*BEAT,.16)
 for beat in [1,3]:add(clap(),base+beat*BEAT,.048)
 for k in range(8):
  add(hat(),base+(k*.5+.022*(k%2))*BEAT,.040*(.55 if k%2==0 else 1))
 # Alternate melodic statement and short answer.
 cell=motifs[b//2]
 if b%2==0:
  for a,n in cell:add(pluck(n,.43,6.7,.92),base+a*BEAT,.060)
 else:
  for a,n in cell[1:3]:add(pluck(n-2 if b%4==3 else n,.37,7.5,.75),base+(a*.82+.35)*BEAT,.040)
# circular soft echoes preserve phrase tail across loop boundary
dry=mix.copy()
for seconds,gain in [(.12,.065),(.25,.038),(.41,.024)]:mix+=np.roll(dry,round(seconds*SR))*gain
# Tiny edge fade avoids discontinuity from encoder delay.
edge=round(.012*SR);mix[:edge]*=np.linspace(0,1,edge);mix[-edge:]*=np.linspace(1,0,edge)
mix=np.tanh(mix*1.2);mix*=.54/max(1e-9,np.max(np.abs(mix)))
write(OUT/'campus-call-loop-source.wav',SR,(mix*32767).astype(np.int16))
print('Original tempo',BPM,'bars',BARS,'duration',N/SR,'samples',N)
