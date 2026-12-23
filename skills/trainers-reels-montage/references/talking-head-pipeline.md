# خط إنتاج فيديو المتحدث: الأوامر بالترتيب

المسارات من مجلد السكيل. نفّذ المراحل كلها بالترتيب.

### 0. الفحص

```bash
bash scripts/12_init_work.sh <work> [source-video]
bash scripts/00_setup.sh
```

إذا كانت أداة ناقصة، اشرح أثرها بكلام بسيط وخذ موافقة المستخدم قبل تنزيل إضافات كبيرة. أنشئ مجلد عمل منفصل لكل فيديو، وانسخ له ملفات القالب المطلوبة من الحزمة.

### 1. فحص المصدر

تحقق من المدة، الدقة، اتجاه الصورة، معدل الإطارات والصوت. اقبل 1080p ولا تطلب إعادة التصوير لمجرد أنه ليس 4K.

```bash
ffprobe -v error -show_entries format=duration -show_streams <work>/src.mov
```

### 2. خطة القص والتفريغ

```bash
python3 scripts/01_cut_plan.py <work>
ffmpeg -v error -i <work>/src.mov -vn -ac 1 -ar 16000 -y <work>/a.wav
python3 -m whisper <work>/a.wav --language ar --model medium --word_timestamps True --output_format json --output_dir <work> --fp16 False
python3 scripts/02a_whisper_check.py <work>
```

أوقف المسار إذا أعاد فحص Whisper الرمز 3: راجع النوافذ المشكوك فيها أو شغّل `python3 scripts/02a_whisper_check.py <work> --fix` لإعادة تفريغها بلا سياق. يحتفظ الإصلاح بأول نسخة في `a_orig.json`. بعد ذلك صحّح التفريغ في `<work>/fixes.json` مع إبقاء عدد الكلمات مطابقًا لما تتطلبه أداة التوقيت، ثم:

```bash
python3 scripts/02_captions.py <work>
python3 scripts/10_script_edit.py <work> show
python3 scripts/10_script_edit.py <work> dupes
```

استخدم `drop` أو `keep` أو `undo` لإقرار النسخة التحريرية قبل تصميم المشاهد. بعد حذف جمل، أعد بناء القص والكابشن قبل الرسم.

### 3. القص والزوم

```bash
python3 scripts/03_cut_zoom.py <work>
mkdir -p <work>/vfr
ffmpeg -v error -i <work>/cutz.mp4 -vf fps=30 -q:v 3 -y <work>/vfr/%05d.jpg
```

إذا كان المصدر HDR، يتولى المسار السابق كشف HLG/PQ وتحويله إلى SDR فعليًا قبل القص، مع مسار محمول عند غياب محول macOS. لفيديو رأي هادئ، يمكن إضافة `"pace":"calm"` إلى `theme.json` من دون تغيير الافتراضي لبقية المشاريع.

### 3أ. خلفية مكتب خلف المتحدث (فقط إذا طلبها المستخدم)

```bash
python3 scripts/45_office_bg.py <work> preview --bg <wood|library|window|studio|green|glass|curtain|curtain-chair|neon|moon|صورة-المدرب.jpg> 2.5 9
# أرسل <work>/bgprev/sheet_<الاسم>.jpg وانتظر الموافقة
python3 scripts/45_office_bg.py <work> apply --bg <نفسها> [--depth 0.6]
```

اختيار الخلفية وقواعد العمق والفحص في `references/office-backgrounds.md`. للتراجع: `off`، ثم أعد الرسم.

### 3ب. تسجيل الشاشة أو البودكاست عند وجودهما

- لتسجيل شاشة جوال، اقرأ `references/screen-recording.md` وطبّق الإطار المتناسب وعلامات الضغط داخل مشهد قابل للتعديل، مع كتم الكابشن المتداخل.
- للبودكاست متعدد الكاميرات:

```bash
python3 scripts/15_podcast.py prep <work> <camera-folder-or-files>
python3 scripts/15_podcast.py make <work>
```

هذا مسار إضافي فقط؛ لا يستخدم مع فيديو حديث للكاميرا ذي مصدر واحد.

### 4. تصميم المشاهد والمعاينة

استخدم `compose.REFERENCE.html` كأساس هندسي فقط. ابتكر مشاهد مرتبطة بالمحتوى وبالهوية المحددة في `theme.json`؛ لا تكرر المشاهد نفسها في كل ريل. في ريلات محرّك ad2 تُكتب المشاهد المخترعة في `<work>/scenes.js` (`references/custom-scenes.md`).

اقرأ `references/quality-gates.md`، واختر `editorial` أو `diagram` أو `signal` بحسب وظيفة الفكرة. سجّل كل صورة أو لقطة شاشة داخل `<work>/visual-plan.json` مع غرضها ومصدرها، واحذف بيانات العملاء والمفاتيح قبل استخدامها.

```bash
node scripts/04_render_frames.js <work> preview <times...>
bash scripts/07_contact_sheet.sh <work> <work>/sheet.jpg <times...>
```

عاين 6 لقطات على الأقل: الهوك، أول كابشن، رقم أو مفهوم مهم، مشهدان من الوسط، وCTA. لا ترندر الفيديو كاملًا قبل فحص ورقة المعاينة بصريًا.

بعد اعتماد المعاينة، انقل الفيديو والكابشنات والموشن إلى مشروع جديد في محرر Chrome المحلي. شاشة Remotion ليست شرطًا؛ المحرر المحلي هو واجهة المراجعة والتعديل المعتمدة.

### 5. المؤثرات والرندر

حدد المؤثرات في `<work>/sfx.json` بناءً على اللحظات ذات المعنى، ثم:

```bash
python3 scripts/05_sfx.py <work>
node scripts/04_render_frames.js <work> all
bash scripts/06_encode.sh <work> <work>/reel-final.mp4
bash scripts/06b_master.sh <work> <work>/reel-final.mp4 <work>/reel-master.mp4
python3 scripts/09_srt.py <work> reel-master
python3 scripts/17_verify_export.py <work>/reel-master.mp4 --work <work>
```

عند تعديل مشهد واحد، أعد نافذته الزمنية فقط بدل إعادة الرندر كاملًا. إذا تجاوز ملف التسليم الحجم المطلوب، أعد الترميز مرة واحدة بمرحلتين: `FIT=1 MAXMB=29 bash scripts/06_encode.sh <work> <output.mp4>`. لا تضغط نسخة مضغوطة مرة ثانية.
