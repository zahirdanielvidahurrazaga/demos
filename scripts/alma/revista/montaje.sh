#!/bin/bash
# Montaje de la entrada (cortes secos) con las tomas ya recortadas, que traen su silueta abajo.
#   scripts/alma/revista/montaje.sh      → public/alma/revista/hero.mp4, hero-c.mp4 y su primer cuadro
set -e; cd "$(dirname "$0")/../../../public/alma/revista"
for s in "" "-c"; do (
  f=""; e=(); i=0
  # toma:segundo de inicio:duración
  for t in portada:1.0:3.0 barre:0.6:2.4 power:0.4:2.2 stretch:2.6:2.4 flow:3.6:2.4 cierre:1.0:2.6; do IFS=: read -r n de du <<< "$t"; e+=(-ss "$de" -t "$du" -i "$n$s.mp4"); f+="[$i:v]setpts=PTS-STARTPTS,setsar=1[v$i];"; i=$((i+1)); done
  for ((k=0;k<i;k++)); do f+="[v$k]"; done
  ffmpeg -v error -y "${e[@]}" -filter_complex "${f}concat=n=$i:v=1:a=0" -c:v libx264 -preset medium -crf $([ -z "$s" ] && echo 23 || echo 25) -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "hero$s.mp4"
  ffmpeg -v error -y -i "hero$s.mp4" -frames:v 1 "/tmp/alma-hero$s.png" && cwebp -quiet -q 82 "/tmp/alma-hero$s.png" -o "hero$s.webp" && rm "/tmp/alma-hero$s.png"
) & done; wait; ls -la hero*
