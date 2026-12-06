#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""بناء compose.html لستايل «الإعلان: وجه + شاشات موشن» (templates/motion-body.ad2.js).
python3 ad2_build.py <work>
1. يشغّل a05_build.py (يضمّن الخط والمحرك وbody.js).
2. يضمّن الصور الثابتة المذكورة في body.js (مسار نسبي داخل <work>، مثل 'img/screen1.jpg') داخل compose.html كـdata URI،
   حتى تظهر لقطات الشاشة في المحرر أيضاً. الصور الكبيرة تُصغَّر عند التضمين فقط (الأصل لا يُمسّ) إن توفّرت Pillow.
   ممنوع أي رابط شبكة (http) أو مسار خارج مجلد العمل.
يلزم أن يكون theme.json و body.js و caps.json في <work> كما في بقية ريلات الموشن."""
import sys, os, re, base64, subprocess, io
W = os.path.abspath(sys.argv[1]); HERE = os.path.dirname(os.path.abspath(__file__))
subprocess.run([sys.executable, os.path.join(HERE, 'a05_build.py'), W], check=True)
P = os.path.join(W, 'compose.html'); s = open(P, encoding='utf-8').read()
EXT = {'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'png': 'image/png', 'webp': 'image/webp'}
pat = re.compile(r"""(['"])([^'"\n]+\.(?:jpe?g|png|webp))\1""", re.I)
done = {}
def pack(rel):
    full = os.path.abspath(os.path.join(W, rel))
    if not full.startswith(W + os.sep) or not os.path.isfile(full): return None
    raw = open(full, 'rb').read(); ext = rel.rsplit('.', 1)[1].lower(); mime = EXT[ext]
    if len(raw) > 600 * 1024:
        try:
            from PIL import Image
            im = Image.open(io.BytesIO(raw)); im.thumbnail((1600, 1600))
            b = io.BytesIO()
            if ext == 'png' and im.mode in ('RGBA', 'LA', 'P'): im.save(b, 'PNG', optimize=True); mime = 'image/png'
            else: im.convert('RGB').save(b, 'JPEG', quality=86); mime = 'image/jpeg'
            if len(b.getvalue()) < len(raw): raw = b.getvalue()
        except Exception: pass
    return 'data:%s;base64,%s' % (mime, base64.b64encode(raw).decode())
def sub(m):
    rel = m.group(2)
    if rel.startswith(('data:', 'http:', 'https:', '//', '/')) or '..' in rel: return m.group(0)
    if rel not in done: done[rel] = pack(rel)
    return m.group(1) + done[rel] + m.group(1) if done[rel] else m.group(0)
s2 = pat.sub(sub, s)
open(P, 'w', encoding='utf-8').write(s2)
miss = [k for k, v in done.items() if v is None]
for k, v in done.items():
    if v: print('✓ صورة مضمَّنة: %s (%.0f ك.ب)' % (k, len(v) * 0.75 / 1024))
if miss: print('⚠ صور مذكورة ولم أجدها داخل مجلد العمل:', ', '.join(miss))
print('✓ compose.html — %.0f ك.ب' % (len(s2.encode('utf-8')) / 1024))
