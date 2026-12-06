#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""فريمات وجه المتحدث لستايل «الإعلان: وجه + شاشات موشن» — python3 ad2_faceframes.py <work> <video.mov|mp4> [--ss 0]
يقرأ <work>/cut.json {keep: [[من, إلى], …]} (من a04_caps.py) ويكتب <work>/vfr/00001.jpg … بمعدل 30 فريماً/ث،
بترتيب المقاطع المحتفظ بها نفسه، فيطابق فريم الزمن t الرقم round(t*30)+1 (كما يقرؤه ad2_render.js).
• الفيديو الأصلي عمودي 9:16 أو يُقصّ من الوسط إلى 1080×1920.
• عدد فريمات كل مقطع يُحسب بالتجميع حتى لا يتراكم انحراف التقريب.
• يُطبَّق مرشّح colorvf.sh (VF_FRAMES) لمطابقة الألوان في المتصفح. حوّل HDR إلى SDR قبل هذه الخطوة (انظر 03_cut_zoom.py).
• لا يعيد الكتابة فوق فريمات موجودة إلا بـ --force. يطبع عدد الفريمات والمدة."""
import sys, os, json, re, subprocess
W = os.path.abspath(sys.argv[1]); SRC = os.path.abspath(sys.argv[2]); FORCE = '--force' in sys.argv
HERE = os.path.dirname(os.path.abspath(__file__))
keep = json.load(open(os.path.join(W, 'cut.json')))['keep']
vf = 'scale=in_color_matrix=bt709:in_range=tv:out_color_matrix=bt601:out_range=pc,format=yuvj420p'
try:
    m = re.search(r'^VF_FRAMES="([^"]+)"', open(os.path.join(HERE, 'colorvf.sh'), encoding='utf-8').read(), re.M)
    if m: vf = m.group(1)
except Exception: pass
V = os.path.join(W, 'vfr'); os.makedirs(V, exist_ok=True)
if not FORCE and os.path.exists(os.path.join(V, '00001.jpg')): sys.exit('⚠ vfr/ فيه فريمات سابقة — استعمل --force لإعادة الكتابة')
cum = 0.0; start = 1
for a, b in keep:
    cum += b - a; end = round(cum * 30); n = end - (start - 1)
    if n <= 0: continue
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '%.4f' % a, '-t', '%.4f' % (b - a + 0.1), '-i', SRC,
                    '-vf', 'fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,' + vf, '-frames:v', str(n), '-q:v', '2', '-start_number', str(start),
                    os.path.join(V, '%05d.jpg')], check=True)
    start += n
tot = start - 1
print('✓ %d فريماً في vfr/ — %.2f ث' % (tot, tot / 30))
