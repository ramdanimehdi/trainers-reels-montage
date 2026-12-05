#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""الخطوة 14: محرر الريل + النشر عبر GoHighLevel — ملف HTML واحد يعمل من القرص في كروم.
python3 a14_editor.py <work> --title "اسم الريل" [--out <ملف>] [--name reel-name.mp4] [--clean <مجلد فريمات|فيديو>] [--final <ملف>] [--max-mb 100]
يضمّن داخل الملف:
  • محرك الرسم نفسه (compose.html) فوق فيديو معاينة واضح 720×1280 ← ما يراه المستخدم هو ما سيخرج
  • بطاقات الكابشن قابلة للتعديل (نص، توقيت، إخفاء، تقسيم، دمج) + سحب/تحجيم كل مشهد + ملاحظات على الفريم + لون/إضاءة
  • الريل النهائي (--final) والغلاف cover.jpg لرفعهما إلى HighLevel بزر واحد: مسودة / نشر مباشر / بعد دقيقة / مجدول
  • نص المنشور من post.txt
  • شروط النشر لكل منصة (templates/ghl-rules.js) عبر a15_ghl_rules.py
⛔ لا يُكتب داخل الملف أي توكن أو معرّف حساب: المستخدم يلصق Private Integration Token و Location ID مرة واحدة،
   فيُحفظان في localStorage متصفحه فقط، ويجلب المحرر حساباته حيّةً من Social Planner.
الجودة: ملف التنزيل والرفع داخل المحرر هو reel.mp4 نفسه بلا إعادة ضغط. يُعاد ترميزه (reel_ed.mp4) فقط إن تجاوز --max-mb (100 م.ب).
--clean: فيديو المعاينة بلا كابشن (مجلد فريمات %05d.jpg بمعدل 30، أو ملف فيديو) لمشاريع يرسم فيها compose.html فوق صورة المتحدث؛
        بدونه تُصنع المعاينة من الملف النهائي. الحجم المعتاد: ريل 80 ث ≈ 55 م.ب، وهذا مقبول.
"""
import sys, os, json, base64, subprocess
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a15_ghl_rules import add_rules

W = os.path.abspath(sys.argv[1]); ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
J = lambda f: os.path.join(W, f)
TITLE = arg('--title', 'ريل جديد'); NAME = arg('--name', 'reel.mp4'); OUT = arg('--out', J('محرر-' + TITLE.replace(' ', '-') + '.html'))
BT709 = ['-color_range', 'tv', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709']
FINAL = arg('--final')
if not FINAL:   # الملف المسلَّم نفسه: ما يُنزَّل ويُرفع من المحرر بجودته الكاملة
    FINAL = J('reel.mp4'); MAXMB = float(arg('--max-mb', '100'))
    if os.path.getsize(FINAL) > MAXMB * 1048576:   # الريلات الطويلة جداً فقط
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', FINAL], capture_output=True, text=True, check=True).stdout)
        vk = max(900, int(MAXMB * 0.93 * 8 * 1048576 / 1000 / dur - 160))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', FINAL, '-c:v', 'libx264', '-b:v', '%dk' % vk, '-maxrate', '%dk' % (vk * 3 // 2), '-bufsize', '%dk' % (vk * 3), '-preset', 'slow',
                        '-pix_fmt', 'yuv420p', *BT709, '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', J('reel_ed.mp4')], check=True)
        print('⚠ reel.mp4 أكبر من %d م.ب: ضُمّنت نسخة %dk' % (MAXMB, vk)); FINAL = J('reel_ed.mp4')
PREV = J('prev_clean.mp4')
CLEAN = arg('--clean')
if CLEAN:
    C = CLEAN if os.path.exists(CLEAN) else J(CLEAN)
    assert os.path.exists(C), ('لا يوجد --clean', CLEAN)
    frames = os.path.isdir(C)
    src = (['-framerate', '30', '-i', os.path.join(C, '%05d.jpg')] if frames else ['-i', C]) + ['-i', FINAL, '-map', '0:v', '-map', '1:a', '-shortest']
    vf = 'scale=720:1280:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' if frames else 'scale=720:1280,format=yuv420p'
else:
    src = ['-i', FINAL]; vf = 'scale=720:1280,format=yuv420p'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *src, '-vf', vf, '-c:v', 'libx264', '-b:v', '1100k', '-maxrate', '2200k', '-bufsize', '4400k', '-g', '30', '-preset', 'slow', *BT709,
                '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', PREV], check=True)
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
open(OUT, 'wb').write(add_rules(s.encode('utf-8')))   # شروط النشر لكل منصة، ومعها زر الرفع
mb = os.path.getsize(OUT) / 1e6
print('✓ %s — %.1f م.ب%s' % (OUT, mb, ' ⚠ أكبر من 160 م.ب: خفّض --max-mb' if mb > 160 else ''))
