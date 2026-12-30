cd /home/claude/persona/sitio; . ./grupo.sh; . ./camaras.sh; B=/home/claude/blender/bin/python
$B escena.py santuario fin/santuario-h.png --gente "$G" --camara "$sh" --ex "cam.lens=30; cam.shift_x=-.105; cam.shift_y=.026" --w 1920 --h 1200 --m 36 --umbral .015 > fin/sh.log 2>&1; tail -1 fin/sh.log >> finales.log
$B escena.py santuario fin/santuario-v.png --gente "$G" --camara "$sv" --w 1000 --h 1800 --m 36 --umbral .015 > fin/sv.log 2>&1; tail -1 fin/sv.log >> finales.log
echo FIN >> finales.log
