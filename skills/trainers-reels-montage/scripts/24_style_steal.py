#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""🕵️ «انسخ هذا الأسلوب» — يقيس أسلوب ريل مرجعي (رابط أو ملف) ويحوّله إلى أسلوب بمفرداتنا.

  python3 24_style_steal.py <رابط يوتيوب/إنستغرام/تيك توك أو ملف.mp4> [--out مجلد] [--cookies chrome]
      ينزّل الفيديو (yt-dlp)، يقيس القص (طول اللقطات، قصّات الهوك، حاد/ناعم، على النبضة، كمية الحركة) والألوان،
      ويكتب في <المجلد>/style-ref/<id>/:
        analysis.json  الأرقام كاملة
        sheet-01.jpg…  لوحات فريمات مرقّمة (30 فريماً في كل لوحة) + detail-*.jpg فريمات كبيرة لقراءة الخط والبطاقات
        style.json     مسودة أسلوب بمفرداتنا: ألوان theme.json، الإيقاع، نمط الكابشن، وحقول «؟» تملؤها بعينك من اللوحات
  python3 24_style_steal.py --apply <style.json> <work>
      يدمج الأسلوب في <work>/theme.json (الألوان والإيقاع ونمط الكابشن فقط؛ الخط والشعار والهوية تبقى كما هي إلا بطلب).

القواعد:
  • نأخذ **الشكل والإيقاع** فقط: لا ننسخ نص صاحب الريل ولا شعاره ولا صوره ولا موسيقاه.
  • الهوية تغلب: ألوان المدرب في theme.json تبقى، إلا إذا طلب صراحة ألوان المرجع.
  • الحركات تُقترح بأرقام معرض الحركات (1–82، references/motion-6.11.md) والمستخدم يختار.
  • الحساب الخاص أو إنستغرام يطلب دخولاً: أعد الأمر مع --cookies chrome (يقرأ دخولك من متصفحك على جهازك فقط).

مأخوذ من 35_moves.py steal في majedphotos/video-ad-editor (MIT © 2026 Majed Alzaabi) ومكيَّف لمونتاج ريلز المدربين.
يحتاج: ffmpeg + yt-dlp (brew install yt-dlp أو uvx) للروابط. مكتبات بايثون القياسية فقط.
"""
import json, os, re, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def sh(cmd, text=True):
    return subprocess.run(cmd, capture_output=True, text=text)


def slug(src):
    import hashlib
    for pat in (r"instagram\.com/(?:reel|reels|p|tv)/([\w-]+)", r"(?:youtu\.be/|[?&]v=|/shorts/)([\w-]{6,})",
                r"tiktok\.com/.*/video/(\d+)", r"vm\.tiktok\.com/(\w+)"):
        m = re.search(pat, src)
        if m:
            return m.group(1)
    p = Path(src)
    if p.exists():
        return re.sub(r"[^\w-]", "_", p.stem)[:40]
    return hashlib.sha1(src.encode()).hexdigest()[:10]


def downloaders():
    out = []
    if shutil.which("yt-dlp"):
        out.append(["yt-dlp"])
    if shutil.which("uvx"):
        out.append(["uvx", "--from", "yt-dlp", "yt-dlp"])
    out.append([sys.executable, "-m", "yt_dlp"])
    return out


def fetch(src, out, cookies=None):
    out.mkdir(parents=True, exist_ok=True)
    dst = out / "src.mp4"
    info_f = out / "src.info.json"
    if dst.exists() and dst.stat().st_size > 10000:
        return json.loads(info_f.read_text(encoding="utf-8")) if info_f.exists() else {}
    if Path(src).exists():
        shutil.copyfile(src, dst)
        return {"title": Path(src).stem}
    errs = []
    for dl in downloaders():
        cmd = dl + ["--no-playlist", "--socket-timeout", "30", "-f", "bv*[height<=1920]+ba/b[height<=1920]/b",
                    "--merge-output-format", "mp4", "-o", str(out / "src.%(ext)s"), "--write-info-json", "--no-progress"]
        if cookies:
            cmd += ["--cookies-from-browser", cookies]
        r = sh(cmd + [src])
        if dst.exists() and dst.stat().st_size > 10000:
            try:
                return json.loads(info_f.read_text(encoding="utf-8"))
            except Exception:
                return {}
        errs.append("%s: %s" % (dl[-1], ((r.stderr or r.stdout).strip().splitlines() or ["?"])[-1][:220]))
    hint = ("\n  الحساب خاص أو المنصة تطلب دخولاً: أعد الأمر مع --cookies chrome"
            if any(re.search(r"login|cookies|rate-limit", e, re.I) for e in errs)
            else "\n  نزّل الفيديو بنفسك وأعطني الملف: 24_style_steal.py <ملف.mp4>")
    raise SystemExit("❌ تعذّر تنزيل الفيديو:\n  " + "\n  ".join(errs) + hint)


def probe(f):
    r = sh(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate:format=duration", "-of", "json", str(f)])
    j = json.loads(r.stdout or "{}")
    v = next((s for s in j.get("streams", []) if s.get("codec_type") == "video"), {})
    a, b = (v.get("r_frame_rate") or "30/1").split("/")
    return {"dur": float(j.get("format", {}).get("duration", 0)), "w": v.get("width"), "h": v.get("height"),
            "fps": round(float(a) / max(float(b), 1), 2),
            "audio": any(s.get("codec_type") == "audio" for s in j.get("streams", []))}


def scene_scores(f):
    r = sh(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-an", "-vf",
            "scale=192:-2,select='gte(scene\\,0)',metadata=print:key=lavfi.scene_score:file=-", "-f", "null", "-"])
    out, t = [], None
    for line in r.stdout.splitlines():
        m = re.search(r"pts_time:([\d.]+)", line)
        if m:
            t = float(m.group(1)); continue
        m = re.search(r"scene_score=([\d.]+)", line)
        if m and t is not None:
            out.append((t, float(m.group(1))))
    return out


def med(xs):
    xs = sorted(xs)
    return xs[len(xs) // 2] if xs else 0.0


def cuts_of(scores, dur, fps, thr=0.3, soft=0.12):
    cuts, kinds, i, n = [], [], 0, len(scores)
    while i < n:
        t, s = scores[i]
        if s > thr and (not cuts or t - cuts[-1] > 0.15):
            j = i
            while j + 1 < n and scores[j + 1][1] > soft and scores[j + 1][0] - t < 0.4:
                j += 1
            k = i
            while k - 1 >= 0 and scores[k - 1][1] > soft and t - scores[k - 1][0] < 0.4:
                k -= 1
            cuts.append(t); kinds.append("soft" if j - k >= 2 else "hard")
            i = j + 1; continue
        i += 1
    bounds = [0.0] + cuts + [dur]
    shots = [round(b - a, 3) for a, b in zip(bounds, bounds[1:]) if b - a > 0.04]
    cutset = set(round(c, 3) for c in cuts)
    body = [s for t, s in scores if round(t, 3) not in cutset and s < thr]
    motion = med(body)
    zero = sum(1 for s in body if s < 0.0006) / max(len(body), 1)
    moving = [s for s in body if s >= 0.0006]
    twos = 0.35 < zero < 0.7 and med(moving) > 0.006
    avg = sum(shots) / max(len(shots), 1)
    sd = (sum((x - avg) ** 2 for x in shots) / max(len(shots), 1)) ** 0.5
    pace = "سريع جداً" if avg < 0.8 else "سريع" if avg < 1.6 else "متوسط" if avg < 3.2 else "هادئ"
    return {"shots": len(shots), "avgShot": round(avg, 2), "medianShot": round(med(shots), 2),
            "minShot": round(min(shots or [0]), 2), "maxShot": round(max(shots or [0]), 2),
            "cutsPerMin": round(len(cuts) / max(dur, 0.1) * 60, 1), "hook3s": sum(1 for c in cuts if c < 3),
            "pace": pace, "regularity": round(1 - min(sd / max(avg, 0.01), 1), 2),
            "hardCuts": kinds.count("hard"), "softTransitions": kinds.count("soft"), "motion": round(motion, 4),
            "motionLabel": "ثابت" if motion < 0.004 else "حركة خفيفة" if motion < 0.015 else "حركة كثيرة",
            "onTwos": twos}, cuts


def beat_sync(f, cuts):
    """نسبة القصّات التي تقع على نبضة الصوت (±70ms) — onset بسيط بـnumpy. None عند التعذّر."""
    if not cuts:
        return None
    try:
        import numpy as np
    except Exception:
        return None
    r = sh(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", "22050", "-f", "s16le", "-"], text=False)
    if not r.stdout:
        return None
    x = np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768
    hop = 512
    e = np.array([np.sum(x[i:i + 1024] ** 2) for i in range(0, max(len(x) - 1024, 0), hop)])
    if len(e) < 10:
        return None
    flux = np.maximum(np.diff(np.log1p(e * 1000)), 0)
    thr = flux.mean() + 1.5 * flux.std()
    beats = [(i + 1) * hop / 22050 for i in range(1, len(flux) - 1) if flux[i] > thr and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1]]
    if not beats:
        return None
    return round(sum(1 for c in cuts if any(abs(c - b) < 0.07 for b in beats)) / len(cuts), 2)


def palette(f, n=7):
    r = sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(f), "-vf", "fps=2,scale=24:42",
            "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], text=False)
    px = r.stdout
    cnt, tot, lum, sat = {}, 0, 0.0, 0.0
    for i in range(0, len(px) - 2, 3):
        R, G, B = px[i], px[i + 1], px[i + 2]
        k = (R >> 4, G >> 4, B >> 4)
        cnt[k] = cnt.get(k, 0) + 1
        lum += 0.2126 * R + 0.7152 * G + 0.0722 * B
        sat += (max(R, G, B) - min(R, G, B)) / 255; tot += 1
    out, used = [], set()
    for k, c in sorted(cnt.items(), key=lambda kv: -kv[1]):
        if k in used:
            continue
        grp = [k2 for k2 in cnt if k2 not in used and sum((a - b) ** 2 for a, b in zip(k, k2)) <= 9]
        used.update(grp)
        w = sum(cnt[g] for g in grp)
        rgb = [int(sum((g[ch] * 16 + 8) * cnt[g] for g in grp) / w) for ch in range(3)]
        out.append({"hex": "#%02X%02X%02X" % tuple(rgb), "share": round(w / max(tot, 1), 3),
                    "sat": round((max(rgb) - min(rgb)) / 255, 2)})
        if len(out) >= n * 3:
            break
    top = sorted(out, key=lambda c: -c["share"])[:n]
    acc = max([c for c in out if c["share"] > 0.006 and c["sat"] > 0.35] or [{"hex": None, "sat": 0}], key=lambda c: c["sat"])
    tone = {"lum": round(lum / max(tot, 1)), "sat": round(sat / max(tot, 1), 2)}
    return top, acc.get("hex"), tone


def frames(src, out, cuts, dur, maxn=30):
    fd = out / "frames"
    shutil.rmtree(fd, ignore_errors=True); fd.mkdir(parents=True)
    bounds = [0.0] + cuts + [dur]
    mids = [round((a + b) / 2, 2) for a, b in zip(bounds, bounds[1:]) if b - a > 0.04]
    want = min(18, int(dur / 0.8))
    if len(mids) < want:
        extra = [round(dur * (i + 0.5) / want, 2) for i in range(want)]
        mids = sorted(set(mids + [x for x in extra if all(abs(x - m) > 0.35 for m in mids)]))
    if len(mids) > maxn:
        rest = mids[6:]; step = len(rest) / (maxn - 6)
        mids = mids[:6] + [rest[int(i * step)] for i in range(maxn - 6)]
    got = []
    for i, t in enumerate(mids, 1):
        dst = fd / ("%02d.jpg" % i)
        lab = "drawtext=text='%d  %.1fs':x=10:y=10:fontsize=24:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=6" % (i, t)
        for vf in ("scale=300:-2," + lab, "scale=300:-2"):
            sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-ss", "%.3f" % t, "-i", str(src), "-frames:v", "1",
                "-vf", vf, "-q:v", "3", "-y", str(dst)])
            if dst.exists():
                break
        if dst.exists():
            got.append({"n": i, "t": t, "file": "frames/%02d.jpg" % i})
    for old in list(out.glob("sheet-*.jpg")) + list(out.glob("detail-*.jpg")):
        old.unlink()
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-framerate", "1", "-start_number", "1", "-i", str(fd / "%02d.jpg"),
        "-vf", "tile=6x5:padding=6:color=white", "-q:v", "3", "-y", str(out / "sheet-%02d.jpg")])
    picks = sorted(set([mids[0]] + [mids[int(len(mids) * f)] for f in (0.3, 0.55, 0.8)])) if mids else []
    for i, t in enumerate(picks, 1):
        sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-ss", "%.3f" % t, "-i", str(src), "-frames:v", "1",
            "-vf", "scale=720:-2", "-q:v", "2", "-y", str(out / ("detail-%d-%.1fs.jpg" % (i, t)))])
    return got, sorted(p.name for p in out.glob("sheet-*.jpg")), sorted(p.name for p in out.glob("detail-*.jpg"))


def draft_style(cut, acc, tone, top, src_info):
    """مسودة بمفرداتنا (theme.json + الإيقاع + الكابشن). ما يُقرأ بالعين فقط يبقى «؟»."""
    def L(h):
        return sum(int(h[i:i + 2], 16) for i in (1, 3, 5))
    dark = tone["lum"] < 110
    darkest = min(top, key=lambda c: L(c["hex"]))["hex"] if top else "#111111"
    lightest = max(top, key=lambda c: L(c["hex"]))["hex"] if top else "#FFFFFF"
    return {
        "id": "?", "name": "?", "desc": "?",
        "theme": {"bg": top[0]["hex"] if top else "?", "ink": lightest if dark else darkest, "acc": acc or "?",
                  "mut": "?", "pace": "calm" if cut["avgShot"] > 3.2 else "normal", "capStyle": "?"},
        "cut": {k: cut[k] for k in ("avgShot", "medianShot", "cutsPerMin", "hook3s", "pace", "regularity",
                                    "hardCuts", "softTransitions", "motionLabel", "beatSync")},
        "caption": {"pos": "?", "words": "?", "box": "?", "highlight": "?",
                    "_options": "capStyle: card (بطاقة) · shadow (نص بظل) · chunk (حتى 4 كلمات)"},
        "density": "?", "_density": "clean (وجه وكابشن) · light (عنوان ولمسة) · heavy (بطاقات ورسوم كثيرة)",
        "moves": [], "_moves": "أرقام من معرض الحركات 1–82 تشبه انتقالاته وبطاقاته — المستخدم يختار",
        "transitions": [], "notes": [],
        "source": src_info,
    }


def apply(style_path, work):
    st = json.loads(Path(style_path).read_text(encoding="utf-8"))
    tp = Path(work) / "theme.json"
    th = json.loads(tp.read_text(encoding="utf-8")) if tp.exists() else {}
    changed = {}
    for k, v in (st.get("theme") or {}).items():
        if v in ("?", None, ""):
            continue
        if k == "pace" and v == "normal":
            if "pace" in th:
                changed[k] = None; th.pop("pace")
            continue
        th[k] = v; changed[k] = v
    th["styleRef"] = st.get("id") or Path(style_path).parent.name
    tp.write_text(json.dumps(th, ensure_ascii=False, indent=1), encoding="utf-8")
    print("✅ theme.json ← " + ", ".join("%s=%s" % kv for kv in changed.items()) if changed else "ℹ️ لا قيم مكتملة في theme (املأ «؟» أولاً)")
    if st.get("moves"):
        print("🎬 الحركات المقترحة من الأسلوب: " + " ".join(str(m) for m in st["moves"]) + " — اعرضها على المستخدم قبل استعمالها")
    return 0


def main(a):
    if not a or a[0] in ("-h", "--help"):
        print(__doc__); return 1
    if a[0] == "--apply":
        if len(a) < 3:
            print("الاستعمال: 24_style_steal.py --apply <style.json> <work>"); return 1
        return apply(a[1], a[2])
    opt = lambda k, d=None: a[a.index(k) + 1] if k in a and a.index(k) + 1 < len(a) else d
    src = next((x for x in a if not x.startswith("--") and x not in (opt("--out"), opt("--cookies"))), None)
    base = Path(opt("--out", ".")).resolve()
    sid = slug(src)
    out = base / "style-ref" / sid
    info = fetch(src, out, opt("--cookies"))
    f = out / "src.mp4"
    pr = probe(f)
    cut, cuts = cuts_of(scene_scores(f), pr["dur"], pr["fps"])
    cut["beatSync"] = beat_sync(f, cuts) if pr["audio"] else None
    top, acc, tone = palette(f)
    fr, sheets, details = frames(f, out, cuts, pr["dur"])
    src_info = {"url": None if Path(src).exists() else src, "title": (info.get("title") or "")[:140],
                "uploader": info.get("uploader") or info.get("channel"), "duration": round(pr["dur"], 2),
                "size": "%sx%s" % (pr["w"], pr["h"]), "fps": pr["fps"]}
    an = {"source": src_info, "cut": cut, "cutTimes": [round(c, 2) for c in cuts], "palette": top, "accent": acc,
          "tone": tone, "frames": fr, "sheets": sheets, "details": details}
    (out / "analysis.json").write_text(json.dumps(an, ensure_ascii=False, indent=1), encoding="utf-8")
    (out / "style.json").write_text(json.dumps(draft_style(cut, acc, tone, top, src_info), ensure_ascii=False, indent=1), encoding="utf-8")
    print("🕵️ %s — %s · %.1f ث · %s" % (sid, src_info["title"][:60] or "بلا عنوان", pr["dur"], src_info["size"]))
    print("✂️ القص: %d لقطة · متوسط %.2f ث (وسيط %.2f) · %s قصّة/دقيقة · %d قصّات في أول 3 ث · %s · انتظام %.2f · حاد %d / ناعم %d · %s%s%s" % (
        cut["shots"], cut["avgShot"], cut["medianShot"], cut["cutsPerMin"], cut["hook3s"], cut["pace"], cut["regularity"],
        cut["hardCuts"], cut["softTransitions"], cut["motionLabel"], " · ستوب موشن" if cut["onTwos"] else "",
        " · على النبضة %d%%" % round(cut["beatSync"] * 100) if cut.get("beatSync") is not None else ""))
    print("🎨 الألوان: " + "  ".join("%s %d%%" % (c["hex"], round(c["share"] * 100)) for c in top) +
          "  · لون التركيز %s · الإضاءة %d (%s)" % (acc, tone["lum"], "داكن" if tone["lum"] < 110 else "فاتح"))
    print("🖼️ افحص بعينك: " + " ".join(str(out / s) for s in sheets + details))
    print("📝 المسودة: %s — املأ «؟» مما تراه في اللوحات، ثم: 24_style_steal.py --apply %s <work>" % (out / "style.json", out / "style.json"))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
