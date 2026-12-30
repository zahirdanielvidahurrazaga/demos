cd /home/claude/persona/spa; B=/home/claude/blender/bin/python; mkdir -p fin
$B spa.py todo fin/spa-h.png --w 2560 --h 1440 --m 260 --umbral .012 > fin/a.log 2>&1; tail -1 fin/a.log
$B spa.py todo fin/spa-v.png --w 1080 --h 1920 --m 220 --umbral .012 --camara "((.05,-4.5,.95),(-.62,1.0,.72),23)" > fin/b.log 2>&1; tail -1 fin/b.log
$B spa.py sauna fin/sauna.png --w 2240 --h 1260 --m 220 --umbral .012 --exp -.25 > fin/c.log 2>&1; tail -1 fin/c.log
$B spa.py agua fin/agua.png --w 2240 --h 1260 --m 220 --umbral .012 > fin/d.log 2>&1; tail -1 fin/d.log
cd ../sitio; P="exec(open(SI+'piel_fina.txt').read())"; mkdir -p fin
$B escena.py santuario2 fin/fuerza.png --gente "[('24',0,{})]" --camara "((.75,-1.9,-.62),(.03,-.05,-.44),44)" --w 1200 --h 1420 --m 220 --umbral .008 --pre "LUZ=dict(clave=250,orilla=900,arriba=190,suave=4)" --ex "$P" > fin/f1.log 2>&1; tail -1 fin/f1.log
$B escena.py santuario2 fin/tecnica.png --gente "[('front',0,{})]" --camara "((4.4,-1.1,-.55),(.0,.32,-.60),52)" --w 1200 --h 1420 --m 200 --umbral .008 --pre "FINB=.62; LUZ=dict(clave=300,orilla=700,arriba=260,suave=6)" --ex "$P" > fin/f2.log 2>&1; tail -1 fin/f2.log
for q in encogido unapierna front; do $B escena.py santuario2 fin/n-$q.png --gente "[('$q',0,{})]" --camara "((4.4,-1.1,-.55),(.0,.26,-.36),46)" --w 1200 --h 500 --m 180 --umbral .008 --pre "FINB=.62; LUZ=dict(clave=300,orilla=700,arriba=260,suave=6)" --ex "$P" > fin/f3.log 2>&1; tail -1 fin/f3.log; done
echo FINSPA
