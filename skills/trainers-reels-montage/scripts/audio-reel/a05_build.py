#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""الخطوة 5: تجميع compose.html (صفحة الرسم) لمشروع موشن.
python3 a05_build.py <work>
يقرأ:  <work>/body.js (مشاهدك — ابدأ من templates/motion-body.example.js) و<work>/scenes.js إن وُجد (مشاهد خاصة بالريل، 2.28) · <work>/theme.json {font, bg, ink, acc, …}
يضمّن داخل سكربت واحد: motion/fxbridge.js + motion/moves.js + body.js (مع templates/wordat.js مكان /*@@WORDAT@@*/).
الخطوط: woff2 بأسماء fontsource «<font>-<arabic|latin>-<400|700|800|900>-normal.woff2» من <work>/fonts أو مجلد fonts/ في الحزمة (Cairo).
⚠ لا تكتب وسم إغلاق السكربت داخل أي تعليق أو نص في body.js.
إذا استعمل body.js الفيزياء (fx.physics) يُنسخ motion/vendor/rapier/ إلى مجلد العمل.
إذا استعمل SURFTEXT (الكلام على سطح المكان) يُضمَّن templates/surface-text.js و<work>/surf.js (من scripts/47_surface.py).
"""
import sys, os, json, shutil

W = os.path.abspath(sys.argv[1]); ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
th = json.load(open(os.path.join(W, 'theme.json'), encoding='utf-8')) if os.path.exists(os.path.join(W, 'theme.json')) else {}
FONT = th.get('font', 'Cairo'); key = FONT.lower().replace(' ', '-')
fdir = os.path.join(W, 'fonts')
if not os.path.isdir(fdir) or not any(f.startswith(key) for f in os.listdir(fdir)):
    os.makedirs(fdir, exist_ok=True)
    for f in os.listdir(os.path.join(ROOT, 'fonts')):
        if f.startswith(key): shutil.copy(os.path.join(ROOT, 'fonts', f), fdir)
if not any(f.startswith(key) for f in os.listdir(fdir)):
    sys.exit('⛔ لا توجد ملفات الخط %s في %s — نزّلها من @fontsource/%s' % (FONT, fdir, key))
AR = 'unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC,U+200C-200E'
LA = 'unicode-range:U+0000-00FF,U+2000-206F,U+20AC,U+2212'
ff = ''.join("@font-face{font-family:'%s';font-weight:%s;src:url(fonts/%s-%s-%s-normal.woff2)format('woff2');%s}\n" % (FONT, w, key, sub, w, AR if sub == 'arabic' else LA)
             for w in ('400', '700', '800', '900') for sub in ('arabic', 'latin') if os.path.exists(os.path.join(fdir, '%s-%s-%s-normal.woff2' % (key, sub, w))))
pal = {k: th[k] for k in ('bg', 'ink', 'acc', 'mut', 'hi', 'clay') if k in th}
head = ('<!doctype html><html><head><meta charset="utf-8"><style>' + ff + 'html,body{margin:0;background:#000}canvas{display:block}</style></head>'
        '<body><canvas id="c" width="1080" height="1920"></canvas>\n')
pre = 'window.FXFONT=%s;window.THEME=%s;\n' % (json.dumps(FONT), json.dumps(dict(th, palette=pal), ensure_ascii=False))
body = open(os.path.join(W, 'body.js'), encoding='utf-8').read().replace('/*@@WORDAT@@*/', open(os.path.join(ROOT, 'templates', 'wordat.js'), encoding='utf-8').read())
sc = os.path.join(W, 'scenes.js')   # 2.28: مشاهد خاصة بهذا الريل (SCENE(...)) تُضمّ بعد body.js
if os.path.exists(sc):
    body += '\n/* ══════ scenes.js ══════ */\n' + open(sc, encoding='utf-8').read()
    print('✓ مشاهد خاصة: scenes.js')
lib = open(os.path.join(ROOT, 'motion', 'fxbridge.js'), encoding='utf-8').read() + '\n' + open(os.path.join(ROOT, 'motion', 'moves.js'), encoding='utf-8').read()
if 'SURFTEXT' in body:
    lib += '\n' + open(os.path.join(ROOT, 'templates', 'surface-text.js'), encoding='utf-8').read()
    sj = os.path.join(W, 'surf.js')
    if os.path.exists(sj): lib += '\n' + open(sj, encoding='utf-8').read()
    else: print('⚠️ body.js يستعمل SURFTEXT ولا يوجد surf.js — شغّل scripts/47_surface.py <work> set <اسم>')
assert '</script' not in (lib + body).lower(), 'وسم إغلاق سكربت داخل الكود — احذفه'
open(os.path.join(W, 'compose.html'), 'w', encoding='utf-8').write(head + '<script>\n' + pre + lib + '\n' + body + '\n</script></body></html>\n')
if 'physics' in body:
    shutil.copytree(os.path.join(ROOT, 'motion', 'vendor'), os.path.join(W, 'vendor'), dirs_exist_ok=True)
os.makedirs(os.path.join(W, 'vfr'), exist_ok=True)
print('✓ compose.html (%s) — %.0f ك.ب' % (FONT, os.path.getsize(os.path.join(W, 'compose.html')) / 1024))
