#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""شدّ السكتات (ريل الموشن من الصوت) — بعد a04_caps.py وقبل بناء المشاهد.
python3 a21_tighten.py <work> [--over 0.24] [--gap 0.15] [--speed 1.0] [--db -25] [--dry] [--undo]

a04 يقصّ السكتات بين المقاطع فقط، فتبقى داخل الجملة وقفات نفَس وتفكير (0.4–1 ث) يلاحظها المشاهد.
هذه الأداة تقيس السكوت من موجة الصوت نفسها (لا من توقيت التفريغ، فنهايات الكلمات فيه ممدودة)،
وكل سكتة أطول من --over تصير --gap، ثم تزحف الكابشن معها. وتسريع اختياري للصوت كله بلا تغيير الطبقة.

- يعدّل cut.json (keep على الصوت الأصلي + speed) وcaps.json (الأوقات الجديدة)، والأصل في *.orig.json أول مرة.
- --speed 1.05–1.10 يسرّع الكلام (atempo يحفظ الطبقة)، وa09_mix.py يطبقه تلقائياً من cut.json.
- --db حد السكوت نسبةً لأعلى الكلام (الافتراضي -25 تحت مستوى 95٪): صوت فيه ضجيج غرفة؟ جرّب -22.
- --undo يرجّع الأصل.
بعده: كمّل كالمعتاد (body.js ← a05 ← a06 …). إن بنيت المشاهد قبله فأعد حساب أوقاتها من caps.json الجديد.
"""
import sys, os, json, shutil, subprocess
import numpy as np

W = sys.argv[1]; J = lambda f: os.path.join(W, f)
arg = lambda k, d: float(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
OVER, GAP, SPEED, DB = arg('--over', 0.24), arg('--gap', 0.15), arg('--speed', 1.0), arg('--db', -25.0)
DRY = '--dry' in sys.argv; SR = 48000; HOP = SR // 100

if '--undo' in sys.argv:
    for f in ('cut', 'caps'):
        if os.path.exists(J(f + '.orig.json')): shutil.copy(J(f + '.orig.json'), J(f + '.json'))
    sys.exit(print('↩ رجع cut.json وcaps.json للأصل') or 0)

# نبدأ دائماً من مخرج a04 الأصلي، فتشغيل الأداة مرتين لا يشدّ مرتين
cutf = J('cut.orig.json') if os.path.exists(J('cut.orig.json')) else J('cut.json')
capf = J('caps.orig.json') if os.path.exists(J('caps.orig.json')) else J('caps.json')
keep = json.load(open(cutf))['keep']; caps = json.load(open(capf, encoding='utf-8'))
src = J('a48_se.wav') if os.path.exists(J('a48_se.wav')) else J('a48.wav')
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                 capture_output=True, check=True).stdout, np.float32)

# الطاقة كل 10 م.ث على خط a04 المقصوص نفسه (فتُحسب الوقفة عند وصلة مقطعين أيضاً)، والحد نسبي لمستوى الكلام
n = len(x) // HOP; e = 20 * np.log10(np.sqrt((x[:n * HOP].reshape(n, HOP) ** 2).mean(1)) + 1e-9)
thr = np.percentile(e, 95) + DB
q = np.concatenate([e[int(round(a * 100)):int(round(b * 100))] < thr for a, b in keep])
body0 = caps.get('bodyEnd', sum(b - a for a, b in keep)); end = min(body0, len(q) / 100)

# كل سكتة أطول من OVER تصير GAP (نصفها قبل ونصفها بعد) — داخل الكلام فقط، لا في أوله ولا آخره
cutout, i = [], 1
while i < len(q):
    if q[i]:
        j = i
        while j < len(q) and q[j]: j += 1
        s, t = i / 100, j / 100
        if t - s > OVER and s > 0.05 and t < end - 0.05: cutout.append((s + GAP / 2, t - GAP / 2))
        i = j
    else: i += 1
removed = sum(b - a for a, b in cutout); nshr = len(cutout)
K, cur = [], 0.0                                         # ما يبقى على خط a04
for a, b in cutout: K.append((cur, a)); cur = b
K.append((cur, body0))

def raw_spans(c0, c1):                                    # مقطع على خط a04 ← مقاطع على الصوت الأصلي
    out, acc = [], 0.0
    for a, b in keep:
        L = b - a; lo, hi = max(c0, acc), min(c1, acc + L)
        if hi - lo > 1e-3: out.append([round(a + lo - acc, 3), round(a + hi - acc, 3)])
        acc += L
    return out
new = [r for c0, c1 in K for r in raw_spans(c0, c1)]

def mp(tc):                                               # خط a04 ← الخط المشدود ← بعد التسريع
    return round(sum(max(0.0, min(tc, b) - a) for a, b in K) / SPEED, 3)

tail = caps['total'] - body0
for k in caps['cards']:
    k['s'], k['e'] = mp(k['s']), mp(k['e'])
    for w in k['w']: w['s'], w['e'] = mp(w['s']), mp(w['e'])
body = round(sum(b - a for a, b in K) / SPEED, 3)
caps.update(bodyEnd=body, total=round(body + tail, 3), keep=new)

print(f'سكتات قُصّت: {nshr} · حُذف {removed:.2f} ث · السرعة ×{SPEED:g} · المدة {body0 + tail:.2f} ← {caps["total"]:.2f} ث')
if DRY: sys.exit(print('(--dry: لم يتغيّر شيء)') or 0)
for f in ('cut', 'caps'):
    if not os.path.exists(J(f + '.orig.json')): shutil.copy(J(f + '.json'), J(f + '.orig.json'))
json.dump({'keep': new, 'speed': SPEED}, open(J('cut.json'), 'w'))
json.dump(caps, open(J('caps.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('✓ cut.json وcaps.json (الأصل في *.orig.json · --undo يرجعه)')
