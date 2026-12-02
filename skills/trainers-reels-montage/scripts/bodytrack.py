# -*- coding: utf-8 -*-
"""قصّ المتحدث + تتبّع الوجه والكف — لحركات المعرض التي تحتاج «فصل الجسم» (51–61، 65، 70، 75، 78، 85، 86، 89، 91، 100).
   بديل محمول لـ personmask.swift / facetrack.swift (Vision، ماك فقط): يعمل على لينكس وماك وويندوز
   بـ mediapipe 0.10.14 (يحتاج بايثون 3.9–3.12) (نماذجه مدمجة في الحزمة — لا تنزيل من الشبكة):  pip3 install --user mediapipe==0.10.14
   python3 bodytrack.py <video.mp4> <outdir> [--from 0] [--to 999] [--no-face] [--no-palm] [--hand high|left|right]
   يكتب في outdir:
     mask.mp4  قناع رمادي (أبيض = الشخص) بنفس عدد إطارات المدى و30 إطاراً/ث — يُدمج مع vfr إلى pfr/%05d.png (RGBA) — انظر references/motion-6.11.md
     face.js   window.FACE={fps,from,to,sw,sh,pts:[[t,x,y,w,h]]} نِسَب 0..1 — نفس صيغة 36_facetrack.py (ماجد)
     palm.js   window.PALM={fps,from,to,pts:[[t,x,y,c]]} بإحداثيات 1080×1920 + window.palmAt(t) — نفس صيغة 29_handtrack.py
   جودة الحافة: نموذج selfie 256×256 ← مرشّح موجَّه (guided filter) على صورة الإطار نفسها بنصف الدقة ← تنعيم زمني خفيف
   (يمنع الارتجاف) ← حافة ناعمة. الشعر يخرج أنعم من Vision قليلاً؛ الكتفان والوجه نظيفان."""
import sys, os, json, subprocess
import numpy as np, cv2

def arg(n, d):
    a = sys.argv
    return type(d)(a[a.index(n) + 1]) if n in a else d

def guided(I, p, r, eps):
    m = lambda x: cv2.boxFilter(x, -1, (2 * r + 1, 2 * r + 1))
    mI, mp_ = m(I), m(p); cov = m(I * p) - mI * mp_; var = m(I * I) - mI * mI
    a = cov / (var + eps); b = mp_ - a * mI
    return m(a) * I + m(b)

def smooth(col, sig=5.0):
    k = np.arange(-int(3 * sig), int(3 * sig) + 1); g = np.exp(-k ** 2 / (2 * sig ** 2)); g /= g.sum()
    pad = np.concatenate([np.full(len(k) // 2, col[0]), col, np.full(len(k) // 2, col[-1])])
    return np.convolve(pad, g, "valid")

def fill(arr):
    arr = np.array(arr, float); ok = ~np.isnan(arr)
    if ok.sum() < 2: return None, ok
    idx = np.arange(len(arr)); return np.interp(idx, idx[ok], arr[ok]), ok

def main():
    pos, skip = [], False
    for x in sys.argv[1:]:
        if skip: skip = False; continue
        if x in ('--from', '--to', '--hand'): skip = True; continue
        if not x.startswith('--'): pos.append(x)
    if len(pos) < 2: sys.exit(__doc__)
    src, out = pos[0], pos[1]; os.makedirs(out, exist_ok=True)
    t0, t1 = arg('--from', 0.0), arg('--to', 1e9); side = arg('--hand', 'high')
    doF, doP = '--no-face' not in sys.argv, '--no-palm' not in sys.argv
    import mediapipe as mp
    seg = mp.solutions.selfie_segmentation.SelfieSegmentation(model_selection=0)
    fd = mp.solutions.face_detection.FaceDetection(model_selection=0, min_detection_confidence=0.5) if doF else None
    hd = mp.solutions.hands.Hands(static_image_mode=False, max_num_hands=2, model_complexity=0, min_detection_confidence=0.5) if doP else None
    cap = cv2.VideoCapture(src); fps = cap.get(cv2.CAP_PROP_FPS) or 30
    W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    cap.set(cv2.CAP_PROP_POS_MSEC, t0 * 1000)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', '-pix_fmt', 'yuv420p', os.path.join(out, 'mask.mp4')], stdin=subprocess.PIPE)
    prev = None; F = []; Pm = []; n = 0; hw, hh = W // 2, H // 2
    while True:
        t = t0 + n / 30.0
        if t > t1: break
        ok, fr = cap.read()
        if not ok: break
        rgb = cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)
        m = seg.process(rgb).segmentation_mask.astype(np.float32)
        I = cv2.resize(cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY), (hw, hh), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        p = cv2.resize(m, (hw, hh), interpolation=cv2.INTER_LINEAR)
        q = np.clip(guided(I, p, 6, 1e-3), 0, 1)
        if prev is not None: q = 0.72 * q + 0.28 * prev
        prev = q
        e = np.clip((q - 0.18) / 0.64, 0, 1); e = e * e * (3 - 2 * e)
        full = cv2.resize(e, (W, H), interpolation=cv2.INTER_LINEAR)
        full = cv2.GaussianBlur(full, (0, 0), 1.2)
        enc.stdin.write((full * 255).astype(np.uint8).tobytes())
        if fd:
            r = fd.process(rgb); b = None
            if r.detections:
                d = max(r.detections, key=lambda d: d.location_data.relative_bounding_box.width).location_data.relative_bounding_box
                b = [d.xmin, d.ymin, d.width, d.height]
            F.append(b)
        if hd:
            r = hd.process(rgb); hs = []
            if r.multi_hand_landmarks:
                for lm, hdn in zip(r.multi_hand_landmarks, r.multi_handedness):
                    L = lm.landmark; ids = [0, 5, 9, 13, 17]
                    hs.append({'x': float(np.mean([L[i].x for i in ids])), 'y': float(np.mean([L[i].y for i in ids])), 'c': float(hdn.classification[0].score)})
            Pm.append(hs)
        n += 1
        if n % 60 == 0: print('frame', n, flush=True)
    enc.stdin.close(); enc.wait(); cap.release()
    T1 = t0 + (n - 1) / 30.0
    if fd:
        cols = [fill([b[k] if b else np.nan for b in F]) for k in range(4)]
        if cols[0][0] is not None:
            M = np.stack([smooth(c[0]) for c in cols], 1)
            pts = [[round(t0 + i / 30.0, 3)] + [round(float(v), 4) for v in M[i]] for i in range(n)]
            open(os.path.join(out, 'face.js'), 'w').write('window.FACE=' + json.dumps({'fps': 30, 'from': round(t0, 3), 'to': round(T1, 3), 'sw': W, 'sh': H, 'pts': pts}) + ';\n')
            print('face.js · الوجه ظهر في %d%% من الإطارات' % round(100 * cols[0][1].mean()))
        else: print('⚠ لم يُعثر على الوجه')
    if hd:
        xs, ys, cs = [], [], []; pv = None
        for hs in Pm:
            if hs:
                if side == 'left': h = min(hs, key=lambda h: h['x'])
                elif side == 'right': h = max(hs, key=lambda h: h['x'])
                elif pv is not None: h = min(hs, key=lambda h: (h['x'] - pv[0]) ** 2 + (h['y'] - pv[1]) ** 2)
                else: h = min(hs, key=lambda h: h['y'])
                pv = (h['x'], h['y']); xs.append(h['x'] * 1080); ys.append(h['y'] * 1920); cs.append(round(h['c'], 2))
            else: xs.append(np.nan); ys.append(np.nan); cs.append(0.0)
        X_, okx = fill(xs); Y_, _ = fill(ys)
        if X_ is not None:
            X_, Y_ = smooth(X_), smooth(Y_)
            pts = [[round(t0 + i / 30.0, 3), round(float(X_[i]), 1), round(float(Y_[i]), 1), cs[i]] for i in range(n)]
            open(os.path.join(out, 'palm.js'), 'w').write('window.PALM=' + json.dumps({'fps': 30, 'from': round(t0, 3), 'to': round(T1, 3), 'pts': pts}) + ';\n'
                'window.palmAt=function(t){var P=window.PALM;if(!P||t<P.from||t>P.to)return null;var i=Math.min(P.pts.length-1,Math.max(0,Math.round((t-P.from)*P.fps)));var p=P.pts[i];return p[3]>0?{x:p[1],y:p[2],c:p[3]}:null;};\n')
            print('palm.js · الكف ظهرت في %d%% من الإطارات' % round(100 * okx.mean()))
        else: print('⚠ لم تظهر الكف')
    print('✓ mask.mp4 · %d إطار · %dx%d' % (n, W, H))

if __name__ == '__main__':
    main()
