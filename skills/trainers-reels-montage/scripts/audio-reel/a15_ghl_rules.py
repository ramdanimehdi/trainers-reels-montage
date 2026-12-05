#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""الخطوة 15 (اختيارية): ضع «شروط النشر لكل منصة» في محررات صُنعت قبل 2.3.0، أو حدّثها فيها.

  python3 a15_ghl_rules.py <محرر.html | مجلد> [...]     ← يحقن templates/ghl-rules.js (التكرار آمن: يستبدل النسخة السابقة)
  python3 a15_ghl_rules.py --remove <محرر.html | مجلد>  ← يزيل الحقن من محرر قديم فيعود كما كان

المحررات الجديدة لا تحتاجه: a14_editor.py يضمّن الوحدة بنفسه (ولا تُزِلها منها، فزر الرفع فيها يعتمد عليها).
للمحرر القديم الذي لا يضمّن الغلاف: يؤخذ «cover*.jpg» أو «غلاف*.jpg» من مجلده إن كان واحداً وحجمه 2 م.ب أو أقل.
المجلدات المسماة «نسخ-سابقة» تُترك. ⛔ لا يقرأ ولا يكتب أي مفتاح أو معرّف حساب.
"""
import base64, os, re, sys, unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
JS = os.path.join(ROOT, 'templates', 'ghl-rules.js')
A, B = b'<!--ghl-rules:start-->', b'<!--ghl-rules:end-->'
SKIP = ('نسخ-سابقة',)
nfc = lambda s: unicodedata.normalize('NFC', s)


def module():
    js = open(JS, 'rb').read()
    assert b'</script' not in js
    return js


def clean(s):
    return re.sub(re.escape(A) + b'.*?' + re.escape(B) + b'\n?', b'', s, flags=re.S)


def add_rules(s, extra=b'', js=None):
    """يعيد محتوى المحرر (bytes) وفيه نسخة واحدة من الوحدة."""
    s = clean(s) if A in s else s
    block = A + b'<script>\n' + extra + (js or module()) + b'\n</script>' + B + b'\n'
    i = s.rfind(b'</body>')
    if i < s.rfind(b'</script>'):      # </body> داخل نص برمجي لا يُعتدّ به
        i = -1
    return s[:i] + block + s[i:] if i >= 0 else s + block


def cover_for(path):
    d = os.path.dirname(os.path.abspath(path))
    c = sorted(f for f in os.listdir(d)
               if f.lower().endswith(('.jpg', '.jpeg')) and ('غلاف' in nfc(f) or f.lower().startswith('cover')))
    if len(c) != 1 or os.path.getsize(os.path.join(d, c[0])) > 2 * 1048576:
        return b''
    return b'window.GHLR_COVER="data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(d, c[0]), 'rb').read()) + b'";\n'


def editors(root):
    if os.path.isfile(root):
        yield root
        return
    for d, dirs, files in os.walk(root):
        dirs[:] = [x for x in dirs if nfc(x) not in SKIP]
        for f in sorted(files):
            if f.endswith('.html'):
                yield os.path.join(d, f)


def process(path, js, remove=False):
    """True = حُدّث · False = بلا تغيير · None = ليس محرر نشر (أو ملف مبتور)."""
    old = open(path, 'rb').read()
    s = clean(old) if A in old else old
    if b'id="tok"' not in s or not (b'social-media-posting' in s or b'onclick="publish()"' in s):
        return None
    last = max((m.start() for m in re.finditer(rb'<script\b', s)), default=-1)
    if last > s.rfind(b'</script>'):   # آخر وسم برمجي غير مغلق
        print('⚠ محرر ناقص (ملف مبتور) تُرك كما هو: ' + path)
        return None
    if remove:
        if b'data-needs-rules' in s:
            print('⚠ محرر 2.3.0 أو أحدث: زر الرفع فيه يعتمد على الوحدة، فتُركت: ' + path)
            return False
    else:
        extra = b'' if re.search(rb'\bCOVER_URL\s*=', s) else cover_for(path)
        s = add_rules(s, extra, js)
    if s == old:
        return False
    tmp = path + '.tmp'
    open(tmp, 'wb').write(s)
    os.replace(tmp, path)
    return True


def main(a):
    remove = '--remove' in a
    roots = [x for x in a if x != '--remove']
    if not roots or any(x.startswith('-') for x in roots):
        print(__doc__)
        return 2
    for r in roots:
        if not os.path.exists(r):
            print('✗ غير موجود: ' + r)
            return 1
    js = module()
    n = same = skip = 0
    for root in roots:
        for p in editors(root):
            r = process(p, js, remove)
            n += r is True
            same += r is False
            skip += r is None
    print('✅ شروط النشر: حُدّث %d محرراً · بلا تغيير %d · ليست محررات نشر %d' % (n, same, skip))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
