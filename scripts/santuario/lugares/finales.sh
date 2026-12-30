#!/bin/bash
cd /home/claude/persona/sitio; . ./grupo.sh; . ./camaras.sh; B=/home/claude/blender/bin/python; mkdir -p fin
o(){ $B foto_sitio.py "$1" fin/p-$2.png "${@:3}" --px 560 --m 40 --umbral .012 --hilos 2 > fin/$2.log 2>&1; tail -1 fin/$2.log; }
r(){ $B escena.py "$@" --m 40 --umbral .012 > log-f.txt 2>&1; tail -1 log-f.txt; }
(o 1 colgado --yaw 30 --alto 2.4 --ancho 1.1 --cz -1.05; o 31 dominada --yaw 22 --alto 2.3 --ancho 1.2 --cz -.85) & (o front front --yaw 62 --alto 1.1 --ancho 2.4 --cz -.42 --cx .35; o arriba arriba --yaw 32 --alto 2.5 --ancho 1.2 --cz -.10; o manos manos --yaw 150 --alto 2.6 --ancho 1.2 --cz 1.12) & wait
(r elite fin/elite-h.png --gente "[('front',0,{})]" --camara "$eh" --w 1920 --h 1200 --hilos 2; mv log-f.txt fin/e.txt 2>/dev/null; r elite fin/elite-v.png --gente "[('front',0,{})]" --camara "$ev" --w 1000 --h 1800 --hilos 2) & (r cancun fin/cancun-h.png --camara "$ch" --w 1920 --h 1200 --hilos 2; r cancun fin/cancun-v.png --camara "$cv" --w 1000 --h 1800 --hilos 2) & wait
r santuario fin/santuario-h.png --gente "$G" --camara "$sh" --w 1920 --h 1200; r santuario fin/santuario-v.png --gente "$G" --camara "$sv" --w 1000 --h 1800; echo FIN
