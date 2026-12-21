# Adapted from majedphotos/video-ad-editor 24_podcast_wide.py (MIT); see references/majed-source/LICENSE.txt.
# -*- coding: utf-8 -*-
"""حلقة البودكاست كاملة 16:9 لليوتيوب (1920×1080) من عمل 15_podcast.py نفسه: لا ريل.

  python3 47_podcast_wide.py all    <work> [--captions] [--preview 60]     ← كل الخطوات
  python3 47_podcast_wide.py prep   <work>        ← وجوه الكادر الكامل · واسعة أم قريبة · من يتكلم (wide/)
  python3 47_podcast_wide.py plan   <work> [--min 2] [--wide-every 40] [--split on|off] [--zoom 1.12]
  python3 47_podcast_wide.py render <work> [--captions] [--preview 60] [--from 0] [--out <work>/episode-wide.mp4]
  python3 47_podcast_wide.py sheet  <work> [فيديو]   ← ورقة 12 لقطة مرقّمة بالوقت

يحتاج أولاً واحداً من اثنين:
  python3 15_podcast.py prep <work> <مجلد_الكاميرات>     ← حلقة قصيرة (دقائق): مزامنة وصوت وتفريغ
  python3 47_podcast_wide.py sync <work> <مجلد_الكاميرات> ← حلقة طويلة: مزامنة وصوت فقط (خفيف)،
      ثم للكابشن: python3 majed/long_transcribe.py <work>/a.wav <work>/tr
اللقطات:
  cam   = كاميرا المتكلم ملء الكادر (الطولية في الوسط فوق نسخة مموهة منها)، وزوم خفيف بالتناوب
  wide  = الكاميرا التي فيها شخصان أو أكثر: الافتتاحية، والسكتات، ولقطة كل --wide-every ث
  split = الشخصان جنباً إلى جنب بخط بلون التمييز: حوار سريع، أو بدل الواسعة إن لم توجد
الكابشن (--captions) بأسلوبنا: أبيض عريض، الكلمة الحالية بلون التمييز، كلمتان ساخنتان بشريحة.
الصوت من الكاميرا الأعلى (master.m4a)، معايَر \u200e-14 LUFS وذروة ≤ \u200e-1.5. لا قص سكتات: الحلقة كما قيلت.
المخرج: episode-wide.mp4 · episode-wide.srt (مع --captions) · wide/edl.json · sheet-wide.jpg. ماك فقط (Vision)."""
import importlib.util, json, os, re, shutil, statistics, subprocess, sys
import numpy as np

SC = os.path.dirname(os.path.abspath(__file__))
OW, OH, FPS = 1920, 1080, 30
LOF = 8                                   # فريمات/ث لراصد الوجه والفم (3 عيّنات على الأقل في كل نصف ثانية)
CAP_H, CAP_Y, CAP_FS = 230, 1080 - 230 - 34, 70   # شريط الكابشن أسفل الكادر وحجم خطه


def _mod(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(SC, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


P = _mod("pod15", "15_podcast.py")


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


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, errors="replace")


def jload(p):
    return json.load(open(p, encoding="utf-8"))


def jsave(p, d):
    json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


# ───────────────────────── sync (بديل خفيف لـ15 prep للحلقة الطويلة) ─────────────────────────
AUD = (".wav", ".m4a", ".mp3", ".aac", ".flac")


def cmd_sync(W, a):
    """مزامنة بالصوت + الصوت الرئيسي فقط، بلا فريمات كاملة ولا تفريغ (حلقة ساعة لا تحتمل 30 فريماً/ث لكل كاميرا).
    ملف مايك مستقل في المجلد واسمه فيه audio أو mic أو zoom أو rode أو «صوت» يصير الصوت الرئيسي."""
    args = [x for x in a if not x.startswith("--")]
    if not args:
        die("sync <work> <مجلد_الكاميرات | ملف1 ملف2 …>")
    os.makedirs(W, exist_ok=True)
    files = sorted(os.path.join(args[0], f) for f in os.listdir(args[0])) if len(args) == 1 and os.path.isdir(args[0]) \
        else [os.path.abspath(x) for x in args]
    vids = [f for f in files if f.endswith(P.VID_EXT)]
    mics = [f for f in files if f.lower().endswith(AUD) and any(k in os.path.basename(f).lower()
                                                                  for k in ("audio", "mic", "zoom", "rode", "صوت"))]
    if len(vids) < 2:
        die("أحتاج كاميرتين على الأقل.")
    cams = []
    for i, f in enumerate(vids):
        cams.append(dict(P.probe(f), id=i + 1, file=os.path.abspath(f), name=os.path.basename(f), offset=0.0,
                         defects=[], faces={"ok": True, "cx": 0.5, "cy": 0.35, "h": 0.15}, kind="person"))
        P.wav16(f, os.path.join(W, "a%d.wav" % (i + 1)))
    e1 = P.envelope(P.readwav(os.path.join(W, "a1.wav")))
    same_audio = True
    for c in cams[1:]:
        off, peak = P.xcorr_offset(e1, P.envelope(P.readwav(os.path.join(W, "a%d.wav" % c["id"]))))
        c["offset"], c["sync_peak"] = round(off, 3), round(peak, 3)
        same_audio = same_audio and peak >= 0.98
    start = max(0.0, max(c["offset"] for c in cams))
    total = round(min(c["offset"] + c["dur"] for c in cams) - start, 3)
    src, off = None, 0.0
    if mics:
        P.wav16(mics[0], os.path.join(W, "ext.wav"))
        off, peak = P.xcorr_offset(e1, P.envelope(P.readwav(os.path.join(W, "ext.wav"))))
        src = mics[0]
        print("الصوت الرئيسي: %s (مزامنة %.2f)" % (os.path.basename(src), peak))
    else:
        best = None
        for c in cams:
            x = P.readwav(os.path.join(W, "a%d.wav" % c["id"]))
            s0 = int((start - c["offset"]) * 16000)
            seg = x[s0:s0 + int(total * 16000)]
            c["rms"] = float(np.sqrt((seg * seg).mean())) if len(seg) else 0.0
            best = c if best is None or c["rms"] > best["rms"] else best
        src, off = best["file"], best["offset"]
        print("الصوت الرئيسي: من %s" % best["name"])
    for c in cams:
        c["master_audio"] = c["file"] == src
    ss = "%.3f" % (start - off)
    run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-ss", ss, "-t", "%.3f" % total, "-i", src, "-vn", "-ac", "1",
         "-ar", "16000", os.path.join(W, "a.wav")])
    run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-ss", ss, "-t", "%.3f" % total, "-i", src, "-vn", "-c:a", "aac",
         "-b:a", "192k", "-ar", "48000", os.path.join(W, "master.m4a")])
    jsave(os.path.join(W, "cams.json"), {"start": start, "total": total, "same_audio": same_audio,
                                         "same_person": False, "cams": cams})
    if not os.path.exists(os.path.join(W, "cut.json")):
        jsave(os.path.join(W, "cut.json"), {"keep": [[0, total]], "total": total, "src_dur": total})
    weak = [c["name"] for c in cams[1:] if c.get("sync_peak", 1) < 0.25]
    print("المزامنة:", " · ".join("كام%d %+.2f ث (تطابق %.2f)" % (c["id"], c["offset"], c.get("sync_peak", 1))
                                   for c in cams[1:]), "· المشترك %.1f د" % (total / 60))
    if weak:
        print("⚠️ مزامنة ضعيفة: %s. صفّق أول التصوير أو تأكد أن كل كاميرا سجّلت صوتاً." % "، ".join(weak))
    print("للكابشن: python3 scripts/majed/long_transcribe.py %s %s" % (os.path.join(W, "a.wav"), os.path.join(W, "tr")))


# ───────────────────────── prep ─────────────────────────
def speaker_timeline(D, cams, start, total, same_audio, WIN=0.5):
    """من يتكلم كل نصف ثانية. مثل 15_podcast.py لكن على الكادر الكامل (8 فريمات/ث)، ومع مايك لكل كاميرا
    يكون **الصوت هو الحَكَم** (وزن 2) والفم مساعداً: المستمع قد يحرّك فمه، ومايكه لا يكذب. الصوت المشترك: الفم وحده.
    سكتة حقيقية (كل المايكات هادئة) = 0. يكتب wide/speak.json."""
    nwin = int(total / WIN) + 1
    ids = [c["id"] for c in cams]
    mo, valid = {}, {}
    for c in cams:
        rows = jload(os.path.join(D, "bt", "face%d.json" % c["id"]))
        m = np.array([r.get("mouth", np.nan) for r in rows], dtype=float)
        sc, vd = np.zeros(nwin), np.zeros(nwin, dtype=bool)
        for k in range(nwin):
            seg = m[int(k * WIN * LOF):int((k + 1) * WIN * LOF)]
            seg = seg[~np.isnan(seg)]
            if len(seg) >= 3:
                sc[k], vd[k] = seg.std(), True
        thr = np.percentile(sc[vd], 35) if vd.any() else 0
        mo[c["id"]], valid[c["id"]] = np.clip(sc / (thr + 1e-6), 0, 3), vd
    same, diag = False, ""
    if len(ids) >= 2:
        a, b = mo[ids[0]], mo[ids[1]]
        ok = valid[ids[0]] & valid[ids[1]]
        if ok.sum() >= 8 and a[ok].std() > 0 and b[ok].std() > 0:
            r = float(np.corrcoef(a[ok], b[ok])[0, 1])
            A, B = a[ok] > 0.8, b[ok] > 0.8
            jac = float((A & B).sum() / max(1, (A | B).sum()))
            same = (r > 0.55) or (jac > 0.65 and r > 0.3)
            diag = "تطابق الفم r=%.2f" % r
    en, quiet = {}, np.zeros(nwin, dtype=bool)
    raw = []
    for c in cams:
        x = P.readwav(os.path.join(D, "a%d.wav" % c["id"]))
        s0 = int((start - c["offset"]) * 16000)
        x = x[max(0, s0):max(0, s0) + int(total * 16000)]
        e = np.array([np.sqrt((x[int(k * WIN * 16000):int((k + 1) * WIN * 16000)] ** 2).mean() + 1e-12)
                      for k in range(nwin)])
        raw.append(e)
        en[c["id"]] = e / (np.percentile(e, 60) + 1e-9)
    if raw:
        top = np.max(np.stack(raw), axis=0)
        quiet = top < 0.25 * np.percentile(top, 60)
    sep = (not same_audio) and len(ids) >= 2
    tl = []
    for k in range(nwin):
        if quiet[k]:
            tl.append(0)
            continue
        score = {i: mo[i][k] + (2.0 * en[i][k] if sep else 0) for i in ids}
        best = max(score, key=score.get)
        tl.append(best if score[best] > (1.6 if sep else 0.8) else 0)
    for k in range(1, len(tl) - 1):
        if tl[k - 1] == tl[k + 1] and tl[k] != tl[k - 1]:
            tl[k] = tl[k - 1]
    n = max(1, sum(1 for v in tl if v))
    share = dict((i, 100.0 * sum(1 for v in tl if v == i) / n) for i in ids)
    out = {"win": WIN, "tl": [int(v) for v in tl], "same_person": bool(same), "share": share,
           "diag": diag + (" · الحَكَم: مايك كل كاميرا" if sep else " · الحَكَم: حركة الفم")}
    jsave(os.path.join(D, "speak.json"), out)
    return out


def cmd_prep(W, a):
    cj = os.path.join(W, "cams.json")
    if not os.path.exists(cj):
        die("لا يوجد cams.json: شغّل أولاً python3 15_podcast.py prep <work> <مجلد_الكاميرات>")
    C = jload(cj)
    D = os.path.join(W, "wide")
    os.makedirs(os.path.join(D, "bt"), exist_ok=True)
    ft = os.path.join(W, "bt", "facetrack")
    os.makedirs(os.path.dirname(ft), exist_ok=True)
    if not os.path.exists(ft):
        r = run(["swiftc", "-O", "-o", ft, os.path.join(SC, "facetrack.swift")])
        if r.returncode:
            die("راصد الوجه يحتاج أدوات Xcode: xcode-select --install")
    start, total = C["start"], C["total"]
    procs = []
    for c in C["cams"]:                          # الكادر كاملاً بلا قص (15 يقصّه طولياً للريل)
        lo = os.path.join(D, "lo", "cam%d" % c["id"])
        if os.path.isdir(lo) and len(os.listdir(lo)) >= int(total * LOF) - 2:
            continue
        shutil.rmtree(lo, ignore_errors=True)
        os.makedirs(lo)
        procs.append(subprocess.Popen(["ffmpeg", "-v", "error", "-nostdin", "-y", "-ss", "%.3f" % (start - c["offset"]),
                                       "-t", "%.3f" % total, "-i", c["file"], "-vf", "fps=%d,scale=640:-2" % LOF,
                                       "-q:v", "5", os.path.join(lo, "%06d.jpg")]))
    for p in procs:
        p.wait()
    for c in C["cams"]:
        fj = os.path.join(D, "bt", "face%d.json" % c["id"])
        if not os.path.exists(fj):
            run([ft, os.path.join(D, "lo", "cam%d" % c["id"]), fj])
        rows = jload(fj)
        ns = [r.get("n", 0) for r in rows]
        fs = [r["face"] for r in rows if "face" in r]
        c["faces_n"] = float(np.median(ns)) if ns else 0.0
        c["face_rate"] = round(sum(1 for n in ns if n) / float(max(1, len(ns))), 2)
        if fs:
            c["fc"] = [round(statistics.median(f["x"] + f["w"] / 2 for f in fs), 3),
                       round(statistics.median(f["y"] + f["h"] / 2 for f in fs), 3)]
            c["fh"] = round(statistics.median(f["h"] for f in fs), 3)
        else:
            c["fc"], c["fh"] = [0.5, 0.4], 0.0
        src = os.path.join(W, "a%d.wav" % c["id"])
        dst = os.path.join(D, "a%d.wav" % c["id"])
        if os.path.exists(src) and not os.path.exists(dst):
            os.symlink(src, dst)
    for c in C["cams"]:
        c["role"] = "wide" if c["faces_n"] >= 2 else ("screen" if c["face_rate"] < 0.15 else "close")
    if not any(c["role"] == "wide" for c in C["cams"]):
        cl = [c for c in C["cams"] if c["role"] == "close"]
        if len(cl) >= 3:                               # لا كاميرا تجمعهم: الأبعد (أصغر وجه) تصير الواسعة
            min(cl, key=lambda c: c["fh"])["role"] = "wide"
    closes = [c for c in C["cams"] if c["role"] == "close" and c["face_rate"] > 0.3] or \
             [c for c in C["cams"] if c["role"] == "close"] or C["cams"]
    spk = speaker_timeline(D, closes, start, total, C["same_audio"])
    C["same_person"] = bool(spk["same_person"]) if len(closes) >= 2 else True
    jsave(os.path.join(D, "cams.json"), C)
    print("الكاميرات:", " · ".join("كام%d=%s (وجوه %.0f، %s)" % (
        c["id"], {"wide": "واسعة", "close": "قريبة", "screen": "شاشة"}[c["role"]], c["faces_n"],
        "%d×%d" % (c["w"], c["h"])) for c in C["cams"]))
    print("المزامنة:", " · ".join("كام%d %+.2f ث" % (c["id"], c["offset"]) for c in C["cams"][1:]),
          "· المشترك %.1f ث" % total)
    print("الكلام:", " · ".join("كام%s %.0f٪" % (k, v) for k, v in spk["share"].items()),
          "·", "نفس الشخص بزاويتين" if C["same_person"] else "أشخاص مختلفون", "·", spk.get("diag", ""))


# ───────────────────────── plan ─────────────────────────
def cmd_plan(W, a):
    D = os.path.join(W, "wide")
    if not os.path.exists(os.path.join(D, "cams.json")):
        cmd_prep(W, a)
    C, S = jload(os.path.join(D, "cams.json")), jload(os.path.join(D, "speak.json"))
    MIN, EVERY = flag(a, "--min", 2.0), flag(a, "--wide-every", 40.0)
    ZOOM = flag(a, "--zoom", 1.12)
    split_ok = flag(a, "--split", "on", str) != "off"
    win, tl, total = S["win"], list(S["tl"]), C["total"]
    wides = [c["id"] for c in C["cams"] if c["role"] == "wide"]
    closes = [c["id"] for c in C["cams"] if c["role"] == "close"] or [c["id"] for c in C["cams"] if c["role"] != "wide"] \
        or [C["cams"][0]["id"]]
    wide = wides[0] if wides else None
    same = C.get("same_person", False)
    duo = split_ok and not same and len(closes) >= 2
    pair = sorted(closes)[:2]
    nw = len(tl)
    known = sum(1 for v in tl if v) / float(max(1, nw))

    def reaction():
        """لقطة «الكل»: الواسعة إن وجدت، وإلا المقسوم لشخصين."""
        if wide:
            return {"m": "wide", "cam": wide}
        if duo:
            return {"m": "split", "cams": pair}
        return None

    runs = []                                   # [(s, e, cam|0)]
    if known < 0.15:
        # لم يُعرف من يتكلم: تبديل عند السكتات كل 6-12 ث بين الكاميرات
        print("⚠️ من يتكلم غير واضح (%.0f٪): تبديل عند السكتات بدل المتكلم" % (known * 100))
        x = P.readwav(os.path.join(W, "a.wav"))
        hop = int(win * 16000)
        e = np.array([np.sqrt((x[k * hop:(k + 1) * hop] ** 2).mean() + 1e-12) for k in range(nw)])
        quiet = e < np.percentile(e, 20)
        order = closes + ([wide] if wide else [])
        i, last, cur = 0, 0, order[0]
        for k in range(nw):
            if (quiet[k] and (k - last) * win >= 6) or (k - last) * win >= 12:
                i, last = i + 1, k
            cur = order[i % len(order)]
            tl[k] = cur
    # سكتة قصيرة (<2 ث) تأخذ المتكلم السابق، والأطول تبقى سكتة (0)
    k = 0
    while k < nw:
        if tl[k] == 0:
            j = k
            while j < nw and tl[j] == 0:
                j += 1
            if (j - k) * win < 2.0 and k > 0:
                for q in range(k, j):
                    tl[q] = tl[k - 1]
            k = j
        else:
            k += 1
    # المتكلم الجديد يُعتمد بعد ثانية متصلة (لا قفز على «نعم» و«صح»)
    need = max(1, int(round(1.0 / win)))
    out, cur, rc, rn = [], tl[0], None, 0
    for v in tl:
        rn = rn + 1 if v == rc else 1
        rc = v
        if v != cur and (rn >= need or v == 0 and rn >= 4):
            cur = v
        out.append(cur)
    for k, v in enumerate(out):
        t = k * win
        if runs and runs[-1][2] == v:
            runs[-1][1] = min(total, t + win)
        else:
            runs.append([t, min(total, t + win), v])

    shots = []

    def push(s, e, d):
        if e - s <= 0.01:
            return
        shots.append(dict(d, s=round(s, 3), e=round(e, 3)))

    # حوار سريع: 3 أدوار متتالية أو أكثر كل منها أقل من 4 ث ← مقسوم (أو واسعة)
    exch = [False] * len(runs)
    i = 0
    while i < len(runs):
        j = i
        while j < len(runs) and runs[j][2] and runs[j][1] - runs[j][0] < 4.0:
            j += 1
        if j - i >= 3 and len({r[2] for r in runs[i:j]}) >= 2 and (duo or wide):
            for q in range(i, j):
                exch[q] = True
        i = max(j, i + 1)
    k = 0
    while k < len(runs):
        s, e, v = runs[k]
        if exch[k]:
            j = k
            while j + 1 < len(runs) and exch[j + 1]:
                j += 1
            r = ({"m": "split", "cams": pair} if duo else reaction()) or {"m": "cam", "cam": v}
            push(s, runs[j][1], dict(r, why="حوار سريع"))
            k = j + 1
            continue
        if v == 0:
            r = reaction() or ({"m": "cam", "cam": shots[-1]["cam"]} if shots and shots[-1].get("cam") else
                               {"m": "cam", "cam": closes[0]})
            push(s, e, dict(r, why="سكتة"))
        else:
            # لقطة طويلة: لقطة «الكل» 4 ث كل EVERY ث (أو تبديل الزاوية لنفس الشخص)
            t = s
            while e - t > EVERY + 4 + 2 * MIN:
                push(t, t + EVERY, {"m": "cam", "cam": v})
                r = reaction()
                if r is None and len(closes) >= 2:
                    r = {"m": "cam", "cam": next(c for c in closes if c != v)}
                push(t + EVERY, t + EVERY + 4, dict(r or {"m": "cam", "cam": v}, why="تنويع"))
                t += EVERY + 4
            push(t, e, {"m": "cam", "cam": v})
        k += 1
    # الافتتاحية: «الكل» أول 4 ث
    r = reaction()
    if r and shots and shots[0]["m"] == "cam":
        first = shots[0]
        cut = min(4.0, first["e"] - first["s"])
        if first["e"] - first["s"] - cut < MIN:
            shots[0] = dict(r, s=first["s"], e=first["e"], why="افتتاحية")
        else:
            shots.insert(0, dict(r, s=first["s"], e=round(first["s"] + cut, 3), why="افتتاحية"))
            shots[1]["s"] = round(first["s"] + cut, 3)
    # أقصر لقطة MIN: تندمج بالسابقة، ولقطتان متتاليتان بنفس الشكل تصيران واحدة
    tidy = []
    for g in shots:
        key = (g["m"], g.get("cam"), tuple(g.get("cams") or []))
        if tidy and (g["e"] - g["s"] < MIN or key == (tidy[-1]["m"], tidy[-1].get("cam"), tuple(tidy[-1].get("cams") or []))):
            tidy[-1]["e"] = g["e"]
        else:
            tidy.append(g)
    if len(tidy) > 1 and tidy[0]["e"] - tidy[0]["s"] < MIN:
        tidy[1]["s"] = tidy[0]["s"]
        tidy = tidy[1:]
    tidy[-1]["e"] = round(total, 3)
    # زوم خفيف بالتناوب حين تعود الكاميرا القريبة نفسها (تنويع بلا كاميرا إضافية)
    last_z = {}
    for g in tidy:
        if g["m"] == "cam" and g["cam"] in closes:
            z = ZOOM if last_z.get(g["cam"], ZOOM) == 1.0 else 1.0
            g["zoom"], last_z[g["cam"]] = z, z
    jsave(os.path.join(D, "edl.json"), {"segs": tidy, "total": total, "wide": wide, "closes": closes,
                                         "same_person": same})
    lens = [g["e"] - g["s"] for g in tidy]
    share = {}
    for g in tidy:
        lbl = g["m"] if g["m"] != "cam" else "كام%d" % g["cam"]
        share[lbl] = share.get(lbl, 0) + g["e"] - g["s"]
    print("الخطة: %d لقطة · متوسط %.1f ث · أقصر %.1f ث · %s" % (
        len(tidy), float(np.mean(lens)), min(lens), " · ".join("%s %.0f٪" % (k, 100 * v / total) for k, v in share.items())))
    for g in tidy:
        print("  %7.2f→%7.2f  %-5s %s%s%s" % (g["s"], g["e"], g["m"], g.get("cam") or g.get("cams"),
                                             " زوم %.2f" % g["zoom"] if g.get("zoom", 1) != 1 else "",
                                             ("  (" + g["why"] + ")") if g.get("why") else ""))


# ───────────────────────── الكابشن ─────────────────────────
def ensure_caps(W):
    cp = os.path.join(W, "caps.json")
    wj = os.path.join(W, "tr", "words.json")
    if not os.path.exists(os.path.join(W, "a.json")) and os.path.exists(wj):
        # تفريغ الحلقة الطويلة (majed/long_transcribe.py على a.wav) ← صيغة وِسبر التي يقرؤها 02_captions.py
        segs = [{"start": x["start"], "end": x["end"], "text": x["text"],
                 "words": [{"word": w["w"], "start": w["s"], "end": w["e"]} for w in x.get("words", [])]}
                for x in jload(wj)]
        jsave(os.path.join(W, "a.json"), {"segments": segs})
        print("التفريغ: من tr/words.json (%d جملة)" % len(segs))
    if not os.path.exists(os.path.join(W, "a.json")):
        die("لا تفريغ: شغّل 15_podcast.py prep، أو majed/long_transcribe.py <work>/a.wav <work>/tr")
    if not os.path.exists(cp):
        if not os.path.exists(os.path.join(W, "fixes.json")):
            tr = jload(os.path.join(W, "a.json"))
            jsave(os.path.join(W, "fixes.json"), {"fix": [[w["word"].strip() for w in s.get("words", [])]
                                                          for s in tr["segments"]], "hot": []})
            print("⚠️ fixes.json غير موجود: الكابشن بنص التفريغ كما هو (صحّحه ثم أعد --captions)")
        r = run([sys.executable, os.path.join(SC, "02_captions.py"), W])
        if r.returncode:
            die("بناء الكابشن فشل: " + (r.stdout + r.stderr)[-500:])
        caps = jload(cp)
        for c in caps["cards"]:
            c["w"] = [w for w in c["w"] if w["t"].strip()]
        caps["cards"] = [c for c in caps["cards"] if c["w"]]
        jsave(cp, caps)
    return jload(cp)


def caption_events(caps):
    """بطاقة ← قطع من 5 كلمات أو أقل (كلمتان ساخنتان كحدّ أقصى)، ولكل كلمة حالة: [(s, e, words, cur, chunk)]."""
    ev = []
    chunks = []
    for c in caps["cards"]:
        ws = c["w"]
        n = len(ws)
        parts = max(1, -(-n // 5))
        size = -(-n // parts)
        for i in range(0, n, size):
            g = [dict(w) for w in ws[i:i + size]]
            hot = 0
            for w in g:
                if w.get("hot"):
                    hot += 1
                    if hot > 2:
                        w["hot"] = False
            chunks.append(g)
    for i, g in enumerate(chunks):
        nxt = chunks[i + 1][0]["s"] if i + 1 < len(chunks) else 1e9
        end = min(nxt - 0.02, g[-1]["e"] + 0.5)
        for k, w in enumerate(g):
            s = (w["s"] - 0.06) if k == 0 else w["s"]
            e = g[k + 1]["s"] if k + 1 < len(g) else end
            if e > s:
                ev.append((round(s, 3), round(e, 3), [{"t": x["t"], "hot": bool(x.get("hot"))} for x in g], k, i))
    return ev


def caption_layers(W, caps, th_dirs):
    TL = _mod("tl47", "text_layers.py")
    th = TL.theme(th_dirs)
    css, fam = TL.font_css(th, th_dirs)
    D = os.path.join(W, "wide", "caps")
    os.makedirs(D, exist_ok=True)
    ev = caption_events(caps)
    jobs, out = [], []
    for n, (s, e, words, cur, _) in enumerate(ev):
        f = os.path.join(D, "c%05d.png" % n)
        jobs.append({"out": f, "html": TL.caption_html(words, cur, th, fam, OW, CAP_H, CAP_FS)})
        out.append((s, e, f))
    blank = os.path.join(D, "blank.png")
    jobs.append({"out": blank, "html": ""})
    sig = json.dumps([[s, e, w, c] for s, e, w, c, _ in ev] + [th.get("acc"), fam, CAP_FS], ensure_ascii=False)
    sp = os.path.join(D, ".sig")
    force = not os.path.exists(sp) or open(sp, encoding="utf-8").read() != sig
    TL.render(os.path.join(D, "spec.json"), jobs, OW, CAP_H, css, fam, force=force)
    open(sp, "w", encoding="utf-8").write(sig)
    return out, blank


def write_srt(ev, path, t0=0.0, t1=1e9):
    def ts(t):
        t = max(0.0, t)
        return "%02d:%02d:%02d,%03d" % (t // 3600, t % 3600 // 60, t % 60, round((t - int(t)) * 1000) % 1000)
    span = {}
    for s, e, words, cur, ci in ev:                     # سطر لكل قطعة (لا لكل كلمة)
        a, b, w = span.get(ci, (s, e, words))
        span[ci] = (min(a, s), max(b, e), w)
    lines = []
    for ci in sorted(span):
        s, e, words = span[ci]
        if e <= t0 + 0.1 or s >= t1 - 0.1:
            continue
        lines.append("%d\n%s --> %s\n%s\n" % (len(lines) + 1, ts(max(s, t0) - t0 + 0.06), ts(min(e, t1) - t0),
                                               " ".join(w["t"] for w in words)))
    open(path, "w", encoding="utf-8").write("\n".join(lines))


def concat_list(path, items, blank, s, e):
    """قائمة صور الكابشن لمدى اللقطة [s,e] بمدد دقيقة (الفراغات = صورة شفافة)."""
    rows, t = [], s
    for a, b, f in items:
        if b <= s or a >= e:
            continue
        a, b = max(a, s), min(b, e)
        if a > t + 1e-3:
            rows.append((blank, a - t))
        rows.append((f, b - a))
        t = b
    if e > t + 1e-3:
        rows.append((blank, e - t))
    txt = "ffconcat version 1.0\n" + "".join("file '%s'\nduration %.4f\n" % (f, d) for f, d in rows)
    txt += "file '%s'\n" % rows[-1][0]
    open(path, "w").write(txt)


# ───────────────────────── render ─────────────────────────
def crop_rect(c, fx, fy, aspect, zoom=1.0, ay=0.42):
    """مستطيل قص بنسبة aspect حول الوجه (نسب 0..1) على مقاس الكاميرا."""
    w, h = c["w"], c["h"]
    if w / float(h) > aspect:
        ch = h
        cw = ch * aspect
    else:
        cw = w
        ch = cw / aspect
    cw, ch = cw / zoom, ch / zoom
    x = min(max(fx * w - cw / 2, 0), w - cw)
    y = min(max(fy * h - ch * ay, 0), h - ch)
    ev = lambda v: int(v) // 2 * 2
    return ev(cw), ev(ch), ev(x), ev(y)


def face_at(W, cam, s, e, c):
    rows = jload(os.path.join(W, "wide", "bt", "face%d.json" % cam))[int(s * LOF):int(e * LOF) + 1]
    fs = [r["face"] for r in rows if "face" in r]
    if len(fs) < 3:
        return c.get("fc", [0.5, 0.4])
    return [statistics.median(f["x"] + f["w"] / 2 for f in fs), statistics.median(f["y"] + f["h"] / 2 for f in fs)]


def seg_filter(W, g, cams, acc, k0):
    """سلسلة الفلتر للّقطة ← [base]. المداخل: k0 (والثانية k0+1 للمقسوم)."""
    tag = "[%d:v]setpts=PTS-STARTPTS,fps=%d,trim=end_frame=NF_,setpts=PTS-STARTPTS," % (k0, FPS)
    if g["m"] == "split":
        parts = []
        for j, cid in enumerate(reversed(g["cams"])):      # الكاميرا الأولى يميناً (قراءة عربية)
            c = cams[cid]
            fx, fy = face_at(W, cid, g["s"], g["e"], c)
            cw, ch, x, y = crop_rect(c, fx, fy, 8 / 9.0, 1.0, 0.45)
            idx = k0 + (len(g["cams"]) - 1 - j)
            parts.append("[%d:v]setpts=PTS-STARTPTS,fps=%d,trim=end_frame=NF_,setpts=PTS-STARTPTS,"
                         "crop=%d:%d:%d:%d,scale=960:1080:flags=lanczos,setsar=1[p%d]" % (idx, FPS, cw, ch, x, y, j))
        return (";".join(parts) + ";[p0][p1]hstack=2,drawbox=x=956:y=0:w=8:h=1080:color=%s@1:t=fill[base]" % acc)
    c = cams[g["cam"]]
    if c["w"] / float(c["h"]) < 1.2:                          # كاميرا طولية: في الوسط فوق نسخة مموهة منها
        return tag + ("split[a][b];[a]scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d,gblur=sigma=40,"
                      "colorchannelmixer=rr=.6:gg=.6:bb=.6[g];[b]scale=-2:%d:flags=lanczos[f];[g][f]overlay=(W-w)/2:0,"
                      "setsar=1[base]") % (OW, OH, OW, OH, OH)
    fx, fy = face_at(W, g["cam"], g["s"], g["e"], c) if g["m"] == "cam" else (0.5, 0.5)
    cw, ch, x, y = crop_rect(c, fx, fy, 16 / 9.0, g.get("zoom", 1.0), 0.42)
    return tag + "crop=%d:%d:%d:%d,scale=%d:%d:flags=lanczos,setsar=1[base]" % (cw, ch, x, y, OW, OH)


def cmd_render(W, a):
    D = os.path.join(W, "wide")
    if not os.path.exists(os.path.join(D, "edl.json")):
        cmd_plan(W, a)
    C, E = jload(os.path.join(D, "cams.json")), jload(os.path.join(D, "edl.json"))
    TL = _mod("tl47", "text_layers.py")
    th_dirs = [W, os.path.dirname(C["cams"][0]["file"])]
    th = TL.theme(th_dirs)
    cams = {c["id"]: c for c in C["cams"]}
    start = C["start"]
    t0 = flag(a, "--from", 0.0)
    prev = flag(a, "--preview", 0.0)
    t1 = min(E["total"], t0 + prev) if prev else E["total"]
    out = flag(a, "--out", os.path.join(W, "episode-wide-preview.mp4" if prev else "episode-wide.mp4"), str)
    caps_on = "--captions" in a
    items = blank = None
    if caps_on:
        caps = ensure_caps(W)
        items, blank = caption_layers(W, caps, th_dirs)
        write_srt(caption_events(caps), os.path.splitext(out)[0] + ".srt", t0, t1)
    # حدود اللقطات على شبكة الفريمات حتى لا يتراكم انزياح عن الصوت
    segs = []
    for g in E["segs"]:
        s, e = max(g["s"], t0), min(g["e"], t1)
        if e - s > 0.02:
            segs.append(dict(g, s=s, e=e, f0=int(round((s - t0) * FPS)), f1=int(round((e - t0) * FPS))))
    sd = os.path.join(D, "segs")
    shutil.rmtree(sd, ignore_errors=True)
    os.makedirs(sd)
    jobs = []
    for i, g in enumerate(segs):
        nf = max(1, g["f1"] - g["f0"])
        dur = nf / float(FPS)
        ids = g["cams"] if g["m"] == "split" else [g["cam"]]
        ins = []
        for cid in ids:
            c = cams[cid]
            ins += ["-ss", "%.3f" % (g["s"] + start - c["offset"]), "-t", "%.3f" % (dur + 0.2), "-i", c["file"]]
        fc = seg_filter(W, g, cams, th["acc"], 0).replace("NF_", str(nf))
        last = "[base]"
        if caps_on:
            lst = os.path.join(sd, "%05d.txt" % i)
            concat_list(lst, items, blank, g["s"], g["s"] + dur)
            ins += ["-f", "concat", "-safe", "0", "-i", lst]
            fc += ";[%d:v]fps=%d,format=rgba[cap];[base][cap]overlay=0:%d:eof_action=pass:format=auto[ov]" % (
                len(ids), FPS, CAP_Y)
            last = "[ov]"
        fc += ";%ssetparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv,format=yuv420p[vo]" % last
        jobs.append(["ffmpeg", "-v", "error", "-nostdin", "-y"] + ins +
                    ["-filter_complex", fc, "-map", "[vo]", "-frames:v", str(nf), "-an", "-r", str(FPS),
                     "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-maxrate", "14M", "-bufsize", "28M",
                     "-profile:v", "high", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709",
                     "-colorspace", "bt709", os.path.join(sd, "%05d.mp4" % i)])
    print("🎬 %d لقطة · %.1f ث%s…" % (len(jobs), t1 - t0, " · بكابشن" if caps_on else ""))
    running, failed = [], []
    for j in jobs:
        running.append((subprocess.Popen(j, stderr=subprocess.PIPE), j[-1]))
        if len(running) >= 4:
            p, f = running.pop(0)
            if p.wait():
                failed.append((f, p.stderr.read().decode(errors="replace")[-400:]))
    for p, f in running:
        if p.wait():
            failed.append((f, p.stderr.read().decode(errors="replace")[-400:]))
    if failed:
        die("فشلت %d لقطة، أولها %s:\n%s" % (len(failed), failed[0][0], failed[0][1]))
    lst = os.path.join(sd, "list.txt")
    open(lst, "w").write("".join("file '%s'\n" % os.path.join(sd, "%05d.mp4" % i) for i in range(len(segs))))
    # الصوت: master.m4a (من الكاميرا الأعلى، على خط الحلقة) ← -14 LUFS وذروة ≤ -1.5
    raw, lev = os.path.join(D, ".a-raw.wav"), os.path.join(D, "a-master.wav")
    run(["ffmpeg", "-v", "error", "-nostdin", "-ss", "%.3f" % t0, "-t", "%.3f" % (t1 - t0), "-i",
         os.path.join(W, "master.m4a"), "-ar", "48000", "-ac", "2", "-y", raw])
    r = run(["bash", os.path.join(SC, "audio-reel", "a10_levelfix.sh"), raw, lev])
    if r.returncode or not os.path.exists(lev):
        die("معايرة الصوت فشلت: " + (r.stdout + r.stderr)[-400:])
    r = run(["ffmpeg", "-v", "error", "-nostdin", "-f", "concat", "-safe", "0", "-i", lst, "-i", lev, "-map", "0:v",
             "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest",
             "-movflags", "+faststart", "-y", out])
    if r.returncode:
        die("التجميع فشل: " + r.stderr[-400:])
    os.remove(raw)
    o = run(["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-i", out, "-af", "ebur128=peak=true",
             "-f", "null", "-"]).stderr
    I = re.findall(r"I:\s+(-?[\d.]+) LUFS", o)
    TP = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", o)
    d = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]).stdout or 0)
    print("✅ %s · %.1f ث · %d لقطة · %.0f م.ب · %s LUFS · ذروة %s dBTP" % (
        out, d, len(segs), os.path.getsize(out) / 1048576.0, I[-1] if I else "?", TP[-1] if TP else "?"))
    if caps_on:
        print("📝 %s" % (os.path.splitext(out)[0] + ".srt"))
    cmd_sheet(W, [out])


def cmd_sheet(W, a):
    vid = a[0] if a and not a[0].startswith("--") else None
    if not vid:
        for n in ("episode-wide.mp4", "episode-wide-preview.mp4"):
            if os.path.exists(os.path.join(W, n)):
                vid = os.path.join(W, n)
                break
    if not vid:
        die("لا يوجد فيديو للورقة.")
    d = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vid]).stdout or 0)
    n = 12
    tmp = os.path.join(W, "wide", ".sheet")
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp)
    items = []
    for k in range(n):
        t = d * (k + 0.5) / n
        f = os.path.join(tmp, "%02d.jpg" % k)
        run(["ffmpeg", "-v", "error", "-nostdin", "-ss", "%.3f" % t, "-i", vid, "-frames:v", "1", "-vf", "scale=480:270",
             "-y", f])
        items.append((f, "%d:%04.1f" % (t // 60, t % 60)))
    M = _mod("m46", "46_montage.py")
    out = os.path.join(W, "sheet-wide.jpg")
    M.grid_sheet(items, out, 480, 270, cols=3)
    shutil.rmtree(tmp, ignore_errors=True)
    print("🖼  %s (%d لقطة)" % (out, n))


def cmd_all(W, a):
    cmd_prep(W, a)
    cmd_plan(W, a)
    cmd_render(W, a)


CMDS = {"all": cmd_all, "sync": cmd_sync, "prep": cmd_prep, "plan": cmd_plan, "render": cmd_render, "sheet": cmd_sheet}

if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in CMDS:
        print(__doc__)
        sys.exit(1)
    CMDS[sys.argv[1]](os.path.abspath(sys.argv[2]), sys.argv[3:])
