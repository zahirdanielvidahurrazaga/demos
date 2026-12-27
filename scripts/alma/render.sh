#!/bin/bash
# Las dos películas, de grueso a fino (si se corta, al volver a correr sigue donde iba). Un Blender a la vez.
H=~/alma-horno; D=$(cd "$(dirname "$0")" && pwd); W=${1:-1600}; S=${2:-40}
for p in 8 4 2 1; do
  blender -b -P "$D/estudio.py" -- resorte $H/cuadros/resorte $W $S 121:$p
  blender -b -P "$D/estudio.py" -- luz $H/cuadros/luz $W $S 65:$p
done 2>&1 | grep --line-buffered -E "CUADRO|Error|line "
