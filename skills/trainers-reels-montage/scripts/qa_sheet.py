#!/usr/bin/env python3
"""بوابة الجودة البصرية — لوحة فحص سريعة قبل النشر (الفكرة من quality-manager في majedphotos/majed-plugins، MIT — مكتوبة من جديد).
الاستعمال:
  python3 scripts/qa_sheet.py <مجلد صور الشرائح | ملف صورة غلاف | ملف فيديو> [--cover] [--out qa.jpg]
ماذا يفعل:
  - يطبع لكل صورة: الأبعاد والنسبة والحجم، ويعلّم المخالف (غلاف GHL: عمودي JPEG/PNG ≤ 2MB · كاروسيل: 4:5 = 1080×1350 · ≤ 10 صور).
  - يبني لوحة واحدة فيها كل الشرائح بالحجم المتوسط + صف ثانٍ «بحجم الخلاصة» (عرض 160px) لاختبار: هل يُقرأ العنوان وهو صغير؟
  - للفيديو: 6 لقطات موزعة + أول فريم (الذي يجب أن يحمل هوك الشاشة) في لوحة واحدة.
  - للغلاف (--cover): يرسم خطوط المنطقة الآمنة لواجهة ريلز (أعلى 12% وأسفل 22% تغطيها أزرار المنصة).
ثم تُفتح اللوحة بأداة Read ويُطبَّق الدستور في references/visual-qa.md بنداً بنداً.
"""
import sys, os, subprocess, glob, tempfile
from PIL import Image, ImageDraw

args = [a for a in sys.argv[1:] if not a.startswith('--')]
COVER = '--cover' in sys.argv
OUT = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else 'qa.jpg'
if args and args[-1] == OUT: args = args[:-1]
src = args[0]
VID = ('.mp4', '.mov', '.m4v', '.webm')
issues = []

def info(p):
    im = Image.open(p); w, h = im.size; mb = os.path.getsize(p) / 1e6
    tag = []
    if COVER:
        if h <= w: tag.append('🔴 الغلاف ليس عمودياً')
        if mb > 2: tag.append('🔴 الحجم %.2fMB > 2MB (حد GHL)' % mb)
        if im.format not in ('JPEG', 'PNG'): tag.append('🔴 الصيغة %s (المطلوب JPEG/PNG)' % im.format)
    else:
        if abs(w / h - 0.8) > 0.01: tag.append('🟡 النسبة %d×%d ليست 4:5' % (w, h))
    print('%-40s %4d×%-4d %5.2fMB %s' % (os.path.basename(p)[:40], w, h, mb, ' · '.join(tag) or 'ok'))
    issues.extend(tag); return im.convert('RGB')

frames = []
if src.lower().endswith(VID):
    d = tempfile.mkdtemp()
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout.strip() or 0)
    ts = [0.05] + [dur * k / 7 for k in range(1, 7)]
    for i, t in enumerate(ts):
        f = os.path.join(d, '%02d.jpg' % i)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '%.2f' % t, '-i', src, '-frames:v', '1', f])
        if os.path.exists(f): frames.append(Image.open(f).convert('RGB'))
    print('فيديو %.1f ث — أول فريم + 6 لقطات (أول فريم يجب أن يحمل هوك الشاشة)' % dur)
else:
    files = sorted(glob.glob(os.path.join(src, '*.png')) + glob.glob(os.path.join(src, '*.jpg')) + glob.glob(os.path.join(src, '*.jpeg'))) if os.path.isdir(src) else [src]
    if not COVER and len(files) > 10: issues.append('🔴 %d صور > 10 (حد GHL)' % len(files)); print(issues[-1])
    frames = [info(f) for f in files]

if not frames: sys.exit('لا صور')
H1, H2 = 540, 200
row1 = [f.resize((round(f.width * H1 / f.height), H1)) for f in frames]
row2 = [f.resize((160, round(f.height * 160 / f.width))) for f in frames]
W = max(sum(i.width for i in row1), sum(i.width + 8 for i in row2)) + 16
sheet = Image.new('RGB', (W, H1 + max(i.height for i in row2) + 40), (30, 30, 30))
x = 8
for i, im in enumerate(row1):
    if COVER:
        d = ImageDraw.Draw(im); w, h = im.size
        for y in (int(h * 0.12), int(h * 0.78)): d.line([(0, y), (w, y)], fill=(255, 60, 60), width=2)
    sheet.paste(im, (x, 8)); x += im.width
x = 8
for im in row2: sheet.paste(im, (x, H1 + 24)); x += im.width + 8
sheet.save(OUT, quality=88)
print('اللوحة:', OUT, '| مخالفات آلية:', len([i for i in issues if i.startswith('🔴')]), 'حاجز ·', len([i for i in issues if i.startswith('🟡')]), 'تحسين')
