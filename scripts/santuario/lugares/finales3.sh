cd /home/claude/persona/sitio; B=/home/claude/blender/bin/python
G2="[('24',0,{}),('t9',-1.35,{'tanque':(.045,.045,.048),'tono':(1.15,1.1,1.05)}),('m5',-2.7,{'top':(.010,.010,.011),'tono':(1.15,1.1,1.05),'espejo':1}),('31',-4.0,{'tono':(.62,.55,.5),'espejo':1,'lejos':1}),('m22',-5.4,{'lejos':1}),('t17',-6.8,{'tanque':(.2,.01,.012),'esc':.97,'lejos':1})]"
L="LUZ=dict(clave=250,orilla=900,arriba=190,suave=4)"
$B escena.py santuario2 fin/santuario2-h.png --gente "$G2" --camara "((2.0,-3.35,-1.05),(-1.62,0,-.86),27)" --w 2560 --h 1463 --m 200 --umbral .008 --pre "$L" --ex "exec(open(SI+'piel_fina.txt').read()); cam.shift_x=-.095; cam.shift_y=-.008" > fin/s2h.log 2>&1; tail -1 fin/s2h.log
$B escena.py santuario2 fin/santuario2-v.png --gente "$G2" --camara "((1.9,-4.4,-1.05),(-.95,0,-1.45),33)" --w 1080 --h 1930 --m 200 --umbral .008 --pre "$L" --ex "exec(open(SI+'piel_fina.txt').read())" > fin/s2v.log 2>&1; tail -1 fin/s2v.log
echo FIN3
