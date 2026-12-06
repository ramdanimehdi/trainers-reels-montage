# مونتاج ريلز المدربين

سكيل مجاني من إعداد **مهدي رمضاني** للمدربين والخبراء: يحوّل فيديو المتحدث، أو **تسجيله الصوتي وحده**، إلى ريل عربي عمودي قابل للتعديل بكابشن RTL وموشن جرافيك، ثم يُنشر عبر **GoHighLevel**. يعمل مع أي وكيل ذكاء اصطناعي يقرأ ملفات `SKILL.md` (معيار Agent Skills المفتوح): Claude Code وتطبيق Claude وChatGPT وCodex وGemini CLI وCursor وغيرها.

> كان اسمه سابقاً «ChatGPT Arabic Reels Editor Skill». لم يعد خاصاً بأداة واحدة: هو بلاجن جاهز لـClaude، وسكيل عام لبقية الوكلاء، والسكيل نفسه في المجلد `skills/trainers-reels-montage/` — كل المسارات المذكورة في هذا الملف (scripts/، motion/، references/، fonts/) داخل ذلك المجلد.

## الجديد في 2.6: ثلاثة ستايلات جاهزة أخرى
- **المقطع الجانبي** ([الدليل](skills/trainers-reels-montage/references/cutaway-style.md)): رسمة ثنائية الأبعاد بكاميرا تتنقل، مسار فيه من 2 إلى 8 ثغرات يتسرّب منها الزائر وتُسدّ واحدة واحدة. من الصوت وحده.
- **الخريطة** ([الدليل](skills/trainers-reels-montage/references/map-style.md)): وجه المتحدث بالتناوب مع خريطة مطبوعة يرسمها قلم رقمياً وكاميرا تنتقل بين محطاتها.
- **إعلان وجه + شاشات موشن** ([الدليل](skills/trainers-reels-montage/references/ad2-style.md)): 12 نوع مشهد والنص الكبير هو الكابشن.
- كل ستايل قالب يُعبّأ بالنصوص وكلمات التوقيت بألوانك وخطك، ويفتح في المحرر، واختُبر بمثالين على الأقل.

## الجديد في 2.5: ستايل «العجلة» — [الدليل](skills/trainers-reels-montage/references/wheel-style.md)
- **لريل من الصوت وحده** فكرته إطار من 3 إلى 8 أجزاء: مضلع داكن بأذرع يدور ويقترب من كل جزء ويُكتب اسمه مع النطق.
- **كابشن حركي** في الأعلى، وشاشات فضول، ومقارنة قبل/بعد، ولقطة أخيرة يصوّرها المشاهد.
- **قالب يُعبّأ** بالنصوص وكلمات التوقيت فقط، بألوانك وخطك، ويفتح في المحرر ككل الريلات.
- **الغلاف من الستايل نفسه:** `a13_cover.js --engine`.

## الجديد في 2.4: الستوري بورد يحدّد «أمام الكاميرا» أو «تعليق صوتي» — [الدليل](skills/trainers-storyboard/SKILL.md)
- **شارة على كل لقطة** تبيّن هل تتكلم فيها أم تصوّرها صامتة وتسجّل الصوت بعدها.
- **أول نقطة في «قبل التصوير»** تُكتب وحدها بأرقام اللقطات من كل نوع.
- **الفحص** ينبّه إلى لقطة بلا تحديد، أو لقطة «أمام الكاميرا» لا وجه فيها.
- مأخوذة من majed-script 1.2.0 (MIT).

## الجديد في 2.3: شروط النشر لكل منصة — [الدليل](skills/trainers-reels-montage/references/ghl-publishing.md)
- **لكل منصة طلبها وشروطها:** ريل أو فيديو حسب المدة، حدود المدة والحجم والنص، وسبب واضح لأي منصة تُستبعد.
- **يوتيوب:** خانة عنوان إلزامية مستقلة، والعمودي حتى 3 دقائق يُرسل Short.
- **التعليقات:** تُرسل مفتوحة في تيك توك، أما بقية المنصات فتتبع إعدادات حسابك (واجهة GHL لا تتيح التحكم بها).
- **المحررات الأقدم:** تُحدَّث بأمر واحد (`a15_ghl_rules.py`).

## الجديد في 2.2: خلفية مكتب خلف المتحدث — [الدليل](skills/trainers-reels-montage/references/office-backgrounds.md)
- **اختيارية:** تُعزل عن غرفتك وتوضع خلفك خلفية مكتب واقعية، فقط إذا طلبت («غيّر الخلفية»).
- **مصدران:** صورة مكتبك، أو ست خلفيات واقعية جاهزة تُختار حسب موضوع الريل (تعليمي، خبرة، نتائج، تقنية، كوتشينغ، شركات)، بلا برتقالي.
- **لا تبدو ملصوقاً:** خلفية ضبابية كأنها بعيدة، ظل ناعم على الجدار خلفك، وخلفية تتحرك أبطأ منك. ترى معاينة قبل التطبيق.
- **2.2.2:** جودة كاملة داخل المحرر: التنزيل والرفع بملف الريل نفسه بلا إعادة ضغط، ومعاينة 720×1280.
- **2.2.1:** إزالة الهالة الفاتحة حول الرأس تلقائياً أمام الخلفيات الداكنة.

## الجديد في 2.1 (أدوات من بلاجن ماجد، مجانية وتعمل على جهازك) — [الدليل](skills/trainers-reels-montage/references/majed-6x-tools.md)
- **«انسخ هذا الأسلوب»:** أرسل رابط ريل أعجبك فيُقاس إيقاع القص والألوان وتُستخرج لوحات فريمات، ثم يُطبَّق الأسلوب بهويتك.
- **صفحتك داخل جوال:** تصوير صفحة الهبوط أو الفانل وعرضها داخل جوال أو متصفح أو لابتوب بزوم ونقرة، أو **بأجهزة ثلاثية الأبعاد** تدور وتلمع.
- **قصّ شعر ناعم** (BiRefNet) للكلمة التي تمرّ خلف الرأس، بلا هالة.
- **معاينة الغلاف على الجوال** كما يظهر في تبويب الريلز والبروفايل.
- **فحص الإضاءة والألوان** مع تصحيح مقاس بموافقتك.
- **سكيل ستوري بورد** (`trainers-storyboard`): السكريبت مقسوم على اللقطات مع رسمة لكل لقطة.

## الجديد في 2.0
- **ريل موشن من الصوت فقط** (`skills/trainers-reels-montage/scripts/audio-reel/`): تسجيل صوتي + نصه ← تنقية ← تفريغ ← خطة مشاهد يوافق عليها المستخدم ← ريل كامل بالموشن جرافيك ← غلاف ← محرر نشر. [الدليل](skills/trainers-reels-montage/references/audio-reel.md)
- **إزالة الصدى** بـDPDFNet (يخفض صدى الغرفة 10–12 dB ويحفظ نهايات الكلمات) مع مقارنة قبل/بعد. [الدليل](skills/trainers-reels-montage/references/dereverb.md)
- **مكتبة الحركات 6.11** (`motion/`): 75 حركة من معرض ماجد (MIT) + مبادئ ديزني للتوقيت، عمق الميدان، فيزياء Rapier (كلمات تسقط وتتكدّس بصوت الارتطام)، وخط الشعرة — بخط المدرب وألوانه، مع مختبر معاينة مرقّم. [الدليل](skills/trainers-reels-montage/references/motion-6.11.md)
- **فصل المتحدث عن خلفيته على أي نظام** (`scripts/bodytrack.py`، mediapipe) بديلاً لأدوات الماك.
- **بوابة الجودة البصرية** (`scripts/qa_sheet.py`): لوحة لقطات + صف بحجم الخلاصة + المنطقة الآمنة للغلاف. [الدليل](skills/trainers-reels-montage/references/visual-qa.md)
- **الغلاف ومحرر النشر عبر GoHighLevel** (`a13_cover.js`، `a14_editor.py`): ملف HTML واحد فيه الريل والغلاف ونص المنشور، يُعدَّل فيه الكابشن والمشاهد، وينشر إلى كل منصة متصلة تقبل الفيديو بشروط كل واحدة. [الدليل](skills/trainers-reels-montage/references/ghl-publishing.md)

## ماذا تتضمن؟

- تخطيط القص وحذف السكتات والتكرار.
- توليد كابشن عربي متزامن وقابل للتعديل، مع نمط `chunk` القصير وحماية ترتيب الأرقام داخل RTL.
- منع الكابشن من عبور حدود القص، مع تقرير واضح عندما يحتاج التوقيت إلى مراجعة.
- أنماط كابشن متعددة وحركات محدودة للكلمات المحورية.
- زوم وانتقالات هادئة تخدم المعنى.
- كتابة خلف المتحدث وبطاقات توضيحية.
- أوضاع عرض `FULL` و`STAGE` و`SIDE` للموازنة بين حضور المتحدث والشرح.
- تمرير كلمات مختارة خلف الشخص عند توفر قناع مناسب، مع بديل آمن لبقية الأنظمة.
- ملف `brief.json` لتحديد هدف الريل والعرض والدعوة قبل تصميم المشاهد.
- ملف `visual-plan.json` لتوثيق وظيفة الصور ولقطات الشاشة ومصادرها.
- فحص المنطقة الآمنة لمنصات الفيديو العمودي.
- إدخال تسجيل شاشة جوال من دون قص أو تشويه نسبته.
- مسار اختياري لبودكاست متعدد الكاميرات مع تتبع الوجه.
- تحويل HDR إلى SDR بمسار فعلي على macOS وبديل محمول على الأنظمة الأخرى.
- معالجة الصوت، بما فيها خفض الخلفية تلقائيًا أثناء الكلام، وتصدير H.264/AAC وملف SRT.
- فحص تفريغ Whisper لاكتشاف التكرار المهلوس والفجوات الناطقة، مع إصلاح اختياري للمقاطع المشكوك فيها.
- فحص التصدير النهائي لاكتشاف نقص المدة وغياب الصوت وأخطاء الفك وتجمّد الصورة، وترميز اختياري بمرحلتين لضبط الحجم.
- محرر Chrome محلي في `scripts/studio.html`.

## التثبيت
**Claude Code (بلاجن، بدون تحميل ملفات):** اكتب الأمرين التاليين داخل Claude Code، كل أمر وحده: ألصق الأول واضغط Enter، وبعد أن ينتهي ألصق الثاني.

```
/plugin marketplace add ramdanimehdi/trainers-reels-montage
/plugin install trainers-reels-montage@mehdi-ramdani-montage
```

**Claude Cowork / تطبيق Claude:** من إعدادات الإضافات (Plugins) أضف المستودع نفسه كمصدر `ramdanimehdi/trainers-reels-montage` ثم ثبّت الإضافة.

**أي وكيل آخر (ChatGPT، Codex، Gemini CLI، Cursor…):** السكيل كاملاً في المجلد `skills/trainers-reels-montage/` (فيه `SKILL.md` والأدوات والمراجع)، ولا يعتمد على أداة بعينها:
- **وكيل يعمل على جهازك (Codex، Gemini CLI، Cursor، Claude Code بلا بلاجن):** انسخ المجلد إلى مجلد السكيلات عند وكيلك (في Claude Code: `~/.claude/skills/`). وإن كان وكيلك لا يدعم السكيلات، استنسخ المستودع كاملاً وافتح الوكيل داخله: ملف `AGENTS.md` في الجذر يوجّهه إلى السكيل.
- **وكيل في المتصفح (ChatGPT، تطبيق Claude):** اضغط المجلد ملفاً مضغوطاً وارفعه في المحادثة أو في إعدادات السكيلات.

ثم قل: «اعمل مونتاج لهذا الفيديو» أو «حوّل هذا الصوت إلى ريل موشن».

## محتوى الحزمة
| المسار | المحتوى |
|---|---|
| `skills/trainers-reels-montage/SKILL.md` | تعليمات السكيل |
| `…/scripts/` | خط المونتاج (القص، الكابشن، الرسم، الصوت، الفحص) |
| `…/scripts/audio-reel/` | ريل موشن من الصوت فقط (a01–a14) |
| `…/motion/` | مكتبة الحركات 6.11 والفيزياء ومختبر المعاينة |
| `…/templates/` | قالب المشاهد، الغلاف، ومحرر النشر عبر GoHighLevel |
| `…/references/` | الأدلة |
| `…/fonts/` | خط Cairo |
| `skills/trainers-storyboard/` | سكيل الستوري بورد |

## المتطلبات

- Python 3 وnumpy
- FFmpeg
- Node.js وnpm
- Chrome أو Chromium
- `openai-whisper` (مسار الفيديو)
- اختياري: `yt-dlp` («انسخ هذا الأسلوب»)، و`rembg onnxruntime pymatting` (قصّ الشعر الناعم)
- اختياري لمسار الموشن من الصوت: `sherpa-onnx` (إزالة الصدى والتفريغ)، و`playwright` أو `puppeteer-core` مع Chrome

افحص البيئة أولًا:

```bash
bash skills/trainers-reels-montage/scripts/00_setup.sh
```

بعد موافقة المستخدم على تنزيل الاعتماديات الناقصة:

```bash
bash skills/trainers-reels-montage/scripts/00_setup.sh --install
```

## بدء مشروع جديد

```bash
bash skills/trainers-reels-montage/scripts/12_init_work.sh ./work/my-reel /path/to/source-video.mp4
```

ثم اتبع خط الإنتاج الكامل في [SKILL.md](skills/trainers-reels-montage/SKILL.md). بعد التفريغ شغّل `python3 skills/trainers-reels-montage/scripts/02a_whisper_check.py <work>`. ولملف طويل يتجاوز الحجم المطلوب استخدم `FIT=1 MAXMB=29 bash skills/trainers-reels-montage/scripts/06_encode.sh <work> <output.mp4>`.

للمشاريع التي تتطلب شرحًا مرئيًا كثيفًا، يمكن تفعيل أدلة المنطقة الآمنة في `safe.json` عبر `guides: true` أثناء المعاينة، ثم إعادتها إلى `false` قبل التصدير النهائي.

## تخصيص الهوية

عدّل `assets/default-theme.json` أو ملف `theme.json` داخل مجلد المشروع (ولمسار الموشن: `templates/theme.audio-reel.json`). الخط الافتراضي Cairo وملفاته في `fonts/`، ويقبل المحرك أي خط عربي من @fontsource. القيم الافتراضية عامة ولا تحتوي على اسم علامة أو حساب حقيقي.

## الأمان والخصوصية

- لا تحتوي الحزمة على مفاتيح API أو رموز وصول أو معرّفات حسابات.
- لا تحفظ الأسرار داخل ملفات المشروع أو الواجهة.
- النشر عبر GoHighLevel من المحرر: المستخدم يلصق Private Integration Token وLocation ID في المحرر فيُحفظان في متصفحه فقط (localStorage)، ولا يُكتبان في أي ملف. الحسابات تُجلب حيّةً من Social Planner.
- لا نشر ولا جدولة إلا بطلب صريح؛ المسودة هي الافتراضي.
- ملفات الفيديو ومجلدات الإخراج مستبعدة من Git افتراضيًا؛ راجع `.gitignore` قبل العمل بمواد حساسة.

## ملاحظة الترخيص

المستودع متاح للمدربين للاستفادة منه مجاناً، ولم يُضف له ترخيص إعادة استخدام عام بعد. المكوّنات الخارجية بتراخيصها المرفقة:
- `motion/moves.js` ومقاطع من محرّكه: [majedphotos/video-ad-editor](https://github.com/majedphotos/video-ad-editor) — MIT (`motion/LICENSE-majed.txt`).
- `motion/vendor/rapier/`: Rapier 2D — Apache-2.0 (الرخصة معه).
- أدوات 2.1 (`24`، `25`، `27`، `30`، `31`، `34`، `44`، `motion/device3d.html`) وسكيل `trainers-storyboard`: [majedphotos/video-ad-editor](https://github.com/majedphotos/video-ad-editor) و[majedphotos/majed-plugins](https://github.com/majedphotos/majed-plugins) — MIT.
- `motion/vendor/three/`: three.js — MIT (الرخصة معه).
- `fonts/`: خط Cairo — SIL OFL 1.1 (`fonts/LICENSE-Cairo-OFL.txt`).
- مراجع HyperFrames (Apache 2.0) وLemo (MIT) في `references/free-motion-sources/`.

---

**Trainers' Reels Montage** (by Mehdi Ramdani, free for trainers) — an Arabic-first, RTL-aware reels editing skill that works with any agent that reads `SKILL.md` (Claude, ChatGPT, Codex, Gemini CLI, Cursor…), with a local rendering pipeline: cut planning, timed captions, safe-zone checks, audio mastering and de-reverb, motion graphics (incl. a voice-only motion-reel mode), visual QA, covers, SRT export, and a local Chrome editor that publishes through GoHighLevel. No credentials or account identifiers are included; the GHL token and Location ID stay in the user's browser.


## إضافات موشن مجانية اختيارية

أضيفت مكتبة Canvas2D محلية بثلاثة أنماط: عنوان شبكي، مسار عقد من اليمين لليسار، ورموز تسليم المحتوى. فعّلها للمشروع الجديد فقط عبر `motion-scenes.json`؛ لا يتغير السلوك السابق عند غياب الملف. تحتوي الحزمة أيضًا على فحص للنص والحركة ومراجع منتقاة من HyperFrames (Apache 2.0) وLemo (MIT) مع تراخيصها. لم تُثبّت محركاتهما الكاملة، ولا يلزم API أو خدمة توليد مدفوعة لهذه الإضافة. اقرأ [دليل الموشن](skills/trainers-reels-montage/references/free-motion-upgrade.md). دمج الأنماط الجديدة كعناصر قابلة للتحرير في واجهة منشورة يحتاج محوّلًا واختبارًا منفصلًا.


### تنويع الموشن وتدقيق التسجيلات الطويلة

توسعت المكتبة المحلية إلى **8 أنواع**، مع مخطط يختار الحركات بحسب معنى الكلام وسجل يقلل التكرار، و3 أسطح تحافظ على Cairo وRTL وألوان الهوية. أضيفت حماية ذاكرة الإطارات، تحميل الخط العربي، زوم ثابت للمقاطع، غلاف الصوت الحقيقي، وكابشن يكمل الكتابة الخلفية الجزئية بعد التحقق منها. أدوات التسجيل الطويل وتدقيق الوصلات تعمل محليًا دون API مدفوع. كتالوج المصدر ذي 100 حركة مرجع، وليس 100 حركة مدمجة. [التشغيل والحدود](skills/trainers-reels-montage/references/majed-upgrade.md). المحرر المنشور لم يتغير بهذا التحديث.
