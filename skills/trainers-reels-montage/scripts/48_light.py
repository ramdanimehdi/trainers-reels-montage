# -*- coding: utf-8 -*-
"""💡 ستايل إضاءة على فيديو المتحدث — المتحدث والخلفية يُعالَجان كلٌّ وحده، فلا فلتر واحد على الفيديو كله.

  python3 48_light.py <work> list                                                ← الستايلات
  python3 48_light.py <work> preview --style warm-gold [--strength 0..1.5] [ثوانٍ…]  ← لوحة قبل/بعد فقط (لا يلمس vfr)
  python3 48_light.py <work> apply   --style warm-gold [--strength 1] [--face] [--from ث --to ث]
  الافتراضي (الأسلم): الخلفية فقط، والمتحدث كما صُوِّر، إلا حافته الرفيعة ولمعتها حتى لا يبدو ملصوقاً.
  --split ظلال,إضاءات (من -1 بارد إلى 1 دافئ، مثل -0.4,0.3) · --clarity 0..1: تلوين الظلال والإضاءات والوضوح فوق أي ستايل.
  --face: يعالج المتحدث أيضاً (الضوء الرئيسي وتصحيح الألوان)، بحارس الوجه. لفيديو معتم أو عند طلب المدرب.
  python3 48_light.py <work> off                                                 ← يرجع الفريمات كما كانت قبل الإضاءة

يعمل على <work>/vfr بعد 45_office_bg.py إن استُعملت خلفية (فيأخذ لون الخلفية الجديدة في حسابه)، وقبل 11_behind_text و04_render_frames.
النسخة السابقة تُحفظ مرة واحدة في <work>/vfr_prelight، فإعادة التطبيق بستايل آخر تبدأ منها دائماً.
القناع: نفس أقنعة 45_office_bg.py (<work>/bgmask)، تُبنى إن لم توجد.

ما يفعله الستايل (انظر light_styles.py):
  1) الضوء الرئيسي: لون خفيف على المتحدث لا يصل إلى أفتح المناطق (القميص الأبيض يبقى أبيض)، وجهة أسطع من الأخرى بفرق ناعم.
  2) الخلفية: تقترب من لون المكان المطلوب بقدر ما تحتاج (الخلفية الدافئة أصلاً لا تُدفّأ مرتين)، وأغمق من الوجه، وضبابية قليلاً.
  3) اللمعة: ضوء رفيع على حواف الشعر والكتفين بلون الستايل ممزوجاً بلون الخلفية خلفه، ويضعف أمام الخلفية الداكنة.
  4) تصحيح ألوان المتحدث إن كان في الستايل «tone»: تعريض، تباين، إضاءات/ظلال، تشبّع وحيوية، لمعان الجبهة، حدّة.
  5) «look» إن وُجد (أو --split / --clarity): تلوين الظلال والإضاءات والوضوح، على الخلفية دائماً وعلى المتحدث مع --face فقط.
  6) حبيبات خفيفة موحّدة فوق الصورة.
قبل التطبيق يحلّل عيّنة من 15 فريماً (سطوع الوجه والخلفية ودفؤها)، فتثبت القيم على الفيديو كله بلا وميض.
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


def _init(style, strength, src, mdir, blur_bg, stats=None, bgonly=False):
    G.update(st=style, k=strength, src=src, mdir=mdir, blur=blur_bg, stats=stats, bgonly=bgonly)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def tone(p, m, T, k, ev):
    """تصحيح ألوان المتحدث: تعريض، تباين، إضاءات/ظلال/أبيض/أسود، تشبّع وحيوية، لمعان الجبهة، حدّة."""
    p = p * (2.0 ** (ev * k))
    L = np.clip(p @ LUMA, 1e-4, 4)
    L2 = L + T.get("shadows", 0) * k * 0.35 * (1 - smooth(0.0, 0.55, L)) * L
    L2 = L2 + T.get("highlights", 0) * k * 0.30 * smooth(0.45, 1.0, L2) * L2
    L2 = L2 * (1 + T.get("whites", 0) * k * 0.4 * smooth(0.75, 1.0, L2))
    L2 = L2 + T.get("blacks", 0) * k * 0.25 * (1 - smooth(0.0, 0.18, L2)) * L2 * 2
    c = T.get("contrast", 0) * k
    L2 = 0.5 + (L2 - 0.5) * (1 + c)
    p = p * (np.clip(L2, 0, 1.2) / L)[..., None]
    if T.get("magenta"):
        p = p * np.array([1.0, 1 - 0.004 * T["magenta"] * k, 1.0], np.float32)
    g = (p @ LUMA)[..., None]
    sat = np.abs(p - g).max(axis=-1, keepdims=True)
    amt = T.get("saturation", 0) * k + T.get("vibrance", 0) * k * (1 - np.clip(sat / 0.35, 0, 1))   # الحيوية للباهت أكثر
    p = g + (p - g) * (1 + amt)
    if T.get("shine"):                                                  # لمعان الجبهة: إضاءات فاتحة باهتة في أعلى المتحدث
        rows = np.where(m.max(axis=1) > 0.5)[0]
        if len(rows) > 10:
            y0, y1 = rows[0], rows[-1]
            top = (np.arange(FH) < y0 + 0.35 * (y1 - y0)).astype(np.float32)[:, None]
            L = p @ LUMA
            w = smooth(0.72, 0.95, L) * (1 - np.clip(np.abs(p - L[..., None]).max(-1) / 0.25, 0, 1)) * top * m
            Lc = 0.72 + (L - 0.72) * (1 - T["shine"] * k)
            p = p * (1 + w[..., None] * (np.clip(Lc / np.maximum(L, 1e-3), 0, 1)[..., None] - 1))
    if T.get("sharpness"):
        bl = np.asarray(Image.fromarray((np.clip(p, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
        p = p + (p - bl) * T["sharpness"] * k * 10
    return np.clip(p, 0, 1)


ORANGE = np.array([1.0, 0.55, 0.15], np.float32)
TEAL = np.array([0.10, 0.62, 0.72], np.float32)


def look(x, LK, k, mask=None):
    """تلوين الظلال والإضاءات (split toning) والوضوح (clarity)، كما في لوحات تعديل الصور.
    split_shadows / split_highlights من -1 (أزرق مخضر بارد) إلى 1 (برتقالي دافئ)، والسطوع لا يتغير.
    clarity من -1 إلى 1: تباين التفاصيل المتوسطة (الملمس) بلا لمس الأبيض والأسود."""
    if not LK:
        return x
    L = (x @ LUMA)[..., None]
    out = x
    for key, wgt in (("split_shadows", 1 - smooth(0.08, 0.55, L)), ("split_highlights", smooth(0.45, 0.92, L))):
        v = float(LK.get(key, 0)) * k
        if v:
            c = ORANGE if v > 0 else TEAL
            d = c - float(c @ LUMA)                                     # اتجاه لون بلا سطوع
            out = out + wgt * abs(v) * 0.16 * d
    cl = float(LK.get("clarity", 0)) * k
    if cl:
        u8 = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))
        bl = np.asarray(u8.filter(ImageFilter.GaussianBlur(max(4, FW / 90))), np.float32) / 255
        mid = (4 * L * (1 - L))                                         # الأوساط فقط
        out = out + (out - bl) * cl * 0.9 * mid
    if mask is not None:
        out = x + (out - x) * mask
    return np.clip(out, 0, 1)


def skin_mask(a, m):
    """بشرة الوجه والرقبة: أعلى المتحدث، ولون بشرة (أحمر > أخضر > أزرق) بسطوع متوسط — لا الشعر ولا القميص."""
    rows = np.where(m.max(axis=1) > 0.5)[0]
    if len(rows) < 10:
        return np.zeros(m.shape, np.float32)
    top = (np.arange(FH) < rows[0] + 0.42 * (rows[-1] - rows[0])).astype(np.float32)[:, None]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    L = a @ LUMA
    sk = (r > g * 1.04) & (g > b * 1.02) & (L > 0.18) & (L < 0.92) & (r - b > 0.06)
    sk = np.asarray(Image.fromarray((sk * top * (m > 0.6) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6)), np.float32) / 255
    return sk


def measure(i):
    """سطوع الوجه والخلفية ودفؤها في فريم — تُجمع من عيّنة فريمات فتثبت القيم على الفيديو كله بلا وميض."""
    fr = Image.open(os.path.join(G["src"], "%05d.jpg" % i)).convert("RGB")
    if fr.size != (FW, FH):
        fr = fr.resize((FW, FH), Image.LANCZOS)
    a = np.asarray(fr, np.float32) / 255
    m = _mask(i)
    if m is None:
        return None
    L = a @ LUMA
    sel = m < 0.5
    sk = skin_mask(a, m) > 0.5
    face = sk if sk.sum() > 400 else (m > 0.6)
    mean = a[sel].mean(axis=0)
    return (float(mean[0] / max(mean[2], 1e-3)), float(L[face].mean()) if face.any() else 0.6, float(L[sel].mean()))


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
    S = G.get("stats") or {}
    if st.get("tone"):
        p = tone(p, m, st["tone"], k, S.get("ev", st["tone"].get("ev", 0)))
    if st.get("look"):
        p = look(p, st["look"], k)
    # حماية الأبيض من الاحتراق (القميص): ما فوق 0.86 يُضغط بنعومة
    Lp = p @ LUMA
    over = np.clip(Lp - 0.86, 0, None)
    p = p * (np.where(Lp > 0.86, (0.86 + 0.12 * (1 - np.exp(-over / 0.12))) / np.maximum(Lp, 1e-3), 1.0))[..., None]
    # حارس الوجه: البشرة تأخذ السطوع الجديد بلون بشرتها الأصلي، فلا يتلوّن الوجه ولا تضيع ملامحه
    gd = skin_mask(a, m)[..., None] * st.get("face_guard", 0.8)
    La = np.maximum(a @ LUMA, 1e-3)[..., None]
    p = p * (1 - gd) + np.clip(a * ((p @ LUMA)[..., None] / La), 0, 1) * gd
    cols = np.where(m.max(axis=0) > 0.5)[0]
    if len(cols) > 10 and K["side"] in ("left", "right"):
        x0, x1 = cols[0], cols[-1]
        u = np.clip((np.arange(FW) - x0) / max(1, x1 - x0), 0, 1)
        if K["side"] == "right":
            u = 1 - u
        sm = u * u * (3 - 2 * u)                                       # انتقال ناعم بين الجهتين
        gain = 1 + K["falloff"] * k * (1 - 2 * sm)
        p = p * gain[None, :, None]
    rws = np.where(m.max(axis=1) > 0.5)[0]
    if K.get("body_falloff") and len(rws) > 10:                         # الضوء على الوجه وأعلى الجسم، وما تحته أخفت
        y0, y1 = rws[0], rws[-1]
        v = smooth(y0 + 0.40 * (y1 - y0), y1, np.arange(FH).astype(np.float32))
        p = p * (1 - K["body_falloff"] * k * v)[:, None, None]

    if G.get("bgonly"):                                                 # الخلفية فقط: المتحدث كما صُوِّر، إلا حافته ولمعتها
        p = a.copy()

    # ── 2) الخلفية: لون المكان بقدر الحاجة، أغمق من الوجه، وعمق ميدان
    B = st["bg"]
    inv = 1 - m
    b = soft_blur(a, inv, B["blur"] * G["blur"])
    sel = inv > 0.5
    if "warm" in S:
        warm = S["warm"]
    else:
        mean = b[sel].mean(axis=0) if sel.any() else b.reshape(-1, 3).mean(axis=0)
        warm = float(mean[0] / max(mean[2], 1e-3))
    wt = B["warm_target"]                                               # نسبة الأحمر إلى الأزرق المطلوبة: >1 دافئ، <1 بارد
    if wt >= 1:
        need = np.clip((wt - warm) / max(wt - 1.0, 1e-3), 0, 1)         # الدافئة أصلاً لا تُدفّأ مرتين
    else:
        need = np.clip((warm - wt) / max(1.0 - wt, 1e-3), 0, 1)         # الباردة أصلاً لا تُبرَّد مرتين
    s = B["mix"] * need * k
    warmc = np.array(B["tint"], np.float32); warmc = warmc / float(warmc @ LUMA)
    recol = (b @ LUMA)[..., None] * warmc                               # لون المكان بنفس سطوع كل نقطة
    recol = recol / np.maximum(recol.max(axis=-1, keepdims=True), 1.0)  # بلا قصّ يحوّل البرتقالي إلى أصفر
    b = b * (1 - s) + recol * s
    if B.get("desat"):                                                   # خلفية سوداء حقيقية لا ملوّنة
        gl = (b @ LUMA)[..., None]
        b = gl + (b - gl) * (1 - B["desat"] * k)
    yy, xx = np.mgrid[0:FH, 0:FW].astype(np.float32)
    vig = 1 - B.get("vignette", 0) * k * np.clip(((xx / FW - 0.5) ** 2 * 1.6 + (yy / FH - 0.55) ** 2), 0, 1)
    b = b * vig[..., None]
    glow = B.get("glow")                                                 # انعكاس مصباح جانبي على الجدار (لا مصباح مرسوم)
    if "face_l" in S:
        face_l, bg_l = S["face_l"] * 2.0 ** (S.get("ev", 0) * k), S["bg_l"]
    else:
        face_l = float((p @ LUMA)[m > 0.6].mean()) if (m > 0.6).any() else 0.6
        bg_l = float((b @ LUMA)[sel].mean()) if sel.any() else 0.5
    target = min(bg_l, face_l * B["exposure"])                         # الخلفية أغمق من الوجه بدرجة، لا أسطع
    sc = 1 - k + k * (target / max(bg_l, 1e-3))
    if B.get("keep_lights"):                                            # خطوط الضوء في الخلفية تبقى أسطع من الجدار
        Lb = b @ LUMA
        keep = (smooth(0.62, 0.9, Lb) * B["keep_lights"])[..., None]
        b = b * (sc + (1 - sc) * keep)
        Lb = b @ LUMA                                                   # ولا تحترق: ضغط ناعم فوق 0.9
        b = b * np.where(Lb > 0.9, (0.9 + 0.08 * (1 - np.exp(-(Lb - 0.9) / 0.08))) / np.maximum(Lb, 1e-3), 1.0)[..., None]
    else:
        b = b * sc
    if st.get("look"):                                                   # تلوين الظلال والإضاءات والوضوح على الخلفية
        b = look(b, st["look"], k)
    if glow:                                                             # بقعة دافئة ناعمة على الجدار من جهة المصباح
        yy2, xx2 = np.mgrid[0:FH, 0:FW].astype(np.float32)
        gx = glow["x"] if glow.get("side", "left") == "left" else 1 - glow["x"]
        dd = ((xx2 / FW - gx) / glow["rx"]) ** 2 + ((yy2 / FH - glow["y"]) / glow["ry"]) ** 2
        b = 1 - (1 - b) * (1 - (np.exp(-dd) * glow["strength"] * k)[..., None] * np.array(glow["color"], np.float32))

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
    pl = (p @ LUMA)[..., None] * float(np.clip(bg_l * sc / 0.25, 0.35, 1.0))   # أمام خلفية داكنة فقط تُغمَّق الحافة حتى لا تبقى هالة
    p = p * (1 - dec) + np.clip(pl * rc / max(float(rc.reshape(-1, 3).mean(axis=0) @ LUMA), 1e-3), 0, 1) * dec
    bright = np.clip(bg_l / 0.45, R.get("floor", 0.15), 1.0)             # أمام الداكن تكاد لا توجد لمعة (إلا إن طلب الستايل فصلاً)
    if R.get("side") and len(cols) > 10:                                 # اللمعة أقوى من جهة المصباح
        uu = np.clip((np.arange(FW) - cols[0]) / max(1, cols[-1] - cols[0]), 0, 1)
        if R["side"] == "right":
            uu = 1 - uu
        band = band * (1 + R.get("side_bias", 0.6) * (1 - 2 * uu))[None, :]
    w = (np.clip(band, 0, 1.6) * R["strength"] * bright * k)[..., None]
    p = 1 - (1 - p) * (1 - rc * w)                                      # screen

    dw = float(np.clip((0.25 - bg_l * sc) / 0.15, 0, 1))               # أمام خلفية داكنة: قناع أضيق يقصّ حافة الغرفة القديمة الفاتحة
    mc = m if dw <= 0 else m * (1 - dw) + np.asarray(OB.edge_matte(m0, 7, 1.2), np.float32) / 255 * dw
    out = b * (1 - mc[..., None]) + p * mc[..., None]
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
    st = dict(light_styles.get(name))
    LK = dict(st.get("look") or {})                                     # تعديل من سطر الأمر فوق الستايل
    if opt(a, "--split"):
        sh, hi = (float(v) for v in opt(a, "--split").split(","))
        LK.update(split_shadows=sh, split_highlights=hi)
    if opt(a, "--clarity"):
        LK["clarity"] = float(opt(a, "--clarity"))
    if LK:
        st["look"] = LK
    k = max(0.0, min(1.5, opt(a, "--strength", 1.0, float)))
    bgonly = "--face" not in a                                          # الافتراضي: الخلفية فقط، والوجه كما صُوِّر
    src, ids = frames(W)
    mdir = os.path.join(W, "bgmask")
    OB.build_masks(W, src, mdir)
    th_p = os.path.join(W, "theme.json")
    th = json.load(open(th_p)) if os.path.exists(th_p) else {}
    blur_bg = 0.0 if th.get("officeBg") else 1.0                       # الخلفية المركّبة ضبابية أصلاً
    _init(st, k, src, mdir, blur_bg, None, bgonly)
    # تحليل التسجيل قبل التعديل: عيّنة من الفريمات ← قيم ثابتة للفيديو كله (لا وميض)
    n = len(ids); pick = sorted({int(ids[int(j * (n - 1) / 14)]) for j in range(15)}) if n > 1 else [int(ids[0])]
    ms = [r for r in (measure(i) for i in pick) if r]
    stats = {}
    if ms:
        arr = np.array(ms)
        stats = {"warm": float(np.median(arr[:, 0])), "face_l": float(np.median(arr[:, 1])), "bg_l": float(np.median(arr[:, 2]))}
        T = st.get("tone") or {}
        ev = T.get("ev", 0.0)
        if T.get("face_target"):                                         # القيم نقطة انطلاق تُكيَّف مع التسجيل
            ev += float(np.log2(T["face_target"] / max(stats["face_l"] * 2 ** ev, 1e-3)))
        ev = float(np.clip(ev, -0.25, 0.30))                             # الوجه لا يُحرق ولا يُطفأ: حدود آمنة
        stats["ev"] = 0.0 if bgonly else ev
        print("📊 التسجيل: سطوع الوجه %.2f · الخلفية %.2f · دفؤها %.2f ← تعريض %+.2f EV" % (stats["face_l"], stats["bg_l"], stats["warm"], ev))
    _init(st, k, src, mdir, blur_bg, stats, bgonly)
    if mode == "preview":
        skip = {n + 1 for n, x in enumerate(a) if x in ("--style", "--strength", "--split", "--clarity", "--from", "--to")}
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
                             initargs=(st, k, pre, mdir, blur_bg, stats, bgonly)) as ex:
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
