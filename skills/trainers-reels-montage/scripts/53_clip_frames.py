#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ستايل «المجسّم العملاق»: يُدخل لقطة كاملة (تصويرك، أو مشهد ولّدته بأداة خارجية) إلى مشروع الفيلم فريماً فريماً.
python3 scripts/53_clip_frames.py <مشروع الفيلم> <لقطة.mp4> --name man [--from 0] [--dur 4] [--flip] [--skin 0.2:0.1:0.8:0.6] [--k 1]
  يوحّد معدل الإطارات مع المشروع (24 ← 30 بحركة محسوبة لا بفريمات مكررة) والألوان bt709، ويكتب assets/<اسم>000.webp ويسجّلها في project.json.
  --skin يسار:أعلى:يمين:أسفل   منطقة الوجه واليدين (0..1): يخفّف احمرار البشرة داخلها فقط، بالإضاءة نفسها، ويطبع قبل/بعد وأكبر قفزة بين فريمين.
  --k  قوة التصحيح 0..1.5
في المشهد:  GIANT.clip(ctx, t, t0, t1, 'man', n)     الدليل: references/giant-style.md"""
import argparse, glob, json, os, shutil, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
try: import cv2
except Exception: raise SystemExit('❌ يحتاج opencv: pip3 install opencv-python-headless')

def hue(h): return (h + 180) % 360 - 180

def fix(a, box, k=1.):
    """a: ‏0..1 RGB. يدوّر الصبغة الحمراء نحو الدافئ الطبيعي (حتى 11°) ويبقي السطوع كما هو. الألوان المشبعة جداً (شيء برتقالي) لا تُمس."""
    H, W = a.shape[:2]; hsv = cv2.cvtColor(a.astype('f4'), cv2.COLOR_RGB2HSV); h = hue(hsv[..., 0])
    m = ((h > -22) & (h < 24) & (hsv[..., 1] > .18) & (hsv[..., 1] < .78) & (hsv[..., 2] > .16)).astype('f4'); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9)))
    b = np.zeros((H, W), 'f4'); x0, y0, x1, y1 = box; b[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = 1; m = cv2.GaussianBlur(m * b, (0, 0), 7) * cv2.GaussianBlur(b, (0, 0), 18)
    red = np.clip((17 - h) / 22, 0, 1) * m * k; hsv[..., 0] = (h + red * 11) % 360; hsv[..., 1] *= 1 - .13 * red
    o = cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB); L = np.array([.2126, .7152, .0722], 'f4'); return np.clip(o * ((a @ L) / np.maximum(o @ L, 1e-3))[..., None], 0, 1), m > .8

def one(j):
    src, dst, box, k = j; cv2.setNumThreads(1); im = Image.open(src).convert('RGB'); r = None
    if box:
        a = np.asarray(im).astype('f4') / 255; o, q = fix(a, box, k); im = Image.fromarray((o * 255 + .5).astype('u1'))
        if q.sum() > 400: r = [float(np.median(hue(cv2.cvtColor(v.astype('f4'), cv2.COLOR_RGB2HSV)[..., 0])[q])) for v in (a, o)]
    im.save(dst, quality=91, method=2); return r

def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument('proj'); p.add_argument('clip'); p.add_argument('--name', default='clip'); p.add_argument('--from', dest='ss', type=float, default=0); p.add_argument('--dur', type=float); p.add_argument('--flip', action='store_true'); p.add_argument('--skin'); p.add_argument('--k', type=float, default=1.); o = p.parse_args()
    if not o.name.isalpha(): raise SystemExit('❌ --name حروف فقط (مثل man)')
    pj = os.path.join(o.proj, 'project.json'); q = json.load(open(pj, encoding='utf8')); fps = q.get('fps', 30); W, H = q.get('width', 1080), q.get('height', 1920); box = None
    if o.skin:
        try: box = [float(v) for v in o.skin.split(':')]; assert len(box) == 4 and 0 <= box[0] < box[2] <= 1 and 0 <= box[1] < box[3] <= 1
        except Exception: raise SystemExit('❌ --skin يسار:أعلى:يمين:أسفل بين 0 و1، مثل 0.2:0.1:0.8:0.6')
    s = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=avg_frame_rate,color_transfer', '-of', 'json', o.clip], capture_output=True, text=True, check=True).stdout)['streams'][0]
    if s.get('color_transfer') in ('arib-std-b67', 'smpte2084'): raise SystemExit('❌ اللقطة HDR: حوّلها إلى SDR أولاً (references/talking-head-pipeline.md)')
    n, d = s['avg_frame_rate'].split('/'); src = float(n) / float(d or 1); rate = f'minterpolate=fps={fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1' if src < fps - .5 else f'fps={fps}'
    A = os.path.join(o.proj, 'assets'); os.makedirs(A, exist_ok=True); tmp = tempfile.mkdtemp(prefix='clip_')
    try:
        cut = ['-ss', str(o.ss)] + (['-t', str(o.dur)] if o.dur else [])
        subprocess.run(['ffmpeg', '-v', 'error', *cut, '-i', o.clip, '-an', '-vf', f"{rate},scale={W}:{H}:force_original_aspect_ratio=increase:in_color_matrix=bt709:out_range=pc:flags=lanczos,crop={W}:{H}{',hflip' if o.flip else ''},format=rgb24", '-start_number', '0', os.path.join(tmp, '%04d.png')], check=True)
        F = sorted(glob.glob(tmp + '/*.png'))
        if not F: raise SystemExit('❌ لا فريمات: راجع --from و--dur')
        if len(F) > 600: raise SystemExit('❌ أكثر من 20 ثانية: قصّ اللقطة أولاً')
        for f in glob.glob(os.path.join(A, o.name + '[0-9][0-9][0-9].webp')): os.remove(f)
        with ProcessPoolExecutor(max(2, min(8, (os.cpu_count() or 4) - 2))) as e: R = list(e.map(one, [(f, os.path.join(A, f'{o.name}{i:03d}.webp'), box, o.k) for i, f in enumerate(F)], chunksize=4))
    finally: shutil.rmtree(tmp, ignore_errors=True)
    im = {k: v for k, v in q.get('images', {}).items() if not (k.startswith(o.name) and k[len(o.name):].isdigit())}; im.update({f'{o.name}{i:03d}': f'assets/{o.name}{i:03d}.webp' for i in range(len(F))}); q['images'] = im
    json.dump(q, open(pj, 'w', encoding='utf8'), ensure_ascii=False, indent=1); print(f"✅ {len(F)} فريماً ({len(F) / fps:.2f} ث، المصدر {src:.0f} إطاراً/ث) · في المشهد: GIANT.clip(ctx, t, t0, t0 + {len(F) / fps:.2f}, '{o.name}', {len(F)})")
    if box:
        R = np.array([r for r in R if r]); jump = lambda c: np.abs(np.diff(R[:, c])).max() if len(R) > 1 else 0
        if not len(R): print('⚠️ لا بشرة داخل المنطقة: راجع --skin')
        else: print(f'البشرة: الصبغة {R[:, 0].mean():.1f}° ← {R[:, 1].mean():.1f}° (الطبيعي 10–30) · أكبر قفزة بين فريمين {jump(1):.2f}° (كانت {jump(0):.2f}°)')
if __name__ == '__main__': main()
