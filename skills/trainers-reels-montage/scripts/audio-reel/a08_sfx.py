# -*- coding: utf-8 -*-
"""الخطوة 8: مؤثّرات مولَّدة رياضياً (بلا مكتبة أصوات ولا تراخيص) — python3 a08_sfx.py <work> <total>  ← sfx.json [{t,ty}] → sfx.wav"""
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
    return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.002,0.022)*db(-16)
def tap():
    n=int(0.06*SR); t=np.arange(n)/SR
    return (np.sin(2*np.pi*1400*t)*0.6+bp(rng.standard_normal(n),1500,6000)*0.5)*env(n,0.001,0.012)*db(-18)
def tick():
    n=int(0.05*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*2200*t)*env(n,0.001,0.010)*db(-20)
def thud():
    n=int(0.28*SR); t=np.arange(n)/SR
    s=np.sin(2*np.pi*(110*np.exp(-t*6)+55)*t)*env(n,0.003,0.09)+bp(rng.standard_normal(n),200,2500)*env(n,0.001,0.02)*0.4
    return s*db(-12)
def whoosh():
    n=int(0.5*SR); x=rng.standard_normal(n); t=np.linspace(0,1,n); y=np.zeros(n); seg=1200
    for i in range(0,n,seg):
        c=400+3800*np.sin(np.pi*t[min(i+seg//2,n-1)])**2; y[i:i+seg]=bp(x[i:i+seg],c*0.5,c*1.4)
    return y*np.sin(np.pi*t)**2*db(-24)
def coin():
    n=int(0.45*SR); t=np.arange(n)/SR
    return (np.sin(2*np.pi*1568*t)+0.6*np.sin(2*np.pi*2093*t)*(t>0.07))*env(n,0.002,0.12)*db(-21)
def ding():
    n=int(1.1*SR); t=np.arange(n)/SR
    return (np.sin(2*np.pi*1318.5*t)+0.5*np.sin(2*np.pi*1975.5*t)+0.25*np.sin(2*np.pi*2637*t))*env(n,0.003,0.35)*db(-22)
def scribble():
    # قلم سبورة على سطح لامع: ضجيج مرشَّح بنبضات خشنة صغيرة، خافت تحت الصوت
    n=int(0.38*SR); t=np.arange(n)/SR; x=rng.standard_normal(n)
    y=bp(x,2000,7000)*0.7+bp(x,500,1500)*0.5
    grain=1+0.6*np.sign(np.sin(2*np.pi*(38+9*np.sin(2*np.pi*3*t))*t))
    return y*grain*np.sin(np.pi*np.linspace(0,1,n))**0.6*db(-33)
LIB={'pop':pop,'tap':tap,'tick':tick,'thud':thud,'whoosh':whoosh,'coin':coin,'ding':ding,'scribble':scribble}
ev=json.load(open(os.path.join(W,'sfx.json')))
for e in ev:
    if e['ty'] not in LIB: print('⚠ مؤثر غير معروف:',e['ty']); continue
    s=LIB[e['ty']](); i=int(e['t']*SR); j=min(N,i+len(s))
    if i<N: out[i:j]+=s[:j-i]
out=np.clip(out[:int(TOT*SR)],-1,1); st=np.stack([out,out],1)
w=wave.open(os.path.join(W,'sfx.wav'),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
print('events',len(ev))
