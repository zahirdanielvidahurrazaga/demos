"""Los ejercicios: qué posturas tiene cada uno, desde dónde se ve y qué aparato lleva.
Cada lista va de la salida a la llegada: [(momento 0..1, postura), ...]"""
U=lambda b,**k:{**b,**k}
PAR=dict(modo='manos',agarre='apoya',AG=.27,nud=1.3,palma=((1,0,.06),(0,-1,0)),eje=(0,0,1),polo=(.35,.0,-1.),codo=174.,hs=(0,1,.04))   # barras paralelas: palma abajo, dedos por fuera
PIE=dict(modo='suelto',ancla='foot',agarre='suelta',br=(.10,-1,.12),codo=165.,polo=(.4,0,-1.),palmaS=(-1,0,0))
CUEL=dict(modo='manos',agarre='cuelga',codo=172.,hs=(0,-1,-.06),polo=(1.,-.1,.55),G=-3.,hipL=4.,hipR=4.,rodL=8.,rodR=8.,tobL=40.,tobR=40.,punL=12,punR=12,esp=-2.,cue=-4.)
P={}
P['escapular']=dict(p=[(0,U(CUEL,dep=-.9)),(1,U(CUEL,hs=(0,-1,-.16),G=-9.,cue=-8.,esp=-8.,dep=2.0))],cam=(150,1.9,-1.0),aparato='barra',f=(.3,.7))
P['fondoSolo']=dict(p=[(0,U(PAR,G=7.,hipL=8.,hipR=8.,rodL=28.,rodR=28.,tobL=30.,tobR=30.,dep=1.)),(1,U(PAR,hs=(0,.72,.30),codo=84.,polo=(.45,.25,-1.),G=26.,hipL=14.,hipR=14.,rodL=62.,rodR=62.,tobL=30.,tobR=30.,cue=-18.,dep=.2))],cam=(62,2.0,-.30),aparato='paralelas',f=(.6,.9))
LAG=dict(modo='pies',ancla='toe3-1',lugar=(0,.03,0),agarre='plana',G=73.,H=(.27,0,1.36),palma=((-.10,0,1),(0,-1,0)),polo=(.75,.1,-1.),tobL=-6.,tobR=-6.,punL=-52.,punR=-52.,cue=-10.,rodL=2.,rodR=2.)
P['lagartija']=dict(p=[(0,LAG),(1,U(LAG,G=86.5,tobL=2.,tobR=2.,punL=-60.,punR=-60.,cue=-14.,ade=-10.))],cam=(68,2.1,.45),aparato='piso',f=(.5,.9))
SEN=dict(PIE,br=(.12,-.25,1.),codo=168.,palmaS=(0,-1,0),abL=3.,abR=3.,roL=10.,roR=10.)
P['sentadilla']=dict(p=[(0,SEN),(1,U(SEN,br=(.12,.35,1.),G=32.,esp=2.,cue=-22.,hipL=122.,hipR=122.,abL=20.,abR=20.,roL=16.,roR=16.,rodL=126.,rodR=126.,tobL=-31.,tobR=-31.))],cam=(55,2.1,.85),aparato='piso',f=(.3,.6))
P['lagartija']=dict(p=[(0,U(LAG,G=71.3,H=(.27,0,1.40))),(1,U(LAG,G=86.5,H=(.27,0,1.40),tobL=2.,tobR=2.,punL=-60.,punR=-60.,cue=-14.,ade=-10.))],cam=(68,2.1,.45),aparato='piso',f=(.5,.9))
# las tres dominadas salen del ciclo que ya usa la portada
P['dominadaSola']=dict(viejo=1,cam=(28,2.0,-.95),aparato='barra',f=(.3,1.))
P['dominada']=dict(viejo=1,cam=(146,2.0,-.95),aparato='barra',lastre=1,f=(.3,1.))
P['dominadaLenta']=dict(viejo=1,cam=(88,2.0,-.95),aparato='barra',f=(.3,1.))
RE=dict(modo='pies',ancla='foot',lugar=(0,.085,0),agarre='cuelga',G=-66.,H=(.21,1.10,-.70),al=86.,polo=(.35,-1.,-.4),tobL=26.,tobR=26.,cue=6.,esp=0.)
P['remo']=dict(p=[(0,U(RE)),(1,U(RE,G=-55.,al=76.,ade=14.,tobL=22.,tobR=22.,cue=2.))],cam=(60,2.1,.8),aparato='anillas',f=(.4,1.))
P['fondo']=dict(P['fondoSolo'],cam=(118,2.0,-.30),lastre=1)
PI=dict(modo='pies',ancla='toe3-1',lugar=(0,.03,0),agarre='plana',G=128.,hipL=92.,hipR=92.,H=(.27,0,1.31),palma=((-.10,0,1),(0,-1,0)),polo=(.8,.2,-.7),tobL=-14.,tobR=-14.,punL=-42.,punR=-42.,cue=10.)
P['pike']=dict(p=[(0,PI),(1,U(PI,G=137.,hipL=90.,hipR=90.,cue=-4.))],cam=(66,2.1,.5),aparato='piso',f=(.5,.9))
P['pistol']=dict(p=[(0,U(SEN,ancla='foot.L',abL=-3.,roL=6.,hipR=28.,rodR=6.,abR=2.,tobR=10.)),(1,U(SEN,ancla='foot.L',br=(.12,.45,1.),G=38.,esp=10.,cue=-26.,hipL=132.,abL=2.,roL=6.,rodL=132.,tobL=-34.,hipR=118.,rodR=4.,abR=2.,tobR=10.))],cam=(60,2.1,.85),aparato='piso',f=(.3,.6))
ZA=dict(PIE,cierra=2.1,ancla='foot.L',br=(.16,-1,.05),codo=168.,palmaS=(-1,0,0),abL=4.,abR=4.)
P['zancada']=dict(p=[(0,U(ZA,G=6.,hipL=14.,rodL=10.,tobL=-2.,hipR=-14.,rodR=52.,tobR=56.)),(1,U(ZA,G=16.,cue=-10.,hipL=100.,rodL=100.,tobL=-16.,hipR=2.,rodR=100.,tobR=56.))],pie=('R',(.38,-.80)),cam=(62,2.1,.85),aparato='caja',mancuernas=1,f=(.3,.6))
NO=dict(PIE,ancla='lowerleg01',lugar=(0,.075,0),br=(.12,-.45,.75),codo=62.,polo=(.8,-.8,-.2),palmaS=(-.5,.5,-.8),tobL=42.,tobR=42.)
P['femoral']=dict(p=[(0,U(NO,rodL=90.,rodR=90.)),(1,U(NO,G=58.,rodL=32.,rodR=32.,br=(.14,.10,1.),codo=95.,cue=-14.,palmaS=(0,-.3,1.)))],cam=(66,2.1,.55),aparato='nordico',f=(.3,.7))
HO=dict(PIE,ancla='root',lugar=(0,.035,0),G=-90.,br=(.12,1.,.05),codo=172.,polo=(1.,0,-.4),palmaS=(-.6,0,.8),tobL=46.,tobR=46.,punL=12.,punR=12.)
P['hollow']=dict(p=[(0,U(HO,hipL=2.,hipR=2.)),(1,U(HO,G=-82.,esp=27.,cue=14.,hipL=18.,hipR=18.,lugar=(0,.05,0)))],cam=(74,2.2,.32),aparato='tapete',f=(.3,.7))
P['piernas']=dict(p=[(0,U(CUEL,hipL=6.,hipR=6.,rodL=4.,rodR=4.)),(1,U(CUEL,hs=(0,-.90,-.42),G=-52.,esp=38.,cue=20.,hipL=128.,hipR=128.,rodL=6.,rodR=6.,dep=1.4))],cam=(66,2.0,-.85),aparato='barra',f=(.3,.8))
FR=dict(modo='manos',agarre='cuelga',G=-86.,hs=(0,-.86,-.44),al=31.,codo=174.,polo=(1.,-.05,.4),cue=18.,esp=0.,tobL=46.,tobR=46.,punL=14.,punR=14.,dep=1.)
P['frontAhora']=dict(p=[(0,U(FR,G=-78.,esp=16.,hipL=112.,hipR=112.,rodL=124.,rodR=124.)),(1,FR)],cam=(70,2.1,-.7),aparato='barra',f=(.8,1.))
PL=dict(PAR,nud=1.3,G=87.,hs=(0,.84,.54),codo=175.,AG=.24,cue=-24.,esp=4.,ade=-8.,dep=1.,tobL=46.,tobR=46.,punL=14.,punR=14.)
P['plancha']=dict(p=[(0,U(PL,G=78.,hs=(0,.92,.40),esp=22.,hipL=122.,hipR=122.,rodL=126.,rodR=126.)),(1,PL)],cam=(72,2.1,.35),aparato='paralelitas',f=(.8,1.))
MA=dict(modo='manos',agarre='plana',G=179.,hs=(0,1.,.02),AG=.25,codo=175.,palma=((-.10,0,1),(0,-1,0)),polo=(.6,0,-.8),cue=-26.,tobL=48.,tobR=48.,punL=14.,punR=14.,dep=-1.)
P['manos']=dict(p=[(0,U(MA,G=150.,hs=(0,.96,.26),esp=20.,hipL=116.,hipR=116.,rodL=120.,rodR=120.)),(1,MA)],cam=(68,2.0,.95),aparato='piso',f=(.7,.9))
P['muscle']=dict(p=[(0,U(CUEL,hs=(0,-1,-.10))),(.36,U(CUEL,hs=(0,-.55,-.80),codo=58.,G=-24.,esp=-10.,hipL=16.,hipR=16.,polo=(.9,-.8,.35),al=52.,nud=.6,dep=1.2)),(.56,U(CUEL,hs=(0,.35,-.62),codo=40.,G=22.,hipL=24.,hipR=24.,polo=(.55,-.1,-.8),al=84.,nud=1.2,cue=-6.)),(.70,U(CUEL,hs=(0,.80,.36),codo=66.,G=34.,hipL=20.,hipR=20.,polo=(.45,.3,-1.),al=100.,nud=1.4,cue=-16.)),(1,U(CUEL,hs=(0,1.,.08),codo=173.,G=8.,hipL=2.,hipR=2.,polo=(.5,0,-.9),al=100.,nud=1.4,cue=-4.,dep=1.))],cam=(58,2.8,-.55),aparato='barra',f=(.5,1.))

for k in ('frontAhora','piernas','dominadaLenta'): P[k]['un_poste']=1
