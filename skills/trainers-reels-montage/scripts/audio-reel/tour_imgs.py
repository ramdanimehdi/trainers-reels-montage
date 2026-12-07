#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ستايل «جولة المنصة»: يضمّن لقطات <work>/shots/*.jpg|png داخل body.js (data URI) ليعمل الرندر والمحرر معاً.
python3 tour_imgs.py <work>
يقرأ <work>/body.src.js (نسخة templates/motion-body.tour.js بعد تعبئة STYLE) ويكتب <work>/body.js.
مفتاح كل صورة = اسم ملفها بلا امتداد (home.jpg ← 'home'، me.png ← 'me'، logo.png ← 'logo'، mark.png ← 'mark').
تنبيه: كبّر اللقطات قليلاً فقط (عرض 1600–2200 بكسل يكفي) وإلا ثقل المحرر. الصور تُنقل كما هي بلا إعادة ضغط."""
import sys, os, json, base64, mimetypes
W = os.path.abspath(sys.argv[1])
src = open(os.path.join(W, 'body.src.js'), encoding='utf-8').read()
d = os.path.join(W, 'shots')
imgs = {}
if os.path.isdir(d):
    for f in sorted(os.listdir(d)):
        k, ext = os.path.splitext(f)
        if ext.lower() not in ('.jpg', '.jpeg', '.png', '.webp'): continue
        mt = mimetypes.guess_type(f)[0] or 'image/jpeg'
        imgs[k] = 'data:%s;base64,%s' % (mt, base64.b64encode(open(os.path.join(d, f), 'rb').read()).decode())
if not imgs: print('⚠ لا صور في %s — الإطارات ستظهر فارغة' % d)
assert '/*@@IMGS@@*/' in src, 'body.src.js لا يحوي /*@@IMGS@@*/ — انسخه من templates/motion-body.tour.js'
js = 'var IMGSRC=' + json.dumps(imgs, ensure_ascii=False) + ';'
assert '</script' not in (src + js).lower(), 'وسم إغلاق سكربت داخل الكود'
open(os.path.join(W, 'body.js'), 'w', encoding='utf-8').write(src.replace('/*@@IMGS@@*/', js))
print('✓ body.js — %d صورة: %s — %.0f ك.ب' % (len(imgs), ', '.join(imgs), os.path.getsize(os.path.join(W, 'body.js')) / 1024))
