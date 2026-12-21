#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""صدّر الريل مشروعاً مفتوحاً لـ OpenFilm (مجاني ومفتوح المصدر، رخصة MIT): تعدّله بيدك على خط زمني كامل.
بديل «مشروع كاب كت»: لا برنامج مدفوع ولا حساب. الجملة: «صدّره لـ OpenFilm» أو «أريد أن أعدّله بيدي».

  python3 openfilm_export.py <work> [--out <مجلد>] [--picture <مجلد فريمات|فيديو>] [--reel <الريل.mp4>]
                             [--title "اسم الريل"] [--fps 30] [--cap-size 72] [--cap-line 72] [--sfx 0.9]

المسارات (كلها تلقائية إن لم تُذكر):
  الصورة بلا كابشن  --picture  ← <work>/nocaps_raw/ (فريمات %05d.jpg، من ad2_render.js all --nocaps
                                  أو a06_render.js all --clean ثم أعد تسميته nocaps_raw)، وإلا الريل نفسه
                                  والكابشن محروق فيه فيُخفى مسار الكابشن (تحذير).
  الريل              --reel     ← <work>/reel.mp4 ثم <work>/final.mp4 (يُستعمل للصوت إن لم توجد الملفات أدناه)
  الصوت                         ← voice_cut.wav + sfx.wav (+ mix.wav + final.wav لمعرفة ربح المعايرة) من a09_mix.py:
                                  مساران منفصلان «الصوت» و«المؤثرات» بمستوى الريل نفسه. وإلا final.wav كاملاً، وإلا صوت الريل.
  موسيقى الخلفية                ← bg-audio.mp3|m4a|wav إن وُجد (مسار ثالث بمستوى منخفض)
  الكابشن                       ← caps.json (كلمة كلمة، والكلمات الساخنة) ← captions.vtt، وإلا الكابشن.srt / *.srt

المخرج (افتراضياً <work>/openfilm/):
  film.html            الخط الزمني: الكابشن · الصورة · الصوت · المؤثرات · الموسيقى (OpenFilm Protocol 0.1)
  captions.vtt         الكابشن قابل للتعديل نصاً وتوقيتاً، بشكل الهوية (أبيض عريض، الكلمة الساخنة على شريحة بلون الهوية،
                       والكلمات القادمة باهتة حتى تُنطق)
  assets/ fonts/       الصورة والأصوات والخط
  اقرأني.txt           كيف يُفتح

الفتح: تطبيق OpenFilm المجاني (openfilm.dev) ← افتح المجلد، أو: npx -y openfilm@latest open <المجلد>  (Node 22.2+ و ffmpeg).
داخل OpenFilm: قصّ وقسّم ورتّب، عدّل الكابشن، الأصوات والتلاشي، الألوان، ثم صدّر MP4 أو انقله إلى DaVinci / Premiere / Final Cut.
⛔ لا تربط داخله أي خدمة مدفوعة: المشروع لا يحتاج أياً منها.
الرسوم المتحركة نفسها (المشاهد) تبقى تُعدّل من STYLE في body.js أو من محررنا (المحرر.html)، ثم يُعاد التصدير.
"""
import sys, os, re, json, shutil, subprocess, glob

A = sys.argv[1:]
if not A or A[0].startswith('-'): sys.exit(__doc__)
W = os.path.abspath(A[0])
def arg(k, d=None): return A[A.index(k) + 1] if k in A else d
J = lambda *p: os.path.join(W, *p)
OUT = os.path.abspath(arg('--out', J('openfilm')))
FPS = float(arg('--fps', '30'))
CAP_SIZE = int(arg('--cap-size', '72')); CAP_LINE = int(arg('--cap-line', '72'))
BT709 = ['-color_range', 'tv', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709']

def run(cmd, **kw):
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, **kw)
    if r.returncode: sys.exit('⚠ فشل: ' + ' '.join(cmd[:4]) + ' …\n' + r.stderr.decode('utf-8', 'replace')[-600:])
    return r

def first(*paths):
    for p in paths:
        if p and os.path.exists(p): return p
    return None

def duration(path):
    r = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path])
    try: return float(r.stdout.decode().strip())
    except ValueError: return 0.0

def loudness(path, peak=False):
    """Integrated loudness (LUFS) by ffmpeg ebur128; with peak=True also the true peak (dBTP)."""
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    err = r.stderr.decode('utf-8', 'replace')
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', err); i = float(m[-1]) if m else None
    if not peak: return i
    q = re.findall(r'Peak:\s+(-?[\d.]+|-inf) dBFS', err); pk = float(q[-1]) if q and q[-1] != '-inf' else None
    return i, pk

theme = json.load(open(J('theme.json'), encoding='utf-8')) if os.path.exists(J('theme.json')) else {}
ACC = theme.get('acc', '#E8610A'); INK = theme.get('ink', '#FFFFFF'); FONT = theme.get('font', 'Cairo')
TITLE = arg('--title') or theme.get('title') or os.path.basename(W)

os.makedirs(os.path.join(OUT, 'assets'), exist_ok=True)
notes = []

# ── الصورة ─────────────────────────────────────────────────────────────
REEL = first(arg('--reel'), J('reel.mp4'), J('final.mp4'), J('الريل.mp4'))
PIC = arg('--picture')
if PIC and not os.path.isabs(PIC) and not os.path.exists(PIC): PIC = J(PIC)
if not PIC: PIC = first(J('nocaps_raw'))
burned = False
pic_out = os.path.join(OUT, 'assets', 'picture.mp4')
if PIC and os.path.isdir(PIC):
    frames = sorted(f for f in os.listdir(PIC) if f.lower().endswith(('.jpg', '.jpeg', '.png')))
    if not frames: sys.exit('⚠ لا فريمات في ' + PIC)
    ext = os.path.splitext(frames[0])[1]
    start = int(os.path.splitext(frames[0])[0]) if os.path.splitext(frames[0])[0].isdigit() else 0
    run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-start_number', str(start), '-i', os.path.join(PIC, '%05d' + ext),
         '-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-pix_fmt', 'yuv420p', *BT709, '-an', '-movflags', '+faststart', pic_out])
elif PIC and os.path.isfile(PIC):
    run(['ffmpeg', '-v', 'error', '-y', '-i', PIC, '-map', '0:v:0', '-c:v', 'copy', '-an', '-movflags', '+faststart', pic_out])
elif REEL:
    run(['ffmpeg', '-v', 'error', '-y', '-i', REEL, '-map', '0:v:0', '-c:v', 'copy', '-an', '-movflags', '+faststart', pic_out])
    burned = True
    notes.append('الصورة من الريل نفسه والكابشن محروق فيها، فمسار الكابشن مخفي. للكابشن القابل للتعديل: '
                 'ارسم الصورة بلا كابشن (ad2_render.js <work> all --nocaps) ثم أعد التصدير.')
else:
    sys.exit('⚠ لا صورة: أعطِ --picture أو --reel')
W_, H_ = 1080, 1920
probe = run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', pic_out]).stdout.decode().strip()
if probe: W_, H_ = [int(x) for x in probe.split(',')[:2]]
PIC_DUR = duration(pic_out)

# ── الصوت ──────────────────────────────────────────────────────────────
sounds = []   # (id, title, file, volume)
def wav_out(name, src, gain_db=0.0):
    dst = os.path.join(OUT, 'assets', name)
    af = ['-af', 'volume=%.2fdB' % gain_db] if abs(gain_db) > 0.01 else []
    run(['ffmpeg', '-v', 'error', '-y', '-i', src, *af, '-ar', '48000', '-c:a', 'pcm_s16le', dst])
    return 'assets/' + name

voice, sfx, mix, final = J('voice_cut.wav'), J('sfx.wav'), J('mix.wav'), J('final.wav')
if os.path.exists(voice) and os.path.exists(sfx) and os.path.exists(mix) and os.path.exists(final):
    (lm, pm), lf = loudness(mix, peak=True), loudness(final)
    g = (lf - lm) if (lm is not None and lf is not None) else 0.0
    if pm is not None and pm + g > -1.5:   # الريل عليه محدِّد ذروة؛ OpenFilm يمزج بلا محدِّد، فلا نتجاوز -1.5
        notes.append('خفّضت المسارين %.1f dB حتى لا تتجاوز الذروة \u200e-1.5 بلا محدِّد: الصوت أهدأ قليلاً من الريل.' % (pm + g + 1.5))
        g = -1.5 - pm
    m = re.search(r'--sfx\s+([\d.]+)', ' '.join(A)); sfxv = float(m.group(1)) if m else 0.9
    import math
    sounds.append(('voice', 'الصوت', wav_out('voice.wav', voice, g), 1))
    sounds.append(('sfx', 'المؤثرات', wav_out('sfx.wav', sfx, g + 20 * math.log10(sfxv)), 1))
    notes.append('الصوت والمؤثرات في مسارين منفصلين (ربح %.1f dB على الاثنين). OpenFilm يمزج بلا محدِّد ذروة: '
                 'لا ترفع مستوى المسارين معاً.' % g)
elif os.path.exists(final):
    sounds.append(('voice', 'الصوت', wav_out('voice.wav', final), 1))
elif REEL:
    run(['ffmpeg', '-v', 'error', '-y', '-i', REEL, '-map', '0:a:0', '-ar', '48000', '-c:a', 'pcm_s16le', os.path.join(OUT, 'assets', 'voice.wav')])
    sounds.append(('voice', 'الصوت', 'assets/voice.wav', 1))
else:
    notes.append('لا صوت: لم أجد voice_cut.wav ولا final.wav ولا ريلاً.')
bed = first(*[J('bg-audio' + e) for e in ('.mp3', '.m4a', '.wav')])
if bed:
    shutil.copy2(bed, os.path.join(OUT, 'assets', 'music' + os.path.splitext(bed)[1]))
    sounds.append(('music', 'الموسيقى', 'assets/music' + os.path.splitext(bed)[1], 0.25))
    notes.append('الموسيقى في مسار مستقل بمستوى 0.25 وبلا خفض تلقائي تحت الكلام: اضبطه بيدك.')

# ── الكابشن ────────────────────────────────────────────────────────────
def ts(x):
    x = max(0.0, x); h = int(x // 3600); m = int(x % 3600 // 60); s = x - h * 3600 - m * 60
    return '%02d:%02d:%06.3f' % (h, m, s)
def esc(t): return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

SET = 'line:%d%% position:50%% size:92%% align:center' % CAP_LINE
# الحجم بنسبة ارتفاع الإطار (cqh) ليبقى كما هو أياً كان حجم المعاينة؛ والمتغيّرات (--font, --size…) هي ما يعدّله OpenFilm من لوحة النص
FAM = ', '.join('"%s"' % f for f in dict.fromkeys([FONT, 'Tajawal', 'Cairo'])) + ', sans-serif'
SZ = '%.2fcqh' % (CAP_SIZE * 100.0 / H_)
SHADOW = '0 0.06em 0.22em rgba(0,0,0,.75), 0 0 0.05em rgba(0,0,0,.9)'
STYLE = ('STYLE\n'
         '::cue {\n  --font: %s;\n  --size: %s;\n  --weight: 900;\n  --color: %s;\n  --box: transparent;\n  --shadow: %s;\n'
         '  font-family: %s;\n  font-size: %s;\n  font-weight: 900;\n  line-height: 1.35;\n  color: %s;\n'
         '  background: transparent;\n  text-shadow: %s;\n}\n'
         '::cue(.hot) {\n  color: #FFFFFF;\n  background-color: %s;\n  border-radius: 0.18em;\n  padding: 0 0.15em;\n}\n'
         '::cue(.face) {\n  background-color: rgba(11,20,40,.86);\n  border-radius: 0.4em;\n  padding: 0.12em 0.45em;\n}\n'
         '::cue(:future) {\n  opacity: .55;\n}\n') % (FAM, SZ, INK, SHADOW, FAM, SZ, INK, SHADOW, ACC)
cues = []
caps = json.load(open(J('caps.json'), encoding='utf-8')) if os.path.exists(J('caps.json')) else None
# موضع كل بطاقة كما في الريل: capline.json يكتبه ad2_render.js --nocaps بجانب الفريمات
CL = None
for c in ([os.path.join(PIC, 'capline.json')] if PIC and os.path.isdir(PIC) else []) + [J('capline.json')]:
    if os.path.exists(c): CL = json.load(open(c, encoding='utf-8')); break
def card_set(k):
    if CL and '--cap-line' not in A and k < len(CL.get('cards', [])):
        kind = CL['cards'][k]
        return 'line:%.1f%% position:50%% size:92%% align:center' % CL.get(kind, CAP_LINE), kind
    return SET, None
if caps and caps.get('cards'):
    for k, card in enumerate(caps['cards']):
        if card.get('hide'): continue
        ws = [w for w in card.get('w', []) if w.get('t', '').strip()]
        if not ws: continue
        s, e = float(card['s']), float(card['e'])
        if e - s < 0.05: continue
        parts = []
        for i, w in enumerate(ws):
            word = esc(w['t'])
            if w.get('hot'): word = '<c.hot>' + word + '</c>'
            ws_ = float(w.get('s', s))
            if i and s < ws_ < e: parts.append('<' + ts(ws_) + '>' + word)
            else: parts.append(word)
        st, kind = card_set(k); body = ' '.join(parts)
        if kind == 'face': body = '<c.face>' + body + '</c>'   # فوق الوجه: صندوق داكن كما في الريل
        cues.append('c%d\n%s --> %s %s\n%s' % (k + 1, ts(s), ts(e), st, body))
else:
    srt = first(J('الكابشن.srt'), *sorted(glob.glob(J('*.srt'))))
    if srt:
        blocks = re.split(r'\n\s*\n', open(srt, encoding='utf-8-sig').read().strip())
        for k, b in enumerate(blocks):
            L = b.strip().splitlines()
            tl = next((i for i, l in enumerate(L) if '-->' in l), None)
            if tl is None: continue
            a, b2 = [x.strip().replace(',', '.') for x in L[tl].split('-->')[:2]]
            txt = ' '.join(l.strip() for l in L[tl + 1:] if l.strip())
            if txt: cues.append('c%d\n%s --> %s %s\n%s' % (k + 1, a, b2.split(' ')[0], SET, esc(txt)))
        notes.append('الكابشن من ملف SRT: بلا توقيت الكلمات ولا الكلمات الساخنة.')
    else:
        notes.append('لا كابشن: لم أجد caps.json ولا ملف SRT.')
if cues:
    open(os.path.join(OUT, 'captions.vtt'), 'w', encoding='utf-8').write(
        'WEBVTT\n\n' + STYLE + '\n' + '\n\n'.join(cues) + '\n')

# ── الخط ───────────────────────────────────────────────────────────────
faces = []
for d in (J('fonts'), os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'fonts')):
    if not os.path.isdir(d): continue
    for f in sorted(os.listdir(d)):
        if f.lower().endswith(('.ttf', '.otf', '.woff', '.woff2')) and FONT.lower().replace(' ', '') in f.lower().replace(' ', '').replace('-', ''):
            os.makedirs(os.path.join(OUT, 'fonts'), exist_ok=True)
            shutil.copy2(os.path.join(d, f), os.path.join(OUT, 'fonts', f))
            mw = re.search(r'(?<!\d)([1-9]00)(?!\d)', f)
            wt = int(mw.group(1)) if mw else 900 if re.search(r'black|heavy', f, re.I) else 800 if re.search(r'extrabold', f, re.I) else 700 if re.search(r'bold', f, re.I) else 400
            ur = ('; unicode-range: U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF, U+200C-200F' if re.search(r'arab', f, re.I)
                  else '; unicode-range: U+0000-024F, U+2000-206F, U+20AC' if re.search(r'latin', f, re.I) else '')
            faces.append('@font-face { font-family: "%s"; src: url("fonts/%s"); font-weight: %d%s; }' % (FONT, f, wt, ur))
            for lic in glob.glob(os.path.join(d, 'OFL*')) + glob.glob(os.path.join(d, '*LICENSE*')):
                shutil.copy2(lic, os.path.join(OUT, 'fonts', os.path.basename(lic)))
    if faces: break
if not faces: notes.append('لم أجد ملف الخط %s: يظهر الكابشن بخط بديل حتى تضيفه في fonts/.' % FONT)

# ── film.html ──────────────────────────────────────────────────────────
def attr(s): return s.replace('&', '&amp;').replace('"', '&quot;')
tracks = []
if cues:
    tracks.append('<section title="الكابشن"%s>\n  <track kind="captions" src="captions.vtt" srclang="ar" label="الكابشن">\n</section>'
                  % (' hidden' if burned else ''))
tracks.append('<section title="الصورة">\n  <video id="picture" src="assets/picture.mp4"></video>\n</section>')
for cid, title, src, vol in sounds:
    v = '' if vol == 1 else ' volume="%s"' % vol
    tracks.append('<section title="%s">\n  <audio id="%s" src="%s"%s></audio>\n</section>' % (attr(title), cid, src, v))
html = ('<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=%d, height=%d">\n<title>%s</title>\n<style>\n%s\n</style>\n</head>\n<body>\n%s\n</body>\n</html>\n'
        % (W_, H_, esc(TITLE), '\n'.join(faces) or '/* الخط: ضع ملفه في fonts/ */', '\n'.join(tracks)))
open(os.path.join(OUT, 'film.html'), 'w', encoding='utf-8').write(html)

readme = ('مشروع OpenFilm للريل «%s»\n\n'
          'كيف تفتحه:\n'
          '1. نزّل تطبيق OpenFilm المجاني من openfilm.dev (ماك أو ويندوز)، ثم افتح هذا المجلد.\n'
          '   أو من الطرفية (Node 22.2+ و ffmpeg):  npx -y openfilm@latest open "%s"\n'
          '2. في محرر Edit: قصّ وقسّم ورتّب، عدّل نص الكابشن وتوقيته، اضبط الأصوات والتلاشي والألوان.\n'
          '3. صدّر MP4، أو انقل الخط الزمني إلى DaVinci Resolve أو Premiere Pro أو Final Cut Pro.\n\n'
          'المسارات: الكابشن (captions.vtt) · الصورة (assets/picture.mp4) · %s\n'
          'الرسوم المتحركة نفسها تُعدّل من مشروع الريل (body.js أو المحرر.html) ثم يُعاد التصدير.\n'
          'لا تربط داخل OpenFilm أي خدمة مدفوعة: هذا المشروع لا يحتاج أياً منها.\n%s'
          % (TITLE, OUT, ' · '.join('%s (%s)' % (t, s) for _, t, s, _v in sounds),
             ('\nملاحظات:\n- ' + '\n- '.join(notes) + '\n') if notes else ''))
open(os.path.join(OUT, 'اقرأني.txt'), 'w', encoding='utf-8').write(readme)

print('✓ %s' % os.path.join(OUT, 'film.html'))
print('  الصورة %.2f ث %dx%d · كابشن %d بطاقة · أصوات: %s' % (PIC_DUR, W_, H_, len(cues), ' · '.join(t for _, t, _s, _v in sounds) or '—'))
for n in notes: print('  ⚠ ' + n)
