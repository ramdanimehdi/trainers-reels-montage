# -*- coding: utf-8 -*-
"""رفع وجه المتحدث في ستايل «وجه + شاشات موشن» (ad2) حتى يقع الكابشن على الصدر لا على الفم.
فريمات vfr/%05d.jpg ← lfr/%05d.webp (بشفافية): الفريم مرفوعاً DY بكسل، وأسفله يتلاشى إلى خلفية الهوية
(تحت الفريم يرسم القالب الخلفية الداكنة وتوهجاً دافئاً). وتصحيح لون خفيف (تباين ودفء وتشبّع) إلا مع --no-grade.

  python3 ad2_lift.py <work> [--dy -330] [--fade 1380 1590] [--cut] [--no-grade] [--from N --to M]
  ثم:  node ad2_render.js <work> all --vfr <work>/lfr   (والغلاف: STYLE.cover.src = صورة من الفريم نفسه)

الوضعان:
  الافتراضي: الخلفية الأصلية كما صُوّرت (مكتب، سيارة…) مرفوعة. الأأمن، ويفضّله أغلب المدربين.
  --cut     : المتحدث مقصوصاً فوق خلفية الهوية. يحتاج <work>/mask/%05d.png (أبيض = الشخص):
              ماك:  swiftc -O scripts/personmask.swift -o personmask && ./personmask <work>/vfr <work>/mask accurate
              غيره: scripts/bodytrack.py (ثم فكّ mask.mp4 إلى mask/%05d.png).
              افحص فريماً قبل الكل: أي جزء من الخلفية ملتصق بالرأس (مسند مقعد، رف) يبقى حافة داكنة. إن ظهر فارجع للوضع الافتراضي.
القاعدة: لا قص ولا تغيير خلفية إلا بطلب المدرب وبعد معاينة."""
import sys, os, json
import numpy as np
from PIL import Image
from multiprocessing import Pool

def arg(n, d, k=1):
    a = sys.argv
    if n not in a: return d
    i = a.index(n)
    return [type(d[j] if isinstance(d, list) else d)(a[i + 1 + j]) for j in range(k)] if k > 1 else type(d)(a[i + 1])

W = os.path.abspath(sys.argv[1])
DY = arg('--dy', -330); F0, F1 = arg('--fade', [1380, 1590], 2); CUT = '--cut' in sys.argv; GRADE = '--no-grade' not in sys.argv
OUT = os.path.join(W, 'lfr')
yy = np.arange(1920, dtype=np.float32)[:, None]
fade = np.clip((F1 - yy) / max(1, F1 - F0), 0, 1); fade = fade * fade * (3 - 2 * fade)

def one(n):
    k = '%05d' % n
    im = Image.open(os.path.join(W, 'vfr', k + '.jpg')).convert('RGB')
    if im.size != (1080, 1920): im = im.resize((1080, 1920), Image.LANCZOS)
    rgb = np.asarray(im).astype(np.float32) / 255
    if CUT:
        m = Image.open(os.path.join(W, 'mask', k + '.png')).convert('L')
        if m.size != (1080, 1920): m = m.resize((1080, 1920), Image.BILINEAR)
        m = np.asarray(m).astype(np.float32) / 255
    else:
        m = np.ones((1920, 1080), np.float32)
    if GRADE:
        rgb = (rgb - 0.5) * 1.06 + 0.52
        rgb[..., 0] *= 1.03; rgb[..., 2] *= 0.97
        g = rgb.mean(2, keepdims=True); rgb = np.clip(g + (rgb - g) * 1.06, 0, 1)
    out = np.zeros((1920, 1080, 4), np.float32)
    if DY <= 0:
        out[:1920 + DY, :, :3] = rgb[-DY:]; out[:1920 + DY, :, 3] = m[-DY:]
    else:
        out[DY:, :, :3] = rgb[:1920 - DY]; out[DY:, :, 3] = m[:1920 - DY]
    out[..., 3] *= fade[:, 0][:, None]
    Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA').save(os.path.join(OUT, k + '.webp'), quality=88, method=4)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    N = len([f for f in os.listdir(os.path.join(W, 'vfr')) if f.endswith('.jpg')])
    if CUT and not os.path.isdir(os.path.join(W, 'mask')): sys.exit('⚠ --cut يحتاج <work>/mask/%05d.png (انظر أعلى الملف)')
    a, b = arg('--from', 1), arg('--to', N)
    with Pool(max(2, (os.cpu_count() or 4) - 1)) as p: p.map(one, range(a, b + 1), chunksize=16)
    print('✓ lfr/ %d فريماً · رفع %d بكسل · %s' % (b - a + 1, -DY, 'مقصوص فوق خلفية الهوية' if CUT else 'بخلفيته الأصلية'))
