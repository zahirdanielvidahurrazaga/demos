#!/bin/bash
cd /home/claude/persona/foto; B=/home/claude/blender/bin/python; date > an2/tandas.log
c(){ echo "== $*" >> an2/tandas.log; nice -n 4 $B portada2.py "$@" 2>&1 | grep --line-buffered -E 'LISTO|Error|Trace' >> an2/tandas.log; }
export SIMBOLO=560; c h fondo 1 --w 2560 --m 80 --umbral .008 --sal an2/h-simbolo/; unset SIMBOLO
c h fondo 1 --w 2560 --m 80 --umbral .008 --sal an2/h-fondo/
c v fondo 1 --w 1215 --m 80 --umbral .008 --sal an2/v-fondo/
c h lejos 0-70:2 --w 2560 --m 40 --sal an2/h-lejos/; c h suelto 0-70:2 --w 2560 --m 16 --sal an2/h-suelto/
c v lejos 0-70:2 --w 1215 --m 40 --sal an2/v-lejos/; c v suelto 0-70:2 --w 1215 --m 16 --sal an2/v-suelto/
c h lejos 1-69:2 --w 2560 --m 40 --sal an2/h-lejos/; c h suelto 1-69:2 --w 2560 --m 16 --sal an2/h-suelto/
c v lejos 1-69:2 --w 1215 --m 40 --sal an2/v-lejos/; c v suelto 1-69:2 --w 1215 --m 16 --sal an2/v-suelto/
echo FIN >> an2/tandas.log; date >> an2/tandas.log
