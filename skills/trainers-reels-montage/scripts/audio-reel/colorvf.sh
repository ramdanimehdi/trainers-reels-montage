# صيغتا الألوان لخط الرسم (مقيس 25 نوفمبر 2026) — تُستدعى: source scripts/audio-reel/colorvf.sh
# المشكلة: إطارات vfr تُكتب JPEG بقيم bt709، والمتصفح يقرؤها bt601، ثم يُرمَّز ما رسمه الكانفس دون تحويل.
#   الخطآن يتعادلان على صورة الفيديو، لكن ألوان الجرافيك تنحرف: البرتقالي (224,122,46) خرج (233,127,42)،
#   والأحمر (229,72,77) خرج (242,86,74)، والأخضر (61,220,132) خرج (48,197,129).
# بعد الصيغتين: الجرافيك خلال 3 درجات (224,121,47 · 228,70,77 · 60,218,130)، والفيديو أغمق بدرجة واحدة فقط (مهمل).
VF_FRAMES="scale=in_color_matrix=bt709:in_range=tv:out_color_matrix=bt601:out_range=pc,format=yuvj420p"   # آخر الفلاتر عند كتابة vfr/ و bfr/ و cover
# 2.32.1: صيغة الترميز بمرشّح scale المدمج في كل نسخ ffmpeg بدل zscale (نسخة Homebrew 9.1 بلا zscale فكان a11 يفشل).
#   مقيس على 10 عينات: فرق اللون ≤ 1.5 من 255. وsetparams يكتب وسوم bt709 في الملف (ffmpeg 9 يتجاهل ‎-color_primaries وحدها).
VF_ENCODE="format=yuvj420p,scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int:sws_dither=ed,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709"   # عند ترميز out/%05d.jpg
