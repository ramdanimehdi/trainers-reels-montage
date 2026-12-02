#!/bin/bash
# levelfix.sh in.wav out.wav — ‎-14 LUFS · ذروة حقيقية ≤ ‎-1.5 dBTP (كسب ثم محدّد ×4 بتكرار)
m(){ ffmpeg -i "$1" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | python3 -c "
import sys,json,re
s=sys.stdin.read(); d=json.loads(re.findall(r'\{[^{}]*\"input_i\"[^{}]*\}',s,re.S)[-1]); print(d['input_i'],d['input_tp'])"; }
read I TP < <(m "$1"); G=$(python3 -c "print(round(-14.0-($I),2))")
for k in 1 2 3 4; do
  ffmpeg -v error -i "$1" -af "volume=${G}dB,aresample=192000,alimiter=limit=0.78:attack=2:release=60:level=disabled,aresample=48000" -ar 48000 -ac 2 -y "$2"
  read I2 TP2 < <(m "$2"); echo "تكرار $k: $I2 LUFS · ذروة $TP2"
  D=$(python3 -c "print(round(-14.0-($I2),2))")
  python3 -c "import sys; sys.exit(0 if abs($D)<0.2 and $TP2<=-1.5 else 1)" && break
  G=$(python3 -c "print(round($G+$D,2))")
done
