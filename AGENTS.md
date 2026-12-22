# AGENTS.md — مونتاج ريلز المدربين

هذا المستودع سكيل مونتاج ريلز عربية، يعمل مع أي وكيل ذكاء اصطناعي (Claude، ChatGPT/Codex، Gemini CLI، Cursor، Copilot…).

- التعليمات الكاملة: `skills/trainers-reels-montage/SKILL.md`. اقرأه أولاً، ثم الدليل المناسب من `skills/trainers-reels-montage/references/`.
- كل المسارات النسبية في SKILL.md (scripts/، motion/، templates/، references/، fonts/) تبدأ من `skills/trainers-reels-montage/`.
- عند طلب فيديو إطلاق منتج رقمي أو تحريك واجهات Figma، اقرأ `skills/launch-motion/SKILL.md`. مراجع ذلك المسار داخل مجلده.
- افحص البيئة قبل تنفيذ المونتاج: `bash skills/trainers-reels-montage/scripts/00_setup.sh`. لفيديو إطلاق المنتجات، افحص Node.js وRemotion في مشروع الفيديو.
- **الفريق الإبداعي:** أربعة أدوار في `agents/`: فاحص الألوان، مستشار الخلفية، المخرج الفني، كاتب المحتوى `reels-script`. في Claude Code هي وكلاء جاهزون. لغيره: حين تُطلب مهمة الدور، اقرأ ملفه واتبعه. الترتيب والجدول في `skills/trainers-reels-montage/references/creative-team.md`.
- كتابة السكريبت: المرجع المعتمد `skills/trainers-reels-montage/references/reels-script/methodology.md` (نسخة مطابقة من رحلة الخبير)، ويُدار دور الكتابة باسم `reels-script` وحده. النص المعتمد يُسلّم للمونتاج والستوري بورد دون إعادة صياغة.
- لا تكتب أي توكن أو معرّف حساب في ملفات المستودع؛ توكن GoHighLevel ومعرّف الموقع يبقيان في متصفح المستخدم فقط.
