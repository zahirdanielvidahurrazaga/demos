cd /home/claude/persona/spa; B=/home/claude/blender/bin/python
while ! grep -q FINSPA finales.log; do sleep 4; done
$B bodegon.py abierto fin/s-abierto.png --w 2000 --h 1125 --m 160 --umbral .012 --ex "cam.shift_x=-.13" > fin/g.log 2>&1; tail -1 fin/g.log
$B bodegon.py kids fin/s-kids.png --w 2000 --h 1125 --m 160 --umbral .012 --ex "cam.shift_x=-.15" > fin/g.log 2>&1; tail -1 fin/g.log
$B sol.py hyrox fin/c1.png --w 1300 --h 1300 --m 110 --umbral .012 > fin/g.log 2>&1; tail -1 fin/g.log
$B sol.py kids fin/c2.png --w 1300 --h 1300 --m 110 --umbral .012 > fin/g.log 2>&1; tail -1 fin/g.log
$B sol.py fondo fin/c-fondo.png --w 1920 --h 1080 --m 60 --umbral .02 > fin/g.log 2>&1; tail -1 fin/g.log
echo FIN4
cd ../sitio; $B escena.py elite fin/personal.png --gente "[('24',0,{})]" --camara "((-1.5,-3.0,-.35),(.0,0,-.62),40)" --w 2000 --h 1125 --m 130 --umbral .01 --ex "exec(open(SI+'piel_fina.txt').read()); cam.shift_x=-.2" > ../spa/fin/g.log 2>&1; tail -1 ../spa/fin/g.log
echo FIN5
