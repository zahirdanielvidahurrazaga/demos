#!/bin/bash
# cuando una tanda acaba: junta cuadros vecinos, arma los de en medio, empaca y guarda copia
cd /home/claude/persona/foto; P=/home/claude/ideas/v/bin/python; export HILOS=1; CO=/mnt/project-files/santuario/cuadros; mkdir -p $CO; date > an/tejedor.log
hay(){ ls an/$1/[0-9][0-9][0-9].exr 2>/dev/null | wc -l; }
listo(){ while [ $(hay $1) -lt $2 ]; do sleep 5; done; sleep 2; }
teje(){ [ -d an/T-$1.ok ] && return; listo $1 $2; nice -n 5 $P teje.py $1 0-$(($2-1)) an/T-$1.tmp --n $2 >> an/tejedor.log 2>&1; }
copia(){ $P - "$1" <<'Y'
import sys,glob,os
from PIL import Image
n=sys.argv[1]; d=f'/mnt/project-files/santuario/cuadros/{n}/'; os.makedirs(d,exist_ok=True)
for f in sorted(glob.glob(f'/home/claude/persona/foto/an/T-{n}/*.png')): Image.open(f).save(d+os.path.basename(f)[:-4]+'.webp',quality=94,method=2)
Y
}
for o in h v; do for q in cerca:36 viaje:60 elite:36; do echo $o-${q%:*} ${q#*:}; done; done > /dev/null
uno(){ d=$1; n=$2; teje $d $n; :; if [[ $d == *cerca ]]; then nice -n 5 $P medio.py $d T-$d.tmp 0-35 an/T-$d >> an/tejedor.log 2>&1; else cp -r an/T-$d.tmp an/T-$d; fi; nice -n 5 $P empaca.py ${d%-*} ${d#*-} >> an/tejedor.log 2>&1; copia $d; echo "HECHO $d" >> an/tejedor.log; }
uno h-cerca 36; for o in h; do listo $o-fondo 2; listo $o-lejos 36; listo $o-suelto 36; $P empaca.py $o quietas >> an/tejedor.log 2>&1; $P empaca.py $o lejos >> an/tejedor.log 2>&1; done
uno v-cerca 36; uno h-elite 36; uno v-elite 36; listo v-lejos 36; listo v-suelto 36; $P empaca.py v quietas >> an/tejedor.log 2>&1; $P empaca.py v lejos >> an/tejedor.log 2>&1; uno v-viaje 60; uno h-viaje 60; echo FIN >> an/tejedor.log
