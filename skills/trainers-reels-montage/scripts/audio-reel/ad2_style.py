#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ركّب إعداداً جاهزاً (templates/ad2-styles/<name>.js) فوق محرّك ad2 واكتبه <work>/body.js.
  python3 ad2_style.py <name|path.js> <work> [--force]
  python3 ad2_style.py --list
الإعداد ملف فيه كائن STYLE، وبعده اختيارياً مشاهده الخاصة بـSCENE(...) فتُضاف بعد المحرك (2.30). المحرك يُؤخذ من templates/motion-body.ad2.js كما هو، فأي تحديث للمحرك يصل للإعدادات كلها.
لا يكتب فوق body.js موجود إلا مع --force (ويحفظ القديم body.prev.js).
الستايل نقطة بداية (2.28): المشاهد المخترعة لهذا الريل تُكتب في <work>/scenes.js بـSCENE(...) — references/custom-scenes.md."""
import sys, os, re, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
ENG = os.path.join(ROOT, 'templates', 'motion-body.ad2.js')
PRE = os.path.join(ROOT, 'templates', 'ad2-styles')
a = [x for x in sys.argv[1:] if not x.startswith('--')]
if '--list' in sys.argv:
    for f in sorted(os.listdir(PRE)):
        if f.endswith('.js'):
            head = open(os.path.join(PRE, f), encoding='utf-8').readline().strip()
            print('%-12s %s' % (f[:-3], head[:110]))
    sys.exit(0)
if len(a) != 2: sys.exit(__doc__)
name, work = a
pf = name if name.endswith('.js') and os.path.isfile(name) else os.path.join(PRE, name + '.js')
if not os.path.isfile(pf): sys.exit('⚠ لا يوجد إعداد: %s (ad2_style.py --list)' % name)
eng = open(ENG, encoding='utf-8').read()
pre = open(pf, encoding='utf-8').read()
m = re.search(r'^var STYLE = \{.*?^\};', pre, re.S | re.M)
if not m: sys.exit('⚠ الإعداد لا يحوي «var STYLE = {…};» في أول السطر')
i, j = eng.index('var STYLE = {'), eng.index('/* ══════ المحرك')
intro = pre[:m.start()].strip()
out = eng[:i] + (intro + '\n' if intro else '') + m.group(0) + '\n\n' + eng[j:]
tail = pre[m.end():].strip()   # 2.30: مشاهد الإعداد (SCENE…) بعد STYLE تُضاف بعد المحرك
if tail: out = out.rstrip() + '\n\n' + tail + '\n'
os.makedirs(work, exist_ok=True)
dst = os.path.join(work, 'body.js')
if os.path.exists(dst):
    if '--force' not in sys.argv: sys.exit('⚠ body.js موجود. أضف --force (يُحفظ القديم body.prev.js)')
    shutil.copy2(dst, os.path.join(work, 'body.prev.js'))
open(dst, 'w', encoding='utf-8').write(out)
print('✓ %s ← %s + المحرك' % (dst, os.path.basename(pf)))
