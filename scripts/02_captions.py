# Adapted from video-ad-editor 6.2.1 by Majed Alzaabi (MIT); see references/majed-source/LICENSE.txt.
# -*- coding: utf-8 -*-
"""يبني توقيتات الكابشن على التايم-لاين الجديد.  python3 02_captions.py <workdir>
يقرأ: cut.json · a.json (وِسبر) · fixes.json  ← {"fix":[[كلمات الجملة 0],...], "hot":[كلمات تُظلَّل]}
عدد كلمات كل جملة في fix لازم يساوي عدد كلمات وِسبر لنفس الجملة (عشان التوقيتات تبقى مضبوطة)."""
import json, sys, os
W=os.path.abspath(sys.argv[1])
keep=json.load(open(os.path.join(W,"cut.json")))["keep"]
tr=json.load(open(os.path.join(W,"a.json")))
fx=json.load(open(os.path.join(W,"fixes.json")))
FIX, HOT, FXMAP = fx["fix"], set(fx.get("hot",[])), fx.get("fx",{})
if len(FIX) != len(tr.get("segments", [])):
    sys.exit(f"❌ عدد الجُمل مختلف: وِسبر {len(tr.get('segments',[]))}، fixes.json {len(FIX)}")

def seg_of(t):
    best,bd=0,1e9
    for i,(a,b) in enumerate(keep):
        if a<=t<=b: return i
        d=min(abs(t-a),abs(t-b))
        if d<bd: bd,best=d,i
    return best
def inside(t):
    for i,(a,b) in enumerate(keep):
        if a-0.015<=t<=b+0.015: return i
    return None
off=[];acc=0.0
for a,b in keep: off.append(acc); acc+=b-a
def newt(t,si):
    a,b=keep[si]; return off[si]+(max(a,min(b,t))-a)

cards=[]
questions=[]
for i,seg in enumerate(tr["segments"]):
    ws=seg.get("words",[]); f=FIX[i]
    if not ws:
        continue
    if isinstance(f,str):
        # عند هلوسة وِسبر يمكن كتابة الجملة الصحيحة كنص واحد؛ نوزع كلماتها على مدة الجملة.
        toks=f.split()
        s0,e0=float(ws[0]["start"]),float(ws[-1]["end"])
        total=sum(max(1,len(t)) for t in toks) or 1
        used_len=0; pairs=[]
        for txt in toks:
            a0=s0+(e0-s0)*used_len/total
            used_len+=max(1,len(txt))
            pairs.append((txt,a0,s0+(e0-s0)*used_len/total))
    else:
        if len(ws)!=len(f):
            sys.exit(f"❌ الجملة {i}: وِسبر {len(ws)} كلمة، fixes.json {len(f)} — لازم يتساوون (أو اكتب التصحيح كنص واحد عند الهلوسة)")
        pairs=[(txt,float(w["start"]),float(w["end"])) for w,txt in zip(ws,f) if txt]
    if not pairs:
        continue
    memberships=[]
    for _,start,end in pairs:
        a=inside(start); b=inside(end)
        memberships.append(a if a==b else None)
    used={x for x in memberships if x is not None}
    if None in memberships or len(used)!=1:
        display=f if isinstance(f,str) else " ".join(f)
        questions.append({"segment":i,"text":display,"reason":"الكلام يعبر منطقة محذوفة أو يقع خارج مقطع محفوظ"})
        continue
    si=next(iter(used))
    o=[]
    for txt,start,end in pairs:
        s,e=newt(start,si),newt(end,si)
        if e<=s: e=s+0.12
        item={"t":txt,"s":round(s,3),"e":round(e,3),"hot":txt in HOT or txt in FXMAP}
        if txt in FXMAP: item["fx"]=FXMAP[txt]
        o.append(item)
    a,b=keep[si]
    cs=max(o[0]["s"]-0.10, off[si])
    ce=min(max(x["e"] for x in o)+0.45, off[si]+(b-a))
    cards.append({"s":round(cs,3),"e":round(ce,3),"w":o})
for i in range(len(cards)-1):
    if cards[i]["e"]>cards[i+1]["s"]: cards[i]["e"]=round(cards[i+1]["s"]-0.02,3)
json.dump({"total":round(acc,3),"cards":cards},open(os.path.join(W,"caps.json"),"w"),ensure_ascii=False,indent=1)
json.dump(questions,open(os.path.join(W,"caption-questions.json"),"w"),ensure_ascii=False,indent=1)
if questions:
    print(f"❌ يوجد {len(questions)} كابشن يعبر حدود القص. راجع caption-questions.json وعدّل cut.json أو تقسيم النص.")
    raise SystemExit(3)
print("كروت:",len(cards)," المدة:",round(acc,2))
for c in cards: print(f"{c['s']:6.2f}-{c['e']:6.2f}  "+" ".join(x['t'] for x in c['w']))
