import math
import numpy as np, wave
from pathlib import Path
out=Path(__file__).resolve().parent/'build'
out.mkdir(exist_ok=True)
rate=48000
rng=np.random.default_rng(31)
t=np.arange(6*rate)/rate
a=np.zeros_like(t)
def wavelet(t0,length,start,end,level,noise=0):
 mask=(t>=t0)&(t<t0+length);x=(t[mask]-t0)/length
 amp=np.sin(x*math.pi)**2
 phase=2*math.pi*length*(start*x+(end-start)*x*x*.5)
 if noise:
  v=rng.standard_normal(len(x));v=np.convolve(v,np.hanning(noise)/noise,'same')
  y=v*4
 else:y=np.sin(phase)+.22*np.sin(2.01*phase)
 a[mask]+=amp*y*level
for t0 in [0,1.61,3.24]:
 wavelet(t0,.47,60,50,.37,64);wavelet(t0+.04,.28,0,0,.085,10);wavelet(t0,.58,124,37,.12)
for t0 in [.64,2.59,4.45,5.65]:
 wavelet(t0,.073,980,300,.075);wavelet(t0+.073,.09,480,1650,.055)
for t0 in [1.05,2.17,4.12,4.84,5.34]:
 wavelet(t0,.155,250,120,.075);wavelet(t0,.094,50,0,.07,21)
wavelet(3.82,.27,420,1340,.063);wavelet(4.97,.31,610,180,.055)
a=a+.19*np.roll(a,4200)+.08*np.roll(a,6900)
with wave.open(str(out/'fx.wav'),'wb') as f:
 f.setparams((1,2,rate,0,'NONE',''));f.writeframes(np.int16(a*26000).tobytes())
