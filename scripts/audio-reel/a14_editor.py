#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""الخطوة 14: محرر الريل + النشر عبر GoHighLevel — ملف HTML واحد يعمل من القرص في كروم.
python3 a14_editor.py <work> --title "اسم الريل" [--final reel_ed.mp4] [--out <ملف>] [--name reel-name.mp4]
يضمّن داخل الملف:
  • محرك الرسم نفسه (compose.html) فوق فيديو معاينة خفيف ← ما يراه المستخدم هو ما سيخرج
  • بطاقات الكابشن قابلة للتعديل (نص، توقيت، إخفاء، تقسيم، دمج) + سحب/تحجيم كل مشهد + ملاحظات على الفريم + لون/إضاءة
  • الريل النهائي (--final) والغلاف cover.jpg لرفعهما إلى HighLevel بزر واحد: مسودة / نشر مباشر / بعد دقيقة / مجدول
  • نص المنشور من post.txt
⛔ لا يُكتب داخل الملف أي توكن أو معرّف حساب: المستخدم يلصق Private Integration Token و Location ID مرة واحدة،
   فيُحفظان في localStorage متصفحه فقط، ويجلب المحرر حساباته حيّةً من Social Planner.
الحجم: اجعل --final بمعدل ~2000k (ريل 50 ث ≈ 13 م.ب) حتى يبقى المحرر < 30 م.ب. الافتراضي: يصنع reel_ed.mp4 من reel.mp4 تلقائياً.
"""
import sys, os, json, base64, subprocess
import numpy as np

W = os.path.abspath(sys.argv[1]); ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
J = lambda f: os.path.join(W, f)
TITLE = arg('--title', 'ريل جديد'); NAME = arg('--name', 'reel.mp4'); OUT = arg('--out', J('محرر-' + TITLE.replace(' ', '-') + '.html'))
FINAL = arg('--final')
if not FINAL:
    FINAL = J('reel_ed.mp4')
    if not os.path.exists(FINAL):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', J('reel.mp4'), '-c:v', 'libx264', '-b:v', '1950k', '-maxrate', '3000k', '-bufsize', '6000k', '-preset', 'slow',
                        '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', FINAL], check=True)
PREV = J('prev_clean.mp4')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', FINAL, '-vf', 'scale=432:768', '-c:v', 'libx264', '-b:v', '60k', '-preset', 'slow', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', PREV], check=True)
th = json.load(open(J('theme.json'), encoding='utf-8')) if os.path.exists(J('theme.json')) else {}
FONT = th.get('font', 'Cairo'); key = FONT.lower().replace(' ', '-')
fdir = J('fonts') if os.path.isdir(J('fonts')) else os.path.join(ROOT, 'fonts')
ff = ''
for w in ('400', '700', '800', '900'):
    for sub in ('arabic', 'latin'):
        f = os.path.join(fdir, '%s-%s-%s-normal.woff2' % (key, sub, w))
        if os.path.exists(f):
            ff += "@font-face{font-family:'%s';font-weight:%s;src:url(data:font/woff2;base64,%s)format('woff2')}\n" % (FONT, w, base64.b64encode(open(f, 'rb').read()).decode())
comp = open(J('compose.html'), encoding='utf-8').read()
eng = comp[comp.index('<script>\n') + 9:comp.rindex('\n</script>')]
rap = '""'
if 'physics' in eng:
    rap = '"data:text/javascript;base64,' + base64.b64encode(open(os.path.join(ROOT, 'motion', 'vendor', 'rapier', 'rapier2d.mjs'), 'rb').read()).decode() + '"'
caps = json.load(open(J('caps.json'), encoding='utf-8'))
cards = [{'s': c['s'], 'e': c['e'], 'hide': False, 'w': [{'t': w['t'], 's': w['s'], 'e': w['e'], 'hot': w.get('hot', False)} for w in c['w']]} for c in caps['cards']]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', FINAL, '-vn', '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768; n = len(x) // 320
r = np.sqrt((x[:n * 320].reshape(n, 320) ** 2).mean(1)); wave = np.clip(r / (np.percentile(r, 98) + 1e-9) * 100, 0, 100).astype(int).tolist()
lufs = '-14'
try:
    o = subprocess.run(['ffmpeg', '-i', FINAL, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    lufs = o.rsplit('I:', 1)[1].split('LUFS')[0].strip()
except Exception: pass
post = open(J('post.txt'), encoding='utf-8').read().strip() if os.path.exists(J('post.txt')) else ''
esc = lambda t: t.replace('&', '&amp;').replace('<', '&lt;')
s = open(os.path.join(ROOT, 'templates', 'editor.template.html'), encoding='utf-8').read()
rep = {'@@FONTFACE@@': ff, '@@ENGINE@@': eng, '@@RAPIER@@': rap, '@@CAPS@@': json.dumps(cards, ensure_ascii=False), '@@TOTAL@@': str(caps['total']),
       '@@THEMEJSON@@': json.dumps({'bg': th.get('bg', '#0B1428'), 'acc': th.get('acc', '#E8610A'), 'font': FONT}, ensure_ascii=False),
       '@@VIDEO_B64@@': base64.b64encode(open(FINAL, 'rb').read()).decode(), '@@COVER_B64@@': base64.b64encode(open(J('cover.jpg'), 'rb').read()).decode(),
       '@@PREV_B64@@': base64.b64encode(open(PREV, 'rb').read()).decode(), '@@WAVE@@': json.dumps(wave), '@@TITLE@@': esc(TITLE),
       '@@DUR@@': '%.1f' % caps['total'], '@@LUFS@@': lufs, '@@NAME@@': NAME, '@@POST@@': esc(post), '@@FONT@@': FONT}
s = s.replace('/*@@FONTFACE@@*/', '@@FONTFACE@@').replace('/*@@ENGINE@@*/', '@@ENGINE@@').replace('/*@@CAPS@@*/', '@@CAPS@@')
for k, v in rep.items(): s = s.replace(k, v)
left = [k for k in rep if k in s]
assert not left, ('لم تُملأ', left)
open(OUT, 'w', encoding='utf-8').write(s)
mb = os.path.getsize(OUT) / 1e6
print('✓ %s — %.1f م.ب%s' % (OUT, mb, ' ⚠ أكبر من 30 م.ب: خفّض --final' if mb > 30 else ''))
