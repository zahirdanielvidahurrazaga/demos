#!/bin/zsh
# hornear.sh <carpeta de trabajo> <muestras> <lado> sala…  (salas: puerta entrada mirador arte neon taller privada)
#   prueba rápida:  ./hornear.sh ~/arda-horno 24 1024 mirador     (~1 min por sala en la M1)
#   final:          ./hornear.sh ~/arda-horno 40 2048 puerta entrada mirador arte neon taller privada     (~25 min)
# Hornea la sala, retrata a su gente y la pinta de una sola tinta (puerta y entrada no llevan gente).
# En la carpeta de trabajo van: utileria/ (python3 utileria.py <carpeta>/utileria) y recursos/ (Blender con MPFB,
# ver LEEME.md). Lo horneado queda en <carpeta>/horneado y de ahí se empaca a public/arda/pabellon.
# ARDA_SALE=<carpeta> manda el resultado a otro lado, para probar sin tocar lo que usa el sitio.
set -e
AQUI=${0:A:h}; T=${1:A}; M=$2; L=$3; SALE=${ARDA_SALE:-$AQUI/../../../public/arda/pabellon}; shift 3
export BLENDER_USER_RESOURCES=$T/recursos ARDA_UTIL=$T/utileria ARDA_TEX=$AQUI/tex ARDA_PLACAS=$T/placas PYTHONDONTWRITEBYTECODE=1
mkdir -p $T/horneado
for s in "$@"; do
  partes=malla,piso,gente; [[ $s == puerta ]] && partes=$partes,tablas
  echo "horneando $s…"
  nice -n 10 blender -b --python-exit-code 1 -P $AQUI/hornea.py -- $s $T/horneado/$s $partes $M $L $L > $T/horneado/$s.log 2>&1 || { tail -5 $T/horneado/$s.log; exit 1; }
  grep LISTO $T/horneado/$s.log
  if [[ $s != puerta && $s != entrada ]]; then
    nice -n 10 blender -b --python-exit-code 1 -P $AQUI/tintas.py -- $s $T/horneado/$s 24 > $T/horneado/$s-tinta.log 2>&1 || { tail -5 $T/horneado/$s-tinta.log; exit 1; }
    python3 $AQUI/entinta.py $T/horneado $s
  fi
done
python3 $AQUI/empaca.py $T/horneado $SALE "$@"
echo "Listo. Sube VERSION en src/demo/arda/versiones/horneado.js para que nadie se quede con las texturas viejas."
