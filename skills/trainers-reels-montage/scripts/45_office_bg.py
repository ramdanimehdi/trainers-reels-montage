# -*- coding: utf-8 -*-
"""🏢 خلفية مكتبية خلف المتحدث — اختيارية، وبعمق حقيقي حتى لا يبدو «ملصوقاً».

  python3 45_office_bg.py <work> list                                  ← الخلفيات الجاهزة
  python3 45_office_bg.py <work> preview --bg <اسم|صورة> [--depth 0.6] [--dark-edge 0..1] [ثوانٍ…]  ← لوحة معاينة فقط (لا يلمس vfr)
  python3 45_office_bg.py <work> apply   --bg <اسم|صورة> [--depth 0.6] [--dark-edge 0..1] [--far] [--no-plate] [--from ث --to ث]
  python3 45_office_bg.py <work> off                                   ← يرجع الفريمات الأصلية

  --bg: خلفية جاهزة (wood · library · window · studio · green · glass · curtain · curtain-chair · neon · moon) أو مسار صورة يرسلها المدرب (مكتبه مثلاً).
  --depth 0..1: قوة الإحساس بالمسافة (ضبابية الخلفية + الظل + الحركة). الافتراضي 0.6.
  --dark-edge 0..1: معالجة الهالة الفاتحة حول الرأس أمام خلفية داكنة. تُحسب تلقائياً من سطوع الخلفية (0 = معطّلة).
  --far: الخلفية أبعد: تظهر الغرفة بعناصرها (نبتة، رف، لوح) بدل تكبيرها، فلا يبدو المتحدث ملصوقاً بها. يناسبه --depth 0.4.
  --no-plate: عطّل القص الدقيق بلوحة الجدار (يعمل تلقائياً حين الكاميرا ثابتة وopencv مثبّت).

يعمل على <work>/vfr (بعد 03_cut_zoom واستخراج الفريمات، وقبل 11_behind_text و04_render_frames).
النسخة الأصلية تُحفظ مرة واحدة في <work>/vfr_orig، فإعادة التطبيق بخلفية أخرى تبدأ دائماً من الأصل.

كيف نصنع المسافة بين المتحدث والخلفية (الأهم):
  1) عمق الميدان: الخلفية ضبابية كأنها بعيدة عن عدسة مركّزة على المتحدث.
  2) منظور جوّي: الخلفية أقل تبايناً وتشبّعاً وأخفت قليلاً، والمتحدث أوضح وأسطع منها.
  3) ظل بعيد: ظل ناعم كبير للمتحدث يسقط على الجدار خلفه بإزاحة، فيظهر أن بينهما مسافة.
  4) اختلاف الحركة (parallax): الخلفية تتحرك أبطأ من المتحدث، وتكبر أقل منه مع الزوم.
  5) التفاف الضوء: ضوء الخلفية يلمس أطراف المتحدث، ولون إضاءته يميل قليلاً نحو إضاءة المكان.
  6) حبيبات موحّدة فوق الصورة كلها، فتبدو لقطة واحدة.

القناع: personmask.swift (ماك، سريع) لكل فريم، مع تنعيم زمني للحواف. على غير الماك: bodytrack.py (mediapipe).
القص الدقيق (2.27): حافة قناع Vision مموّهة (~20 بكسل) فتظهر هالة وآثار قص حول الشعر والكتفين. إن كانت الكاميرا ثابتة
  تُبنى «لوحة الجدار» (<work>/plate.npy): وسيط الفريمات حيث لا يغطي المتحدث البكسل. ثم في شريط الحافة فقط تُحسب الشفافية
  من الفرق بين الفريم والجدار، ويُستعاد لون المتحدث الحقيقي عند الحافة (يزول لون الجدار القديم). يحتاج opencv-python-headless.
  الكاميرا متحركة أو لا opencv: قناع مضيَّق مع تنظيف لون الحافة من لون داخل الجسم.
"""
import json, math, os, shutil, subprocess, sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageFilter
try:
    import cv2  # اختياري: القص الدقيق بلوحة الجدار
except Exception:
    cv2 = None

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import office_bgs  # noqa: E402

FW, FH = 1080, 1920


def die(m, code=2):
    print("❌ " + m); sys.exit(code)


def opt(a, k, d=None, cast=str):
    if k in a and a.index(k) + 1 < len(a):
        return cast(a[a.index(k) + 1])
    return d


# ───────────────────────────── الخلفية

def load_bg(spec, depth):
    """صورة كبيرة 1350×2400 مضببة ومعدّلة (منظور جوّي) — تُحسب مرة واحدة."""
    if spec in office_bgs.SCENES:
        im = office_bgs.render(spec)
    elif os.path.exists(spec):
        im = Image.open(spec).convert("RGB")
        r = office_bgs.W / office_bgs.H
        w, h = im.size
        if w / h > r:
            nw = int(h * r); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
        else:
            nh = int(w / r); top = max(0, int((h - nh) * 0.35)); im = im.crop((0, top, w, top + nh))
        im = im.resize((office_bgs.W, office_bgs.H), Image.LANCZOS)
    else:
        die("الخلفية غير موجودة: %s (جاهزة: %s أو مسار صورة)" % (spec, " · ".join(office_bgs.SCENES)))
    im = im.filter(ImageFilter.GaussianBlur(5 + depth * 20))           # 1) عمق الميدان
    a = np.asarray(im, np.float32) / 255
    mean = a.mean(axis=(0, 1), keepdims=True)
    k = 0.10 + depth * 0.14
    a = a * (1 - k) + mean * k                                          # 2) تباين أقل
    g = a.mean(axis=2, keepdims=True)
    a = a * (1 - 0.18 * depth) + g * (0.18 * depth)                     #    تشبّع أقل
    a *= 1 - 0.10 * depth                                               #    أخفت قليلاً
    return a


def ambient(bg):
    h, w, _ = bg.shape
    return bg[int(h * 0.05):int(h * 0.6)].mean(axis=(0, 1))


def dark_weight(bg):
    """0..1: كم الخلفية داكنة خلف الرأس والكتفين. أمام الداكن تظهر حافة الغرفة القديمة هالةً فاتحة."""
    h = bg.shape[0]
    r = bg[int(h * 0.05):int(h * 0.6)]
    lum = r[..., 0] * 0.2126 + r[..., 1] * 0.7152 + r[..., 2] * 0.0722
    return float(np.clip((0.40 - np.median(lum)) / 0.20, 0, 1))


def edge_matte(m, size, blur):
    """قناع مضيَّق (MinFilter) بحافة ناعمة."""
    return Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(size)).filter(ImageFilter.GaussianBlur(blur))


# ───────────────────────────── الأقنعة

def build_masks(W, src_dir, mdir):
    n_src = len([f for f in os.listdir(src_dir) if f.endswith(".jpg")])
    if os.path.isdir(mdir) and len([f for f in os.listdir(mdir) if f.endswith(".png")]) >= n_src:
        return
    os.makedirs(mdir, exist_ok=True)
    swift = os.path.join(HERE, "personmask.swift")
    binp = os.path.join(W, "bt", "personmask")
    if shutil.which("swiftc") and os.path.exists(swift):
        os.makedirs(os.path.dirname(binp), exist_ok=True)
        if not os.path.exists(binp):
            r = subprocess.run(["swiftc", "-O", "-o", binp, swift], capture_output=True)
            if r.returncode:
                die("تعذّر بناء أداة القص (xcode-select --install)", 4)
        print("✂️ أقصّ المتحدث من %d فريم (Vision)…" % n_src, flush=True)
        if subprocess.run([binp, src_dir, mdir, "accurate", "1.2"]).returncode:
            die("فشل القص", 5)
        return
    cut = os.path.join(W, "cutz.mp4")
    if not os.path.exists(cut):
        die("لا يوجد cutz.mp4 للقص على هذا النظام", 5)
    tmp = os.path.join(W, "bt", "bodytrack")
    r = subprocess.run([sys.executable, os.path.join(HERE, "bodytrack.py"), cut, tmp, "--no-face", "--no-palm"])
    if r.returncode or not os.path.exists(os.path.join(tmp, "mask.mp4")):
        die("فشل القص بـbodytrack.py (pip3 install mediapipe)", 5)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(tmp, "mask.mp4"), "-vf", "format=gray",
                    "-start_number", "1", os.path.join(mdir, "%05d.png")], check=True)


def face_scales(mdir, ids):
    """حجم وجه المتحدث في كل فريم ÷ الوسيط — يعرف منه الزوم ليكبر الخلفية أقل (parallax)."""
    meta_p = os.path.join(mdir, "meta.json")
    raw = {}
    if os.path.exists(meta_p):
        for r in json.load(open(meta_p)):
            if "face" in r:
                raw[r["f"].replace(".jpg", "")] = r["face"]["w"]
    if not raw:
        return {i: 1.0 for i in ids}
    med = float(np.median(list(raw.values())))
    out, last = {}, 1.0
    for i in ids:
        v = raw.get(i)
        cur = (v / med) if v else last
        last = last * 0.85 + cur * 0.15                                 # تنعيم حتى لا ترتجف الخلفية
        out[i] = last
    return out


# ───────────────────────────── التركيب

G = {}


def _init(bg, amb, depth, src_dir, mdir, out_dir, n, dark=0.0, far=False, plate=True):
    G.update(bg=bg, amb=amb, depth=depth, src=src_dir, mdir=mdir, out=out_dir, n=n, dark=dark, far=far)
    G["plate"] = G["pvalid"] = None
    pp = os.path.join(os.path.dirname(mdir), "plate.npy")
    if plate and cv2 is not None and os.path.exists(pp):
        G["plate"] = np.load(pp)
        pv = os.path.join(os.path.dirname(mdir), "plate_valid.npy")
        G["pvalid"] = np.load(pv) if os.path.exists(pv) else None


def build_plate(W, src, mdir, ids):
    """لوحة الجدار النظيفة: وسيط 90 فريماً حيث لا يغطي المتحدث البكسل. ترجع False إن كانت الكاميرا متحركة."""
    if cv2 is None:
        print("ℹ️  القص الدقيق يحتاج opencv (pip3 install opencv-python-headless) — أكمل بالقناع العادي"); return False
    pp, meta = os.path.join(W, "plate.npy"), os.path.join(W, "plate.json")
    sig = {"n": len(ids), "src": os.path.basename(src)}
    if os.path.exists(pp) and os.path.exists(meta) and json.load(open(meta)) == sig:
        return True
    pick = [ids[int(k)] for k in np.linspace(0, len(ids) - 1, min(90, len(ids)))]
    st, ok = [], []
    for sid in pick:
        a = np.asarray(Image.open(os.path.join(src, sid + ".jpg")).convert("RGB").resize((FW, FH)), np.float32) / 255
        mp = os.path.join(mdir, sid + ".png")
        if not os.path.exists(mp):
            continue
        m = np.asarray(Image.open(mp).convert("L").resize((FW, FH)).filter(ImageFilter.MaxFilter(9)), np.float32) / 255
        st.append(a.astype(np.float16)); ok.append(m < 0.02)
    if len(st) < 10:
        return False
    st = np.stack(st); ok = np.stack(ok); cnt = ok.sum(0)
    plate = np.zeros(st.shape[1:], np.float32)
    for y in range(0, FH, 96):                                          # 2.35: وسيط بالفرز على شرائح (النتيجة نفسها، بلا امتلاء الذاكرة)
        k = ok[:, y:y + 96]; v = np.where(k[..., None], st[:, y:y + 96].astype(np.float32), np.inf); v.sort(axis=0); c = cnt[y:y + 96]
        lo, hi = (np.take_along_axis(v, np.clip(q, 0, len(st) - 1)[None, ..., None].repeat(3, -1), 0)[0] for q in ((c - 1) // 2, c // 2))
        plate[y:y + 96] = np.where(c[..., None] > 0, (lo + hi) / 2, 0)
    valid = cnt >= 3
    # الكاميرا ثابتة؟ الجدار الظاهر في كل فريم يطابق اللوحة
    dev = [float(np.abs(st[k].astype(np.float32) - plate)[ok[k] & valid].mean()) for k in range(len(st)) if (ok[k] & valid).sum() > 5000]
    if not dev or float(np.median(dev)) > 0.03:
        print("ℹ️  الكاميرا متحركة (%.3f) — لا لوحة جدار، أكمل بالقناع العادي" % (float(np.median(dev)) if dev else -1))
        for f in (pp, meta):
            if os.path.exists(f): os.remove(f)
        return False
    sm = cv2.resize(np.clip(plate, 0, 1), (FW // 4, FH // 4), interpolation=cv2.INTER_AREA)
    inv = cv2.resize((~valid).astype(np.uint8), (FW // 4, FH // 4), interpolation=cv2.INTER_NEAREST)
    inv = cv2.dilate(inv, np.ones((3, 3), np.uint8))
    fl = cv2.inpaint((sm * 255).astype(np.uint8), inv, 9, cv2.INPAINT_TELEA).astype(np.float32) / 255
    plate = np.where(valid[..., None], plate, cv2.resize(fl, (FW, FH), interpolation=cv2.INTER_CUBIC))
    np.save(pp, plate.astype(np.float32)); np.save(os.path.join(W, "plate_valid.npy"), (cnt >= 20).astype(np.float32))
    json.dump(sig, open(meta, "w"))
    print("🧱 لوحة الجدار جاهزة (الكاميرا ثابتة، انحراف %.3f): قص دقيق للحواف" % float(np.median(dev)))
    return True


def refine(a, m, B):
    """قص دقيق بلوحة الجدار: الشفافية في شريط الحافة من إسقاط (الفريم − الجدار) على (لون الجسم − الجدار)،
    ولون المتحدث الحقيقي عند الحافة F = B + (I−B)/α، وخنق بكسل يزيل خط الشحذ، وفجوات الجدار تُزال حيث رُئي الجدار كثيراً."""
    hard = (m > 0.5).astype(np.uint8)
    fg = cv2.erode(hard, np.ones((19, 19), np.uint8)).astype(np.float32)
    bgs = cv2.erode(1 - hard, np.ones((13, 13), np.uint8)).astype(np.float32)
    unk = (1 - fg) * (1 - bgs)
    D = a - B
    num = cv2.blur(a * fg[..., None], (41, 41)); den = cv2.blur(fg, (41, 41))
    F = num / np.maximum(den, 1e-4)[..., None]
    FB = F - B; nn = (FB * FB).sum(-1)
    ap = np.clip((D * FB).sum(-1) / np.maximum(nn, 1e-4), 0, 1)
    dn = np.sqrt((D * D).sum(-1))
    ad = np.clip((dn - 0.035) / 0.09, 0, 1)
    # 2.28: حيث لون الجسم المحلي قريب من الجدار (قميص فاتح أمام حيط فاتح) لا يُعتمد الإسقاط وحده،
    # فنأخذ الأكبر من المسافة عن الجدار وقناع Vision المضيَّق؛ وإلا قُرئ القميص جداراً وأُكلت حافة الكتف.
    mt = np.clip((cv2.GaussianBlur(m, (0, 0), 1.5) - 0.35) / 0.4, 0, 1)
    al = np.where(nn > 0.012, np.maximum(ap, ad), np.maximum(mt, ad))
    al = np.where(nn > 0.012, np.clip((al - 0.18) / 0.72, 0, 1), al)
    al = fg + unk * al
    if G.get("pvalid") is not None:
        la = a.mean(-1); lb = B.mean(-1); sat = a.max(-1) - a.min(-1)
        wallish = np.clip((dn - 0.04) / 0.05, 0, 1)
        cond = (G["pvalid"] > 0.5) & (fg < 0.5) & (la > lb - 0.04) & (sat < 0.12) & (F.mean(-1) < lb - 0.15)  # 2.28: فجوات الجدار في الشعر فقط (الجسم المحلي أغمق من الجدار)
        al = np.where(cond, np.minimum(al, wallish), al)
    al = np.where(hard > 0, np.maximum(al, cv2.morphologyEx(al, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))), al)  # 2.28: سدّ الثقوب الصغيرة داخل الجسم
    al = cv2.erode(al, np.ones((3, 3), np.uint8))
    al = cv2.GaussianBlur(al, (0, 0), 1.0)
    al = np.where(bgs > 0.5, 0, al)
    Fc = np.clip(B + D / np.maximum(al, 0.2)[..., None], 0, 1)
    w = np.clip((1 - al) * 1.3, 0, 1)[..., None] * unk[..., None]
    out = a * (1 - w) + Fc * w
    num2 = cv2.blur(a * fg[..., None], (15, 15)); den2 = cv2.blur(fg, (15, 15))
    F2 = num2 / np.maximum(den2, 1e-4)[..., None]
    ring = np.clip(al - cv2.erode(al, np.ones((7, 7), np.uint8)), 0, 1)[..., None] * (den2 > 0.05)[..., None]
    out = out * (1 - 0.5 * ring) + F2 * 0.5 * ring
    return al.astype(np.float32), out.astype(np.float32)


def _mask(i):
    p = os.path.join(G["mdir"], "%05d.png" % i)
    if not os.path.exists(p):
        return None
    m = Image.open(p).convert("L")
    if m.size != (FW, FH):
        m = m.resize((FW, FH), Image.BILINEAR)
    return np.asarray(m, np.float32) / 255


def compose(job):
    i, t, fscale, dst = job
    d = G["depth"]
    fr = Image.open(os.path.join(G["src"], "%05d.jpg" % i)).convert("RGB")
    if fr.size != (FW, FH):
        fr = fr.resize((FW, FH), Image.LANCZOS)
    a = np.asarray(fr, np.float32) / 255
    # قناع بتنعيم زمني (وسيط 3 فريمات) + تضييق بكسل وحافة ناعمة
    ms = [m for m in (_mask(i - 1), _mask(i), _mask(i + 1)) if m is not None]
    if not ms:
        Image.fromarray((a * 255).astype(np.uint8)).save(dst, quality=93); return
    m = np.median(np.stack(ms), axis=0) if len(ms) == 3 else ms[-1]
    dw = G["dark"]
    mi = edge_matte(m, 7, 1.8)
    if dw > 0:                                                          # خلفية داكنة: تضييق أكبر يقصّ الحافة الفاتحة
        mi = Image.blend(mi, edge_matte(m, 7, 1.2), dw)
    m = np.asarray(mi, np.float32)[..., None] / 255
    if G.get("plate") is not None:                                      # القص الدقيق بلوحة الجدار
        mr = np.median(np.stack(ms), axis=0) if len(ms) == 3 else ms[-1]
        al, a = refine(a, mr, G["plate"])
        m = al[..., None]; mi = Image.fromarray((al * 255).astype(np.uint8))

    # 4) الخلفية تتحرك أبطأ وتكبر أقل (parallax) + انجراف بطيء
    bg = G["bg"]; BH, BW, _ = bg.shape
    z = 1 + (fscale - 1) * (0.25 + 0.15 * d)
    mg = 1.06 if G.get("far") else 1.25                               # --far: الغرفة كاملة بعناصرها بدل تكبيرها
    cw, ch = BW / mg / z, BH / mg / z
    amp = (8 + 16 * d) if G.get("far") else (18 + 40 * d)
    cx = BW / 2 + amp * math.sin(t * 2 * math.pi / 23.0)
    cy = BH / 2 + amp * 0.45 * math.sin(t * 2 * math.pi / 31.0 + 1.3)
    x0 = max(0, min(BW - cw, cx - cw / 2)); y0 = max(0, min(BH - ch, cy - ch / 2))
    bgi = Image.fromarray((bg * 255).astype(np.uint8)).crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((FW, FH), Image.BILINEAR)
    b = np.asarray(bgi, np.float32) / 255

    # 3) ظل بعيد على الجدار (كبير، ناعم، مُزاح) — يعطي مسافة بين المتحدث والخلفية
    sh = mi.filter(ImageFilter.GaussianBlur(38 + 30 * d))
    sh = np.asarray(sh, np.float32) / 255
    dy, dx = int(30 + 40 * d), int(22 + 26 * d)          # إزاحة بلا التفاف (np.roll كان يرفع ظل الجسم إلى أعلى الكادر)
    sh2 = np.zeros_like(sh); sh2[dy:, dx:] = sh[:-dy, :-dx]
    sh2[:dy, dx:] = sh[:1, :-dx]; sh2[:, :dx] = sh2[:, dx:dx + 1]; sh = sh2
    b = b * (1 - (0.22 + 0.2 * d) * sh[..., None])

    # 5) لون إضاءة المكان على المتحدث + التفاف ضوء الخلفية على أطرافه
    amb = G["amb"]; tint = amb / max(float(amb.mean()), 1e-3)
    p = a * (1 + (tint - 1) * (0.06 + 0.06 * d))
    if G.get("plate") is None:                                          # بلا لوحة: لون الحافة من داخل الجسم (يزيل لون الجدار القديم)
        mraw = m[..., 0]
        inner = np.asarray(Image.fromarray((mraw * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(19)).filter(ImageFilter.GaussianBlur(2)), np.float32) / 255
        band = np.clip(mraw - inner, 0, 1)[..., None]
        wsum = np.asarray(Image.fromarray((inner * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9)), np.float32) / 255
        num = np.stack([np.asarray(Image.fromarray(np.clip(p[..., c] * inner * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9)), np.float32) / 255 for c in range(3)], -1)
        fgc = np.clip(num / np.maximum(wsum[..., None], 1e-3), 0, 1)
        p = p * (1 - band * 0.95) + fgc * band * 0.95
        p = p * (1 - 0.12 * band)
    inv = Image.fromarray(((1 - m[..., 0]) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(10))
    wrap = (np.asarray(inv, np.float32) / 255)[..., None] * m
    bl = np.asarray(bgi.filter(ImageFilter.GaussianBlur(14)), np.float32) / 255
    k = (0.12 + 0.06 * d) * (1 - dw) + 0.12 * dw                        # أمام الداكن يكاد لا يوجد ضوء يلتفّ
    p = p * (1 - wrap * k) + (1 - (1 - p) * (1 - bl)) * (wrap * k)      # screen ناعم على الأطراف
    if dw > 0:                                                          # تعتيم حلقة الحافة حتى تختفي الهالة
        inner = np.asarray(edge_matte(np.asarray(mi, np.float32) / 255, 9, 2.5), np.float32)[..., None] / 255
        p = p * (1 - 0.45 * dw * np.clip(m - inner, 0, 1))

    out = b * (1 - m) + p * m
    # 6) حبيبات موحّدة (ثابتة البذرة لكل فريم)
    rng = np.random.default_rng(i)
    out += rng.normal(0, 0.008, out.shape[:2])[..., None]
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(dst, quality=93)


def frames_for(W):
    src = os.path.join(W, "vfr_orig") if os.path.isdir(os.path.join(W, "vfr_orig")) else os.path.join(W, "vfr")
    if not os.path.isdir(src):
        die("لا يوجد مجلد vfr — استخرج الفريمات بعد 03_cut_zoom أولاً")
    ids = sorted(f[:-4] for f in os.listdir(src) if f.endswith(".jpg"))
    return src, ids


def run(W, a, mode):
    spec = opt(a, "--bg") or die("حدّد --bg (خلفية جاهزة أو صورة)")
    depth = max(0.0, min(1.0, opt(a, "--depth", 0.6, float)))
    src, ids = frames_for(W)
    mdir = os.path.join(W, "bgmask")
    build_masks(W, src, mdir)
    bg = load_bg(spec, depth); amb = ambient(bg)
    dark = max(0.0, min(1.0, opt(a, "--dark-edge", dark_weight(bg), float)))
    if dark > 0:
        print("🌒 خلفية داكنة: أعالج هالة الحواف (%.2f)" % dark)
    sc = face_scales(mdir, ids)
    far = "--far" in a
    plate = "--no-plate" not in a and build_plate(W, src, mdir, ["%05d" % int(x) for x in ids])
    if mode == "preview":
        skip = {k + 1 for k, x in enumerate(a) if x.startswith("--") and x not in ("--far", "--no-plate")}   # قيم الخيارات ليست ثوانيَ معاينة
        ts = [float(x) for k, x in enumerate(a) if k not in skip and x.replace(".", "", 1).isdigit()] or [len(ids) / 30 * f for f in (0.1, 0.4, 0.7, 0.95)]
        out_dir = os.path.join(W, "bgprev"); os.makedirs(out_dir, exist_ok=True)
        jobs = []
        for t in ts:
            i = max(1, min(len(ids), int(t * 30) + 1))
            jobs.append((i, t, sc.get("%05d" % i, 1.0), os.path.join(out_dir, "%s_%05d.jpg" % (os.path.basename(spec).split(".")[0], i))))
        _init(bg, amb, depth, src, mdir, out_dir, len(ids), dark, far, plate)
        for j in jobs:
            compose(j)
        tiles = []
        for (i, t, _, p) in jobs:
            o = Image.open(os.path.join(src, "%05d.jpg" % i)).resize((360, 640))
            n = Image.open(p).resize((360, 640))
            tile = Image.new("RGB", (730, 640), (255, 255, 255)); tile.paste(o, (0, 0)); tile.paste(n, (370, 0)); tiles.append(tile)
        sheet = Image.new("RGB", (730, 650 * len(tiles) - 10), (255, 255, 255))
        for k, tl in enumerate(tiles):
            sheet.paste(tl, (0, k * 650))
        sp = os.path.join(out_dir, "sheet_%s.jpg" % os.path.basename(spec).split(".")[0])
        sheet.save(sp, quality=88)
        print("🖼️ المعاينة (يسار الأصل · يمين الخلفية الجديدة): " + sp)
        return 0
    # apply
    orig = os.path.join(W, "vfr_orig")
    if not os.path.isdir(orig):
        os.rename(os.path.join(W, "vfr"), orig); os.makedirs(os.path.join(W, "vfr"))
        src = orig
    t0 = opt(a, "--from", 0.0, float); t1 = opt(a, "--to", 1e9, float)
    jobs, copied = [], 0
    for k, sid in enumerate(ids):
        i = int(sid); t = (i - 1) / 30
        dst = os.path.join(W, "vfr", sid + ".jpg")
        if t0 <= t <= t1:
            jobs.append((i, t, sc.get(sid, 1.0), dst))
        else:
            shutil.copyfile(os.path.join(orig, sid + ".jpg"), dst); copied += 1
    print("🏢 أركّب الخلفية «%s» على %d فريم (عمق %.1f)…" % (spec, len(jobs), depth), flush=True)
    with ProcessPoolExecutor(max_workers=max(1, (os.cpu_count() or 2) - 1), initializer=_init,
                             initargs=(bg, amb, depth, orig, mdir, None, len(ids), dark, far, plate)) as ex:
        for n, _ in enumerate(ex.map(compose, jobs, chunksize=8), 1):
            if n % 150 == 0:
                print("  %d/%d" % (n, len(jobs)), flush=True)
    st = os.path.join(W, "theme.json")
    th = json.load(open(st)) if os.path.exists(st) else {}
    th["officeBg"] = {"bg": spec, "depth": depth, "darkEdge": round(dark, 2), "far": far, "plate": bool(plate), "from": t0, "to": None if t1 >= 1e9 else t1}
    json.dump(th, open(st, "w"), ensure_ascii=False, indent=1)
    print("✅ vfr جاهز بالخلفية الجديدة (الأصل في vfr_orig). الآن: 04_render_frames.js <work> all --force")
    return 0


def main(a):
    if len(a) < 2 or a[1] in ("-h", "--help"):
        print(__doc__); return 1
    W, mode = os.path.abspath(a[0]), a[1]
    if mode == "list":
        return subprocess.call([sys.executable, os.path.join(HERE, "office_bgs.py"), "list"])
    if mode == "off":
        orig = os.path.join(W, "vfr_orig")
        if not os.path.isdir(orig):
            print("لا توجد خلفية مطبّقة."); return 0
        shutil.rmtree(os.path.join(W, "vfr"), ignore_errors=True); os.rename(orig, os.path.join(W, "vfr"))
        st = os.path.join(W, "theme.json")
        if os.path.exists(st):
            th = json.load(open(st)); th.pop("officeBg", None); json.dump(th, open(st, "w"), ensure_ascii=False, indent=1)
        print("↩️ رجعت الفريمات الأصلية. أعد الرسم: 04_render_frames.js <work> all --force"); return 0
    if mode in ("preview", "apply"):
        return run(W, a[2:], mode)
    print(__doc__); return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
