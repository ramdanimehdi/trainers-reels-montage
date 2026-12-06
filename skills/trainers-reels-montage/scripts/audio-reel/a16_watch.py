# -*- coding: utf-8 -*-
"""فحص المشاهدة (استرشادي) قبل التسليم — يقيس ما قد يدفع المشاهد إلى التخطي، ولا يمنع التسليم أبداً.

  python3 a16_watch.py <reel.mp4> [<work>]            فحص ريل واحد (يُستدعى أيضاً من a12_finalcheck.py)
  python3 a16_watch.py <A.mp4> <B.mp4> [--names أ ب]   مقارنة نسختين بجدول واحد

ما يقيسه (من الملف النهائي نفسه، بـffmpeg وnumpy):
  • دخول الهوك: أول كلمة منطوقة · أول تغيّر واضح · أول بطاقة كابشن (من <work>/caps.json إن وُجد)
  • أطول ركود بصري (ثوانٍ متتالية بلا تغيّر في الصورة) ونسبة الثواني الثابتة
  • النهاية: كم ثانية بعد آخر تغيّر واضح

القاعدة خلفها: الانتباه يتجدد بتغيّر (قطع، كلمة جديدة، زوم، صوت). ثانيتان صامتتان بصرياً مقبولتان،
وأكثر من 4 ثوانٍ بلا أي تغيير خطر نزول. هذا تقدير من القياسات لا توقّع للأداء، فالحكم النهائي بالعين.
الفكرة من إطار «الاستجابة التوجيهية» والحمولة المبكرة في video-psych-analyzer (أديب السباعي)؛ الكود مكتوب لخطّنا ولا ينقل منه شيئاً."""
import json, os, re, subprocess, sys

FPS = 10                 # عينات التغيّر في الثانية
PIX_DELTA = 20           # فرق السطوع (من 255) الذي يُحسب تغيّراً في البكسل
STILL_PCT = 0.35         # نسبة البكسلات المتغيّرة (٪) تحت هذا في ثانية كاملة = ثانية «ثابتة»
EVENT_PCT = 2.5          # قفزة بين إطارين فوق هذا = تغيّر واضح (قطع، كلمة جديدة، ظهور عنصر)
LONG_STILL_WARN = 4.0    # ثوانٍ
FIRST_VOICE_WARN = 0.4
FIRST_EVENT_WARN = 3.0
FIRST_CARD_WARN = 0.8
END_TAIL_WARN = 7.0

def _run(cmd, binary=False):
    return subprocess.run(cmd, capture_output=True, stdin=subprocess.DEVNULL, text=not binary,
                          errors=None if binary else "replace")

def measure(F, W=None):
    """يرجع قاموس القياسات أو None إن لم يتوفر numpy."""
    try:
        import numpy as np
    except Exception:
        return None
    fw, fh = 72, 128
    p = _run(["ffmpeg", "-nostdin", "-hide_banner", "-v", "error", "-i", F, "-vf",
              f"fps={FPS},scale={fw}:{fh}:flags=area,format=gray", "-f", "rawvideo", "-pix_fmt", "gray", "-"], True)
    raw = np.frombuffer(p.stdout, dtype=np.uint8)
    n = raw.size // (fw * fh)
    if n < 3:
        return None
    fr = raw[: n * fw * fh].reshape(n, fw * fh).astype(np.int16)
    ch = (np.abs(np.diff(fr, axis=0)) >= PIX_DELTA).mean(axis=1) * 100  # ٪ البكسلات المتغيّرة بين إطارين
    dur = n / FPS
    secs = int(dur)
    per = [float(ch[i * FPS: (i + 1) * FPS].mean()) for i in range(secs)] if secs else []
    still = [v < STILL_PCT for v in per]
    best = cur = 0; best_at = 0.0; start = 0
    for i, s in enumerate(still):
        if s:
            if cur == 0: start = i
            cur += 1
            if cur > best: best, best_at = cur, start
        else:
            cur = 0
    ev = [i for i, v in enumerate(ch) if v > EVENT_PCT]
    first_event = (ev[0] + 1) / FPS if ev else None
    last_event = (ev[-1] + 1) / FPS if ev else None
    # أول كلمة منطوقة: نهاية السكتة المبدئية
    a = _run(["ffmpeg", "-nostdin", "-hide_banner", "-i", F, "-af", "silencedetect=n=-38dB:d=0.05", "-vn", "-f", "null", "-"]).stderr
    first_voice = 0.0
    m = re.search(r"silence_start: (-?[\d.]+)[\s\S]*?silence_end: ([\d.]+)", a)
    if m and float(m.group(1)) <= 0.05:
        first_voice = float(m.group(2))
    first_card = None
    if W and os.path.exists(os.path.join(W, "caps.json")):
        try:
            cards = json.load(open(os.path.join(W, "caps.json"), encoding="utf-8")).get("cards", [])
            if cards: first_card = float(cards[0]["s"])
        except Exception:
            pass
    return {"duration": round(dur, 2), "first_voice_s": round(first_voice, 2),
            "first_event_s": None if first_event is None else round(first_event, 2),
            "first_card_s": None if first_card is None else round(first_card, 2),
            "longest_still_s": best, "longest_still_at": best_at,
            "still_pct": round(100 * sum(still) / max(len(still), 1)),
            "events_per_10s": round(len(ev) / max(dur, 1) * 10, 1),
            "end_tail_s": None if last_event is None else round(dur - last_event, 2)}

def check(F, dur=None, W=None):
    """قائمة (مستوى، مفتاح، رسالة) بمستويات ok/warn فقط."""
    m = measure(F, W)
    if not m:
        return [("ok", "watch", "فحص المشاهدة: تخطّيته (يحتاج numpy)")]
    R = []
    parts = [f"أول صوت {m['first_voice_s']} ث"]
    parts.append("أول تغيّر واضح " + (f"{m['first_event_s']} ث" if m["first_event_s"] is not None else "لا يوجد"))
    if m["first_card_s"] is not None: parts.append(f"أول كابشن {m['first_card_s']} ث")
    bad = []
    if m["first_voice_s"] > FIRST_VOICE_WARN: bad.append("سكتة في البداية")
    if m["first_event_s"] is None or m["first_event_s"] > FIRST_EVENT_WARN: bad.append("لا تغيّر واضح قبل الثانية 3")
    if m["first_card_s"] is not None and m["first_card_s"] > FIRST_CARD_WARN: bad.append("الكابشن متأخر")
    R.append(("warn" if bad else "ok", "watch_hook", "دخول الهوك: " + " · ".join(parts) + (" — " + "، ".join(bad) if bad else "")))
    ls = m["longest_still_s"]
    msg = f"أطول ركود بصري {ls} ث" + (f" عند الثانية {m['longest_still_at']:.0f}" if ls else "") + f" · ثواني ثابتة {m['still_pct']}٪ · أحداث/10ث {m['events_per_10s']}"
    R.append(("warn" if ls >= LONG_STILL_WARN else "ok", "watch_still", msg + (" — جدّد الانتباه هنا (كلمة، زوم، قطع، عنصر)" if ls >= LONG_STILL_WARN else "")))
    if m["end_tail_s"] is not None:
        R.append(("warn" if m["end_tail_s"] >= END_TAIL_WARN else "ok", "watch_end",
                  f"النهاية: {m['end_tail_s']} ث بعد آخر تغيّر واضح" + (" — طويلة" if m["end_tail_s"] >= END_TAIL_WARN else "")))
    return R

ROWS = [("duration", "المدة", "ث", None), ("first_voice_s", "أول صوت", "ث", "low"),
        ("first_event_s", "أول تغيّر واضح", "ث", "low"), ("first_card_s", "أول كابشن", "ث", "low"),
        ("longest_still_s", "أطول ركود", "ث", "low"), ("still_pct", "ثواني ثابتة", "٪", "low"),
        ("events_per_10s", "أحداث/10ث", "", "high"), ("end_tail_s", "ذيل النهاية", "ث", "low")]

def compare(files, names, W=None):
    ms = [measure(f, W) for f in files]
    if not all(ms):
        sys.exit("تعذّر القياس (يحتاج numpy وفيديو سليماً)")
    print("مقارنة المشاهدة:  " + "  |  ".join(names))
    wins = [0] * len(ms)
    for k, lab, u, good in ROWS:
        vals = [m[k] for m in ms]
        mark = [""] * len(ms)
        nums = [v for v in vals if v is not None]
        if good and len(nums) == len(vals) and len(set(nums)) > 1:
            best = min(nums) if good == "low" else max(nums)
            for i, v in enumerate(vals):
                if v == best: mark[i] = " ★"; wins[i] += 1
        print(f"  {lab:<16}" + "  |  ".join(f"{('—' if v is None else str(v) + u)}{mark[i]}" for i, v in enumerate(vals)))
    print("★ = الأفضل بالقياس. لا تحسم القياساتُ وحدها: شاهد أول 3 ثوانٍ والنهاية بالعين، ولا تقارن نسختين مختلفتين كثيراً في المدة.")

def main(a):
    names = None
    if "--names" in a:
        i = a.index("--names"); names = a[i + 1:]; a = a[:i]
    if not a: sys.exit(__doc__)
    if len(a) >= 2 and a[1].lower().endswith((".mp4", ".mov", ".m4v")):
        compare(a[:2], (names or ["أ", "ب"])[:2]); return
    F = a[0]; W = a[1] if len(a) > 1 else None
    print("فحص المشاهدة:", os.path.basename(F))
    ic = {"ok": "✓", "warn": "⚠️"}
    for lv, k, m in check(F, None, W): print(f"  {ic[lv]} {m}")

if __name__ == "__main__": main(sys.argv[1:])
