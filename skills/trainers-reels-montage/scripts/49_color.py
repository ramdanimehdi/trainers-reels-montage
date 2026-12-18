# -*- coding: utf-8 -*-
"""🎨 التصحيح الأساسي للألوان بالقياس، ومطابقة لقطة بلقطة — قبل أي خلفية أو ستايل إضاءة.

  python3 49_color.py <work|فيديو|صورة> check                      ← قياس فقط، لا يغيّر شيئاً
  python3 49_color.py <work> preview [--strength 0..1] [ثوانٍ…]        ← لوحة قبل/بعد (لا يلمس vfr)
  python3 49_color.py <work> apply   [--strength 0.8]
  python3 49_color.py <work> preview|apply --match <صورة|فيديو|work>  ← ألوان هذا الفيديو تقترب من المرجع
  python3 49_color.py <work> off                                     ← يرجع الفريمات كما كانت

الترتيب: بعد 03_cut_zoom (فريمات vfr)، وقبل 45_office_bg و48_light. يرفض العمل إن طُبّق أحدهما (--force لتجاوزه).
النسخة السابقة تُحفظ مرة واحدة في <work>/vfr_precolor.

ما يقيسه (عيّنة 15 فريماً، ويؤخذ الوسيط فلا يقود فريم شاذ التصحيح، والقيم ثابتة على الفيديو كله بلا وميض):
  • ميلان لون الإضاءة: متوسط «ظلال الرمادي» (Minkowski p=6) على ما ليس بشرة ولا لوناً مشبعاً ولا محترقاً.
  • لون البشرة: كشف بفضاء YCbCr (متسامح نحو الأحمر، ضيق نحو الخشب والضوء الأصفر) ← زاوية اللون، والطبيعي نحو 20°.
  • سطوع الوجه (الهدف 0.50) · نقطة الأسود (الهدف 0.02) · التشبّع (مقياس Hasler-Süsstrunk، يُصحَّح فقط خارج 20–100).
  • التذبذب: إن تغيّرت الإضاءة كثيراً بين أجزاء الفيديو ينبّه أن تصحيحاً واحداً لا يكفي.
كيف يصحّح (حلقة مغلقة): يجرّب قوة التصحيح من 0 إلى الحد، ويعيد القياس، ويحتفظ بالقوة التي تقلّل الخطأ أكثر
  دون أن يبتعد لون البشرة عن الطبيعي. التعريض محدود ±0.3 EV، والأبيض يُضغط بنعومة فلا يحترق.
المطابقة (--match): توازن الألوان والتعريض والأسود والتشبّع تقترب من المرجع، بالحلقة نفسها وحارس البشرة.
  مفيدة لهوك A وهوك B، أو تسجيلين في يومين مختلفين، أو ريل جديد على لون ريل سابق.
الأفكار من color-grade-ai (MIT) وأوراق منشورة (Finlayson & Trezzi 2004، Hasler & Süsstrunk 2003، Chai & Ngan 1999)؛ الكود مكتوب لأداتنا بلا أي مكتبة خارجية جديدة.
"""
import colorsys, importlib.util, json, os, shutil, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("office_bg", os.path.join(HERE, "45_office_bg.py"))
OB = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(OB)
opt, die = OB.opt, OB.die
LUMA = np.array([0.2126, 0.7152, 0.0722], np.float32)
SKIN_HUE, FACE_L = 20.0, 0.50
SKIN_OK = (10.0, 30.0)                                                  # مدى البشرة الطبيعي بالدرجات


def lum(x):
    return (np.asarray(x, np.float64) * LUMA).sum(-1)                   # بلا matmul (يعطي تحذيرات كاذبة على ماك)


def skin_off(h):
    return 0.0 if h is None else max(0.0, SKIN_OK[0] - h, h - SKIN_OK[1])
P = {}


# ───────────────────────────── القياس

def skin_locus(a, person=None):
    """بشرة بفضاء YCbCr: Cr 135–180 (متسامح نحو المحمرّ) وCb 85–127 (ضيق نحو الخشب والأصفر)."""
    r, g, b = a[..., 0] * 255, a[..., 1] * 255, a[..., 2] * 255
    cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b
    cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b
    L = lum(a)
    sk = (cr > 135) & (cr < 180) & (cb > 85) & (cb < 127) & (L > 0.15) & (L < 0.92)
    if person is not None:                                              # أعلى المتحدث فقط (الوجه والرقبة)
        rows = np.where(person.max(axis=1) > 0.5)[0]
        if len(rows) > 10:
            top = (np.arange(a.shape[0]) < rows[0] + 0.45 * (rows[-1] - rows[0]))[:, None]
            sk &= (person > 0.6) & top
    else:                                                               # بلا قناع: وسط الكادر العلوي
        h, w = sk.shape
        box = np.zeros_like(sk); box[int(h * 0.1):int(h * 0.6), int(w * 0.2):int(w * 0.8)] = True
        sk &= box
    return sk


def hue_deg(rgb):
    return colorsys.rgb_to_hsv(*[float(max(v, 1e-4)) for v in rgb])[0] * 360


def stats(a, person=None):
    """قياسات فريم واحد."""
    L = lum(a)
    sk = skin_locus(a, person)
    chroma = a.max(-1) - a.min(-1)
    neutral = (~sk) & (chroma < 0.25) & (L > 0.05) & (a.max(-1) < 0.97)
    if neutral.sum() < 500:
        neutral = (~sk) & (L > 0.05) & (a.max(-1) < 0.97)
    e = (np.mean(a[neutral] ** 6, axis=0)) ** (1 / 6) if neutral.any() else np.ones(3)
    cast = e / max(float(e.mean()), 1e-4)                               # 1,1,1 = محايد
    skin = a[sk] if sk.sum() > 300 else None
    rg = a[..., 0] - a[..., 1]; yb = 0.5 * (a[..., 0] + a[..., 1]) - a[..., 2]
    M = 255 * (np.sqrt(rg.std() ** 2 + yb.std() ** 2) + 0.3 * np.sqrt(rg.mean() ** 2 + yb.mean() ** 2))
    return {"cast": cast.tolist(),
            "skin_hue": hue_deg(np.median(skin, axis=0)) if skin is not None else None,
            "face_l": float(np.median(lum(skin))) if skin is not None else float(np.median(L)),
            "black": float(np.percentile(L, 1)), "colorful": float(M), "skin_n": int(sk.sum())}


def agg(ss):
    def med(k):
        v = [s[k] for s in ss if s[k] is not None]
        return float(np.median(v)) if v else None
    cast = np.median(np.array([s["cast"] for s in ss]), axis=0)
    out = {k: med(k) for k in ("skin_hue", "face_l", "black", "colorful")}
    out["cast"] = cast.tolist()
    lc = np.log(np.array([s["cast"] for s in ss]))
    out["unsteady"] = bool(lc.std(axis=0).max() > 0.04 or np.std([s["face_l"] for s in ss]) > 0.06)
    return out


def cast_err(c):
    return float(np.abs(np.log(np.asarray(c))).max())


def describe(s, title):
    c = np.asarray(s["cast"])
    tilt = "محايد" if cast_err(c) < 0.03 else ("مائل للدفء/الأصفر" if c[2] < c[0] else "مائل للبرودة/الأزرق")
    if abs(c[1] - (c[0] + c[2]) / 2) > 0.03 and cast_err(c) >= 0.03:
        tilt += " والأخضر" if c[1] > (c[0] + c[2]) / 2 else " والبنفسجي"
    lines = [f"📊 {title}",
             f"   لون الإضاءة: {tilt} (انحراف {cast_err(c) * 100:.0f}٪)"]
    if s["skin_hue"] is None:
        lines.append("   البشرة: لم تُكتشف بما يكفي")
    else:
        h = s["skin_hue"]
        st = "طبيعي" if not skin_off(h) else ("محمرّ" if h < SKIN_OK[0] else "مصفرّ")
        lines.append(f"   البشرة: {h:.0f}° ({st}، الطبيعي 10–30°) · سطوع الوجه {s['face_l']:.2f}")
    lines.append(f"   الأسود: {s['black']:.3f}{' (باهت)' if s['black'] > 0.045 else ''} · التشبّع {s['colorful']:.0f}"
                 f"{' (باهت)' if s['colorful'] < 20 else ' (مبالغ)' if s['colorful'] > 100 else ''}")
    if s.get("unsteady"):
        lines.append("   ⚠️ الإضاءة تتغيّر كثيراً بين أجزاء الفيديو: تصحيح واحد قد لا يكفي (قسّمه أو صحّح كل جزء)")
    return "\n".join(lines)


# ───────────────────────────── التصحيح (قيم ثابتة)

def apply_params(a, q):
    if not q:
        return a
    x = a
    x = x * np.asarray(q.get("gains", [1, 1, 1]), np.float32)
    bp = q.get("black", 0.0)
    if bp:
        x = (x - bp) / (1 - bp)
    if q.get("ev"):
        x = x * 2 ** q["ev"]
    if q.get("lift"):                                                    # أسود مرفوع كما في المرجع
        x = x * (1 - q["lift"]) + q["lift"]
    L = lum(x).astype(np.float32)                                        # الأبيض لا يحترق
    over = np.clip(L - 0.86, 0, None)
    x = x * np.where(L > 0.86, (0.86 + 0.12 * (1 - np.exp(-over / 0.12))) / np.maximum(L, 1e-4), 1.0)[..., None]
    if q.get("sat", 1.0) != 1.0:
        g = lum(x).astype(np.float32)[..., None]
        prot = skin_locus(np.clip(x, 0, 1))[..., None] * 0.5             # البشرة تأخذ نصف التغيير فقط
        x = g + (x - g) * (1 + (q["sat"] - 1) * (1 - prot))
    return np.clip(x, 0, 1)


def gains_for(cast, s):
    g = 1 + s * (1 / np.asarray(cast) - 1)
    g = np.clip(g / float(lum(g)), 0.82, 1.2)                           # السطوع كما هو، يتغيّر اللون فقط
    return g / float(lum(g))


def solve(samples, masks, s0, k):
    """حلقة مغلقة: جرّب القوة، أعد القياس، احتفظ بالأقل خطأً بشرط ألا تبتعد البشرة عن الطبيعي."""
    best = None
    for s in np.linspace(0, 1, 11):
        q = {"gains": gains_for(s0["cast"], s * k).tolist()}
        r = agg([stats(apply_params(a, q), m) for a, m in zip(samples, masks)])
        if skin_off(r["skin_hue"]) > max(skin_off(s0["skin_hue"]), 1.0):   # البشرة شرط: لا تخرج عن الطبيعي
            continue
        err = cast_err(r["cast"]) * 100 + skin_off(r["skin_hue"]) * 2
        if best is None or err < best[0] - 0.05:
            best = (err, q, r)
    if best is None:
        best = (0, {"gains": [1, 1, 1]}, s0)
    q = dict(best[1]); r = best[2]
    b = r["black"]
    if b > 0.045:                                                        # الأسود نحو 0.03
        q["black"] = float(min(max((b - 0.03) / (1 - 0.03), 0.0), 0.08) * k)
    meas = lambda qq: agg([stats(apply_params(x, qq), m) for x, m in zip(samples, masks)])
    for _ in range(2):                                                   # التعريض يُقاس بعد الأسود (حلقة مغلقة)
        fl = meas(q)["face_l"]
        if not fl or 0.42 <= fl <= 0.60:
            break
        ev = float(np.clip(q.get("ev", 0.0) + np.log2(FACE_L / fl) * k, -0.3, 0.3))
        if abs(ev - q.get("ev", 0.0)) < 0.01:
            break
        q["ev"] = ev
    M = s0["colorful"]
    if M < 20:
        q["sat"] = float(1 + (min(1.15, 25 / max(M, 1)) - 1) * k)
    elif M > 100:
        q["sat"] = float(1 + (max(0.9, 95 / M) - 1) * k)
    return q


def solve_match(samples, masks, ref, k):
    """مطابقة لقطة بمرجع: توازن الألوان ثم سطوع الوجه ثم الأسود ثم التشبّع، والبشرة شرط."""
    s0 = agg([stats(a, m) for a, m in zip(samples, masks)])
    rs = agg([stats(a) for a in ref])
    want = np.asarray(rs["cast"]) / np.asarray(s0["cast"])
    best = None
    for s in np.linspace(0, 1, 11):
        g = 1 + s * k * (want - 1)
        g = np.clip(g / float(lum(g)), 0.82, 1.2); g = g / float(lum(g))
        q = {"gains": g.tolist()}
        r = agg([stats(apply_params(a, q), m) for a, m in zip(samples, masks)])
        if s > 0 and skin_off(r["skin_hue"]) > max(skin_off(s0["skin_hue"]), 1.0):
            continue                                                     # البشرة شرط: لا تخرج عن الطبيعي
        err = float(np.abs(np.log(np.asarray(r["cast"]) / np.asarray(rs["cast"]))).max()) * 100 + skin_off(r["skin_hue"]) * 2
        if best is None or err < best[0] - 0.05:
            best = (err, q, r)
    q, r = dict(best[1]), best[2]
    if r["face_l"] and rs["face_l"]:
        ev = float(np.clip(np.log2(rs["face_l"] / r["face_l"]), -0.3, 0.3) * k)
        if abs(ev) > 0.03:
            q["ev"] = ev
    b = r["black"] * 2 ** q.get("ev", 0)
    if b > rs["black"] + 0.01:
        q["black"] = float(min((b - rs["black"]) / (2 ** q.get("ev", 0) - rs["black"]), 0.08) * k)
    elif rs["black"] > b + 0.01:
        q["lift"] = float(min(rs["black"] - b, 0.06) * k)
    ratio = rs["colorful"] / max(r["colorful"], 1)
    if abs(ratio - 1) > 0.05:
        q["sat"] = float(1 + (np.clip(ratio, 0.85, 1.2) - 1) * k)
    return q, rs


# ───────────────────────────── الملفات

def load(p):
    return np.asarray(Image.open(p).convert("RGB"), np.float32) / 255


def sample_video(path, n=15):
    d = tempfile.mkdtemp()
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                               capture_output=True, text=True).stdout.strip() or 1)
    out = []
    for j in range(n):
        f = os.path.join(d, "%02d.jpg" % j)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(dur * (j + 0.5) / n), "-i", path, "-frames:v", "1",
                        "-vf", "scale=540:-2", f])
        if os.path.exists(f):
            out.append(load(f))
    shutil.rmtree(d, ignore_errors=True)
    return out


def frames(W):
    src = os.path.join(W, "vfr_precolor") if os.path.isdir(os.path.join(W, "vfr_precolor")) else os.path.join(W, "vfr")
    if not os.path.isdir(src):
        die("لا يوجد مجلد vfr — استخرج الفريمات بعد 03_cut_zoom أولاً")
    return src, sorted(f[:-4] for f in os.listdir(src) if f.endswith(".jpg"))


def mask_of(mdir, sid, size):
    p = os.path.join(mdir, sid + ".png")
    if not os.path.exists(p):
        return None
    return np.asarray(Image.open(p).convert("L").resize(size, Image.BILINEAR), np.float32) / 255


def sample_work(W, src, ids, small=True):
    n = len(ids)
    pick = sorted({ids[int(j * (n - 1) / 14)] for j in range(15)}) if n > 1 else ids
    mdir = os.path.join(W, "bgmask")
    try:
        OB.build_masks(W, src, mdir)
    except SystemExit:
        mdir = None
    arrs, masks = [], []
    for sid in pick:
        im = Image.open(os.path.join(src, sid + ".jpg")).convert("RGB")
        if small:
            im = im.resize((im.width // 2, im.height // 2), Image.BILINEAR)
        arrs.append(np.asarray(im, np.float32) / 255)
        masks.append(mask_of(mdir, sid, im.size) if mdir else None)
    return arrs, masks


def ref_arrays(r):
    if os.path.isdir(r):
        s, ids = frames(r)
        return sample_work(r, s, ids)[0]
    if r.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
        im = Image.open(r).convert("RGB"); im = im.resize((540, int(540 * im.height / im.width)))
        return [np.asarray(im, np.float32) / 255]
    return sample_video(r)


def _job(t):
    src, dst, q = t
    a = load(src)
    Image.fromarray((apply_params(a, q) * 255 + 0.5).astype(np.uint8)).save(dst, quality=93)


def main(a):
    if len(a) < 2:
        print(__doc__); return 2
    W, mode = a[0], a[1]
    if mode == "check":
        if os.path.isdir(W):
            src, ids = frames(W)
            arrs, masks = sample_work(W, src, ids)
        else:
            arrs = ref_arrays(W); masks = [None] * len(arrs)
        print(describe(agg([stats(x, m) for x, m in zip(arrs, masks)]), "قياس الألوان")); return 0
    if mode == "off":
        pre = os.path.join(W, "vfr_precolor")
        if not os.path.isdir(pre):
            print("لا يوجد تصحيح ألوان مطبّق"); return 0
        shutil.rmtree(os.path.join(W, "vfr"), ignore_errors=True); os.rename(pre, os.path.join(W, "vfr"))
        th_p = os.path.join(W, "theme.json")
        if os.path.exists(th_p):
            th = json.load(open(th_p)); th.pop("color", None); json.dump(th, open(th_p, "w"), ensure_ascii=False, indent=1)
        print("✅ رجعت الفريمات كما كانت قبل التصحيح"); return 0
    if mode not in ("preview", "apply"):
        print(__doc__); return 2
    if "--force" not in a and any(os.path.isdir(os.path.join(W, d)) for d in ("vfr_orig", "vfr_prelight")):
        die("طُبّقت خلفية أو إضاءة: شغّل 49 قبلهما (48_light off ثم 45_office_bg off)، أو --force")
    k = max(0.0, min(1.0, opt(a, "--strength", 0.8, float)))
    src, ids = frames(W)
    arrs, masks = sample_work(W, src, ids)
    s0 = agg([stats(x, m) for x, m in zip(arrs, masks)])
    print(describe(s0, "قبل"))
    ref = opt(a, "--match")
    if ref:
        q, rs = solve_match(arrs, masks, ref_arrays(ref), k)
        print(describe(rs, "المرجع"))
    else:
        q = solve(arrs, masks, s0, k)
    s1 = agg([stats(apply_params(x, q), m) for x, m in zip(arrs, masks)])
    print(describe(s1, "بعد"))
    if mode == "preview":
        skip = {n + 1 for n, x in enumerate(a) if x in ("--strength", "--match")}
        ts = [float(x) for n, x in enumerate(a) if n not in skip and x.replace(".", "", 1).isdigit()] or \
             [len(ids) / 30 * f for f in (0.15, 0.5, 0.85)]
        out_dir = os.path.join(W, "colorprev"); os.makedirs(out_dir, exist_ok=True)
        sheet = Image.new("RGB", (730, 650 * len(ts) - 10), (255, 255, 255))
        for n, t in enumerate(ts):
            sid = ids[max(0, min(len(ids) - 1, int(t * 30)))]
            p = os.path.join(out_dir, sid + ".jpg")
            _job((os.path.join(src, sid + ".jpg"), p, q))
            sheet.paste(Image.open(os.path.join(src, sid + ".jpg")).resize((360, 640)), (0, n * 650))
            sheet.paste(Image.open(p).resize((360, 640)), (370, n * 650))
        sp = os.path.join(out_dir, "sheet.jpg"); sheet.save(sp, quality=88)
        print("🖼️ المعاينة (يسار الأصل · يمين بعد التصحيح): " + sp); return 0
    pre = os.path.join(W, "vfr_precolor")
    if not os.path.isdir(pre):
        os.rename(os.path.join(W, "vfr"), pre); os.makedirs(os.path.join(W, "vfr")); src = pre
    jobs = [(os.path.join(src, sid + ".jpg"), os.path.join(W, "vfr", sid + ".jpg"), q) for sid in ids]
    with ProcessPoolExecutor(max_workers=max(1, (os.cpu_count() or 2) - 1)) as ex:
        list(ex.map(_job, jobs, chunksize=8))
    th_p = os.path.join(W, "theme.json")
    th = json.load(open(th_p)) if os.path.exists(th_p) else {}
    th["color"] = {"match": ref, "strength": k} if ref else {"auto": True, "strength": k}
    json.dump(th, open(th_p, "w"), ensure_ascii=False, indent=1)
    print("✅ vfr مصحّح الألوان (السابق في vfr_precolor). بعده: 45_office_bg / 48_light ثم 04_render_frames.js <work> all --force")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
