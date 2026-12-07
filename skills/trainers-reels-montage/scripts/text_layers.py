# -*- coding: utf-8 -*-
"""أدوات مشتركة لطبقات النص الشفافة (هوك الشاشة والكابشن) بخط الهوية.
يستعملها 46_montage.py و47_podcast_wide.py، والرسم الفعلي في text_layers.js (Chrome).

  theme(dirs)                 ← bg · ink · acc · font من أول theme.json موجود، وإلا assets/default-theme.json
  font_css(theme, dirs)       ← @font-face مضمّنة base64 (خطوط fontsource أو theme.fontFiles)، وإلا Cairo المرفق
  hook_html(text, theme, ...) ← هوك الشاشة: 6 كلمات أو أقل، والكلمة بين نجمتين *هكذا* بلون التمييز
  caption_html(words, cur, theme, ...) ← سطر كابشن: أبيض عريض، الحالية بلون التمييز، الساخنة بشريحة
  render(spec_path, jobs, w, h, css, family) ← يشغّل text_layers.js"""
import base64, json, os, re, subprocess, sys

SC = os.path.dirname(os.path.abspath(__file__))
SK = os.path.dirname(SC)
AR_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹", "01234567890123456789")


def western(s):
    """أرقام لاتينية دائماً (1 2 3)."""
    return (s or "").translate(AR_DIGITS)


def esc(s):
    return (s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;"))


def theme(dirs):
    base = json.load(open(os.path.join(SK, "assets", "default-theme.json"), encoding="utf-8"))
    for d in dirs:
        if not d:
            continue
        p = os.path.join(d, "theme.json")
        if os.path.exists(p):
            try:
                t = json.load(open(p, encoding="utf-8"))
            except ValueError:
                print("⚠️ theme.json غير صالح في " + d + ": أستعمل الافتراضي")
                break
            base.update(t)
            base["_dir"] = d
            break
    return base


def _font_files(th, dirs):
    """[(weight, path)] لخط الهوية: fontFiles أولاً، ثم ملفات fontsource في مجلدات fonts/."""
    out = []
    for f in th.get("fontFiles") or []:
        src = os.path.join(th.get("_dir", ""), f.get("src", ""))
        if os.path.exists(src):
            out.append((str(f.get("weight", 400)), src))
    if out:
        return out
    key = (th.get("font") or "Cairo").lower().replace(" ", "-")
    seen = set()
    for d in dirs + [SK]:
        if not d:
            continue
        fd = os.path.join(d, "fonts")
        if not os.path.isdir(fd):
            continue
        for w in ("400", "500", "700", "800", "900"):
            for sub in ("arabic", "latin"):
                p = os.path.join(fd, "%s-%s-%s-normal.woff2" % (key, sub, w))
                if os.path.exists(p) and (w, sub) not in seen:
                    seen.add((w, sub))
                    out.append((w, p))
    return out


def font_css(th, dirs):
    """يرجّع (css, family). إن لم يوجد ملف لخط الهوية يرجع إلى Cairo المرفق مع تنبيه."""
    fam = th.get("font") or "Cairo"
    files = _font_files(th, dirs)
    if not files and fam.lower() != "cairo":
        print("⚠️ لم أجد ملفات الخط %s (fonts/%s-arabic-900-normal.woff2): أستعمل Cairo المرفق"
              % (fam, fam.lower()))
        fam = "Cairo"
        files = _font_files({"font": "Cairo"}, [])
    css = ""
    for w, p in files:
        fmt = "woff2" if p.endswith(".woff2") else ("opentype" if p.endswith(".otf") else "truetype")
        data = base64.b64encode(open(p, "rb").read()).decode()
        css += "@font-face{font-family:'%s';font-weight:%s;src:url(data:font/%s;base64,%s) format('%s')}\n" % (
            fam, w, "woff2" if fmt == "woff2" else "ttf", data, fmt)
    return css, fam


def hex_rgba(h, a):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return "rgba(%d,%d,%d,%.2f)" % (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def hook_words(text):
    t = western(text).replace("*", " ").split()
    return [w for w in t if w.strip()]


def hook_html(text, th, fam, w=1080, h=1920, y=None):
    """هوك الشاشة في الثلث العلوي داخل المنطقة الآمنة (بعيداً عن أعلى 250 وأسفل 420)."""
    text = western(text).strip()
    parts = re.split(r"(\*[^*]+\*)", text)
    inner = ""
    for p in parts:
        if not p:
            continue
        if p.startswith("*") and p.endswith("*"):
            inner += '<span style="color:%s">%s</span>' % (th["acc"], esc(p[1:-1]))
        else:
            inner += esc(p)
    y = int(h * 0.29) if y is None else int(y)
    fs = 104 if len(hook_words(text)) <= 4 else 92
    return ('<div style="position:absolute;left:0;right:0;top:%dpx;display:flex;justify-content:center">'
            '<div style="max-width:%dpx;padding:34px 52px 40px;border-radius:34px;background:%s;'
            'box-shadow:0 22px 60px rgba(0,0,0,.35);direction:rtl;text-align:center;font-family:\'%s\';font-weight:900;'
            'font-size:%dpx;line-height:1.28;color:%s">%s'
            '<div style="margin:22px auto 0;width:120px;height:10px;border-radius:5px;background:%s"></div>'
            '</div></div>') % (y, w - 140, hex_rgba(th["bg"], 0.93), fam, fs, th.get("ink", "#FFFFFF"),
                               inner, th["acc"])


def caption_html(words, cur, th, fam, w=1920, h=230, fs=64):
    """words=[{t, hot}] · cur=رقم الكلمة الحالية (أو -1). أبيض عريض بظل، الحالية بلون التمييز،
    الساخنة (حدّ أقصى كلمتان) بشريحة بلون التمييز."""
    spans = []
    for i, wd in enumerate(words):
        t = esc(western(wd["t"]))
        if wd.get("hot"):
            col = th["bg"] if i == cur else "#FFFFFF"
            spans.append('<span style="background:%s;color:%s;border-radius:14px;padding:2px 18px 8px;'
                         'text-shadow:none;box-shadow:0 6px 18px rgba(0,0,0,.35)">%s</span>' % (th["acc"], col, t))
        else:
            spans.append('<span style="color:%s">%s</span>' % (th["acc"] if i == cur else "#FFFFFF", t))
    return ('<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">'
            '<div style="direction:rtl;max-width:%dpx;text-align:center;font-family:\'%s\';font-weight:800;'
            'font-size:%dpx;line-height:1.35;text-shadow:0 4px 16px rgba(0,0,0,.95),0 0 4px rgba(0,0,0,.9);'
            'word-spacing:6px">%s</div></div>') % (w - 260, fam, fs, " ".join(spans))


def render(spec_path, jobs, w, h, css, family, force=False):
    os.makedirs(os.path.dirname(os.path.abspath(spec_path)), exist_ok=True)
    json.dump({"w": w, "h": h, "css": css, "family": family, "jobs": jobs},
              open(spec_path, "w", encoding="utf-8"), ensure_ascii=False)
    cmd = ["node", os.path.join(SC, "text_layers.js"), spec_path] + (["--force"] if force else [])
    r = subprocess.run(cmd, capture_output=True, text=True)
    out = (r.stdout or "").strip()
    if out:
        print(out.splitlines()[-1] if "⚠️" not in out else out)
    if r.returncode:
        sys.exit("❌ رسم طبقات النص فشل: " + (r.stderr or "")[-500:])
