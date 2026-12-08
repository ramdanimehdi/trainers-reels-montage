# -*- coding: utf-8 -*-
"""صورة المدرب للرأس الملصق (ستايل «لوحة التوصيل» وغيره) — خطوة واحدة، مجانية، على الجهاز.
   يقصّ خلفية الصورة، ويقتطع الرأس والكتفين من موضع الوجه، ويحفظها مرة واحدة لكل ريلاتك القادمة.

   python3 a20_avatar.py <صورة>  [--work <work>]     صورة جديدة (أو تغيير الصورة): تُحفظ في ~/.trainers-reels/me.png
   python3 a20_avatar.py --use     --work <work>      الصورة المحفوظة ← <work>/img/me.png و avatar في body.js
   python3 a20_avatar.py --show                       أين الصورة المحفوظة؟

   مع --work: تُنسخ إلى <work>/img/me.png، وإن كان body.js فيه  avatar: null  يصير  avatar: 'img/me.png'.
   --home <dir> يغيّر مكان الحفظ (الافتراضي ~/.trainers-reels أو المتغير TRAINERS_REELS_HOME).
   القصّ: على ماك بمكتبة Vision المدمجة (personmask.swift)، وعلى لينكس وويندوز بـ mediapipe 0.10.14
   (pip3 install --user mediapipe==0.10.14 — نماذجه داخل الحزمة). لا خدمة خارجية ولا مفتاح.
   أفضل صورة: وجه نحو الكاميرا، رأس وكتفان على الأقل، إضاءة جيدة، خلفية بسيطة. JPG أو PNG أو WEBP."""
import sys, os, json, shutil, subprocess, tempfile, re
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
A = sys.argv[1:]
def opt(n, d=None):
    return A[A.index(n) + 1] if n in A and A.index(n) + 1 < len(A) else d
HOME = os.path.expanduser(opt('--home') or os.environ.get('TRAINERS_REELS_HOME') or '~/.trainers-reels')
SAVED = os.path.join(HOME, 'me.png')
WORK = opt('--work')

def cut_mac(path):
    """Vision: قناع الشخص + مربع الوجه"""
    sw = os.path.join(os.path.dirname(HERE), 'personmask.swift')
    if sys.platform != 'darwin' or not os.path.isfile(sw) or not shutil.which('swift'):
        return None
    t = tempfile.mkdtemp(); os.makedirs(t + '/in'); Image.open(path).convert('RGB').save(t + '/in/00001.jpg', quality=97)
    r = subprocess.run(['swift', sw, t + '/in', t + '/out', 'accurate', '1.5'], capture_output=True, text=True)
    if r.returncode or not os.path.isfile(t + '/out/00001.png'):
        return None
    face = None
    try:
        m = json.load(open(t + '/out/meta.json')); row = m[0] if isinstance(m, list) else m
        f = row.get('face')
        if f: face = (f['x'], f['y'], f['w'], f['h'])
    except Exception:
        pass
    return Image.open(t + '/out/00001.png').convert('L'), face

def cut_mp(path):
    """mediapipe: قناع selfie + كشف الوجه (لينكس/ويندوز/ماك)"""
    try:
        import numpy as np, mediapipe as mp
    except Exception:
        return None
    im = Image.open(path).convert('RGB'); a = np.array(im)
    with mp.solutions.selfie_segmentation.SelfieSegmentation(model_selection=0) as s:
        m = s.process(a).segmentation_mask
    mask = Image.fromarray((np.clip((m - 0.35) / 0.3, 0, 1) * 255).astype('uint8'))
    face = None
    with mp.solutions.face_detection.FaceDetection(model_selection=1, min_detection_confidence=0.5) as fd:
        r = fd.process(a)
        if r.detections:
            b = r.detections[0].location_data.relative_bounding_box; W, H = im.size
            face = (b.xmin * W, b.ymin * H, b.width * W, b.height * H)
    return mask, face

def make(path):
    im = Image.open(path).convert('RGB')
    r = cut_mac(path) or cut_mp(path)
    if not r:
        sys.exit('⛔ لا أداة قصّ على هذا الجهاز. على لينكس أو ويندوز:  pip3 install --user mediapipe==0.10.14  ثم أعد الأمر.')
    mask, face = r
    rgba = im.copy(); rgba.putalpha(mask.resize(im.size))
    W, H = im.size
    if face:
        x, y, w, h = face; cx = x + w / 2
        box = (cx - w * 1.65, y - h * 0.75, cx + w * 1.65, y + h * 2.5)
    else:
        print('⚠ لم أجد الوجه: قصصت أعلى الصورة من الوسط. الأفضل صورة يظهر فيها الوجه بوضوح.')
        box = (W * 0.1, 0, W * 0.9, H * 0.62)
    box = tuple(int(v) for v in (max(0, box[0]), max(0, box[1]), min(W, box[2]), min(H, box[3])))
    hs = rgba.crop(box)
    bb = hs.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    if not bb or (bb[2] - bb[0]) * (bb[3] - bb[1]) < 0.08 * hs.width * hs.height:
        sys.exit('⛔ القصّ لم يجد شخصاً واضحاً. أرسل صورة أوضح: وجه وكتفان، وخلفية بسيطة.')
    os.makedirs(HOME, exist_ok=True)
    if os.path.isfile(SAVED):                      # تغيير الصورة: القديمة تبقى نسخة
        shutil.copy(SAVED, os.path.join(HOME, 'me.prev.png'))
    hs.save(SAVED); rgba.save(os.path.join(HOME, 'me-full.png'))
    print('✓ الصورة محفوظة: %s (%dx%d) — تُستعمل في كل ريل قادم' % (SAVED, hs.width, hs.height))

def use(work):
    if not os.path.isfile(SAVED):
        sys.exit('⛔ لا صورة محفوظة بعد. أرسل صورتك:  python3 a20_avatar.py <صورة> --work %s' % work)
    os.makedirs(os.path.join(work, 'img'), exist_ok=True)
    shutil.copy(SAVED, os.path.join(work, 'img', 'me.png'))
    b = os.path.join(work, 'body.js')
    if os.path.isfile(b):
        s = open(b, encoding='utf-8').read()
        s2 = re.sub(r"avatar:\s*null", "avatar: 'img/me.png'", s, count=1)
        if s2 != s: open(b, 'w', encoding='utf-8').write(s2); print('✓ body.js: avatar = img/me.png')
    print('✓ %s/img/me.png' % work)

if '--show' in A:
    print(SAVED if os.path.isfile(SAVED) else '— لا صورة محفوظة (%s)' % SAVED); sys.exit()
src = next((a for a in A if not a.startswith('--') and a not in (WORK, opt('--home'))), None)
if src and '--use' not in A:
    if not os.path.isfile(src): sys.exit('⛔ لا يوجد ملف: %s' % src)
    make(src)
elif '--use' not in A:
    sys.exit(__doc__)
if WORK: use(WORK)
