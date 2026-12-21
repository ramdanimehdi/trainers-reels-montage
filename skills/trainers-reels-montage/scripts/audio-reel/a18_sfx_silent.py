# -*- coding: utf-8 -*-
"""الخطوة 18 (ريل بلا صوت): مؤثرات ريل بلا صوت ولا موسيقى: يقرأ sfx.json (من a07) ويولّد sfx.wav ثم final.wav (13 ث، ستيريو 48k) بلا معايرة إلى -14 LUFS
(الموسيقى تُضاف داخل إنستغرام). ذروة المؤثرات ≈ -6 dBFS. نفس دوال a08_sfx.py، مع ding أخفض نغمةً وأنعم.
python3 a18_sfx_silent.py <work> <total>"""
import sys, json, os, numpy as np, wave
W = sys.argv[1]; TOT = float(sys.argv[2]); SR = 48000
rng = np.random.default_rng(7); N = int(TOT*SR)+SR; out = np.zeros(N, np.float32)
def db(x): return 10**(x/20)
def env(n,a,d):
    e=np.ones(n); na=max(1,int(a*SR)); e[:na]=np.linspace(0,1,na); e*=np.exp(-np.arange(n)/(d*SR)); return e
def bp(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X[(f<lo)|(f>hi)]=0; return np.fft.irfft(X,len(x))
def pop():
    n=int(0.09*SR); t=np.arange(n)/SR; f=950*np.exp(-t*18)+520
    return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.002,0.022)*db(-14)
def tick():
    n=int(0.05*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*2200*t)*env(n,0.001,0.010)*db(-22)
def whoosh():
    n=int(0.5*SR); x=rng.standard_normal(n); t=np.linspace(0,1,n); y=np.zeros(n); seg=1200
    for i in range(0,n,seg):
        c=400+3800*np.sin(np.pi*t[min(i+seg//2,n-1)])**2; y[i:i+seg]=bp(x[i:i+seg],c*0.5,c*1.4)
    return y*np.sin(np.pi*t)**2*db(-27)
def ding():   # E5 (659 Hz) وتوافقيتان، ذيل طويل ناعم
    n=int(1.4*SR); t=np.arange(n)/SR
    return (np.sin(2*np.pi*659.3*t)+0.4*np.sin(2*np.pi*1318.5*t)+0.15*np.sin(2*np.pi*1977.8*t))*env(n,0.004,0.45)*db(-16)
LIB={'pop':pop,'tick':tick,'whoosh':whoosh,'ding':ding}
for e in json.load(open(os.path.join(W,'sfx.json'))):
    s=LIB[e['ty']](); i=int(e['t']*SR); j=min(N,i+len(s))
    if i<N: out[i:j]+=s[:j-i]
out=out[:int(TOT*SR)]; pk=float(np.abs(out).max()); out*= db(-6.0)/pk      # ذروة -6 dBFS
st=np.stack([out,out],1)
w=wave.open(os.path.join(W,'final.wav'),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
print('✓ final.wav %.1f ث · ذروة \u200e-6 dBFS · %d مؤثراً' % (TOT, len(json.load(open(os.path.join(W,'sfx.json'))))))
