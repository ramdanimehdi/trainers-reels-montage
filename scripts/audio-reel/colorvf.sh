# صيغتا الألوان لخط الرسم (مقيس 25 نوفمبر 2026) — تُستدعى: source scripts/audio-reel/colorvf.sh
# المشكلة: إطارات vfr تُكتب JPEG بقيم bt709، والمتصفح يقرؤها bt601، ثم يُرمَّز ما رسمه الكانفس دون تحويل.
#   الخطآن يتعادلان على صورة الفيديو، لكن ألوان الجرافيك تنحرف: البرتقالي (224,122,46) خرج (233,127,42)،
#   والأحمر (229,72,77) خرج (242,86,74)، والأخضر (61,220,132) خرج (48,197,129).
# بعد الصيغتين: الجرافيك خلال 3 درجات (224,121,47 · 228,70,77 · 60,218,130)، والفيديو أغمق بدرجة واحدة فقط (مهمل).
VF_FRAMES="scale=in_color_matrix=bt709:in_range=tv:out_color_matrix=bt601:out_range=pc,format=yuvj420p"   # آخر الفلاتر عند كتابة vfr/ و bfr/ و cover
VF_ENCODE="format=yuvj420p,zscale=matrixin=470bg:rangein=full:matrix=709:range=limited:dither=error_diffusion,format=yuv420p"   # عند ترميز out/%05d.jpg
