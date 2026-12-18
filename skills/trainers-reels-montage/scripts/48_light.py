# -*- coding: utf-8 -*-
"""💡 ستايل إضاءة على فيديو المتحدث — المتحدث والخلفية يُعالَجان كلٌّ وحده، فلا فلتر واحد على الفيديو كله.

  python3 48_light.py <work> list                                                ← الستايلات
  python3 48_light.py <work> preview --style warm-gold [--strength 0..1.5] [ثوانٍ…]  ← لوحة قبل/بعد فقط (لا يلمس vfr)
  python3 48_light.py <work> apply   --style warm-gold [--strength 1] [--from ث --to ث]
  python3 48_light.py <work> off                                                 ← يرجع الفريمات كما كانت قبل الإضاءة

يعمل على <work>/vfr بعد 45_office_bg.py إن استُعملت خلفية (فيأخذ لون الخلفية الجديدة في حسابه)، وقبل 11_behind_text و04_render_frames.
النسخة السابقة تُحفظ مرة واحدة في <work>/vfr_prelight، فإعادة التطبيق بستايل آخر تبدأ منها دائماً.
القناع: نفس أقنعة 45_office_bg.py (<work>/bgmask)، تُبنى إن لم توجد.

ما يفعله الستايل (انظر light_styles.py):
  1) الضوء الرئيسي: لون خفيف على المتحدث لا يصل إلى أفتح المناطق (القميص الأبيض يبقى أبيض)، وجهة أسطع من الأخرى بفرق ناعم.
  2) الخلفية: تقترب من لون المكان المطلوب بقدر ما تحتاج (الخلفية الدافئة أصلاً لا تُدفّأ مرتين)، وأغمق من الوجه، وضبابية قليلاً.
  3) اللمعة: ضوء رفيع على حواف الشعر والكتفين بلون الستايل ممزوجاً بلون الخلفية خلفه، ويضعف أمام الخلفية الداكنة.
  4) حبيبات خفيفة موحّدة فوق الصورة.
"""
import importlib.util, json, os, shutil, sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import light_styles  # noqa: E402

_spec = importlib.util.spec_from_file_location("office_bg", os.path.join(HERE, "45_office_bg.py"))
OB = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(OB)
FW, FH = OB.FW, OB.FH
opt, die = OB.opt, OB.die
LUMA = np.array([0.2126, 0.7152, 0.0722], np.float32)
G = {}


def _init(style, strength, src, mdir, blur_bg):
    G.update(st=style, k=strength, src=src, mdir=mdir, blur=blur_bg)


def _mask_at(mdir, i):
    p = os.path.join(mdir, "%05d.png" % i)
    if not os.path.exists(p):
        return None
    m = Image.open(p).convert("L")
    if m.size != (FW, FH):
        m = m.resize((FW, FH), Image.BILINEAR)
    return np.asarray(m, np.float32) / 255


def _mask(i):
    ms = [m for m in (_mask_at(G["mdir"], j) for j in (i - 1, i, i + 1)) if m is not None]
    if not ms:
        return None
    return np.median(np.stack(ms), axis=0) if len(ms) == 3 else ms[-1]


def soft_blur(a, inv, r):
    """ضبابية للخلفية لا يسيل فيها المتحدث: blur(a·inv)/blur(inv)."""
    if r <= 0:
        return a
    def bl(x):
        return np.asarray(Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
    num = np.stack([bl(a[..., c] * inv) for c in range(3)], -1)
    den = bl(inv)[..., None]
    return np.where(den > 0.02, num / np.maximum(den, 1e-3), a)


def grade(i, dst):
    st, k = G["st"], G["k"]
    fr = Image.open(os.path.join(G["src"], "%05d.jpg" % i)).convert("RGB")
    if fr.size != (FW, FH):
        fr = fr.resize((FW, FH), Image.LANCZOS)
    a = np.asarray(fr, np.float32) / 255
    m0 = _mask(i)
    if m0 is None:
        fr.save(dst, quality=93); return
    mi = OB.edge_matte(m0, 3, 1.4)
    m = np.asarray(mi, np.float32) / 255
    lum = a @ LUMA

    # ── 1) المتحدث: لون الضوء الرئيسي مع حماية الأبيض، وجهة أسطع
    K = st["key"]
    tint = np.array(K["tint"], np.float32)
    hw = np.clip((lum - 0.70) / 0.22, 0, 1)[..., None]                   # أفتح المناطق (القميص) لا يصلها اللون
    p = a * (1 + (tint - 1) * k * (1 - 0.85 * hw))
    cols = np.where(m.max(axis=0) > 0.5)[0]
    if len(cols) > 10 and K["side"] in ("left", "right"):
        x0, x1 = cols[0], cols[-1]
        u = np.clip((np.arange(FW) - x0) / max(1, x1 - x0), 0, 1)
        if K["side"] == "right":
            u = 1 - u
        sm = u * u * (3 - 2 * u)                                       # انتقال ناعم بين الجهتين
        gain = 1 + K["falloff"] * k * (1 - 2 * sm)
        p = p * gain[None, :, None]

    # ── 2) الخلفية: لون المكان بقدر الحاجة، أغمق من الوجه، وعمق ميدان
    B = st["bg"]
    inv = 1 - m
    b = soft_blur(a, inv, B["blur"] * G["blur"])
    sel = inv > 0.5
    mean = b[sel].mean(axis=0) if sel.any() else b.reshape(-1, 3).mean(axis=0)
    warm = float(mean[0] / max(mean[2], 1e-3))
    need = np.clip((B["warm_target"] - warm) / max(B["warm_target"] - 1.0, 1e-3), 0, 1)   # الدافئة أصلاً لا تُدفّأ مرتين
    s = B["mix"] * need * k
    warmc = np.array(B["tint"], np.float32); warmc = warmc / float(warmc @ LUMA)
    recol = (b @ LUMA)[..., None] * warmc                               # لون المكان بنفس سطوع كل نقطة
    recol = recol / np.maximum(recol.max(axis=-1, keepdims=True), 1.0)  # بلا قصّ يحوّل البرتقالي إلى أصفر
    b = b * (1 - s) + recol * s
    yy, xx = np.mgrid[0:FH, 0:FW].astype(np.float32)
    vig = 1 - B.get("vignette", 0) * k * np.clip(((xx / FW - 0.5) ** 2 * 1.6 + (yy / FH - 0.55) ** 2), 0, 1)
    b = b * vig[..., None]
    face_l = float((a @ LUMA)[m > 0.6].mean()) if (m > 0.6).any() else 0.6
    bg_l = float((b @ LUMA)[sel].mean()) if sel.any() else 0.5
    target = min(bg_l, face_l * B["exposure"])                         # الخلفية أغمق من الوجه بدرجة، لا أسطع
    b = b * (1 - k + k * (target / max(bg_l, 1e-3)))

    # ── 3) اللمعة على الشعر والكتفين
    R = st["rim"]
    inner = np.asarray(OB.edge_matte(m0, 9, 2.0), np.float32) / 255
    band = np.clip(m - inner, 0, 1)
    rows = np.where(m.max(axis=1) > 0.5)[0]
    if len(rows) > 10:
        y0, y1 = rows[0], rows[-1]
        wy = np.clip(1 - (np.arange(FH) - y0) / max(1, 0.6 * (y1 - y0)), 0.15, 1)
        band = band * wy[:, None]
    behind = soft_blur(b, inv, 18)                                     # لون الخلفية بعد تلوينها، لا الأصلية
    rc = 0.55 * np.array(R["color"], np.float32) + 0.45 * behind
    # إزالة بقايا لون الغرفة القديمة على الحافة (هالة زرقاء فوق الشعر مثلاً): نلوّن الحافة بلون المكان الجديد
    dec = np.clip(m - np.asarray(OB.edge_matte(m0, 7, 1.5), np.float32) / 255, 0, 1)[..., None] * 0.8
    pl = (p @ LUMA)[..., None]
    p = p * (1 - dec) + np.clip(pl * rc / max(float(rc.reshape(-1, 3).mean(axis=0) @ LUMA), 1e-3), 0, 1) * dec
    bright = np.clip(bg_l / 0.45, 0.15, 1.0)                            # أمام الداكن تكاد لا توجد لمعة
    w = (band * R["strength"] * bright * k)[..., None]
    p = 1 - (1 - p) * (1 - rc * w)                                      # screen

    out = b * (1 - m[..., None]) + p * m[..., None]
    rng = np.random.default_rng(i)
    out += rng.normal(0, st.get("grain", 0.0), out.shape[:2])[..., None]
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(dst, quality=93)


def _job(j):
    grade(*j)


def frames(W):
    src = os.path.join(W, "vfr_prelight") if os.path.isdir(os.path.join(W, "vfr_prelight")) else os.path.join(W, "vfr")
    if not os.path.isdir(src):
        die("لا يوجد مجلد vfr — استخرج الفريمات بعد 03_cut_zoom أولاً")
    return src, sorted(f[:-4] for f in os.listdir(src) if f.endswith(".jpg"))


def run(W, a, mode):
    name = opt(a, "--style") or die("حدّد --style (python3 48_light.py <work> list)")
    st = light_styles.get(name)
    k = max(0.0, min(1.5, opt(a, "--strength", 1.0, float)))
    src, ids = frames(W)
    mdir = os.path.join(W, "bgmask")
    OB.build_masks(W, src, mdir)
    th_p = os.path.join(W, "theme.json")
    th = json.load(open(th_p)) if os.path.exists(th_p) else {}
    blur_bg = 0.0 if th.get("officeBg") else 1.0                       # الخلفية المركّبة ضبابية أصلاً
    _init(st, k, src, mdir, blur_bg)
    if mode == "preview":
        skip = {n + 1 for n, x in enumerate(a) if x.startswith("--")}
        ts = [float(x) for n, x in enumerate(a) if n not in skip and x.replace(".", "", 1).isdigit()] or \
             [len(ids) / 30 * f for f in (0.15, 0.5, 0.85)]
        out_dir = os.path.join(W, "lightprev"); os.makedirs(out_dir, exist_ok=True)
        tiles = []
        for t in ts:
            i = max(1, min(len(ids), int(t * 30) + 1))
            p = os.path.join(out_dir, "%s_%05d.jpg" % (name, i))
            grade(i, p)
            tile = Image.new("RGB", (730, 640), (255, 255, 255))
            tile.paste(Image.open(os.path.join(src, "%05d.jpg" % i)).resize((360, 640)), (0, 0))
            tile.paste(Image.open(p).resize((360, 640)), (370, 0)); tiles.append(tile)
        sheet = Image.new("RGB", (730, 650 * len(tiles) - 10), (255, 255, 255))
        for n, tl in enumerate(tiles):
            sheet.paste(tl, (0, n * 650))
        sp = os.path.join(out_dir, "sheet_%s.jpg" % name); sheet.save(sp, quality=88)
        print("🖼️ المعاينة (يسار الأصل · يمين «%s»): %s" % (name, sp)); return 0
    pre = os.path.join(W, "vfr_prelight")
    if not os.path.isdir(pre):
        os.rename(os.path.join(W, "vfr"), pre); os.makedirs(os.path.join(W, "vfr")); src = pre
        G["src"] = pre
    t0 = opt(a, "--from", 0.0, float); t1 = opt(a, "--to", 1e9, float)
    jobs = []
    for sid in ids:
        i = int(sid); dst = os.path.join(W, "vfr", sid + ".jpg")
        if t0 <= (i - 1) / 30 <= t1:
            jobs.append((i, dst))
        else:
            shutil.copyfile(os.path.join(pre, sid + ".jpg"), dst)
    print("💡 أطبّق «%s» على %d فريم (قوة %.2f)…" % (name, len(jobs), k), flush=True)
    with ProcessPoolExecutor(max_workers=max(1, (os.cpu_count() or 2) - 1), initializer=_init,
                             initargs=(st, k, pre, mdir, blur_bg)) as ex:
        for n, _ in enumerate(ex.map(_job, jobs, chunksize=8), 1):
            if n % 150 == 0:
                print("  %d/%d" % (n, len(jobs)), flush=True)
    th["light"] = {"style": name, "strength": k, "from": t0, "to": None if t1 >= 1e9 else t1}
    json.dump(th, open(th_p, "w"), ensure_ascii=False, indent=1)
    print("✅ vfr جاهز بالإضاءة (السابق في vfr_prelight). الآن: 04_render_frames.js <work> all --force"); return 0


def main(a):
    if len(a) < 2 or a[1] in ("-h", "--help"):
        print(__doc__); return 1
    W, mode = os.path.abspath(a[0]), a[1]
    if mode == "list":
        for n, v in light_styles.STYLES.items():
            print("%-12s %s" % (n, v["desc"]))
        return 0
    if mode == "off":
        pre = os.path.join(W, "vfr_prelight")
        if not os.path.isdir(pre):
            print("لا توجد إضاءة مطبّقة."); return 0
        shutil.rmtree(os.path.join(W, "vfr"), ignore_errors=True); os.rename(pre, os.path.join(W, "vfr"))
        th_p = os.path.join(W, "theme.json")
        if os.path.exists(th_p):
            th = json.load(open(th_p)); th.pop("light", None); json.dump(th, open(th_p, "w"), ensure_ascii=False, indent=1)
        print("↩️ رجعت الفريمات كما كانت. أعد الرسم: 04_render_frames.js <work> all --force"); return 0
    if mode in ("preview", "apply"):
        return run(W, a[2:], mode)
    print(__doc__); return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
