#!/bin/bash
# los ocho retratos de ejemplo: bash todos.sh <ancho> <alto> <muestras>
cd /home/claude/persona/retratos; B=/home/claude/blender/bin/python; W=${1:-320}; H=${2:-400}; M=${3:-20}
r() { n=$1; c=$2; shift 2; [ -f s-$n.png ] || $B retrato.py $c s-$n.png --w $W --h $H --m $M --alto .50 --baja .155 --exp .3 "$@" > r-$n.log 2>&1; echo $n; }
r diego    el1   --giro 86  --luz contra --lado .03
r sergio   el4   --giro 292 --luz contra --lado -.02 --tono "(1.3,1.18,1.1)"
r mariana  ella2 --ella --giro 268 --luz contra --lado -.03
r andrea   ella1 --ella --giro 92 --luz azul --lado .03 --tela "(.010,.016,.024)" --fondo "(.014,.030,.046)" --tono "(1.15,1.08,1.05)"
r iker     el3   --giro 274 --luz azul --lado -.03 --tela "(.010,.016,.024)" --fondo "(.014,.030,.046)"
r bernardo el2   --giro 62 --luz azul --lado .02 --tela "(.010,.016,.024)" --fondo "(.014,.030,.046)" --tono "(1.3,1.18,1.1)"
r renzo    el1   --giro 90 --luz sol --lado .03 --tela "(.55,.54,.51)" --fondo "(.10,.097,.092)"
r valentina ella2 --ella --giro 270 --luz sol --lado -.03 --tela "(.55,.54,.51)" --fondo "(.10,.097,.092)" --tono "(1.1,1.05,1.)"
