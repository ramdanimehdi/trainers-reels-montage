# أدوات 6.5–6.11 المأخوذة من بلاجن ماجد (إصدار 2.1)

المصدر: [majedphotos/video-ad-editor](https://github.com/majedphotos/video-ad-editor) (كوميت `6f77395`) و[majedphotos/majed-plugins](https://github.com/majedphotos/majed-plugins) (كوميت `cfee268`)، برخصة MIT © 2026 Majed Alzaabi (`references/majed-source/LICENSE.txt` و`motion/LICENSE-majed.txt`). three.js في `motion/vendor/three/` برخصة MIT (`motion/vendor/three/LICENSE`).

كلها **مجانية وتعمل على الجهاز**. لم تُنقل: دافنشي (يحتاج Resolve Studio المدفوع)، أدوبي، Blotato، CapCut، ولا قياس الهوك من ميتا (يحتاج توكن حساب).

| # | الأداة | الملف | متى |
|---|---|---|---|
| 1 | انسخ هذا الأسلوب | `scripts/24_style_steal.py` | يرسل المستخدم رابط ريل أعجبه ويقول «اعمل مثله» |
| 2 | تصوير صفحة موقع | `scripts/27_web_capture.js` | ريل يشرح صفحة هبوط أو فانل أو صفحة دفع |
| 2 | عرض داخل جوال/متصفح/لابتوب | `scripts/30_demo.js` | لقطات الموقع أو تسجيل الشاشة داخل جهاز بزوم ونقرة |
| 3 | أجهزة ثلاثية الأبعاد | `scripts/31_device3d.js` + `motion/device3d.html` | نفس 30 لكن بجوال أو لابتوب مجسّم يدور ويلمع |
| 4 | قصّ الشعر الناعم | `scripts/44_matte.py` (+ `MATTE=soft` في `11_behind_text.js`) | كلمة تمرّ خلف الرأس وتظهر هالة حول الشعر |
| 5 | معاينة الغلاف على الجوال | `scripts/34_phone_preview.py` | قبل تسليم أي غلاف |
| 6 | فحص الإضاءة والألوان | `scripts/25_scopes.py` (+ `"grade":"auto"`) | فيديو مصوّر يبدو معتماً أو مائلاً أو باهتاً |
| 7 | ستوري بورد | سكيل `trainers-storyboard` (في البلاجن نفسه) | «كيف أصوّر هذا السكريبت؟» |

---

## 1. انسخ هذا الأسلوب

```bash
python3 scripts/24_style_steal.py "<رابط أو ملف.mp4>" --out <work>         # [--cookies chrome] للحساب الخاص
```

- يكتب في `<work>/style-ref/<id>/`: `analysis.json`، لوحات `sheet-*.jpg`، فريمات كبيرة `detail-*.jpg`، ومسودة `style.json`.
- **افتح اللوحات بعينك** واملأ «؟» في `style.json`: نمط الكابشن (`card` · `shadow` · `chunk`)، كثافة الرسوم، الانتقالات، وأرقام حركات من المعرض (1–82) تشبه ما تراه.
- اعرض على المستخدم خلاصة من 3 أسطر (الإيقاع، الألوان، الكابشن، والحركات المقترحة بأرقامها) وانتظر موافقته، ثم:

```bash
python3 scripts/24_style_steal.py --apply <work>/style-ref/<id>/style.json <work>
```

- يدمج الألوان والإيقاع ونمط الكابشن في `theme.json`. **هوية المدرب تغلب:** لا تستبدل ألوانه بألوان المرجع إلا إذا طلب ذلك صراحة؛ عندها احذف `theme` من الأسلوب قبل الدمج أو املأه بألوانه.
- نأخذ الشكل والإيقاع فقط: لا نص صاحب الريل ولا شعاره ولا صوره ولا موسيقاه.
- يحتاج `yt-dlp` (`brew install yt-dlp`). إن فشل التنزيل فاطلب من المستخدم الملف نفسه.

## 2. تصوير صفحة موقع + عرضها داخل جهاز

```bash
node scripts/27_web_capture.js https://example.com <work>/web [--desktop] [--scroll 7]
```

يكتب: `mobile_full.png`، شاشات `mobile_01.png…`، فيديو تمرير ناعم `scroll_mobile.mp4`، و`site.json` (العناوين والأزرار والألوان). نوافذ الكوكيز والدردشة تُخفى بـCSS، ولا يضغط «قبول» نيابة عن أحد. **لا تصوّر صفحات فيها بيانات عملاء أو لوحات تحكم.**

ثم `demo.json` بجانب `theme.json` (الألوان والخط تؤخذ منه):

```json
{ "src": ["web/mobile_01.png", "web/mobile_02.png"], "holds": [2.5, 3],
  "device": "phone", "tilt": 8,
  "zooms": [{ "s": 2.6, "e": 4.8, "x": 0.5, "y": 0.62, "scale": 2.2 }],
  "taps":  [{ "t": 3.4, "x": 0.5, "y": 0.66 }],
  "title": [{ "s": 0.2, "e": 2.2, "text": "صفحة الدفع على الجوال" }],
  "out": "demo.mp4" }
```

```bash
node scripts/30_demo.js <work>/demo.json preview 1.0 3.5     # لقطات معاينة أولاً
node scripts/30_demo.js <work>/demo.json                     # الفيديو كاملاً
```

- `device`: `phone` · `browser` (مع `url`) · `laptop` · `none`. `src` يقبل فيديو (`web/scroll_mobile.mp4` أو تسجيل شاشة) أو صوراً.
- `x,y` في `zooms` و`taps` نسبة من الشاشة المصوَّرة (0–1). النسبة الأصلية مقدّسة (contain).
- الناتج `demo.mp4` لقطة B-roll تدخل الريل كأي لقطة (أو مشهد في ريل الموشن من الصوت).

## 3. أجهزة ثلاثية الأبعاد

نفس `demo.json` مع `"device": "phone"|"laptop"` و`moves`:

```json
"moves": [{ "t": 0, "rx": 10, "ry": -28, "s": 0.9 }, { "t": 2.5, "rx": 4, "ry": 0, "s": 1.6, "fx": 0.5, "fy": 0.3 }],
"reflect": 0.25, "fit": "contain"
```

```bash
node scripts/31_device3d.js <work>/demo.json preview 0.5 3.0
node scripts/31_device3d.js <work>/demo.json
```

`rx,ry,rz` لفّة الجهاز بالدرجات، `s` قرب الكاميرا، `fx,fy` النقطة التي يقترب منها. الجهاز مرسوم بالكود (three.js محلي) بلا موديلات خارجية. أثقل من 30، فاستعمله للقطة أو لقطتين فقط. افحص المعاينة: عند الاقتراب الشديد قد تغطي جزيرة الجوال جزءاً من المحتوى.

## 4. قصّ الشعر الناعم (BiRefNet)

```bash
MATTE=soft node scripts/11_behind_text.js <work> build 2:6-8
```

- يستبدل قناع الماك في مدى الكلمات المختارة بقصّ BiRefNet بحواف شعر حقيقية + تنظيف لون الغرفة من الأطراف. يكتب `bt/mask` و`bt/person` ولون الغرفة في `depth.json`.
- بطيء: **~13 ثانية للفريم** على المعالج (ثانية كلام ≈ 6–7 دقائق)، ويكمل من حيث توقف. لذلك فقط للكلمة التي تمرّ خلف الرأس.
- مباشرة: `python3 scripts/44_matte.py <work> <من فريم> <إلى فريم>` · `--check` يقدّر الوقت · `--from-apple` ينظّف قناع الماك فقط (ثوانٍ).
- يحتاج: `pip3 install rembg onnxruntime pymatting`. أول تشغيل ينزّل الموديل (~970 م.ب) إلى `~/.u2net`.

## 5. معاينة الغلاف على الجوال

```bash
python3 scripts/34_phone_preview.py <الغلاف.jpg>            # ريلز: تبويب الريلز 9:16 + شبكة البروفايل 3:4 + من بعيد
python3 scripts/34_phone_preview.py <ثمبنيل.jpg> --youtube  # يوتيوب 16:9
```

يكتب `<الاسم>_phone.jpg`. افحص: هل العنوان مقروء في التبويب؟ وهل قصّ 3:4 في البروفايل يقطع العنوان أو الوجه؟ (العنوان المريح ≈ 120–135 بكسل ارتفاعاً في غلاف 1080.) أضفه إلى فحص الغلاف قبل التسليم.

## 6. فحص الإضاءة والألوان

```bash
python3 scripts/25_scopes.py <work>          # يقرأ مصدر المشروع ويكتب <work>/scopes.json
```

يقيس نقطة الأسود والأبيض، الاحتراق، متوسط الإضاءة، الميل الحراري والأخضر، والتشبّع، ويقترح تصحيحاً. **فحص فقط**: إن وجد مشكلة فقل للمستخدم في جملة («الفيديو معتم قليلاً ومائل إلى الأصفر، أصحّحه؟»). عند الموافقة: `"grade":"auto"` في `theme.json`، و`03_cut_zoom.py` يطبّق التصحيح المقاس وحده. شغّله على مجلد العمل لا على ملف في مجلد المستخدم، لأنه يكتب `scopes.json` بجانب ما تعطيه.

## 7. ستوري بورد

سكيل مستقل في البلاجن: `skills/trainers-storyboard/SKILL.md`. يُستدعى عند «كيف أصوّر هذا السكريبت؟». بايثون فقط، بلا تنزيل.
