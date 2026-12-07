#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""voice.py — صوت فيلم الموشن: سطر سطر، مع توقيت كل كلمة.

الطريق الافتراضي (المفضّل): صوت المدرب نفسه.
  python3 voice.py <proj> --own تسجيلي.m4a        # تسجيلك للنص كاملاً (أي صيغة يقرؤها ffmpeg)
  python3 voice.py <proj>                          # يبحث عن <proj>/voice.(wav|m4a|mp3|aac|ogg|flac) تلقائياً
  python3 voice.py <proj> --own x.wav --check      # يفرّغ كل سطر بـsherpa-onnx ويقارنه بالنص (اختياري)
  python3 voice.py <proj> --own x.wav --keep-silence   # لا تقصّر السكتات الطويلة

البديل المجاني (بلا مفتاح ولا دفع): صوت مولّد بـedge-tts — يحتاج مرة واحدة: pip3 install edge-tts
  python3 voice.py <proj> --tts [--voice ar-SA-HamedNeural] [--rate +5%] [--pitch +0Hz] [--only l2,l3] [--force]

توقيت الكلمات مع صوتك:
  --align energy  (الافتراضي) من طاقة الصوت والسكتات ونص script.json — بلا أي نموذج.
  --align whisper  إن كان openai-whisper مثبّتاً (اختياري، أدق قليلاً).
  ⚠ صوتك لا يُقصّ داخل الكلام أبداً: الأسطر تغطّي التسجيل كله وحدودها في أهدأ نقطة بين الجمل،
    والقص الوحيد تقصير السكتات الطويلة (≥ 0.45 ث ← 0.30 ث) بتلاشٍ 8 مللي.

script.json: [{"id":"l1","text":"...","gap_after":0.2}]   (للـtts فقط: "rate","pitch","voice")
المخرج: <proj>/vo/<id>.wav (48k mono) + <proj>/vo/words.json
  words.json = {"voice", "source": "own"|"tts", "lines":[{"id","text","file","dur","words":[{"w","s","e"}],...}]}
  أوقات الكلمات نسبةً لبداية ملف السطر (ثوانٍ). يعمل على python3 3.9 (numpy فقط).
"""
import sys, os, json, re, argparse, asyncio, hashlib, subprocess, tempfile, wave, difflib, glob
import numpy as np

SR = 48000
HOP = 480                                  # 10 مللي
DEF_TTS_VOICE = 'ar-SA-HamedNeural'        # صوت فصحى مجاني من edge-tts — جرّب غيره بـ--voice واسمعه قبل الاعتماد
OWN_NAMES = ('voice', 'own', 'تسجيلي', 'صوتي')
OWN_EXT = ('.wav', '.m4a', '.mp3', '.aac', '.ogg', '.flac', '.mp4', '.mov')


def run(cmd):
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if r.returncode != 0:
        raise RuntimeError('command failed: ' + ' '.join(cmd) + '\n' + r.stderr.decode('utf-8', 'replace')[-800:])
    return r.stdout


def decode(path_or_bytes, suffix='.mp3', sr=SR):
    """أي صوت ← float32 mono بالتردد sr"""
    tmp = None
    if isinstance(path_or_bytes, (bytes, bytearray)):
        tmp = tempfile.NamedTemporaryFile(suffix=suffix, delete=False); tmp.write(path_or_bytes); tmp.close(); src = tmp.name
    else:
        src = path_or_bytes
    raw = run(['ffmpeg', '-v', 'error', '-i', src, '-vn', '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'])
    if tmp: os.unlink(tmp.name)
    return np.frombuffer(raw, dtype=np.float32).copy()


def write_wav(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())


def trim(x, thr_db=-45, pre=0.03, post=0.09):
    """قص السكتة في أول وآخر ملف مولّد ← (y, الإزاحة بالثواني)"""
    win = int(0.01 * SR)
    if len(x) < win * 3: return x, 0.0
    n = len(x) // win
    rms = np.sqrt(np.mean(x[:n * win].reshape(n, win) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms + 1e-12)
    on = np.where(db > thr_db)[0]
    if not len(on): return x, 0.0
    a = max(0, on[0] * win - int(pre * SR)); b = min(len(x), (on[-1] + 1) * win + int(post * SR))
    y = x[a:b].copy()
    f = int(0.004 * SR)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y, a / SR


AR_DIAC = re.compile(r'[ً-ٰۖ-ۭـ]')
def norm(w):
    w = AR_DIAC.sub('', w)
    w = re.sub(r'[إأآٱ]', 'ا', w); w = w.replace('ة', 'ه').replace('ى', 'ي').replace('ؤ', 'و').replace('ئ', 'ي')
    w = re.sub(r'[^\w]', '', w, flags=re.UNICODE)
    return w.lower()


def split_words(text):
    return [w for w in re.split(r'\s+', text.strip()) if norm(w)]


def frames_db(sig):
    n = len(sig) // HOP
    if n == 0: return np.array([-120.0])
    return 20 * np.log10(np.sqrt(np.mean(sig[:n * HOP].reshape(n, HOP) ** 2, axis=1)) + 1e-9)


def speech_mask(r):
    """عتبة تتكيف مع مستوى التسجيل (نفس فكرة a03_asr.py): أرضية الضجيج + 30٪ من المدى"""
    p10, p90 = np.percentile(r, 10), np.percentile(r, 90)
    thr = max(-55.0, min(-30.0, p10 + (p90 - p10) * 0.3))
    return r > thr, thr


# ───────────── توقيت الكلمات بلا نموذج: الطاقة + السكتات + طول الكلمات ─────────────
PUNCT = re.compile(r'[،,.؟?!:؛…]$')

def islands_of(mask, close=6, min_len=4):
    m = mask.copy(); n = len(m)
    i = 0                                              # سدّ الثغرات القصيرة داخل الكلمة (≤ 60 مللي)
    while i < n:
        if m[i]: i += 1; continue
        j = i
        while j < n and not m[j]: j += 1
        if 0 < i and j < n and j - i <= close: m[i:j] = True
        i = j
    out, i = [], 0
    while i < n:
        if not m[i]: i += 1; continue
        j = i
        while j < n and m[j]: j += 1
        if j - i >= min_len: out.append((i, j))
        i = j
    return out


def energy_align(x, words, line_ends=()):
    """يوزّع كلمات النص على زمن الكلام الفعلي بنسبة طول كل كلمة، ويثبّت حدود الكلمات على السكتات الواضحة
    (نهاية سطر في script.json مفضّلة جداً، ثم علامة الترقيم). يرجع [(بداية، نهاية)] بالثواني على x.
    line_ends = أرقام الحدود k (بعد الكلمة k-1) التي تنتهي عندها أسطر النص."""
    r = frames_db(x); mask, _ = speech_mask(r); isl = islands_of(mask)
    if not isl: raise SystemExit('⛔ لا يوجد كلام مسموع في التسجيل')
    lens = [b - a for a, b in isl]; cum = np.concatenate([[0], np.cumsum(lens)]).astype(float); S = cum[-1]
    n = len(words); wt = np.array([len(norm(w)) + 1.2 for w in words], float); cw = np.concatenate([[0], np.cumsum(wt)])
    B = S * cw / cw[-1]                                # حدود الكلمات بزمن الكلام (فريمات)
    anchors = {0: 0.0, n: S}
    pauses = sorted([(isl[j + 1][0] - isl[j][1], j) for j in range(len(isl) - 1) if isl[j + 1][0] - isl[j][1] >= 15], reverse=True)
    tol = max(80.0, 2.5 * S / max(n, 1))               # أقصى ابتعاد مقبول (فريمات زمن الكلام)
    for g, j in pauses:
        P = cum[j + 1]
        lo = max(k for k in anchors if anchors[k] < P) if any(anchors[k] < P for k in anchors) else 0
        hi = min(k for k in anchors if anchors[k] > P) if any(anchors[k] > P for k in anchors) else n
        best, bc = None, 1e9
        for k in range(lo + 1, hi):
            c = abs(B[k] - P) * (0.25 if k in line_ends else 0.55 if PUNCT.search(words[k - 1]) else 1.0)
            if c < bc: best, bc = k, c
        if best is not None and bc <= tol: anchors[best] = P
    ks = sorted(anchors)
    Bf = B.copy()
    for a, b in zip(ks, ks[1:]):
        for k in range(a, b + 1):
            Bf[k] = anchors[a] + (anchors[b] - anchors[a]) * (cw[k] - cw[a]) / max(cw[b] - cw[a], 1e-9)

    def to_real(tau, side):
        for j, (a, b) in enumerate(isl):
            c0, c1 = cum[j], cum[j + 1]
            if tau < c1 - 1e-6 or (side == 'end' and tau <= c1 + 1e-6) or j == len(isl) - 1:
                return (a + max(0.0, tau - c0)) * HOP / SR
        return isl[-1][1] * HOP / SR
    T = []
    for i in range(n):
        s, e = to_real(Bf[i], 'start'), to_real(Bf[i + 1], 'end')
        T.append((round(s, 4), round(max(e, s + 0.05), 4)))
    return T


# ───────────── اختياري: whisper (إن وُجد) ─────────────
_WHISPER = {}
def whisper_words(path, model='small', lang='ar', prompt=None):
    import whisper  # openai-whisper — اختياري، غير مطلوب
    if model not in _WHISPER: _WHISPER[model] = whisper.load_model(model)
    r = _WHISPER[model].transcribe(path, language=lang, word_timestamps=True, fp16=False, initial_prompt=prompt, condition_on_previous_text=False)
    out = []
    for seg in r.get('segments', []):
        for w in seg.get('words', []) or []:
            if norm(w['word']): out.append({'w': w['word'].strip(), 's': float(w['start']), 'e': float(w['end'])})
    return out


def align(script_words, heard):
    """يطابق كلمات النص مع المسموع (difflib على الكلمات المطبّعة) ويملأ الفجوات"""
    A = [norm(w) for w in script_words]; Bw = [norm(h['w']) for h in heard]
    times = [None] * len(A)
    sm = difflib.SequenceMatcher(a=A, b=Bw, autojunk=False)
    for tag, a0, a1, b0, b1 in sm.get_opcodes():
        if tag == 'equal' or (tag == 'replace' and (a1 - a0) == (b1 - b0)):
            for k in range(a1 - a0): times[a0 + k] = (heard[b0 + k]['s'], heard[b0 + k]['e'])
        elif tag == 'replace' and b1 > b0:
            s0, e0 = heard[b0]['s'], heard[b1 - 1]['e']; n = a1 - a0
            for k in range(n): times[a0 + k] = (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
    known = [i for i, t in enumerate(times) if t]
    if not known: raise RuntimeError('whisper alignment found no matching words')
    for i in range(len(times)):
        if times[i]: continue
        prv = max([k for k in known if k < i], default=None); nxt = min([k for k in known if k > i], default=None)
        if prv is None: s = times[nxt][0] - 0.25 * (nxt - i); times[i] = (max(0, s), max(0, s) + 0.2)
        elif nxt is None: s = times[prv][1] + 0.05 * (i - prv); times[i] = (s, s + 0.25)
        else:
            s0, e0 = times[prv][1], times[nxt][0]; span = (e0 - s0) / (nxt - prv)
            times[i] = (s0 + span * (i - prv - 1) + 0.01, s0 + span * (i - prv))
    return times


# ───────────── اختياري: فحص الأسطر بالتفريغ (نفس نموذج a03_asr.py) ─────────────
def asr_check(P, lines, model_dir):
    try:
        import sherpa_onnx
    except Exception:
        print('  ℹ️ --check يحتاج sherpa-onnx (pip3 install sherpa-onnx) — تخطّيت الفحص'); return
    md = os.path.expanduser(model_dir)
    enc = sorted(glob.glob(os.path.join(md, '*encoder.int8.onnx'))) or sorted(glob.glob(os.path.join(md, '*encoder.onnx')))
    if not enc:
        print('  ℹ️ لا يوجد نموذج تفريغ في ' + md + ' (نفس نموذج a03_asr.py: --model-dir) — تخطّيت الفحص'); return
    pre = enc[0][:enc[0].index('encoder')]; suf = enc[0][enc[0].index('encoder') + len('encoder'):]
    rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=enc[0], decoder=pre + 'decoder' + suf, tokens=pre + 'tokens.txt',
                                                      language='ar', task='transcribe', num_threads=4)
    print('  🔎 فحص التفريغ لكل سطر (مسودة — قارِن بعينك):')
    for L in lines:
        x = decode(os.path.join(P, L['file']), sr=16000)
        s = rec.create_stream(); s.set_option('max_tokens_per_second', '25')
        s.accept_waveform(16000, np.concatenate([np.zeros(4000, np.float32), x, np.zeros(4000, np.float32)])); rec.decode_stream(s)
        heard = s.result.text.strip()
        ratio = difflib.SequenceMatcher(a=' '.join(norm(w) for w in split_words(L['text'])), b=' '.join(norm(w) for w in split_words(heard)), autojunk=False).ratio()   # تشابه الحروف
        mark = '✓' if ratio >= 0.75 else '⚠'
        print(f'   {mark} {L["id"]} ({ratio:.0%})  النص: «{L["text"]}»\n          المسموع: «{heard}»')
    print('  👉 حيث اختلف المنطوق عن النص: عدّل script.json ليطابق ما قيل فعلاً (الكتابة على الشاشة تتبع ما نُطق).')


async def tts(text, voice, rate, pitch):
    import edge_tts
    try: c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary='WordBoundary')
    except TypeError: c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    audio = bytearray(); words = []
    async for ch in c.stream():
        if ch['type'] == 'audio': audio.extend(ch['data'])
        elif ch['type'] == 'WordBoundary':
            s = ch['offset'] / 1e7; words.append({'w': ch['text'], 's': s, 'e': s + ch['duration'] / 1e7})
    return bytes(audio), words


def find_own(P):
    for nm in OWN_NAMES:
        for ext in OWN_EXT:
            f = os.path.join(P, nm + ext)
            if os.path.exists(f): return f
    return None


def own_voice(a, P, VO, script):
    src = os.path.abspath(a.own); x = decode(src)
    print(f'🎙  صوتك: {os.path.basename(src)} ({len(x)/SR:.1f}s) · التوقيت: {a.align}', flush=True)
    allw, owner = [], []
    for li, L in enumerate(script):
        for w in split_words(L['text']): allw.append(w); owner.append(li)
    if not allw: sys.exit('⛔ script.json فارغ')
    T = None
    if a.align == 'whisper':
        try:
            tmpw = os.path.join(VO, '_own_48k.wav'); write_wav(tmpw, x)
            heard = whisper_words(tmpw, a.whisper_model, prompt=' '.join(L['text'] for L in script)[:600]); os.unlink(tmpw)
            T = align(allw, heard)
        except ImportError:
            print('  ℹ️ openai-whisper غير مثبّت — رجعت إلى --align energy (بلا نموذج)')
    if T is None: T = energy_align(x, allw, {q for q in range(1, len(owner)) if owner[q] != owner[q - 1]})
    r = frames_db(x); spm, thr = speech_mask(r); spi = np.where(spm)[0]
    if not len(spi): sys.exit('⛔ لا يوجد كلام في التسجيل')
    first, last = int(spi[0]), int(spi[-1])
    runs, i = [], first                                    # السكتات الطويلة داخل الكلام
    while i <= last:
        if spm[i]: i += 1; continue
        j = i
        while j <= last and not spm[j]: j += 1
        if not a.keep_silence and j - i >= 45: runs.append((i, j))
        i = j
    keep, seg0 = [], max(0, (first - 12) * HOP)            # 0.12 ث قبل أول كلمة
    for ra, rb in runs:
        keep.append((seg0, (ra + 15) * HOP)); seg0 = (rb - 15) * HOP   # 0.15 ث على كل طرف من السكتة
    keep.append((seg0, min(len(x), (last + 50) * HOP)))  # 0.5 ث بعد آخر كلمة
    F = int(0.008 * SR); pieces, emap, pos = [], [], 0
    for k, (p0, p1) in enumerate(keep):
        sg = x[p0:p1].copy()
        if k > 0: sg[:F] *= np.linspace(0, 1, F)
        if k < len(keep) - 1: sg[-F:] *= np.linspace(1, 0, F)
        pieces.append(sg); emap.append((p0 / SR, p1 / SR, pos / SR)); pos += len(sg)
    y = np.concatenate(pieces)

    def newt(t):
        for p0, p1, p in emap:
            if p0 <= t <= p1: return p + (t - p0)
        for p0, p1, p in emap:
            if t < p0: return p
        return emap[-1][2] + (emap[-1][1] - emap[-1][0])
    Tn = [(newt(s_), newt(e_)) for s_, e_ in T]
    ry = frames_db(y)

    def valley(t0, t1):                                    # أهدأ 10 مللي في النافذة = مكان الحد بين سطرين
        fa = max(0, int(t0 * SR / HOP)); fb = min(len(ry) - 1, int(t1 * SR / HOP))
        if fb <= fa: return int((t0 + t1) / 2 * SR)
        k = fa + int(np.argmin(ry[fa:fb + 1])); return int((k + .5) * HOP)
    lis = [li for li in range(len(script)) if li in owner]
    bounds = [0]
    for lp, li in zip(lis, lis[1:]):
        ip = [q for q, o in enumerate(owner) if o == lp][-1]; inx = [q for q, o in enumerate(owner) if o == li][0]
        t0 = max(Tn[ip][1] - 0.25, Tn[ip][0] + 0.05); t1 = min(Tn[inx][0] + 0.25, Tn[inx][1] - 0.02)
        bounds.append(max(valley(t0, max(t1, t0 + 0.02)), bounds[-1] + HOP))
    bounds.append(len(y))
    lines, bad = [], 0
    for n_, li in enumerate(lis):
        L = script[li]; p0, p1 = bounds[n_], bounds[n_ + 1]; seg = y[p0:p1].copy(); s0 = p0 / SR
        fn = os.path.join(VO, L['id'] + '.wav'); write_wav(fn, seg)
        idx = [q for q, o in enumerate(owner) if o == li]
        dur = len(seg) / SR
        words = [{'w': allw[q], 's': round(min(dur, max(0.0, Tn[q][0] - s0)), 4), 'e': round(min(dur, max(0.0, Tn[q][1] - s0)), 4)} for q in idx]
        lines.append({'id': L['id'], 'text': L['text'], 'file': 'vo/' + L['id'] + '.wav', 'dur': round(dur, 4), 'words': words,
                      'gap_after': 0, 'source': 'own-clean', 'align': a.align, 'orig_start': round(s0, 4), 'orig_end': round(p1 / SR, 4)})
        if n_ > 0:                                         # الحد يجب أن يقع في سكتة لا داخل كلام
            near = float(20 * np.log10(np.sqrt(np.mean(y[max(0, p0 - 240):p0 + 240] ** 2)) + 1e-9))
            loc = float(20 * np.log10(np.sqrt(np.mean(y[max(0, p0 - 14400):p0 + 14400] ** 2)) + 1e-9))
            if near > loc - 14: bad += 1; print(f'  ⚠ حد {L["id"]} عند {s0:.2f}s قريب من كلام ({near:.0f} dB) — راجعه بالسمع')
        print(f'  ✓ {L["id"]}  {s0:6.2f}→{p1/SR:6.2f}s  {len(words)} كلمة')
    write_wav(os.path.join(VO, '_own_clean_full.wav'), y)
    print(f'  التسجيل {len(x)/SR:.1f}s ← بعد تقصير السكتات {len(y)/SR:.1f}s · سكتات مقصّرة {len(runs)} · حدود داخل كلام: {bad}')
    wj = os.path.join(VO, 'words.json')
    json.dump({'voice': 'own:' + os.path.basename(src), 'source': 'own', 'align': a.align, 'lines': lines}, open(wj, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if a.check: asr_check(P, lines, a.model_dir)
    print('  👉 في project.json: "timing": {"keepOriginal": true, "snap": "none"} — حتى تبقى جملك في أماكنها الأصلية')
    print('✅ ' + wj)


def main():
    ap = argparse.ArgumentParser(description='voice.py — صوت فيلم الموشن (صوتك أولاً، وedge-tts المجاني بديلاً)')
    ap.add_argument('proj')
    ap.add_argument('--own', help='تسجيلك للنص (الطريق الافتراضي)')
    ap.add_argument('--tts', action='store_true', help='صوت مولّد مجاني بـedge-tts (pip3 install edge-tts)')
    ap.add_argument('--voice'); ap.add_argument('--rate'); ap.add_argument('--pitch')
    ap.add_argument('--only'); ap.add_argument('--force', action='store_true')
    ap.add_argument('--align', choices=['energy', 'whisper', 'boundary'], default=None)
    ap.add_argument('--whisper-model', default='small')
    ap.add_argument('--keep-silence', action='store_true')
    ap.add_argument('--check', action='store_true', help='تفريغ كل سطر بـsherpa-onnx ومقارنته بالنص')
    ap.add_argument('--model-dir', default='~/.cache/reels-montage/sherpa-onnx-whisper-medium')
    a = ap.parse_args()
    P = os.path.abspath(a.proj); VO = os.path.join(P, 'vo'); os.makedirs(VO, exist_ok=True)
    script = json.load(open(os.path.join(P, 'script.json'), encoding='utf-8'))
    proj = json.load(open(os.path.join(P, 'project.json'), encoding='utf-8'))
    if not a.tts and not a.own: a.own = find_own(P)
    if not a.tts and not a.own:
        sys.exit('⛔ لا يوجد تسجيل. الطريق المفضّل: سجّل النص بصوتك (جملة جملة، بسكتة قصيرة بين الجمل) وضعه في\n'
                 f'   {os.path.join(P, "voice.m4a")}  أو مرّره: --own <ملف>\n'
                 '   البديل المجاني: --tts (صوت مولّد بـedge-tts، يحتاج مرة واحدة: pip3 install edge-tts)')
    if a.own:
        if not os.path.exists(a.own): sys.exit('⛔ ملف التسجيل غير موجود: ' + a.own)
        a.align = a.align if a.align in ('energy', 'whisper') else 'energy'
        return own_voice(a, P, VO, script)

    try:
        import edge_tts  # noqa: F401
    except ImportError:
        sys.exit('⛔ الصوت المولّد يحتاج edge-tts (مجاني، بلا مفتاح). ثبّته مرة واحدة:\n   pip3 install edge-tts\n'
                 '   أو سجّل النص بصوتك ومرّره: --own <ملف> (الطريق المفضّل)')
    a.align = a.align if a.align in ('boundary', 'whisper') else 'boundary'
    pv = proj.get('voice', {}) or {}
    voice = a.voice or pv.get('name') or DEF_TTS_VOICE
    wj = os.path.join(VO, 'words.json'); old = {}
    if os.path.exists(wj):
        try: old = {L['id']: L for L in json.load(open(wj, encoding='utf-8')).get('lines', [])}
        except Exception: old = {}
    only = set(a.only.split(',')) if a.only else None
    lines = []
    print(f'🗣  edge-tts · الصوت {voice} (مجاني) — اسمعه قبل الاعتماد، والفصحى المشكّلة أوضح من اللهجة')
    for L in script:
        v = L.get('voice') or voice; rate = L.get('rate') or a.rate or pv.get('rate') or '+0%'; pitch = L.get('pitch') or a.pitch or pv.get('pitch') or '+0Hz'
        key = hashlib.sha1(json.dumps([L['text'], v, rate, pitch, a.align]).encode()).hexdigest()[:12]
        fn = os.path.join(VO, L['id'] + '.wav'); o = old.get(L['id'])
        if not a.force and (only is None or L['id'] not in only) and o and o.get('hash') == key and os.path.exists(fn):
            o['gap_after'] = L.get('gap_after'); lines.append(o); print(f'  = {L["id"]} (من الذاكرة)'); continue
        audio, words = None, []
        for attempt in range(2):                                # تعثّر شبكة ← محاولة ثانية واحدة فقط
            try: audio, words = asyncio.run(tts(L['text'], v, rate, pitch)); break
            except Exception as e:
                if attempt: raise
                print('  ⚠ edge-tts فشل، محاولة ثانية:', e)
        x = decode(audio); y, shift = trim(x)
        src = 'edge-tts'
        if a.align == 'whisper' or not words:
            sw = split_words(L['text']); done = False
            if a.align == 'whisper':
                tmp = fn + '.tmp.wav'; write_wav(tmp, y)
                try:
                    heard = whisper_words(tmp, a.whisper_model, prompt=L['text']); T = align(sw, heard)
                    words = [{'w': sw[i], 's': T[i][0], 'e': T[i][1]} for i in range(len(sw))]; src = 'edge-tts+whisper'; done = True
                except Exception as e: print('  ℹ️ whisper غير متاح، أستعمل الطاقة:', str(e)[:80])
                finally:
                    if os.path.exists(tmp): os.unlink(tmp)
            if not done:
                T = energy_align(y, sw); words = [{'w': sw[i], 's': T[i][0], 'e': T[i][1]} for i in range(len(sw))]; src = 'edge-tts+energy'
            shift = 0.0
        dur = len(y) / SR
        words = [{'w': w['w'], 's': round(max(0.0, w['s'] - shift), 4), 'e': round(min(dur, max(0.0, w['e'] - shift)), 4)} for w in words]
        write_wav(fn, y)
        lines.append({'id': L['id'], 'text': L['text'], 'file': 'vo/' + L['id'] + '.wav', 'dur': round(dur, 4), 'words': words,
                      'gap_after': L.get('gap_after'), 'source': src, 'voice': v, 'rate': rate, 'pitch': pitch, 'hash': key})
        print(f'  ✓ {L["id"]}  {dur:5.2f}s  {len(words)} كلمة  [{src}]  «{L["text"][:40]}»')
    json.dump({'voice': voice, 'source': 'tts', 'lines': lines}, open(wj, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if a.check: asr_check(P, lines, a.model_dir)
    print('  ⚠ صوت مولّد: قل للمدرب إن إنستغرام قد يطلب وسم AI لهذا الصوت.')
    print('✅ ' + wj)


if __name__ == '__main__':
    main()
