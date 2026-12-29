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
tono(){ nice -n 5 $P tono.py $1 an/T-$1.tmp an/P-$1 $2 >> an/tejedor.log 2>&1; }
uno(){ d=$1; n=$2; [ $(ls an/T-$d.tmp/*.png 2>/dev/null | wc -l) -ge $n ] || teje $d $n; tono $d $n; mkdir -p an/T-$d
  if [[ $d == *cerca ]]; then nice -n 5 $P medio.py $d P-$d 0-35 an/T-$d >> an/tejedor.log 2>&1; else cp an/P-$d/*.png an/T-$d/; fi; nice -n 5 $P empaca.py ${d%-*} ${d#*-} >> an/tejedor.log 2>&1; copia $d; echo "HECHO $d" >> an/tejedor.log; }
quietos(){ listo $1-fondo 2; listo $1-lejos 36; listo $1-suelto 36; $P empaca.py $1 quietas >> an/tejedor.log 2>&1; $P empaca.py $1 lejos >> an/tejedor.log 2>&1; echo "HECHO $1-lejos" >> an/tejedor.log; }
for t in ${@:-h-cerca:36 v-cerca:36 quietos:h h-elite:36 v-elite:36 quietos:v v-viaje:60 h-viaje:60}; do if [[ $t == quietos:* ]]; then quietos ${t#*:}; else uno ${t%:*} ${t#*:}; fi; done; echo FIN >> an/tejedor.log
