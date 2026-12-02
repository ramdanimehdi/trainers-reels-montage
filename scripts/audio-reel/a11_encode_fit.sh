#!/bin/bash
# ترميز بمعدل محسوب من المدة حتى يبقى الملف تحت حدّ الحجم المطلوب (30 م.ب افتراضياً) — فكرة 06_encode FIT=1 من majedphotos.
#   bash a11_encode_fit.sh <work> [out.mp4] [MB=28.5]
# يقرأ <work>/out/%05d.jpg و <work>/final.wav · two-pass بـ -g 60 في التمريرتين (بدونها قد تفشل التمريرة الثانية)
# الفيديو ≤ 4200k (جودتنا المعتادة للإعلان) — إن كان الحدّ يسمح بأكثر لا نرفعه · وأقلّه 900k
# تحويل ألوان صحيح (colorvf.sh) + وسوم bt709 مكتوبة في الملف · ثم الفحص النهائي آلياً.
set -e
W=$1; OUT=${2:-$W/ad-master.mp4}; MB=${3:-28.5}
HERE="$(cd "$(dirname "$0")" && pwd)"; cd "$W"
source "$HERE/colorvf.sh"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 final.wav)
AK=160
VK=$(python3 -c "d=$DUR;v=int($MB*8*1024*1024/1000/d-$AK-60);print(max(900,min(4200,v)))")
MX=$(python3 -c "print(int($VK*1.6))")
echo "المدة ${DUR} ث ← فيديو ${VK}k · صوت ${AK}k (الهدف ≤ ${MB} م.ب)"
C="-framerate 30 -i out/%05d.jpg"
ffmpeg -v error -nostdin -nostats $C -an -r 30 -fps_mode cfr -g 60 -vf "$VF_ENCODE" -c:v libx264 -preset slow -b:v ${VK}k -pass 1 -passlogfile pfit -pix_fmt yuv420p -f null /dev/null
ffmpeg -v error -nostdin -nostats $C -i final.wav -map 0:v -map 1:a -r 30 -fps_mode cfr -g 60 -vf "$VF_ENCODE" -c:v libx264 -preset slow -b:v ${VK}k \
  -maxrate ${MX}k -bufsize $((MX*2))k -pass 2 -passlogfile pfit -pix_fmt yuv420p \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a ${AK}k -shortest -movflags +faststart -y "$OUT"
rm -f pfit-0.log pfit-0.log.mbtree
ls -la "$OUT"
python3 "$HERE/a12_finalcheck.py" "$OUT" "$W" || { echo "⛔ الفحص النهائي فشل — لا تسلّم"; exit 3; }
