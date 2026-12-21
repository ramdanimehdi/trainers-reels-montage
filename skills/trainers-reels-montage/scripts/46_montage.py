# Adapted from majedphotos/video-ad-editor 12_montage.py (MIT); see references/majed-source/LICENSE.txt.
# -*- coding: utf-8 -*-
"""مونتاج مقاطع بلا كلام على الإيقاع: مجلد مقاطع (+ ملف صوت يرسله المستخدم) ← ريل 9:16 واحد.

  python3 46_montage.py all   <work> <مجلد_المقاطع> [--music ملف] [--dur 30] [--hook "نص"]   ← كل الخطوات
  python3 46_montage.py scan  <work> <مجلد_المقاطع> [--shot 1.5]      ← أفضل لحظة في كل مقطع
  python3 46_montage.py sheet <work>                                  ← ورقة مرقّمة بأفضل لحظة لكل مقطع
  python3 46_montage.py drop  <work> 3 7  |  keep <work> 1 2 5  |  undo <work>
  python3 46_montage.py plan  <work> [--music ملف] [--music-start 0] [--dur 30] [--shot 1.5]
                                     [--on beats|downbeats|accents] [--order energy|best|folder] [--bpm 0]
                                     [--min-score 0.10] [--keep-weak]
  python3 46_montage.py build <work> [--hook "نص الشاشة"] [--hook-dur 2.5] [--fit auto|cover|blur] [--zoom 1]
                                     [--out <work>/montage.mp4]

الاختيار على الصورة نفسها: وضوح · حركة بمقدار (لا جمود ولا اهتزاز) · إضاءة · لون. أول وآخر 0.3 ث من كل مقطع لا تُستعمل.
القطع على نبضات الصوت (46b_beats.py)، والصوت \u200e-14 LUFS وذروة ≤ \u200e-1.5 (audio-reel/a10_levelfix.sh).
هوك الشاشة اختياري: 6 كلمات أو أقل بالفصحى، ظاهر من أول فريم بخط الهوية (theme.json). *كلمة* = بلون التمييز.
المخرج: montage.mp4 (1080×1920، H.264/AAC، 30 فريم) · montage-report.json · sheet-montage.jpg."""
import importlib.util, json, math, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

SC = os.path.dirname(os.path.abspath(__file__))
VID_EXT = (".mov", ".mp4", ".m4v", ".avi", ".mkv", ".webm", ".mts", ".m2ts")
AUD_EXT = (".mp3", ".m4a", ".wav", ".aac", ".flac", ".ogg")
OW, OH, R = 1080, 1920, 30


def _mod(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(SC, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def die(m):
    print("❌ " + m)
    sys.exit(2)


def natkey(s):
    return [int(x) if x.isdigit() else x.lower() for x in re.split(r"(\d+)", s)]


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, errors="replace")


def flag(a, name, default, cast=float):
    if name in a:
        i = a.index(name)
        if i + 1 < len(a):
            try:
                return cast(a[i + 1])
            except ValueError:
                die("قيمة %s غير صحيحة: %s" % (name, a[i + 1]))
    return default


def fr(t):
    """إلى أقرب فريم (1/30)."""
    return round(t * R) / R


def probe(path):
    o = run(["ffprobe", "-v", "error", "-show_entries",
             "format=duration:stream=codec_type,width,height,avg_frame_rate:stream_tags=rotate"
             ":stream_side_data=rotation", "-of", "json", path]).stdout
    try:
        d = json.loads(o)
    except ValueError:
        return None
    dur = float(d.get("format", {}).get("duration") or 0)
    w = h = 0
    has_a = False
    for st in d.get("streams", []):
        if st.get("codec_type") == "video" and not w:
            w, h = int(st.get("width") or 0), int(st.get("height") or 0)
            rot = 0
            for sd in st.get("side_data_list") or []:
                try:
                    rot = int(sd.get("rotation", 0)) or rot
                except (TypeError, ValueError):
                    pass
            try:
                rot = rot or int((st.get("tags") or {}).get("rotate", 0))
            except ValueError:
                pass
            if abs(rot) % 180 == 90:                 # مقاطع الجوال: المقاس المعروض مقلوب
                w, h = h, w
        if st.get("codec_type") == "audio":
            has_a = True
    if dur <= 0 or not w:
        return None
    return {"dur": dur, "w": w, "h": h, "audio": has_a}


def load(W):
    p = os.path.join(W, "montage.json")
    if not os.path.exists(p):
        die("لا يوجد montage.json: شغّل scan أولاً.")
    return json.load(open(p, encoding="utf-8"))


def save(W, d):
    json.dump(d, open(os.path.join(W, "montage.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)


# ───────────────────────── 1) الفحص ─────────────────────────
def pct_ranks(vals):
    n = len(vals)
    if n <= 1:
        return [0.5] * n
    order = sorted(range(n), key=lambda i: vals[i])
    r = [0.0] * n
    i = 0
    while i < n:
        j = i
        while j + 1 < n and vals[order[j + 1]] == vals[order[i]]:
            j += 1
        for k in range(i, j + 1):
            r[order[k]] = (i + j) / 2.0 / (n - 1)
        i = j + 1
    return r


def life_score(m):
    """الحركة (متوسط فرق الإضاءة بين فريمين 0-255): جامد رديء، 8-16 حيّ، فوق 32 اهتزاز."""
    if m < 0.5:
        return 0.0
    if m < 8.0:
        return 0.25 + m / 8.0 * 0.75
    if m <= 16.0:
        return 1.0
    return max(0.10, 1.0 - (m - 16.0) / 16.0 * 0.9)


def expo_score(l):
    """الإضاءة (متوسط اللمعان 0-255): المعتم والمحروق مرفوضان."""
    if l <= 40 or l >= 225:
        return 0.03
    if l < 95:
        return max(0.05, (l - 40) / 55.0 * 0.95)
    if l <= 180:
        return 1.0
    return max(0.05, 1.0 - (l - 180) / 45.0 * 0.95)


def metrics(path, fps):
    """مرور واحد: وضوح (blurdetect) · حركة (YDIF) · إضاءة (YAVG) · لون (SATAVG)."""
    vf = "fps=%g,scale=320:-2,blurdetect=low=0.05:high=0.15,signalstats,metadata=print:file=-" % fps
    out = run(["ffmpeg", "-v", "error", "-nostdin", "-i", path, "-an", "-vf", vf, "-f", "null", "-"]).stdout
    rows, cur = [], None
    keys = {"blur": "blur", "signalstats.YDIF": "mot", "signalstats.YAVG": "lum", "signalstats.SATAVG": "sat"}
    for ln in out.splitlines():
        m = re.match(r"frame:\d+\s+pts:\S+\s+pts_time:([0-9.]+)", ln.strip())
        if m:
            cur = {"t": float(m.group(1))}
            rows.append(cur)
            continue
        m = re.match(r"lavfi\.(blur|signalstats\.YDIF|signalstats\.YAVG|signalstats\.SATAVG)=([0-9.eE+-]+)", ln.strip())
        if m and cur is not None:
            cur[keys[m.group(1)]] = float(m.group(2))
    return [r for r in rows if "blur" in r and "mot" in r]


def windows(rows, dur, shot, fps, margin=0.30):
    rows = [r for r in rows if r["t"] > 1e-6]        # أول فريم حركته صفر دائماً
    if not rows:
        return []
    a0, b0 = margin, max(margin + 0.2, dur - margin)
    L = min(shot, max(0.35, b0 - a0))
    step = max(0.20, 2.0 / fps, (b0 - a0) / 120.0)
    out, t = [], a0
    while t + L <= b0 + 1e-6:
        seg = [r for r in rows if t - 1e-6 <= r["t"] <= t + L + 1e-6]
        if len(seg) >= 2:
            mm = [r.get("mot", 0.0) for r in seg]
            mean = sum(mm) / len(mm)
            out.append({"a": round(t, 3), "b": round(t + L, 3),
                        "blur": sum(r.get("blur", 8.0) for r in seg) / len(seg),
                        "mot": mean, "jit": math.sqrt(sum((x - mean) ** 2 for x in mm) / len(mm)),
                        "lum": sum(r.get("lum", 128.0) for r in seg) / len(seg),
                        "sat": sum(r.get("sat", 20.0) for r in seg) / len(seg)})
        t += step
    return out


def find_music(dirs):
    for d in dirs:
        if not d or not os.path.isdir(d):
            continue
        for n in sorted(os.listdir(d), key=natkey):
            if n.lower().endswith(AUD_EXT) and not n.startswith(".") and ".click" not in n:
                return os.path.join(d, n)
    return None


def cmd_scan(W, a):
    if not a or a[0].startswith("--"):
        die("أعطني مجلد المقاطع: scan <work> <مجلد>")
    src = os.path.abspath(a[0])
    if not os.path.isdir(src):
        die("لم أجد المجلد " + src)
    shot = flag(a, "--shot", 1.5)
    fps = flag(a, "--fps", 4.0)
    files = sorted((f for f in os.listdir(src) if f.lower().endswith(VID_EXT) and not f.startswith(".")), key=natkey)
    if not files:
        die("المجلد لا يحوي مقاطع فيديو.")
    print("📼 %d مقطعاً: أفحصها (أربعة معاً)…" % len(files))

    def one(f):
        p = os.path.join(src, f)
        info = probe(p)
        if not info:
            return f, None, None
        ws = windows(metrics(p, fps), info["dur"], shot, fps)
        if not ws:
            ws = [{"a": 0.0, "b": round(min(info["dur"], shot), 3), "blur": 8.0, "mot": 4.0, "jit": 2.0,
                   "lum": 128.0, "sat": 20.0}]
        return f, info, ws

    with ThreadPoolExecutor(max_workers=4) as ex:
        res = list(ex.map(one, files))
    clips, allw = [], []
    for f, info, ws in res:
        if not info:
            print("  ⊘ %s: تعذّرت قراءته، تخطّيته" % f)
            continue
        c = dict(info)
        c.update({"i": len(clips) + 1, "file": os.path.join(src, f), "name": f, "win": ws, "skip": False})
        clips.append(c)
        allw += [w for w in ws]
    if not clips:
        die("لا يوجد مقطع صالح.")
    # الوضوح نسبي (مقارنة بوسيط المجموعة)، والحركة والإضاءة مطلقتان. الضعيف في الوضوح أو الإضاءة أو الجامد يُضرب لا يُطرح.
    bl = sorted(w["blur"] for w in allw)
    medb = bl[len(bl) // 2] or 1.0
    rj = pct_ranks([w["jit"] for w in allw])
    rs = pct_ranks([w["sat"] for w in allw])
    for k, w in enumerate(allw):
        sharp = min(1.0, max(0.0, (1.5 - w["blur"] / medb) / 0.7))
        base = 0.40 * life_score(w["mot"]) + 0.25 * (1.0 - rj[k]) + 0.15 * (0.5 + rs[k] * 0.5) + 0.20
        w["score"] = round(base * (0.20 + 0.80 * sharp) * expo_score(w["lum"]) * (0.35 if w["mot"] < 0.5 else 1.0), 4)
    for c in clips:
        ranked = sorted(c["win"], key=lambda w: -w["score"])
        best = ranked[0]
        c.update({"pick": [best["a"], best["b"]], "score": best["score"], "mot": round(best["mot"], 2),
                  "lum": round(best["lum"], 1), "blur": round(best["blur"], 3)})
        alts = []                                     # لحظات بديلة لا تتداخل (للمقاطع الطويلة إن نقصت المقاطع)
        for w in ranked[1:]:
            if w["score"] < 0.6 * best["score"] or len(alts) >= 2:
                break
            if all(abs(w["a"] - x[0]) >= 2 * shot for x in [c["pick"]] + alts):
                alts.append([w["a"], w["b"], w["score"]])
        c["alts"] = alts
        del c["win"]
    save(W, {"src": src, "shot": shot, "clips": clips})
    print("✅ montage.json: %d مقطعاً، أفضل لحظة في كل واحد مختارة." % len(clips))
    cmd_show(W, [])


def cmd_show(W, a):
    d = load(W)
    live = [c for c in d["clips"] if not c.get("skip")]
    print("\n🎬 %d مقطعاً من %d · طول اللقطة %.2f ث" % (len(live), len(d["clips"]), d["shot"]))
    for c in d["clips"]:
        n = int(round(c["score"] * 10))
        print("%s%2d. %s %.2f  %6.2f→%6.2f  حركة %5.1f  إضاءة %5.1f  %s" % (
            "⊘ " if c.get("skip") else "  ", c["i"], "█" * n + "·" * (10 - n), c["score"], c["pick"][0],
            c["pick"][1], c["mot"], c["lum"], c["name"]))


def cmd_pick(W, a, mode):
    d = load(W)
    nums = {int(x) for x in a if x.isdigit()}
    if not nums:
        die("أعطني أرقام المقاطع.")
    json.dump(d, open(os.path.join(W, "montage.json.bak"), "w", encoding="utf-8"), ensure_ascii=False)
    for c in d["clips"]:
        c["skip"] = (c["i"] in nums) if mode == "drop" else (c["i"] not in nums)
    d.pop("plan", None)
    save(W, d)
    print("✅ %s %s: بقي %d مقطعاً (أُلغيت الخطة السابقة)" % (
        "حذفت" if mode == "drop" else "أبقيت", sorted(nums), len([c for c in d["clips"] if not c["skip"]])))


def cmd_undo(W, a):
    bak = os.path.join(W, "montage.json.bak")
    if not os.path.exists(bak):
        die("لا يوجد تراجع محفوظ.")
    shutil.copy(bak, os.path.join(W, "montage.json"))
    print("↩️  رجعت الحالة السابقة.")
    cmd_show(W, [])


# ───────────────────────── 2) ورقة اللقطات ─────────────────────────
def _font(px):
    from PIL import ImageFont
    for p in ("/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "C:/Windows/Fonts/arialbd.ttf"):
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, px)
            except OSError:
                pass
    try:
        return ImageFont.load_default(size=px)
    except TypeError:
        return ImageFont.load_default()


def grid_sheet(items, out, cw, ch, cols=4):
    """items=[(path_or_None, label)] ← ورقة بأرقام (Pillow)، وإلا tile من ffmpeg بلا أرقام."""
    rows = max(1, int(math.ceil(len(items) / float(cols))))
    try:
        from PIL import Image, ImageDraw
    except ImportError:
        tmp = out + ".d"
        os.makedirs(tmp, exist_ok=True)
        for k, (p, _) in enumerate(items):
            shutil.copy(p, os.path.join(tmp, "%03d.jpg" % k))
        run(["ffmpeg", "-v", "error", "-i", os.path.join(tmp, "%03d.jpg"), "-vf",
             "tile=%dx%d:padding=6:margin=6" % (cols, rows), "-frames:v", "1", "-y", out])
        shutil.rmtree(tmp, ignore_errors=True)
        return
    P = 6
    sheet = Image.new("RGB", (cols * (cw + P) + P, rows * (ch + P) + P), (17, 17, 17))
    dr = ImageDraw.Draw(sheet)
    fnt = _font(max(18, ch // 12))
    for k, (p, lbl) in enumerate(items):
        x, y = P + (k % cols) * (cw + P), P + (k // cols) * (ch + P)
        if p and os.path.exists(p):
            sheet.paste(Image.open(p).convert("RGB").resize((cw, ch)), (x, y))
        tw = int(dr.textlength(lbl, font=fnt)) if hasattr(dr, "textlength") else 12 * len(lbl)
        dr.rectangle([x + 4, y + 4, x + 16 + tw, y + 10 + ch // 12], fill=(0, 0, 0))
        dr.text((x + 10, y + 6), lbl, fill=(255, 255, 255), font=fnt)
    sheet.save(out, quality=88)


def cmd_sheet(W, a):
    d = load(W)
    live = [c for c in d["clips"] if not c.get("skip")]
    tmp = os.path.join(W, ".msheet")
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp)
    items = []
    for k, c in enumerate(live):
        f = os.path.join(tmp, "%03d.jpg" % k)
        run(["ffmpeg", "-v", "error", "-ss", "%.2f" % ((c["pick"][0] + c["pick"][1]) / 2), "-i", c["file"],
             "-frames:v", "1", "-vf", "scale=202:360:force_original_aspect_ratio=decrease,pad=202:360:(ow-iw)/2:(oh-ih)/2:color=0x111111",
             "-y", f])
        items.append((f, "%d" % c["i"]))
    out = os.path.join(W, "sheet-clips.jpg")
    grid_sheet(items, out, 202, 360, cols=min(6, max(1, len(items))))
    shutil.rmtree(tmp, ignore_errors=True)
    print("✅ %s (%d لقطة) · الرقم على كل لقطة رقم المقطع." % (out, len(items)))


# ───────────────────────── 3) الخطة ─────────────────────────
def order_clips(live, order):
    ranked = sorted(live, key=lambda c: -c["score"])
    if order == "folder":
        return sorted(live, key=lambda c: c["i"])
    if order == "best":
        return ranked
    mid = sorted(x["mot"] for x in live)[len(live) // 2]       # energy: متحرك/هادئ بالتناوب، والأقوى أولاً
    hi = sorted([c for c in live if c["mot"] >= mid], key=lambda c: -c["score"])
    his = {c["i"] for c in hi}
    lo = sorted([c for c in live if c["i"] not in his], key=lambda c: -c["score"])
    seq = []
    for k in range(max(len(hi), len(lo))):
        if k < len(hi):
            seq.append(hi[k])
        if k < len(lo):
            seq.append(lo[k])
    top = ranked[0]
    return [top] + [c for c in seq if c["i"] != top["i"]]


def cmd_plan(W, a):
    d = load(W)
    live = [c for c in d["clips"] if not c.get("skip")]
    if not live:
        die("كل المقاطع محذوفة.")
    shot = flag(a, "--shot", d.get("shot", 1.5))
    on = flag(a, "--on", "beats", str)
    order = flag(a, "--order", "energy", str)
    bpm_manual = flag(a, "--bpm", 0.0)
    music = flag(a, "--music", "", str) or d.get("music") or find_music([W, d.get("src")])
    mstart = flag(a, "--music-start", d.get("music_start", 0.0))
    target = flag(a, "--dur", 30.0 if music else 0.0)

    beats = None
    if music:
        if not os.path.exists(music):
            die("لم أجد ملف الصوت: " + music)
        music = os.path.abspath(music)
        B = _mod("beats46", "46b_beats.py")
        beats, _ = B.analyse(music, bpm_manual, mstart, 0.0, 0.0)
        json.dump(beats, open(os.path.join(W, "beats.json"), "w"), ensure_ascii=False, indent=1)
        mdur = beats["duration"]
        target = min(target, mdur - 0.3) if target > 0 else mdur - 0.3
        print("🥁 %s: %.1f نبضة/دقيقة · %d نبضة · %.1f ث" % (os.path.basename(music), beats["bpm"],
                                                         len(beats["beats"]), mdur))
    elif bpm_manual > 0:
        P = 60.0 / bpm_manual
        beats = {"bpm": bpm_manual, "beats": [round(P * k, 3) for k in range(1, 2000)], "downbeats": [],
                 "accents": [], "duration": 0}
        beats["downbeats"] = beats["beats"][3::4]
        beats["accents"] = beats["downbeats"]
        print("🥁 شبكة ثابتة %.0f نبضة/دقيقة (بلا ملف صوت)" % bpm_manual)

    # اللقطة الضعيفة جداً (مهزوزة أو معتمة أو محروقة أو جامدة) لا تدخل إلا بطلب: --keep-weak
    minsc = flag(a, "--min-score", 0.10)
    weak = [c for c in live if c["score"] < minsc]
    if weak and "--keep-weak" not in a and len(weak) < len(live):
        live = [c for c in live if c["score"] >= minsc]
        print("⊘ استبعدت %d مقطعاً ضعيفاً (درجة أقل من %.2f): %s · أعِدها بـ--keep-weak أو keep"
              % (len(weak), minsc, "، ".join("%d" % c["i"] for c in weak)))
    seq = order_clips(live, order)
    # المقاطع الطويلة: لحظاتها البديلة تُستعمل فقط إن نفدت المقاطع قبل المدة المطلوبة
    extra = [dict(c, pick=[x[0], x[1]], score=x[2], alt=True) for c in seq for x in c.get("alts", [])]

    if beats:
        P = 60.0 / beats["bpm"]
        k = max(1, int(round(shot / P)))
        pat = [k, k, k + 1, k] if k <= 2 else [k, k, k - 1, k + 1]
        durs = [p * P for p in pat]
        src = {"downbeats": beats["downbeats"], "accents": beats["accents"] + beats["downbeats"]}.get(on, beats["beats"])
        cand = sorted(set(fr(t) for t in src if t > 0.3))
        allb = sorted(set(fr(t) for t in beats["beats"] if t > 0.3))
        accs = set(fr(t) for t in beats["accents"])
    else:
        durs = [shot * m for m in (1.0, 0.82, 1.24, 0.94)]
        cand = allb = None
        accs = set()
        P = shot

    plan, tot, skipped, offbeat = [], 0.0, [], 0
    pool = list(seq)
    used_alt = 0
    while True:
        if target and tot >= target - 1e-6:
            break
        if not pool:
            if extra and (target and tot < target):
                pool, extra = extra, []
                print("ℹ️  المقاطع نفدت قبل %.0f ث: أستعمل لحظة ثانية من المقاطع الطويلة." % target)
                continue
            break
        want = durs[len(plan) % len(durs)]
        if target and plan and target - tot < 0.5 * want:
            break                                       # لا لقطة أخيرة قصيرة: النهاية على آخر قطع (نبضة)
        c = pool.pop(0)
        avail = max(0.35, c["dur"] - 0.20)
        if cand is not None:
            lo, hi = tot + max(0.35, want * 0.5), tot + min(avail, want * 1.6)
            opts = [x for x in cand if lo - 1e-6 <= x <= hi + 1e-6]
            if not opts and on != "beats":
                opts = [x for x in allb if lo - 1e-6 <= x <= hi + 1e-6]
            if not opts:
                opts = [x for x in allb if tot + 0.35 - 1e-6 <= x <= tot + avail + 1e-6]   # أقصر لقطة على نبضة
            if not opts:
                skipped.append(c["name"])                                  # المقطع أقصر من أقرب نبضة
                continue
            cut = min(opts, key=lambda x: abs(x - tot - want) - (0.3 * P if x in accs else 0))
            if target and cut > target + 0.5 * P and plan:
                # آخر لقطة: أقرب نبضة بعد المدة المطلوبة، لا أبعد منها بكثير
                ends = [x for x in allb if x >= target - 1e-6 and x - tot >= 0.35 and x - tot <= avail]
                cut = ends[0] if ends else cut
            L = fr(cut - tot)
        else:
            L = fr(min(want, avail))
            if target and tot + L > target:
                L = fr(max(0.35, target - tot))
        mid = (c["pick"][0] + c["pick"][1]) / 2.0
        a0 = max(0.10, min(mid - L / 2.0, c["dur"] - L - 0.05))
        plan.append({"i": c["i"], "file": c["file"], "name": c["name"], "in": round(a0, 3), "dur": round(L, 3),
                     "w": c["w"], "h": c["h"], "start": round(tot, 3), "end": round(tot + L, 3),
                     "alt": bool(c.get("alt"))})
        used_alt += 1 if c.get("alt") else 0
        tot = fr(tot + L)
    if not plan:
        die("لم تنتج خطة: المقاطع أقصر من المسافة بين النبضات.")
    d.update({"plan": plan, "shot": shot, "total": round(tot, 3), "music": music, "music_start": mstart,
              "on": on, "bpm": beats["bpm"] if beats else 0})
    d["cuts"] = [p["end"] for p in plan[:-1]]
    save(W, d)
    print("📋 %d لقطة · %.2f ث%s · ترتيب %s" % (len(plan), tot, (" · قطع على %s (%.0f نبضة/دقيقة)" % (on, beats["bpm"]))
                                              if beats else "", order))
    for n, p in enumerate(plan, 1):
        print("  %2d. [%2d] %6.2f→%6.2f  من %6.2f  %s%s" % (n, p["i"], p["start"], p["end"], p["in"], p["name"],
                                                         " (لحظة ثانية)" if p["alt"] else ""))
    if skipped:
        print("⚠️  تخطّيت %d مقطعاً أقصر من المسافة إلى أقرب نبضة: %s" % (len(skipped), "، ".join(skipped[:5])))
    if target and tot < target - 0.5:
        print("⚠️  المقاطع لا تكفي %.0f ث: الناتج %.1f ث. أضف مقاطع أو كبّر --shot." % (target, tot))
    if beats:
        beat_report(d, beats, verbose=False)


def beat_report(d, beats, verbose=True):
    """القطع مقابل أقرب نبضة: يطبع الجدول ويرجّع أكبر فرق بالمللي ثانية."""
    bs = beats["beats"]
    rows, worst = [], 0.0
    for c in d.get("cuts", []) + [d["total"]]:
        nb = min(bs, key=lambda b: abs(b - c)) if bs else c
        diff = (c - nb) * 1000
        worst = max(worst, abs(diff))
        rows.append((c, nb, diff))
    if verbose:
        print("   القطع (ث)  أقرب نبضة  الفرق (م.ث)")
        for c, nb, df in rows:
            print("   %8.3f  %9.3f  %+7.1f%s" % (c, nb, df, "" if abs(df) <= 17 else "  ⚠️"))
    print("🎯 %d قطعاً · أكبر فرق عن النبضة %.1f م.ث (فريم واحد = 33 م.ث)" % (len(rows), worst))
    return rows, worst


# ───────────────────────── 4) التركيب ─────────────────────────
def hook_layer(W, d, text, src_dir):
    TL = _mod("tl46", "text_layers.py")
    words = TL.hook_words(text)
    if len(words) > 6:
        die("هوك الشاشة %d كلمات: الحد 6 كلمات أو أقل." % len(words))
    th = TL.theme([W, src_dir])
    css, fam = TL.font_css(th, [W, src_dir])
    out = os.path.join(W, "layers", "hook.png")
    TL.render(os.path.join(W, "layers", "hook.json"), [{"out": out, "html": TL.hook_html(text, th, fam, OW, OH)}],
              OW, OH, css, fam, force=True)
    return out


def master_audio(W, d, total):
    """الصوت: من ملف المستخدم، يبدأ من --music-start، ويخفت آخر ثانية، ثم \u200e-14 LUFS وذروة ≤ \u200e-1.5."""
    raw, out = os.path.join(W, ".mus-raw.wav"), os.path.join(W, "music-master.wav")
    fo = max(0.0, total - 1.0)
    r = run(["ffmpeg", "-v", "error", "-nostdin", "-ss", "%.3f" % d["music_start"], "-t", "%.3f" % total, "-i",
             d["music"], "-vn", "-af", "afade=t=in:st=0:d=0.02,afade=t=out:st=%.3f:d=1.0" % fo,
             "-ar", "48000", "-ac", "2", "-y", raw])
    if r.returncode:
        die("قراءة ملف الصوت فشلت: " + r.stderr[-300:])
    r = run(["bash", os.path.join(SC, "audio-reel", "a10_levelfix.sh"), raw, out])
    if r.returncode or not os.path.exists(out):
        die("معايرة الصوت فشلت: " + (r.stdout + r.stderr)[-400:])
    os.remove(raw)
    return out


def fit_chain(p, fit, zoom, dur):
    w, h = p["w"], p["h"]
    land = w / float(h) > 1.15
    mode = ("blur" if land else "cover") if fit == "auto" else fit
    big = min(max(w, h) / float(OH), min(w, h) / float(OW)) >= 1.4
    z = ""
    if zoom and big and mode == "cover":                # دفع خفيف للداخل: فقط إن كان المصدر أكبر بكثير من المخرج
        K = 0.055
        z = "crop=w='iw/(1+%g*t/%.3f)':h='ih/(1+%g*t/%.3f)':x='(iw-ow)/2':y='(ih-oh)/2'," % (K, dur, K, dur)
    if mode == "blur":                                    # مقطع عرضي: كامل الصورة فوق نسخة مموهة منها
        return ("split[a%(k)s][b%(k)s];[a%(k)s]scale=%(W)d:%(H)d:force_original_aspect_ratio=increase,"
                "crop=%(W)d:%(H)d,gblur=sigma=38,colorchannelmixer=rr=.55:gg=.55:bb=.55[g%(k)s];"
                "[b%(k)s]scale=%(W)d:-2:flags=lanczos[f%(k)s];[g%(k)s][f%(k)s]overlay=(W-w)/2:(H-h)/2"), mode
    return z + "scale=%(W)d:%(H)d:force_original_aspect_ratio=increase:flags=lanczos,crop=%(W)d:%(H)d", mode


def cmd_build(W, a):
    d = load(W)
    if "plan" not in d:
        cmd_plan(W, a)
        d = load(W)
    plan = d["plan"]
    total = d["total"]
    out = flag(a, "--out", os.path.join(W, "montage.mp4"), str)
    fit = flag(a, "--fit", "auto", str)
    zoom = flag(a, "--zoom", 1.0)
    hook = flag(a, "--hook", d.get("hook", ""), str)
    hdur = flag(a, "--hook-dur", 2.5)
    if hook:
        d["hook"] = hook
        cuts = [c for c in d.get("cuts", []) if 2.0 <= c <= 3.6]          # الهوك يخرج على قطع إن أمكن
        if cuts:
            hdur = min(cuts, key=lambda c: abs(c - hdur))
        hdur = min(hdur, total)
    ins, fc, vs = [], [], []
    modes = {}
    for k, p in enumerate(plan):
        nf = max(1, int(round(p["dur"] * R)))
        ins += ["-ss", "%.3f" % p["in"], "-t", "%.3f" % (p["dur"] + 0.15), "-i", p["file"]]
        chain, mode = fit_chain(p, fit, zoom, p["dur"])
        modes[mode] = modes.get(mode, 0) + 1
        chain = chain % {"k": k, "W": OW, "H": OH}
        fc.append("[%d:v]setpts=PTS-STARTPTS,fps=%d,trim=end_frame=%d,setpts=PTS-STARTPTS,%s,setsar=1,"
                  "format=yuv420p[v%d]" % (k, R, nf, chain, k))
        vs.append("[v%d]" % k)
    fc.append("".join(vs) + "concat=n=%d:v=1:a=0[vc]" % len(plan))
    last = "[vc]"
    n_in = len(plan)
    if hook:
        png = hook_layer(W, d, hook, d.get("src"))
        ins += ["-loop", "1", "-framerate", str(R), "-t", "%.3f" % hdur, "-i", png]
        fc.append("[%d:v]format=rgba,fade=t=out:st=%.3f:d=0.2:alpha=1[hk]" % (n_in, max(0, hdur - 0.2)))
        fc.append("%s[hk]overlay=0:0:eof_action=pass:format=auto,format=yuv420p[vh]" % last)
        last = "[vh]"
        n_in += 1
    fc.append("%ssetparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv,format=yuv420p[vout]" % last)
    last = "[vout]"
    if d.get("music"):
        ma = master_audio(W, d, total)
        ins += ["-i", ma]
    else:
        ins += ["-f", "lavfi", "-t", "%.3f" % total, "-i", "anullsrc=r=48000:cl=stereo"]
        print("ℹ️  بلا ملف صوت: المسار صامت (أضف الموسيقى داخل إنستغرام أو أعد البناء مع --music).")
    cmd = (["ffmpeg", "-v", "error", "-nostdin", "-stats"] + ins +
           ["-filter_complex", ";".join(fc), "-map", last, "-map", "%d:a" % n_in,
            "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-maxrate", "8M", "-bufsize", "16M",
            "-profile:v", "high", "-level", "4.0", "-pix_fmt", "yuv420p", "-r", str(R),
            "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", "%.3f" % total,
            "-movflags", "+faststart", "-y", out])
    print("🎬 أركّب %d لقطة ← %.2f ث · %s%s" % (len(plan), total,
                                             " · ".join("%s %d" % (m, n) for m, n in modes.items()),
                                             (" · هوك %.2f ث" % hdur) if hook else ""))
    r = subprocess.run(cmd)
    if r.returncode:
        die("فشل التركيب.")
    save(W, d)
    report(W, d, out, hook, hdur)


def loudness(path):
    o = run(["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true",
             "-f", "null", "-"]).stderr
    I = re.findall(r"I:\s+(-?[\d.]+) LUFS", o)
    TP = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", o)
    return (float(I[-1]) if I else None), (float(TP[-1]) if TP else None)


def report(W, d, out, hook, hdur):
    info = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size:stream=codec_name,width,height,r_frame_rate",
                           "-of", "json", out]).stdout or "{}")
    vs = [s for s in info.get("streams", []) if s.get("width")]
    I, TP = loudness(out) if d.get("music") else (None, None)
    rep = {"out": out, "duration": float(info.get("format", {}).get("duration", 0)),
           "size_mb": round(int(info.get("format", {}).get("size", 0)) / 1048576.0, 2),
           "video": vs[0] if vs else {}, "shots": len(d["plan"]), "hook": hook or None,
           "hook_dur": hdur if hook else 0, "lufs": I, "true_peak": TP, "bpm": d.get("bpm")}
    print("✅ %s · %.2f ث · %.1f م.ب · %sx%s" % (out, rep["duration"], rep["size_mb"],
                                              rep["video"].get("width"), rep["video"].get("height")))
    if I is not None:
        ok = abs(I + 14) <= 1.0 and TP <= -1.5
        print("🔊 %.1f LUFS · ذروة %.1f dBTP %s" % (I, TP, "✓" if ok else "⚠️ خارج الهدف (\u200e-14 / ≤ \u200e-1.5)"))
    if os.path.exists(os.path.join(W, "beats.json")) and d.get("music") or d.get("bpm"):
        bp = os.path.join(W, "beats.json")
        beats = json.load(open(bp)) if os.path.exists(bp) else {"beats": []}
        rows, worst = beat_report(d, beats)
        rep["cuts"] = [{"cut": c, "beat": b, "diff_ms": round(df, 1)} for c, b, df in rows]
        rep["worst_ms"] = round(worst, 1)
    json.dump(rep, open(os.path.join(W, "montage-report.json"), "w"), ensure_ascii=False, indent=1)
    # ورقة الناتج: الفريم الأول (الهوك) ثم منتصف كل لقطة
    tmp = os.path.join(W, ".osheet")
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp)
    ts = [0.0] + [(p["start"] + p["end"]) / 2 for p in d["plan"]]
    items = []
    for k, t in enumerate(ts[:24]):
        f = os.path.join(tmp, "%03d.jpg" % k)
        run(["ffmpeg", "-v", "error", "-ss", "%.3f" % t, "-i", out, "-frames:v", "1", "-vf", "scale=202:360", "-y", f])
        items.append((f, "%.2fs" % t))
    sheet = os.path.join(W, "sheet-montage.jpg")
    grid_sheet(items, sheet, 202, 360, cols=min(6, len(items)))
    shutil.rmtree(tmp, ignore_errors=True)
    print("🖼  %s: الفريم الأول ثم منتصف كل لقطة. افحصها بالعين قبل التسليم." % sheet)


def cmd_all(W, a):
    if not a or a[0].startswith("--"):
        die("all <work> <مجلد_المقاطع> [--music ملف] [--dur 30] [--hook \"نص\"]")
    cmd_scan(W, a)
    cmd_sheet(W, [])
    cmd_plan(W, a[1:])
    cmd_build(W, a[1:])


CMDS = {"all": cmd_all, "scan": cmd_scan, "show": cmd_show, "sheet": cmd_sheet, "plan": cmd_plan,
        "build": cmd_build, "undo": cmd_undo,
        "drop": lambda W, a: cmd_pick(W, a, "drop"), "keep": lambda W, a: cmd_pick(W, a, "keep")}

if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in CMDS:
        print(__doc__)
        sys.exit(1)
    Wd = os.path.abspath(sys.argv[2])
    os.makedirs(Wd, exist_ok=True)
    CMDS[sys.argv[1]](Wd, sys.argv[3:])
