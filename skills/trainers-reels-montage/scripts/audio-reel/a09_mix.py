#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""الخطوة 9: الصوت النهائي — القص (cut.json) + تنظيف خفيف + المؤثرات + المعايرة.
python3 a09_mix.py <work> [--sfx 0.9]
1. يقص a48_se.wav حسب keep بفيد 20/30 م.ث عند كل وصلة (لا طقطقة)، ويسرّعه إن كان في cut.json \u200fspeed (من a21_tighten.py).
2. highpass 75 + ضغط خفيف (بلا afftdn إذا مرّ الصوت على DPDFNet — لا تنقّه مرتين).
3. يخلط sfx.wav (من a08_sfx.py) بنسبة --sfx.
4. a10_levelfix.sh ← final.wav عند \u200e-14 LUFS وذروة ≤ \u200e-1.5 dBTP.
"""
import sys, os, json, subprocess
W = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__))
SFXV = float(sys.argv[sys.argv.index('--sfx') + 1]) if '--sfx' in sys.argv else 0.9
J = lambda f: os.path.join(W, f)
CUT = json.load(open(J('cut.json'))); keep = CUT['keep']; SPD = float(CUT.get('speed', 1) or 1); tot = json.load(open(J('caps.json')))['total']
src = J('a48_se.wav') if os.path.exists(J('a48_se.wav')) else J('a48.wav')
fl = ['[0]atrim=%s:%s,asetpts=N/SR/TB,afade=t=in:d=0.02,afade=t=out:st=%.3f:d=0.03[s%d]' % (a, b, b - a - 0.03, i) for i, (a, b) in enumerate(keep)]
fl.append(''.join('[s%d]' % i for i in range(len(keep))) + 'concat=n=%d:v=0:a=1,%shighpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2,apad=whole_dur=%s[v]' % (len(keep), ('atempo=%g,' % SPD) if abs(SPD - 1) > 1e-3 else '', tot))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', ';'.join(fl), '-map', '[v]', '-ar', '48000', '-ac', '1', J('voice_cut.wav')], check=True)
if os.path.exists(J('sfx.wav')):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', J('voice_cut.wav'), '-i', J('sfx.wav'), '-filter_complex',
        '[0]aformat=channel_layouts=stereo[v];[1]aformat=channel_layouts=stereo,volume=%s[s];[v][s]amix=inputs=2:normalize=0:duration=first[m]' % SFXV,
        '-map', '[m]', '-ar', '48000', J('mix.wav')], check=True)
else:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', J('voice_cut.wav'), '-ac', '2', J('mix.wav')], check=True)
subprocess.run(['bash', os.path.join(HERE, 'a10_levelfix.sh'), J('mix.wav'), J('final.wav')], check=True)
print('✓ final.wav')
