# -*- coding: utf-8 -*-
"""بنك الخلفيات المكتبية الجاهزة (صور واقعية في assets/office-bgs/) — تُستعمل مع 45_office_bg.py.

  python3 office_bgs.py list                    ← الأسماء ومتى يُستعمل كل منها
  python3 office_bgs.py preview <مجلد>          ← لوحة مقارنة للخلفيات الست كما تظهر بعد ضبابية العمق

الصور ولّدها مهدي رمضاني لهذا السكيل، وتُوزَّع معه مجاناً. كلها بلا أشخاص ولا كتابة ولا برتقالي.
"""
import os, sys
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.join(os.path.dirname(HERE), "assets", "office-bgs")
W, H = 1350, 2400          # 9:16 بهامش 25٪ للحركة خلف 1080×1920

# الاسم: (الملف، الوصف، متى يُستعمل، الإضاءة، مرساة القص الرأسية 0=أعلى..1=أسفل، الأفقية، تكبير يُخفي حواف السقف)
BANK = {
    "wood":    ("wood.jpg", "جدار رمادي فاتح، ألواح خشب جوز، نبتة ورف",
                "الافتراضي: ريل تعليمي هادئ، نصيحة، شرح خطوة، حديث يومي", "فاتح", 0.26, 0.5, 1.0),
    "library": ("library.jpg", "مكتبة كحلية بخشب داكن ومصابيح نحاسية",
                "الخبرة والسلطة: قصة، رأي جريء، دروس من التجربة، محتوى عميق أو مسائي", "داكن", 0.12, 0.5, 1.0),
    "window":  ("window.jpg", "مكتب مشرق بنافذة على المدينة",
                "النمو والطموح: نتائج، أرقام، توسّع، رؤية، «من أين إلى أين»", "فاتح", 0.45, 0.4, 1.1),
    "studio":  ("studio.jpg", "استوديو داكن بشريط إضاءة كحلي ورفوف",
                "التقنية والأتمتة: الذكاء الاصطناعي، الأنظمة، الأدوات، صناعة المحتوى", "داكن", 0.0, 0.9, 1.0),
    "green":   ("green.jpg", "جدار بيج دافئ، لوحات خضراء ونباتات",
                "الاستشارة والهدوء: كوتشينغ، نفسية العميل، علاقة، نبرة لطيفة", "فاتح دافئ", 0.55, 0.5, 1.12),
    "glass":   ("glass.jpg", "مكتب شركة بحواجز زجاج وفريق خلفها",
                "الأعمال والفرق: B2B، شركات، أنظمة بيع، إدارة، عرض احترافي", "فاتح", 0.55, 0.42, 1.12),
    "curtain": ("curtain.jpg", "ستارة ذهبية مضاءة من الأسفل وسجاد، بلا أثاث",
                "القصة والرأي بنبرة دافئة، في لقطة الصدر المعتادة", "دافئ متوسط", 0.5, 0.5, 1.0),
    "curtain-chair": ("curtain-chair.jpg", "الستارة الذهبية نفسها وكرسي بيج في الوسط",
                "الجلوس على الكرسي بالجسم كاملاً (ستايل الكرسي الأبيض): المتحدث يُصوَّر جالساً والكاميرا مستقيمة على علو متر تقريباً", "دافئ متوسط", 0.5, 0.5, 1.0),
    "neon":    ("neon.jpg", "جدار كحلي ورف رمادي بإضاءة نيون وردية وزرقاء ونباتات",
                "صناعة المحتوى والتقنية بنبرة عصرية مسائية: الذكاء الاصطناعي، الأدوات، الريلز، الشباب", "داكن ملوّن", 0.5, 0.5, 1.0),
    "moon":    ("moon.jpg", "جدار بيج دافئ بدوائر مضيئة وقمر في الأعلى يميناً، شجرة زيتون ورف خشبي بإضاءة دافئة",
                "القصة والرأي والتأمل بنبرة هادئة مسائية أنيقة، والكوتشينغ. يمشي مع إضاءة warm-gold وwarm-wood", "دافئ خافت", 0.5, 0.5, 1.0),
}
SCENES = BANK
PRESETS = {k: v[1] for k, v in BANK.items()}


def cover(im, ay=0.5, ax=0.5, zoom=1.0):
    """قص بنسبة 9:16 حول المرساة (مع تكبير اختياري) ثم تكبير إلى W×H."""
    r = W / H
    if zoom > 1:
        w, h = im.size; cw, ch = int(w / zoom), int(h / zoom)
        x = int((w - cw) * ax); y = int((h - ch) * ay); im = im.crop((x, y, x + cw, y + ch))
    w, h = im.size
    if w / h > r:
        nw = int(h * r); x = int((w - nw) * ax); im = im.crop((x, 0, x + nw, h))
    else:
        nh = int(w / r); y = int((h - nh) * ay); im = im.crop((0, y, w, y + nh))
    return im.resize((W, H), Image.LANCZOS)


def render(name, seed=None):
    if name not in BANK:
        raise SystemExit("خلفية غير معروفة: %s — المتاح: %s" % (name, " · ".join(BANK)))
    f, _, _, _, ay, ax, z = BANK[name]
    return cover(Image.open(os.path.join(DIR, f)).convert("RGB"), ay, ax, z)


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] == "list":
        for k, (f, d, use, light, *_) in BANK.items():
            print("  %-8s %s (%s)\n           متى: %s" % (k, d, light, use))
        sys.exit(0)
    if a[0] == "preview":
        out = a[1] if len(a) > 1 else "office-previews"
        os.makedirs(out, exist_ok=True)
        tiles = [render(k).filter(ImageFilter.GaussianBlur(16)).resize((270, 480)) for k in BANK]
        sheet = Image.new("RGB", (280 * len(tiles) - 10, 480), (255, 255, 255))
        for i, t in enumerate(tiles):
            sheet.paste(t, (i * 280, 0))
        sheet.save(os.path.join(out, "sheet.jpg"), quality=88)
        print("✅ %s/sheet.jpg — بالترتيب: %s" % (out, " · ".join(BANK)))
