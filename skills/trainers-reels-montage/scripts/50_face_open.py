#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ستايل «طاولة الشرح»: يأخذ لقطة قصيرة لوجه المدرب ويجهّزها لبداية الفيلم (أو ختامه).
python3 scripts/50_face_open.py <مشروع الفيلم> <لقطة.mov> --from 2.1 --dur 1.0 [--name face|out] [--speed 1.0] [--flip]
يكتب الفريمات في assets/ ويسجّلها في project.json (images)، ويطبع السطر الذي تضعه في المشهد.
اللقطة: المدرب ينظر إلى العدسة ثم يمدّ يده نحوها أو نحو الشيء، بلا كلام. الوجه ظاهر من أول فريم."""
import argparse, glob, json, os, subprocess
a = argparse.ArgumentParser(); a.add_argument('proj'); a.add_argument('clip'); a.add_argument('--from', dest='ss', type=float, default=0); a.add_argument('--dur', type=float, default=1.0)
a.add_argument('--name', default='face'); a.add_argument('--speed', type=float, default=1.0); a.add_argument('--flip', action='store_true'); o = a.parse_args()
pj = os.path.join(o.proj, 'project.json'); p = json.load(open(pj, encoding='utf8')); fps = p.get('fps', 30); d = os.path.join(o.proj, 'assets'); os.makedirs(d, exist_ok=True)
if o.dur > 2.5: raise SystemExit('❌ اللقطة أطول من 2.5 ث: البداية يجب أن تكون سريعة')
trc = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=color_transfer', '-of', 'csv=p=0', o.clip], capture_output=True, text=True).stdout
if 'arib' in trc or 'smpte2084' in trc: raise SystemExit('❌ اللقطة HDR: حوّلها إلى SDR أولاً (references/talking-head-pipeline.md)')
for f in glob.glob(os.path.join(d, o.name + '[0-9][0-9][0-9].jpg')): os.remove(f)
vf = f"setpts=PTS/{o.speed},fps={fps},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920" + (',hflip' if o.flip else '')
subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(o.ss), '-t', str(o.dur * o.speed), '-i', o.clip, '-an', '-vf', vf, '-start_number', '0', '-q:v', '2', '-y', os.path.join(d, o.name + '%03d.jpg')], check=True)
n = len(glob.glob(os.path.join(d, o.name + '[0-9][0-9][0-9].jpg')))
if not n: raise SystemExit('❌ لا فريمات: راجع --from و--dur')
im = {k: v for k, v in p.get('images', {}).items() if not (k.startswith(o.name) and k[len(o.name):].isdigit())}; im.update({f'{o.name}{i:03d}': f'assets/{o.name}{i:03d}.jpg' for i in range(n)}); p['images'] = im
json.dump(p, open(pj, 'w', encoding='utf8'), ensure_ascii=False, indent=1); print(f"✅ {n} فريماً ({n / fps:.2f} ث) · في المشهد: {{ prefix: '{o.name}', n: {n}, fps: {fps} }}")
