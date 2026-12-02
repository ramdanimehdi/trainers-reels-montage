#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ريل موشن من الصوت فقط — الخطوة 1: تجهيز الصوت.
python3 a01_prepare.py <work> <audio.m4a|wav|ogg|mp3>
يكتب في <work>:
  src.*      نسخة الأصل
  a48.wav    أحادي 48 كيلوهرتز (للتنقية والمونتاج)
  db.npy     طاقة كل 10 م.ث (dB) — تُستعمل للقص ولضبط حدود الكلمات
  gaps.json  السكتات ≥ 0.12 ث [[من، إلى], …] — لقياس الصدى ونوافذ التفريغ
"""
import sys, os, json, shutil, subprocess
import numpy as np

W, SRC = sys.argv[1], sys.argv[2]
os.makedirs(W, exist_ok=True)
ext = os.path.splitext(SRC)[1].lower() or '.m4a'
shutil.copy(SRC, os.path.join(W, 'src' + ext))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-ac', '1', '-ar', '48000', os.path.join(W, 'a48.wav')], check=True)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(W, 'a48.wav'), '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
n = len(x) // 160
db = 10 * np.log10((x[:n * 160].reshape(n, 160) ** 2).mean(1) + 1e-10)
np.save(os.path.join(W, 'db.npy'), db)
p10, p90 = np.percentile(db, 10), np.percentile(db, 90)
thr = p10 + (p90 - p10) * 0.3
low = db < thr; gaps = []; i = 0
while i < n:
    j = i
    while j < n and low[j] == low[i]: j += 1
    if low[i] and j - i >= 12: gaps.append([round(i / 100, 2), round(j / 100, 2)])
    i = j
json.dump(gaps, open(os.path.join(W, 'gaps.json'), 'w'))
on = np.where(~low)[0]
print('المدة %.2f ث · الكلام من %.2f إلى %.2f · عتبة السكتة %.1f dB · %d سكتة' % (n / 100, on[0] / 100, on[-1] / 100, thr, len(gaps)))
