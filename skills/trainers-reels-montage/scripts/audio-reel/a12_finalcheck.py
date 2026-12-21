# -*- coding: utf-8 -*-
"""الفحص النهائي الآلي قبل التسليم — python3 finalcheck.py <final.mp4> [<work>] [--json]
الفكرة من majedphotos/video-ad-editor 19_seam_check.py final (MIT) و openfilm «look --full»، مكتوب لخطّنا.
يفحص الملف النهائي نفسه لا الخطة:
  الشكل (1080×1920 · 30 ثابتة · h264 · yuv420p · صوت aac) · فكّ الملف كاملاً بلا أخطاء · مزامنة مدة الصوت والصورة
  سواد (≥2 ث وسط الفيديو ❌ · أقصر ⚠️) · تجمّد ≥2.5 ث ⚠️ · ومضة بيضاء/سوداء لإطار واحد ⚠️
  الصوت: \u200e-14±1 LUFS · ذروة ≤ \u200e-1.0 dBTP · سكتة >2 ث وسط الكلام ⚠️ · ذيل صامت للنهاية
  وسوم الألوان bt709 · الحجم (فوق 30 م.ب لا يُكتب في مجلده ⚠️)
  ومع <work>/caps.json: تداخل البطاقات ❌ · بطاقة أقصر من 0.7 ث ⚠️ · آخر بطاقة بعد نهاية الفيديو ❌
  فحص المشاهدة ⚠️ فقط (a16_watch.py): دخول الهوك · أطول ركود بصري (≥4 ث) · ذيل النهاية. يُتخطّى بـ --no-watch
❌ = لا تسلّم (رمز الخروج 3) · ⚠️ = انظر وقرّر · ✓ = سليم."""
import json, os, re, subprocess, sys

def run(cmd):
    if cmd[0] == "ffmpeg": cmd = [cmd[0], "-nostdin", "-hide_banner"] + cmd[1:]
    return subprocess.run(cmd, capture_output=True, text=True, errors="replace", stdin=subprocess.DEVNULL)

def main(a):
    js = "--json" in a; nw = "--no-watch" in a; a = [x for x in a if not x.startswith("--")]
    if not a: sys.exit(__doc__)
    F = a[0]; W = a[1] if len(a) > 1 else None
    R = []
    def add(lv, k, m): R.append((lv, k, m))
    info = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", F]).stdout or "{}")
    st = info.get("streams") or []
    vs = next((s for s in st if s.get("codec_type") == "video"), None)
    au = next((s for s in st if s.get("codec_type") == "audio"), None)
    if not vs:
        add("fail", "format", "لا مسار فيديو — الملف مكسور"); return report(R, F, js)
    fr = lambda r: (lambda p: float(p[0]) / float(p[1]) if float(p[1]) else 0)(str(r).split("/"))
    dur = float((info.get("format") or {}).get("duration") or 0)
    w, h = int(vs.get("width", 0)), int(vs.get("height", 0)); fps = fr(vs.get("avg_frame_rate", "0/1"))
    size = int((info.get("format") or {}).get("size") or 0) / 1048576
    desc = f"{w}×{h} · {fps:.2f} إطار/ث · {vs.get('codec_name')} · {vs.get('pix_fmt')} · {dur:.2f} ث · {size:.1f} م.ب"
    bad = []
    if (w, h) != (1080, 1920): bad.append("المقاس")
    if abs(fps - 30) > 0.05: bad.append("معدل الإطارات")
    if vs.get("codec_name") != "h264": bad.append("الترميز")
    if vs.get("pix_fmt") != "yuv420p": bad.append("صيغة البكسل")
    if not au: bad.append("لا صوت")
    add("fail" if bad else "ok", "format", desc + (" — خلل: " + "، ".join(bad) if bad else ""))
    if size > 30: add("warn", "size", f"{size:.1f} م.ب — أكبر من 30 فلا يُكتب في مجلده مباشرة (استعمل encode_fit.sh)")
    tags = [vs.get("color_primaries"), vs.get("color_transfer"), vs.get("color_space")]
    add("ok" if all(t == "bt709" for t in tags) else "warn", "color", "وسوم الألوان: " + " / ".join(str(t) for t in tags))
    if au:
        ad = float(au.get("duration") or dur); vd = float(vs.get("duration") or dur)
        add("fail" if abs(ad - vd) > 0.15 else "ok", "sync", f"مدة الصوت {ad:.2f} · الصورة {vd:.2f}")
    # فكّ كامل + سواد + تجمّد + إحصاء الإضاءة في تمريرة واحدة
    p = run(["ffmpeg", "-v", "info", "-nostats", "-i", F, "-vf",
             "blackdetect=d=0.15:pix_th=0.08,freezedetect=n=0.002:d=2.5,signalstats,metadata=print:key=lavfi.signalstats.YAVG",
             "-af", "ebur128=peak=true,silencedetect=n=-45dB:d=2", "-f", "null", "-"])
    dec = [l for l in p.stderr.splitlines() if "Parsed_" not in l and
           re.search(r"(Invalid NAL|error while decoding|corrupt|concealing|missing picture|non-existing PPS|Invalid data|partial file|moov atom not found)", l, re.I)]
    add("fail" if dec else "ok", "decode", "فكّ الملف كاملاً: " + ("أخطاء — " + dec[0][:120] if dec else "بلا أخطاء"))
    for m in re.finditer(r"black_start:([\d.]+) black_end:([\d.]+) black_duration:([\d.]+)", p.stderr):
        s, e, d = map(float, m.groups())
        if s < 0.05 or e > dur - 0.1: continue
        add("fail" if d >= 2 else "warn", "black", f"سواد {d:.2f} ث عند {s:.2f}")
    for m in re.finditer(r"freeze_start: ([\d.]+)[\s\S]*?freeze_duration: ([\d.]+)", p.stderr):
        s, d = map(float, m.groups())
        if s + d < dur - 0.8: add("warn", "freeze", f"صورة ثابتة {d:.1f} ث عند {s:.1f} (لوح كامل؟ تأكّد أن فيه حركة)")
    ys = [float(x) for x in re.findall(r"lavfi\.signalstats\.YAVG=([\d.]+)", p.stdout + p.stderr)]
    fl = [i for i in range(1, len(ys) - 1) if abs(ys[i] - ys[i-1]) > 60 and abs(ys[i] - ys[i+1]) > 60]
    if fl: add("warn", "flash", "ومضة إطار واحد عند " + "، ".join(f"{i/30:.2f}" for i in fl[:5]))
    mI = re.findall(r"I:\s+(-?[\d.]+) LUFS", p.stderr); mP = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", p.stderr)
    if mI:
        I = float(mI[-1]); P = float(mP[-1]) if mP else 0
        add("ok" if abs(I + 14) <= 1 else "warn", "loud", f"الجهارة {I:.1f} LUFS (الهدف \u200e-14)")
        add("ok" if P <= -1.0 else "warn", "peak", f"الذروة {P:.1f} dBTP (الحد \u200e-1.0)")
    for m in re.finditer(r"silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)", p.stderr):
        s, e = map(float, m.groups())
        if s > 0.5 and e < dur - 0.3: add("warn", "silence", f"سكتة {e-s:.1f} ث عند {s:.1f}")
    # الكابشن
    if W and os.path.exists(os.path.join(W, "caps.json")):
        c = json.load(open(os.path.join(W, "caps.json"), encoding="utf-8")); cards = c.get("cards", [])
        ov = [i for i in range(1, len(cards)) if cards[i]["s"] < cards[i-1]["e"] - 0.02]
        sh = [i for i, k in enumerate(cards) if k["e"] - k["s"] < 0.7]
        add("fail" if ov else "ok", "caps", f"{len(cards)} بطاقة" + (f" — تداخل عند {', '.join(str(i+1) for i in ov[:6])}" if ov else " بلا تداخل"))
        if sh: add("warn", "caps_short", "بطاقات أقصر من 0.7 ث: " + "، ".join(str(i+1) for i in sh[:8]))
        if cards and cards[-1]["e"] > dur + 0.05: add("fail", "caps_end", f"آخر بطاقة تنتهي {cards[-1]['e']:.2f} بعد نهاية الفيديو {dur:.2f}")
    # الوجه (2.18): نتيجة a22_face_check.js — لا حرف على الوجه
    if W and os.path.isdir(os.path.join(W, "vfr")) and os.listdir(os.path.join(W, "vfr")):
        fc = os.path.join(W, "facecheck.json")
        if not os.path.exists(fc): add("warn", "face", "الوجه لم يُفحص — شغّل a22_face_check.js <work> (\u200e--vfr لمجلد الفريمات الذي رسمت منه)")
        else:
            j = json.load(open(fc, encoding="utf-8")); h = j.get("hits", [])
            if os.path.exists(os.path.join(W, "out")) and os.path.getmtime(fc) < max(os.path.getmtime(os.path.join(W, "out")), os.path.getmtime(os.path.join(W, "compose.html")) if os.path.exists(os.path.join(W, "compose.html")) else 0):
                add("warn", "face", "facecheck.json أقدم من آخر رسم — أعد a22_face_check.js")
            elif h:
                w = max(h, key=lambda x: x["cov"]); add("fail", "face", f"الرسم يغطي {w['cov']*100:.0f}٪ من الوجه عند {w['t']:.2f} ث ({len(h)} لحظة)")
            else: add("ok", "face", f"الوجه: لا شيء مرسوم عليه ({j.get('checked', 0)} لحظة)")
    # فحص المشاهدة (استرشادي: ⚠️ فقط، لا يمنع التسليم) — a16_watch.py
    if not nw:
        try:
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            import a16_watch
            for lv, k, m in a16_watch.check(F, dur, W): add(lv, k, m)
        except Exception as e:
            add("ok", "watch", f"فحص المشاهدة تخطّيته ({type(e).__name__})")
    return report(R, F, js)

def report(R, F, js):
    fails = sum(1 for r in R if r[0] == "fail"); warns = sum(1 for r in R if r[0] == "warn")
    if js: print(json.dumps({"file": F, "fail": fails, "warn": warns, "items": R}, ensure_ascii=False, indent=1))
    else:
        ic = {"ok": "✓", "warn": "⚠️", "fail": "❌"}
        print("الفحص النهائي:", os.path.basename(F))
        for lv, k, m in R: print(f"  {ic[lv]} {m}")
        print(("❌ لا تسلّم" if fails else "✓ صالح للتسليم") + f" — {fails} ❌ · {warns} ⚠️")
    sys.exit(3 if fails else 0)

if __name__ == "__main__": main(sys.argv[1:])
