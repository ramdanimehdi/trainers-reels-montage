# Adapted from majedphotos/video-ad-editor beat.py (MIT); see references/majed-source/LICENSE.txt.
# -*- coding: utf-8 -*-
"""كاشف الإيقاع: السرعة (BPM) ومواقع النبضات والضربات القوية من ملف صوت أو فيديو.

  python3 46b_beats.py <ملف_صوت_أو_فيديو> [--out beats.json]
        [--bpm 120]          سرعة يدوية إن جاء الكشف بنصف السرعة الصحيحة أو ضعفها
        [--start 0 --end 0]  نافذة من الملف (الأوقات في المخرج تبدأ من --start = صفر)
        [--offset 0]         إزاحة كل الأوقات بالثواني (سالب = أبكر)
        [--grid]             شبكة ثابتة بالسرعة (للموسيقى الإلكترونية) بدل التتبع المرن
        [--bar 4]            عدد النبضات في المازورة
        [--click]            يكتب <out>.click.wav: الصوت مع نقرة على كل نبضة، للتأكد بالأذن

المخرج beats.json:
  bpm · beats (كل نبضة) · downbeats (أول المازورة) · accents (الضربات القوية) · drops (لحظة انفجار الصوت)
  · strength (قوة كل نبضة 0..1) · onsets ([وقت، قوة] لكل ضربة مسموعة) · duration

بلا librosa: numpy وscipy فقط. تتبّع النبضة بالبرمجة الديناميكية (Ellis 2007).
يستعمله 46_montage.py، ويمكن تشغيله وحده."""
import json, os, subprocess, sys, wave
import numpy as np
from scipy.ndimage import uniform_filter1d, maximum_filter1d
from scipy.signal import find_peaks

SR = 22050
HOP = 256            # 11.6 م.ث لكل فريم: أدق من فريم الفيديو (33 م.ث) بثلاث مرات
NFFT = 1024
LAT = 0.009          # تعويض تبكير النافذة (مقاس على ضربات صناعية معروفة التوقيت)
FR = SR / HOP


def die(m):
    print("❌ " + m)
    sys.exit(2)


def flag(a, name, default, cast=float):
    if name in a:
        i = a.index(name)
        if i + 1 < len(a):
            try:
                return cast(a[i + 1])
            except ValueError:
                die("قيمة %s غير صحيحة: %s" % (name, a[i + 1]))
    return default


def load_audio(path, start=0.0, end=0.0):
    cmd = ["ffmpeg", "-v", "error", "-nostdin"]
    if start > 0:
        cmd += ["-ss", "%.3f" % start]
    cmd += ["-i", path]
    if end > start:
        cmd += ["-t", "%.3f" % (end - start)]
    cmd += ["-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode or not r.stdout:
        die("تعذّرت قراءة الصوت من الملف: " + r.stderr.decode(errors="ignore")[-300:])
    return np.frombuffer(r.stdout, dtype=np.int16).astype(np.float32) / 32768.0


def stft_mag(y):
    pad = NFFT // 2
    y = np.pad(y, (pad, pad), mode="reflect")
    n = 1 + (len(y) - NFFT) // HOP
    win = np.hanning(NFFT).astype(np.float32)
    idx = np.arange(NFFT)[None, :] + HOP * np.arange(n)[:, None]
    out = np.empty((n, NFFT // 2 + 1), dtype=np.float32)
    for a in range(0, n, 2048):                       # على دفعات حتى لا تمتلئ الذاكرة
        out[a:a + 2048] = np.abs(np.fft.rfft(y[idx[a:a + 2048]] * win, axis=1))
    return out


def onset_env(S):
    """تغيّر الطيف الموجب على 40 حزمة لوغاريتمية: الكل، والحزم المنخفضة (الطبل)."""
    freqs = np.linspace(0, SR / 2, NFFT // 2 + 1)
    edges = np.geomspace(30.0, 8000.0, 41)
    B = np.stack([S[:, (freqs >= edges[i]) & (freqs < edges[i + 1])].sum(axis=1) + 1e-9
                  for i in range(40)], axis=1)
    L = np.log1p(100.0 * B / (B.max() + 1e-9))
    flux = np.maximum(0.0, np.diff(L, axis=0, prepend=L[:1]))

    def norm(e):
        e = np.maximum(e - uniform_filter1d(e, size=int(FR * 0.5)), 0)
        return e / (e.max() + 1e-9)
    return norm(flux.mean(axis=1)), norm(flux[:, edges[1:] <= 200].mean(axis=1))


def rms_env(y):
    n = 1 + len(y) // HOP
    yy = np.pad(y, (0, n * HOP - len(y) + NFFT))
    fr = np.lib.stride_tricks.sliding_window_view(yy, NFFT)[::HOP][:n]
    return np.sqrt((fr ** 2).mean(axis=1) + 1e-12)


def grid_fit(m2, bpm):
    """متوسط الغلاف على أفضل شبكة ثابتة بهذه السرعة."""
    P = 60.0 * FR / bpm
    best = 0.0
    for ph in np.arange(0, P, 1.0):
        idx = np.round(np.arange(ph, len(m2), P)).astype(int)
        idx = idx[idx < len(m2)]
        if len(idx):
            best = max(best, float(m2[idx].mean()))
    return best


def estimate_tempo(env, lo=60.0, hi=190.0):
    """مرشحون من الارتباط الذاتي، ثم فحص الشبكة لكل مرشح، مع تفضيل خفيف حول 110."""
    m2 = maximum_filter1d(env, 5)
    e = env - env.mean()
    n = len(e)
    f = np.fft.rfft(e, 2 * n)
    ac = np.fft.irfft(f * np.conj(f))[:n]
    ac /= ac[0] + 1e-9
    cands = set()
    for L in range(int(60 * FR / hi), min(int(60 * FR / lo) + 2, n - 1)):
        if ac[L] > ac[L - 1] and ac[L] >= ac[L + 1] and ac[L] > 0.02:
            for k in (0.5, 1.0, 2.0):
                bpm = 60.0 * FR / L * k
                if lo <= bpm <= hi:
                    cands.add(round(bpm, 1))
    if not cands:
        cands = {120.0}
    scored = []
    for c in sorted(cands):
        g, bpm = max((grid_fit(m2, c + d), c + d) for d in np.arange(-1.5, 1.51, 0.25))
        prior = np.exp(-0.5 * np.log2(bpm / 110.0) ** 2)
        scored.append((g * prior, g, bpm))
    scored.sort(reverse=True)
    _, g, bpm = scored[0]
    if bpm < 75 and grid_fit(m2, bpm * 2) >= 0.85 * g:
        bpm *= 2
    return bpm


def track_beats(env, bpm, tight=100.0):
    """برمجة ديناميكية: كل نبضة قمة في الغلاف، والمسافة بين النبضتين قريبة من الدور."""
    P = 60.0 * FR / bpm
    n = len(env)
    w = np.exp(-0.5 * (np.arange(-int(P), int(P) + 1) / (P / 32.0)) ** 2)
    loc = np.convolve(env, w, mode="same")
    loc = loc / (loc.std() + 1e-9)
    score = loc.copy()
    back = -np.ones(n, dtype=int)
    rng = np.arange(-int(round(2 * P)), -int(round(P / 2)) + 1)
    pen = -tight * np.log(-rng / P) ** 2
    for t in range(n):
        z = t + rng
        m = z >= 0
        if not m.any():
            continue
        cand = score[z[m]] + pen[m]
        k = int(np.argmax(cand))
        if cand[k] > 0:
            score[t] = loc[t] + cand[k]
            back[t] = z[m][k]
    tail = max(1, int(P))
    t = n - tail + int(np.argmax(score[n - tail:]))
    beats = []
    while t >= 0:
        beats.append(t)
        t = back[t]
    beats = np.array(beats[::-1])
    thr = 0.5 * np.median(loc[beats]) if len(beats) else 0       # نبضات السكوت في الطرفين تُحذف
    keep = np.ones(len(beats), bool)
    i = 0
    while i < len(beats) and loc[beats[i]] < thr:
        keep[i] = False
        i += 1
    j = len(beats) - 1
    while j > i and loc[beats[j]] < thr:
        keep[j] = False
        j -= 1
    return beats[keep]


def grid_beats(env, bpm, n):
    P = 60.0 * FR / bpm
    best, bp = -1, 0.0
    for ph in np.arange(0, P, 0.5):
        idx = np.round(np.arange(ph, n, P)).astype(int)
        v = env[idx[idx < n]].sum()
        if v > best:
            best, bp = v, ph
    idx = np.round(np.arange(bp, n, P)).astype(int)
    return idx[idx < n]


def refine(beats, env, rad=2):
    """يقرّب كل نبضة إلى أعلى قمة قريبة (±23 م.ث)."""
    return np.array([max(0, b - rad) + int(np.argmax(env[max(0, b - rad):min(len(env), b + rad + 1)]))
                     for b in beats])


def analyse(src, bpm_manual=0.0, start=0.0, end=0.0, offset=0.0, grid=False, bar=4):
    y = load_audio(src, start, end)
    dur = len(y) / SR
    if dur < 1.0:
        die("الصوت أقصر من ثانية، لا يكفي للكشف.")
    env, low = onset_env(stft_mag(y))
    mix = 0.6 * env + 0.4 * low
    rms = rms_env(y)[:len(env)]
    bpm = bpm_manual if bpm_manual > 0 else estimate_tempo(mix)
    bi = grid_beats(mix, bpm, len(mix)) if grid else refine(track_beats(mix, bpm), mix)
    bi = np.unique(bi)
    if len(bi) < 2:
        die("لم أجد نبضات واضحة. جرّب --bpm يدوياً أو --grid.")
    if not bpm_manual:
        bpm = 60.0 * FR / float(np.median(np.diff(bi)))

    rad = int(0.05 * FR)
    strength = np.array([max(mix[max(0, b - rad):b + rad + 1].max(), 0) for b in bi])
    lowS = np.array([low[max(0, b - rad):b + rad + 1].max() for b in bi])
    half = int(0.5 * 60 * FR / bpm)
    pw = np.array([rms[max(0, b - half):b + half + 1].mean() for b in bi]) ** 2
    sN = np.clip(strength / (np.percentile(strength, 95) + 1e-9), 0, 1)

    # أول المازورة: الطور الذي مجموع طبله أعلى
    ph = int(np.argmax([lowS[p::bar].sum() + 0.5 * strength[p::bar].sum() for p in range(bar)]))
    down = set(range(ph, len(bi), bar))

    # الانفجار: قدرة المازورة التالية أعلى بـ4.5 ديسبل أو أكثر من السابقة
    nb = len(bi)
    jump = np.full(nb, -99.0)
    for i in range(bar, nb - bar + 1):
        jump[i] = 10 * np.log10((pw[i:i + bar].mean() + 1e-12) / (pw[i - bar:i].mean() + 1e-12))
    drops = []
    for i in range(bar, nb - bar + 1):
        if jump[i] >= 4.5 and jump[i] >= jump[max(0, i - 2):i + 3].max():
            if not drops or i - drops[-1] >= 2 * bar:
                drops.append(i)

    dn = sorted(down)
    acc = sorted(set(i for i in dn if sN[i] >= 0.45 * np.median(sN[dn]) + 0.1)
                 | set(np.where(sN >= np.percentile(sN, 85))[0].tolist()) | set(drops))
    pk, pr = find_peaks(mix, height=0.12, prominence=0.08, distance=int(0.08 * FR))

    T = lambda i: round(float(i) / FR + offset + LAT, 3)
    return {
        "bpm": round(float(bpm), 2),
        "beats": [T(b) for b in bi],
        "downbeats": [T(bi[i]) for i in dn],
        "accents": [T(bi[i]) for i in acc],
        "drops": [T(bi[i]) for i in drops],
        "strength": [round(float(v), 3) for v in sN],
        "onsets": [[round(p / FR + offset + LAT, 3), round(float(h), 3)] for p, h in zip(pk, pr["peak_heights"])],
        "duration": round(dur, 3), "offset": offset, "bar": bar,
        "mode": "grid" if grid else "track", "source": os.path.basename(src),
    }, y


def write_click(y, res, path):
    cy = y.copy() * 0.6
    acc = set(res["accents"])
    for b in res["beats"]:
        n = int(0.04 * SR)
        tt = np.arange(n) / SR
        k = (0.7 if b in acc else 0.4) * np.sin(2 * np.pi * (1800 if b in acc else 1000) * tt) * np.exp(-tt * 90)
        s0 = int((b - res["offset"] - LAT) * SR)
        e0 = min(len(cy), s0 + n)
        if 0 <= s0 < e0:
            cy[s0:e0] += k[:e0 - s0]
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((np.clip(cy, -1, 1) * 32767).astype(np.int16).tobytes())


def main():
    a = sys.argv[1:]
    if not a or a[0].startswith("-"):
        print(__doc__)
        sys.exit(1)
    src = a[0]
    if not os.path.exists(src):
        die("الملف غير موجود: " + src)
    out = flag(a, "--out", os.path.join(os.path.dirname(os.path.abspath(src)), "beats.json"), str)
    res, y = analyse(src, flag(a, "--bpm", 0.0), flag(a, "--start", 0.0), flag(a, "--end", 0.0),
                     flag(a, "--offset", 0.0), "--grid" in a, int(flag(a, "--bar", 4)))
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    json.dump(res, open(out, "w"), ensure_ascii=False, indent=1)
    print("🥁 %.1f نبضة/دقيقة · %d نبضة · %d ضربة قوية · %d انفجار · %.1f ث"
          % (res["bpm"], len(res["beats"]), len(res["accents"]), len(res["drops"]), res["duration"]))
    print("   أول النبضات:", " ".join("%.2f" % b for b in res["beats"][:8]))
    if res["bpm"] > 150:
        print("⚠️  السرعة %.0f: إن بدا القطع سريعاً جداً أعد بـ--bpm %.0f" % (res["bpm"], res["bpm"] / 2))
    elif res["bpm"] < 80:
        print("⚠️  السرعة %.0f: إن بدت نصف الصحيحة أعد بـ--bpm %.0f" % (res["bpm"], res["bpm"] * 2))
    print("✅ " + out)
    if "--click" in a:
        cp = os.path.splitext(out)[0] + ".click.wav"
        write_click(y, res, cp)
        print("🔊 %s: النقرة يجب أن تقع مع الطبل." % cp)


if __name__ == "__main__":
    main()
