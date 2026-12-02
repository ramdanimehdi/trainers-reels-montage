#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""الخطوة 3: التفريغ على نوافذ قصيرة (≤ 4.6 ث) مقطوعة عند السكتات — يمنع هلوسة Whisper على الصوت الطويل.
python3 a03_asr.py <work> --engine sherpa --model-dir <مجلد sherpa-onnx-whisper-medium>
python3 a03_asr.py <work> --engine whisper            (openai-whisper، يحتاج torch)
يكتب asr.json = [[من، إلى، النص], …] ويطبع لكل نافذة حدود الكلام الفعلية (بداية/نهاية الصوت) لتكتب منها segs.json.
⚠ التفريغ مسودة: قارنه بنص المستخدم، والكابشن يتبع ما نُطق فعلاً لا المكتوب.
⚠ آخر نافذة صامتة قد تُهلوس جملة مثل «اشتركوا في القناة» — احذفها.
⚠ ملف أطول من دقيقتين قد يتجاوز مهلة الأداة: شغّله في الخلفية (nohup … &) وتابع السجل.
"""
import sys, os, json, subprocess
import numpy as np

W = sys.argv[1]
ENG = sys.argv[sys.argv.index('--engine') + 1] if '--engine' in sys.argv else 'sherpa'
MD = sys.argv[sys.argv.index('--model-dir') + 1] if '--model-dir' in sys.argv else os.path.expanduser('~/.cache/reels-montage/sherpa-onnx-whisper-medium')
SRC = os.path.join(W, 'a48_se.wav') if os.path.exists(os.path.join(W, 'a48_se.wav')) else os.path.join(W, 'a48.wav')
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
db = np.load(os.path.join(W, 'db.npy')); G = json.load(open(os.path.join(W, 'gaps.json')))
on = np.where(db > np.percentile(db, 10) + (np.percentile(db, 90) - np.percentile(db, 10)) * 0.3)[0]
cuts = [max(0, on[0] / 100 - 0.1)] + [(a + b) / 2 for a, b in G if on[0] / 100 < (a + b) / 2 < on[-1] / 100] + [on[-1] / 100 + 0.15]
win = []
for a, b in zip(cuts, cuts[1:]):
    while b - a > 4.6:
        lo, hi = int((a + 2.0) * 100), int((a + 4.4) * 100); m = lo + int(np.argmin(db[lo:hi])); win.append((a, m / 100)); a = m / 100
    win.append((a, b))

P90 = np.percentile(db, 90)
win = [w for w in win if db[int(w[0] * 100):int(w[1] * 100)].max(initial=-99) > P90 - 15]   # نافذة بلا كلام ← تُهلوس، فتُستبعد

def edges(a, b):
    s = db[int(a * 100):int(b * 100)]; k = np.where(s > -38)[0]
    return (round(a + k[0] / 100 - 0.03, 2), round(a + k[-1] / 100 + 0.06, 2)) if len(k) else (a, b)

out = []
if ENG == 'sherpa':
    import sherpa_onnx
    M = os.path.join(MD, 'medium-')
    rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M + 'encoder.int8.onnx', decoder=M + 'decoder.int8.onnx', tokens=M + 'tokens.txt',
                                                      language='ar', task='transcribe', num_threads=4)
    for a, b in win:
        s = rec.create_stream(); s.set_option('max_tokens_per_second', '25')
        seg = np.concatenate([np.zeros(4000, np.float32), x[int(a * 16000):int(b * 16000)], np.zeros(4000, np.float32)])
        s.accept_waveform(16000, seg); rec.decode_stream(s); out.append((a, b, s.result.text))
        e = edges(a, b); print('%.2f-%.2f  [كلام %.2f→%.2f]  %s' % (a, b, e[0], e[1], s.result.text), flush=True)
else:
    import whisper
    m = whisper.load_model('medium')
    for a, b in win:
        seg = np.concatenate([np.zeros(4000, np.float32), x[int(a * 16000):int(b * 16000)], np.zeros(4000, np.float32)])
        r = m.transcribe(seg, language='ar', fp16=False, condition_on_previous_text=False); out.append((a, b, r['text'].strip()))
        e = edges(a, b); print('%.2f-%.2f  [كلام %.2f→%.2f]  %s' % (a, b, e[0], e[1], r['text'].strip()), flush=True)
json.dump(out, open(os.path.join(W, 'asr.json'), 'w'), ensure_ascii=False)
print('✓ asr.json — اكتب الآن segs.json بنص المتحدث المصحّح وحدود [كلام]')
