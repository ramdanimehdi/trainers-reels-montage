#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""الخطوة 4: القص + الكابشن بتوقيت الكلمة (من segs.json الذي تكتبه بعد مراجعة التفريغ).
python3 a04_caps.py <work>
segs.json:
{
  "segs": [[1.29, 4.68, "قبل ما تضيع شهرين ولا ثلاثة / في تسجيل دورة تدريبية أونلاين..."], …],
  "hot":  ["شهرين", "ثلاثة", …],          ← كلمات تُبرز بشريحة برتقالية (2 كحد أقصى في البطاقة)
  "spans": [[1.15, 48.40]],               ← اختياري: المقاطع المحتفظ بها (احذف الإعادات بتقسيم الأصل إلى مقاطع)
  "tail": 2.4,                            ← ثوانٍ بعد آخر كلمة لكرت النهاية
  "gap_max": 0.40, "gap_to": 0.26         ← كل سكتة أطول من gap_max تُختصر إلى gap_to تقريباً
}
- النص = ما نطقه المتحدث فعلاً (بلهجته)، و« / » تقسّم المقطع إلى بطاقات كابشن (3–6 كلمات).
- حدود الكلمات تُوزَّع بطولها ثم تُلصق بأقرب انخفاض في الطاقة (db.npy).
يكتب cut.json {keep} و caps.json {cards,total,bodyEnd,keep} بتوقيت الخط المقصوص.
"""
import sys, os, json
import numpy as np

W = sys.argv[1]
cfg = json.load(open(os.path.join(W, 'segs.json'), encoding='utf-8'))
SEGS = [tuple(s) for s in cfg['segs']]; HOT = set(cfg.get('hot', []))
TAIL = cfg.get('tail', 2.4); GMAX = cfg.get('gap_max', 0.40); GTO = cfg.get('gap_to', 0.26)
db = np.load(os.path.join(W, 'db.npy'))
spans = cfg.get('spans') or [[max(0, SEGS[0][0] - 0.14), SEGS[-1][1] + 0.26]]

def dips(a, b, thr=-36, minl=3):
    i0, i1 = int(a * 100), int(b * 100); s = db[i0:i1] < thr; out = []; i = 0
    while i < len(s):
        if s[i]:
            j = i
            while j < len(s) and s[j]: j += 1
            if j - i >= minl: out.append((i0 + i + j) / 200)
            i = j
        else: i += 1
    return out

def align(a, b, words):
    wt = [len(w.replace('ـ', '')) + 1.2 for w in words]; tot = sum(wt); t = a; bnd = []
    for k in wt[:-1]: t += (b - a) * k / tot; bnd.append(t)
    D = dips(a + 0.05, b - 0.05); prev = a
    for i, x in enumerate(bnd):
        c = [d for d in D if abs(d - x) <= 0.22 and d > prev + 0.12]
        if c: bnd[i] = min(c, key=lambda d: abs(d - x))
        bnd[i] = max(bnd[i], prev + 0.10); prev = bnd[i]
    e = [a] + bnd + [b]
    return [(words[i], e[i], e[i + 1]) for i in range(len(words))]

keep = []
pad = (GTO - 0.02) / 2
for a0, b0 in spans:
    segs = [s for s in SEGS if a0 <= s[0] < b0]
    s0 = a0
    for k in range(len(segs) - 1):
        e, s = segs[k][1], segs[k + 1][0]
        if s - e > GMAX: keep.append([round(s0, 3), round(e + pad + 0.02, 3)]); s0 = s - pad
    keep.append([round(s0, 3), round(b0, 3)])
json.dump({'keep': keep}, open(os.path.join(W, 'cut.json'), 'w'))

def M(t):
    off = 0
    for a, b in keep:
        if a - 0.01 <= t <= b + 0.01: return round(off + min(max(t, a), b) - a, 3)
        off += b - a
    raise ValueError('الكلمة عند %.2f خارج المقاطع المحتفظ بها' % t)

cards = []
for si, (a, b, txt) in enumerate(SEGS):
    groups = [g.split() for g in txt.split(' / ')]
    ws = [w for g in groups for w in g]
    al = align(a, b, ws); p = 0
    for g in groups:
        part = al[p:p + len(g)]; p += len(g)
        arr = [{'t': w, 's': M(s), 'e': M(e), 'hot': w in HOT} for w, s, e in part]
        n = 0
        for x in arr:
            if x['hot']:
                n += 1
                if n > 2: x['hot'] = False
        cards.append({'s': arr[0]['s'], 'e': arr[-1]['e'], 'w': arr, 'seg': si + 1})
BODY = round(sum(b - a for a, b in keep), 3)
json.dump({'cards': cards, 'total': round(BODY + TAIL, 3), 'bodyEnd': BODY, 'keep': keep}, open(os.path.join(W, 'caps.json'), 'w'), ensure_ascii=False)
print('keep', keep); print('المدة بعد القص %.2f ث · الإجمالي %.2f · %d بطاقة' % (BODY, BODY + TAIL, len(cards)))
for c in cards: print('%6.2f-%6.2f [%d] %s' % (c['s'], c['e'], c['seg'], ' '.join(('*' if w['hot'] else '') + w['t'] for w in c['w'])))
