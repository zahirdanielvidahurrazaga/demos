#!/bin/bash
# todas las tandas, una tras otra; cada una se salta lo que ya está
cd /home/claude/persona/foto; B=/home/claude/blender/bin/python; date > an/tandas.log
c(){ echo "== $*" >> an/tandas.log; $B anima.py "$@" 2>&1 | grep --line-buffered -E 'LISTO|Error|Trace' >> an/tandas.log; }
while kill -0 $1 2>/dev/null; do sleep 3; done
c h fondo 1,2 --w 2400 --m 40
c h lejos 0-35 --w 2400 --m 40; c h suelto 0-35 --w 2400 --m 16
c v cerca 0-35 --m 12
c v viaje 1-59:2 --m 12; c h viaje 1-59:2 --m 12
c h elite 0-35 --m 12; c v elite 0-35 --m 12
c v fondo 1,2 --w 1215 --m 40; c v lejos 0-35 --w 1215 --m 40; c v suelto 0-35 --w 1215 --m 16
c v viaje 0-59 --m 12; c h viaje 0-59 --m 12
echo FIN >> an/tandas.log
