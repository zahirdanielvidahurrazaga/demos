#!/bin/zsh
# galeria.sh <carpeta de trabajo> <muestras> <lado>     (El muro de la familia: texturas, tramo, pareja y balcón)
#   prueba rápida:  ./galeria.sh ~/arda-horno 16 1024     (~2 min en la M1)
#   final:          ./galeria.sh ~/arda-horno 64 2048
# Antes, una vez: `node placas.mjs …` (deja <carpeta>/placas/ciudad.png) y recursos/ con MPFB (ver LEEME.md).
# ARDA_SALE=<carpeta> manda el resultado a otro lado, para probar sin tocar lo que usa el sitio.
set -e
AQUI=${0:A:h}; T=${1:A}; M=$2; L=$3; SALE=${ARDA_SALE:-$AQUI/../../../public/arda/pabellon}; G=$T/galeria
[[ -f $T/placas/ciudad.png ]] || { echo "Falta $T/placas/ciudad.png: sale con placas.mjs"; exit 1; }
export BLENDER_USER_RESOURCES=$T/recursos ARDA_UTIL=$T/utileria ARDA_TEX=$T/tex ARDA_PLACAS=$T/placas PYTHONDONTWRITEBYTECODE=1
mkdir -p $T/tex $G; cp $AQUI/tex/* $T/tex/; python3 $AQUI/galeria_tex.py $T/tex
cuece() { nice -n 10 blender -b --python-exit-code 1 -P $AQUI/$1 -- "${@:2}" > $G/${1:r}.log 2>&1 || { tail -5 $G/${1:r}.log; exit 1; }; }
echo "horneando el tramo…"; cuece galeria.py hornea $G $M $L
echo "retratando a la pareja…"; cuece galeria_pareja.py $G/pareja.npy 1100 $M
python3 $AQUI/galeria_empaca.py $G $T/tex $SALE
python3 $AQUI/galeria_empaca.py fondo $G/pareja.npy $T/placas/ciudad.png $SALE
echo "Listo. Sube VERSION en src/demo/arda/versiones/pasillo3d.js para que nadie se quede con lo viejo."
