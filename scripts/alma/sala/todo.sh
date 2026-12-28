#!/bin/bash
# Todo el 3D de «La sala del sol», de grueso a fino (si se corta, al volver a correr sigue donde iba).
#   todo.sh <carpeta de cuadros>      después: node scripts/alma/sala/empaca.mjs <carpeta de cuadros>
H=${1:-~/alma-horno/sala}; D="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$H"
r() { python3 "$D/sala.py" "$@" 2>&1 | grep --line-buffered -E "CUADRO|Error|line "; }
r barra h "$H/barra-h" 1600 32 1:1; r barra v "$H/barra-v" 900 32 1:1
for p in 4 2 1; do r arma h "$H/arma-h" 1600 10 121:$p; done
python3 "$D/medallas.py" "$H/medallas" 480 20 48 2>&1 | grep --line-buffered -E "CUADRO|Error|line "
for p in 4 2 1; do r arma v "$H/arma-v" 720 10 121:$p; done
r entrada v "$H/entrada-v" 810 12 64:2; r entrada h "$H/entrada-h" 1600 12 64:2
# donde la cámara da la vuelta despacio (las piezas) van el doble de cuadros: los impares de una película de 241
I=$(seq -s, 49 2 159); r arma h "$H/arma-h2" 1600 10 $I 241; r arma v "$H/arma-v2" 720 10 $I 241
