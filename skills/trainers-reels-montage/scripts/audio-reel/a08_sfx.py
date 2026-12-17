# -*- coding: utf-8 -*-
"""الخطوة 8: المؤثرات — python3 a08_sfx.py <work> <total>  ← sfx.json [{t,ty}] → sfx.wav
   ty مولَّد رياضياً (بلا ملفات ولا تراخيص): pop tap tick thud whoosh coin ding scribble
   ty = "lib:<نوع>" صوت حقيقي من البنك (2.18، الفكرة من بلاجن ماجد 6.13): tick hit impact air swish paper pop ding clink
     — بنك CC0 مدمج (motion/engine/sfx/bank.npz، المصادر في SOURCES.txt) + مكتبتك على الجهاز إن وُجدت:
       TRAINERS_SFX_LIB=<مجلد> فيه ملفات wav يبدأ اسمها بالنوع (whoosh_03.wav · hit-big.wav …)
     — **لا يتكرر صوت في الريل** حتى تنفد أصوات نوعه، والذروة تقع على الثانية t بالضبط.
     — اختياري: {"t":3.2,"ty":"lib:hit","g":0.3,"dur":0.4,"name":"hit_4"} (القوة · المدة بعد الذروة · جزء من الاسم)"""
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
# ── البنك: لا تكرار ──
ALIAS={'whoosh':'swish','punch':'hit','boom':'impact','click':'tick','slap':'hit','bell':'ding'}
_BANK=None; _USED={}
def bank():
    global _BANK
    if _BANK is not None: return _BANK
    _BANK={}
    try:
        z=np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','motion','engine','sfx','bank.npz'))
        for k in z.files:
            if k!='_index': _BANK.setdefault(k.rsplit('_',1)[0],[]).append((k,z[k].astype(np.float64)/32768.0))
    except Exception as e: print('⚠️ تعذّرت قراءة البنك المدمج:',e)
    root=os.environ.get('TRAINERS_SFX_LIB','')
    if root and os.path.isdir(root):
        for f in sorted(os.listdir(root)):
            if not f.lower().endswith('.wav'): continue
            try:
                w=wave.open(os.path.join(root,f)); y=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,w.getnchannels()).mean(1)/32768.0; fr=w.getframerate(); w.close()
                if fr!=SR: y=np.interp(np.arange(0,len(y)-1,fr/SR),np.arange(len(y)),y)
                cat=f.lower().replace('-','_').split('_')[0].split('.')[0]; _BANK.setdefault(ALIAS.get(cat,cat),[]).append((f,y))
            except Exception as e: print('⚠️ تخطّيت',f,'—',e)
    return _BANK
def libpick(cat,name=None,dur=None):
    v=bank().get(ALIAS.get(cat,cat)) or []
    if not v: return None,0
    u=_USED.setdefault(cat,{})
    if name: c=[i for i,(n,_) in enumerate(v) if name in n] or list(range(len(v)))
    else: m=min(u.get(i,0) for i in range(len(v))); c=[i for i in range(len(v)) if u.get(i,0)==m]
    i=c[rng.integers(len(c))]; u[i]=u.get(i,0)+1; n,y=v[i]
    anc=int(np.argmax(np.abs(y)))
    if dur and len(y)>anc+int(dur*SR):
        m=anc+int(dur*SR); f=min(m,int(0.25*SR)); y=y[:m].copy(); y[-f:]*=np.linspace(1,0,f)
    return y/(np.max(np.abs(y))+1e-9)*0.8, anc
ev=json.load(open(os.path.join(W,'sfx.json'))); NL={}
for e in ev:
    if e['ty'].startswith('lib:'):
        s,anc=libpick(e['ty'][4:],e.get('name'),e.get('dur'))
        if s is None: print('⚠ نوع غير موجود في البنك:',e['ty']); continue
        s=s*(e.get('g',0.3)); i=max(0,int(e['t']*SR)-anc); j=min(N,i+len(s))
        if i<N: out[i:j]+=s[:j-i]
        NL[e['ty']]=NL.get(e['ty'],0)+1; continue
    if e['ty'] not in LIB: print('⚠ مؤثر غير معروف:',e['ty']); continue
    s=LIB[e['ty']](); i=int(e['t']*SR); j=min(N,i+len(s))
    if i<N: out[i:j]+=s[:j-i]
out=np.clip(out[:int(TOT*SR)],-1,1); st=np.stack([out,out],1)
w=wave.open(os.path.join(W,'sfx.wav'),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
print('events',len(ev))
for k,n in NL.items():
    tot=len(bank().get(ALIAS.get(k[4:],k[4:]),[]))
    if n>tot: print(f'ℹ️ {k}: {n} مرة و{tot} صوتاً فقط في البنك — تكرر بعضها (أضف أصواتاً في TRAINERS_SFX_LIB)')
