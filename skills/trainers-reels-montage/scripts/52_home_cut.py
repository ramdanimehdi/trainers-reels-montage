#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ستايل «طاولة الشرح»: يعزل المدرب عن حائط بيته ويضبط الضوء عليه ليجلس داخل المشهد خلف الطاولة.
python3 scripts/52_home_cut.py <مشروع الفيلم> <تسجيل.mov> --seg face:3.2:1.0 --seg blow:12:2:.3 [--empty 0:3] [--room صورة-المكان.jpg] [--no-light]
  --seg اسم:من:مدة[:وهج]   مقطع واحد. الوهج 0..1 ضوء الشيء على أسفل القميص (لا يصل الوجه). كرّره لكل حركة.
  --empty من:مدة            ثوانٍ فيها الحائط والطاولة بلا المدرب: أدقّ قص. بدونها يُستنتج الحائط من حركة المدرب.
  --room                    صورة المكان خلفه (برخصة تسمح بالنشر). تُسجَّل باسم room.
يكتب assets/<اسم>000.webp … بخلفية شفافة ويسجّلها في project.json. الرسم: TABLE.plane في table-kit.js. الدليل: references/table-style.md"""
import argparse, glob, importlib.util, json, os, shutil, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
try: import cv2
except Exception: raise SystemExit('❌ يحتاج opencv: pip3 install opencv-python-headless')
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
sp = importlib.util.spec_from_file_location('ob', os.path.join(HERE, '45_office_bg.py')); ob = importlib.util.module_from_spec(sp); sp.loader.exec_module(ob)
FW, FH = 1080, 1920
def run(*c): subprocess.run(list(c), check=True)
def ff(clip, ss, dur, fps, out): run('ffmpeg', '-v', 'error', '-ss', str(ss), '-t', str(dur), '-i', clip, '-an', '-vf', f'fps={fps},scale={FW}:{FH}:force_original_aspect_ratio=increase,crop={FW}:{FH}', '-q:v', '2', '-start_number', '1', '-y', out)
def masks(W, d):
    ob.build_masks(W, d, d + '_m')
def plate(W, empty):
    if empty:
        st = np.stack([cv2.imread(f) for f in sorted(glob.glob(W + '/empty/*.jpg'))][::3]); p = np.median(st, 0).astype('f4'); v = np.full((FH, FW), 99)
    else:
        st, ok = [], []
        for f in sorted(glob.glob(W + '/wall/*.jpg')):
            m = cv2.imread(W + '/wall_m/' + os.path.basename(f)[:-3] + 'png', 0)
            if m is None: continue
            st.append(cv2.imread(f)); ok.append(cv2.dilate(cv2.resize(m, (FW, FH)), np.ones((13, 13), np.uint8)) < 6)
        st = np.stack(st).astype(np.uint16); ok = np.stack(ok); v = ok.sum(0); st[~ok] = 999; st.sort(axis=0)
        p = np.take_along_axis(st, np.clip((v - 1) // 2, 0, None)[None, ..., None].repeat(3, -1), 0)[0].astype('f4'); good = v >= 3; p[~good] = 0
        sm = cv2.resize(p.astype('u1'), (270, 480), interpolation=cv2.INTER_AREA); inv = cv2.dilate(cv2.resize((~good).astype('u1'), (270, 480), interpolation=cv2.INTER_NEAREST), np.ones((3, 3), np.uint8))
        p = np.where(good[..., None], p, cv2.resize(cv2.inpaint(sm, inv, 9, cv2.INPAINT_TELEA), (FW, FH), interpolation=cv2.INTER_CUBIC))
    np.save(W + '/plate.npy', (p[..., ::-1] / 255).astype('f4')); np.save(W + '/plate_valid.npy', (v >= 10).astype('f4'))
G = {}
def init(W, light): cv2.setNumThreads(1); G.update(W=W, light=light); ob.G.update(plate=np.load(W + '/plate.npy'), pvalid=np.load(W + '/plate_valid.npy'))
def one(j):
    n, i, k, glow, dst = j; W = G['W']; a = np.asarray(Image.open(f'{W}/{n}/{i:05d}.jpg').convert('RGB'), np.float32) / 255; ob.G['mdir'] = f'{W}/{n}_m'
    ms = [m for m in (ob._mask(i - 1), ob._mask(i), ob._mask(i + 1)) if m is not None]; m = np.median(np.stack(ms), 0) if len(ms) == 3 else ms[0]
    al, c = ob.refine(a, m, ob.G['plate']); al = cv2.GaussianBlur(cv2.erode(al, np.ones((3, 3), np.uint8)), (0, 0), .9)
    ed = np.clip(al - cv2.GaussianBlur(cv2.erode(al, np.ones((11, 11), np.uint8)), (0, 0), 3.), 0, 1)[..., None]; c = c * (1 - .62 * ed)
    if G['light']:
        # الوجه بلونه، والقميص والذراعان أغمق، وحافة دافئة خفيفة، ووهج الشيء من الأسفل
        ys = np.nonzero((al > .5).sum(1) > 20)[0]; top = ys[0] / FH if len(ys) else .3; fc = top + .11
        y, x = np.mgrid[0:FH, 0:FW].astype('f4'); y /= FH; x /= FW; face = np.exp(-(np.maximum(0, np.abs(y - fc) - .10) / .13) ** 2)
        c = c * ((.50 + .44 * face) * (1.03 - .16 * np.clip((x - .35) / .4, 0, 1)))[..., None]; l = c.mean(-1, keepdims=True); sat = (c.max(-1) - c.min(-1))[..., None]
        cl = np.clip(1 - sat / .10, 0, 1) * (1 - face[..., None] * .6) * .5; c = c * (1 - cl) + l * np.array([.86, .98, 1.22], 'f4') * cl
        rr, rl = (np.clip(al - cv2.GaussianBlur(np.roll(al, s, 1), (0, 0), 7), 0, 1) for s in (-16, 16)); t = np.clip((.86 - y) / .2, 0, 1)
        c = c + (rr * t)[..., None] * np.array([.32, .143, .037], 'f4') * (l + .25) + (rl * t)[..., None] * np.array([.144, .08, .036], 'f4') * (l + .25)
        g = np.exp(-(((x - .5) / .30) ** 2 + ((y - 1.) / .30) ** 2))[..., None]; c = 1 - (1 - c.clip(0, 1)) * (1 - g * glow * np.array([1., .42, .10], 'f4'))
    Image.fromarray((np.dstack([c, al]).clip(0, 1) * 255).astype('u1'), 'RGBA').resize((900, 1600), Image.LANCZOS).save(dst, quality=90, method=1)
def main():
    a = argparse.ArgumentParser(); a.add_argument('proj'); a.add_argument('clip'); a.add_argument('--seg', action='append', required=True); a.add_argument('--empty'); a.add_argument('--room'); a.add_argument('--no-light', action='store_true'); o = a.parse_args()
    q = lambda f: subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', f, '-of', 'csv=p=0', o.clip], capture_output=True, text=True).stdout.strip()
    if any(k in q('stream=color_transfer') for k in ('arib', 'smpte2084')): raise SystemExit('❌ التسجيل HDR: حوّله إلى SDR أولاً (references/talking-head-pipeline.md)')
    P = os.path.join(o.proj, 'project.json'); p = json.load(open(P, encoding='utf8')); fps = p.get('fps', 30); dur = float(q('format=duration') or 0); W = os.path.abspath(os.path.join(o.proj, '.cut')); A = os.path.join(o.proj, 'assets'); os.makedirs(A, exist_ok=True)
    seg = []
    for s in o.seg:
        f = s.split(':'); n, t, d, g = f[0], float(f[1]), float(f[2]), float(f[3]) if len(f) > 3 else 0
        if not n.isalpha() or not n.isascii() or n in ('wall', 'empty', 'room'): raise SystemExit(f'❌ اسم المقطع حروف لاتينية فقط: {n}')
        if d > 4: raise SystemExit(f'❌ {n}: المقطع أطول من 4 ث')
        if t + d > dur + .1: raise SystemExit(f'❌ {n}: خارج التسجيل ({dur:.1f} ث)')
        seg.append((n, t, d, g))
    for n in [x[0] for x in seg] + ['wall', 'empty']:
        for d in (f'{W}/{n}', f'{W}/{n}_m'): shutil.rmtree(d, ignore_errors=True)
    for n, t, d, _ in seg: os.makedirs(f'{W}/{n}'); ff(o.clip, t, d, fps, f'{W}/{n}/%05d.jpg')
    if o.empty: t, d = map(float, o.empty.split(':')); os.makedirs(W + '/empty'); ff(o.clip, t, d, fps, W + '/empty/%05d.jpg')
    else: os.makedirs(W + '/wall'); ff(o.clip, 0, dur, round(38 / dur, 4), W + '/wall/%05d.jpg'); masks(W, W + '/wall')
    for n, *_ in seg: masks(W, f'{W}/{n}')
    plate(W, bool(o.empty)); im = p.get('images', {}); J = []
    for n, t, d, g in seg:
        im = {k: v for k, v in im.items() if not (k.startswith(n) and k[len(n):].isdigit())}
        for f in glob.glob(os.path.join(A, n + '[0-9][0-9][0-9].webp')): os.remove(f)
        for k in range(len(glob.glob(f'{W}/{n}/*.jpg'))): J.append((n, k + 1, k, g, os.path.join(A, f'{n}{k:03d}.webp'))); im[f'{n}{k:03d}'] = f'assets/{n}{k:03d}.webp'
    with ProcessPoolExecutor(min(5, max(1, (os.cpu_count() or 2) - 2)), initializer=init, initargs=(W, not o.no_light)) as ex: list(ex.map(one, J, chunksize=4))
    if o.room: Image.open(o.room).convert('RGB').save(os.path.join(A, 'room.jpg'), quality=93); im['room'] = 'assets/room.jpg'
    p['images'] = im; json.dump(p, open(P, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    for n, *_ in seg: print(f"✅ {n}: { {'prefix': n, 'n': sum(j[0] == n for j in J), 'fps': fps} }")
if __name__ == '__main__': main()
