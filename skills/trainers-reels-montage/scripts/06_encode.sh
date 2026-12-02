#!/bin/bash
# ./06_encode.sh <workdir> [output.mp4]
# FIT=1 enables two-pass encoding sized below MAXMB (default: 29 MiB).
set -euo pipefail
W="$(cd "$1" && pwd)"
OUT="${2:-$W/reel-final.mp4}"
MAXMB="${MAXMB:-29}"
DUR=$(python3 -c "import json;c=json.load(open('$W/caps.json'));s=json.load(open('$W/sfx.json'));print(round(float(c['total'])+float(s.get('outro',0) or 0),3))")
FADE=$(python3 -c "print(max(0,round($DUR-0.6,3)))")
IN=(-framerate 30 -i "$W/out/%05d.jpg" -i "$W/cutz.mp4" -i "$W/sfx.wav"
 -filter_complex "[0:v]scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p[vo];[1:a]apad=pad_dur=8[a0];[a0][2:a]amix=inputs=2:duration=first:normalize=0[am];[am]atrim=0:$DUR,asetpts=PTS-STARTPTS,afade=t=out:st=$FADE:d=0.6[ao]"
 -map "[vo]" -map "[ao]")
VIDEO=(-c:v libx264 -preset slow -profile:v high -level 4.0 -pix_fmt yuv420p
 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -r 30)
AUDIO=(-c:a aac -b:a 160k -ar 48000)

if [ "${FIT:-0}" = "1" ]; then
  VB=$(python3 -c "print(max(600,min(6000,int(($MAXMB*8388608/$DUR-192000)*0.97/1000))))")
  echo "🎞  ترميز بمرحلتين — ${VB}k، الهدف أقل من ${MAXMB} MiB"
  RATE=(-b:v "${VB}k" -maxrate "$((VB*2))k" -bufsize "$((VB*4))k" -passlogfile "$W/.cfs-x264pass")
  ffmpeg -v error -nostats "${IN[@]}" "${VIDEO[@]}" "${RATE[@]}" -pass 1 "${AUDIO[@]}" -f null -
  ffmpeg -v error -stats "${IN[@]}" "${VIDEO[@]}" "${RATE[@]}" -pass 2 "${AUDIO[@]}" -movflags +faststart -y "$OUT"
  rm -f "$W"/.cfs-x264pass*
else
  ffmpeg -v error -stats "${IN[@]}" "${VIDEO[@]}" -crf 21 -maxrate 6M -bufsize 12M "${AUDIO[@]}" -movflags +faststart -y "$OUT"
fi

echo "✅ $OUT"
ffprobe -v error -show_entries format=duration,size -show_entries stream=width,height -of default=nw=1 "$OUT"
SC="$(cd "$(dirname "$0")" && pwd)"
python3 "$SC/17_verify_export.py" "$OUT" --work "$W"
SIZE=$(ffprobe -v error -show_entries format=size -of csv=p=0 "$OUT")
if python3 -c "import sys;sys.exit(0 if int('$SIZE')>float('$MAXMB')*1048576 else 1)"; then
  echo "📦 الملف أكبر من ${MAXMB} MiB. أعده هكذا: FIT=1 MAXMB=${MAXMB} bash scripts/06_encode.sh <work> <output>"
fi
