#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""الخطوة 2: قياس الصدى وإزالته (DPDFNet 48 كيلوهرتز عبر sherpa-onnx — بلا torch).
python3 a02_echo.py <work> [--apply auto|yes|no] [--limit 0]
- يقيس «ذيل الصدى»: طاقة السكتات بين الجمل نسبةً لآخر 0.4 ث من الكلام قبلها.
    \u200e-23 dB تقريباً = غرفة فيها ارتداد واضح · \u200e-30 فأقل = نظيف.
- auto (الافتراضي): يزيل الصدى إذا كان الذيل أعلى من \u200e-28 dB.
- يكتب a48_se.wav (النسخة التي تُستعمل بعدها دائماً) و compare.m4a (8 ث قبل ثم 8 ث بعد) لعرضها على المستخدم.
- النموذج dpdfnet2_48khz_hr.onnx (10.6 م.ب) يُنزَّل مرة واحدة من إصدارات sherpa-onnx على GitHub إلى
  ~/.cache/reels-montage/models/se/ — يحتاج موافقة المستخدم على التنزيل وعلى pip install sherpa-onnx.
⛔ لا تثبّت deepfilternet من pip (يُنزل numpy ويكسر opencv)، ولا تستعمل gtcrn (16 كيلوهرتز فيعتم الصوت).
"""
import sys, os, json, subprocess, urllib.request
import numpy as np

W = sys.argv[1]
APPLY = sys.argv[sys.argv.index('--apply') + 1] if '--apply' in sys.argv else 'auto'
LIMIT = float(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else 0.0
MDIR = os.path.expanduser('~/.cache/reels-montage/models/se')
MODEL = os.path.join(MDIR, 'dpdfnet2_48khz_hr.onnx')
URL = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/speech-enhancement-models/dpdfnet2_48khz_hr.onnx'

def load16(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

def tail(p, gaps):
    x = load16(p); n = len(x) // 160
    db = 10 * np.log10((x[:n * 160].reshape(n, 160) ** 2).mean(1) + 1e-10); r = []
    for a, b in gaps:
        if b - a < 0.15: continue
        g = db[int(a * 100) + 6:int(b * 100) - 2]; s = db[max(0, int(a * 100) - 40):int(a * 100)]
        if len(g) < 3 or len(s) < 5: continue
        r.append(10 * np.log10(np.mean(10 ** (g / 10))) - 10 * np.log10(np.mean(10 ** (s / 10))))
    return (float(np.mean(r)) if r else -99.0), len(r)

def denoise(inp, out):
    import sherpa_onnx as so
    if not os.path.exists(MODEL):
        os.makedirs(MDIR, exist_ok=True); print('▶ تنزيل نموذج DPDFNet…'); urllib.request.urlretrieve(URL, MODEL)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', inp, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    cfg = so.OfflineSpeechDenoiserConfig(model=so.OfflineSpeechDenoiserModelConfig(
        dpdfnet=so.OfflineSpeechDenoiserDpdfNetModelConfig(model=MODEL, attenuation_limit_db=LIMIT), num_threads=4))
    r = so.OfflineSpeechDenoiser(cfg)(x, 48000)
    y = np.array(r.samples, np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(r.sample_rate), '-ac', '1', '-i', '-', '-c:a', 'pcm_s24le', out], input=y.tobytes(), check=True)

gaps = json.load(open(os.path.join(W, 'gaps.json')))
src, dst = os.path.join(W, 'a48.wav'), os.path.join(W, 'a48_se.wav')
t0, n = tail(src, gaps)
print('ذيل الصدى في الأصل: %.1f dB (على %d سكتة)' % (t0, n))
do = APPLY == 'yes' or (APPLY == 'auto' and t0 > -28)
if not do:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-c:a', 'pcm_s24le', dst], check=True)
    print('✓ لا حاجة لإزالة الصدى — a48_se.wav = الأصل'); sys.exit(0)
denoise(src, dst)
t1, _ = tail(dst, gaps)
print('✓ بعد التنقية: %.1f dB (تحسّن %.1f dB)' % (t1, t0 - t1))
# مقارنة 8 ث من منتصف الكلام: قبل ثم بعد
a = max(0.0, (gaps[len(gaps) // 2][0] if gaps else 0) - 4)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-i', dst, '-filter_complex',
    '[0]atrim=%.2f:%.2f,asetpts=N/SR/TB,loudnorm=I=-16:TP=-1.5[a];[1]atrim=%.2f:%.2f,asetpts=N/SR/TB,loudnorm=I=-16:TP=-1.5[b];'
    'anullsrc=r=48000:cl=mono,atrim=0:0.8[s];[a][s][b]concat=n=3:v=0:a=1' % (a, a + 8, a, a + 8),
    '-c:a', 'aac', '-b:a', '160k', os.path.join(W, 'compare.m4a')], check=True)
print('✓ compare.m4a جاهز (قبل ثم بعد) — أرسله للمستخدم مع الرقمين')
