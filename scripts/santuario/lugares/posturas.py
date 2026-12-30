"""Otras posturas en la misma barra: colgado, dominada, front lever, arriba de la barra y parada de manos.
Sale de pose.coloca: mismas manos y mismo cuerpo, cambia hacia dónde apunta el tronco y de qué lado de la barra queda el hombro."""
import sys; sys.path.insert(0,'/home/claude/persona'); sys.path.insert(0,'/home/claude/persona/foto')
import inspect, pose, numpy as np
from pose import *
src=inspect.getsource(pose.coloca)
def cambia(a,b,n=1):
    global src; assert src.count(a)>=1,a; src=src.replace(a,b)
cambia("def coloca(c,u,vel=0.,sway=0.):","def coloca2(c,u,vel=0.,sway=0.,Q=None):")
cambia("    # posiciones por cadena\n","""    for n,g in Q.get('dobla',{}).items(): R[n]=rot(ex,g)@R[n]
    if 'pierna' in Q:
        for L in 'LR':
            for n in c.baja('upperleg01.'+L):
                if n in R: R[n]=rot(ex,Q['pierna'])@R[n]
    G=rot(ex,Q['G']); R={n:G@m for n,m in R.items()}
    # posiciones por cadena\n""")
cambia("    hs=np.array([0,mx(-.615,-.120,u),mx(-.075,-.200,u)-.018*np.sin(np.pi*u)])\n","    hs=np.array(Q['hs'],float)\n")
# el hombro se acomoda a lo largo del brazo, no solo de arriba a abajo
cambia("if it: hs=hs+np.array([0,(est['L']['dy']+est['R']['dy'])/2,0])","if it: hs=hs+(est['L']['dv']+est['R']['dv'])/2")
cambia("al=np.radians(39.); ab=sg*np.radians(-2.)","al=np.radians(Q.get('al',39.)); ab=sg*np.radians(-2.)")
cambia("nud=barra-pal*ap*1.0+dm*ap*.42","nud=barra-pal*ap*1.0+dm*ap*Q.get('nud',.42)")
cambia("est[L]['dy']=D[1]-np.sqrt(max(dist**2-D[0]**2-D[2]**2,1e-4)); est[L]['d']=(np.linalg.norm(D),dist); D=D-np.array([0,est[L]['dy'],0]); dd=n_(D)",
 "eh=n_(np.array(Q['hs'],float)); Dx=D[0]; q_=np.sqrt(max(dist**2-Dx**2,1e-4)); pr=np.array([0,D[1],D[2]]); dv=pr-(-eh)*q_ if Q.get('fijo',1) else pr*0; est[L]['dy']=0.; est[L]['dv']=dv; est[L]['d']=(np.linalg.norm(D),dist); D=np.array([Dx,0,0])-eh*q_; dd=n_(D)")
cambia("th=np.radians(mx(171,TH1,u))","th=np.radians(Q.get('codo',171.))")
cambia("polo=n_(np.array([sg*mx(1.,.62,u),mx(-.1,-.35,u),mx(.55,.42,u)]))","polo=n_(np.array([sg*1.,0,0])+np.array(Q.get('polo',(0,-.1,.55))))")
cambia("dirs=[(-.50,.55,.42),(-.42,.05,.90),(-.16,.62,.78)]","dirs=Q.get('pulgar',[(-.50,.55,.42),(-.42,.05,.90),(-.16,.62,.78)])")
g=dict(vars(pose)); exec(compile(src,'coloca2','exec'),g); coloca2=g['coloca2']
PUL_ARR=[(-.72,-.20,-.10),(-.45,-.80,.10),(-.10,-.80,.55)]
POSTURAS={
 # G: giro del cuerpo; hs: dónde queda el hombro respecto a la barra (dirección); al: inclinación de la mano
 'front':dict(G=-86.,hs=(0,-.86,-.44),al=31.,codo=174.,dobla={'neck01':3,'neck02':6,'neck03':9,'head':14},polo=(0,-.05,.4)),
 'arriba':dict(G=7.,hs=(0,.985,.10),al=100.,nud=1.55,codo=174.,polo=(0,0,-.75),pulgar=PUL_ARR,pierna=-3.),
 'manos':dict(G=180.,hs=(0,1.,.015),al=100.,nud=1.55,codo=174.,polo=(0,0,-.6),pulgar=PUL_ARR,dobla={'neck01':-4,'neck02':-10,'neck03':-16,'head':-22}),
}
# las etapas del front lever: encogido y una pierna
import re as _re
_s=src; assert "    if 'pierna' in Q:" in _s
_s=_s.replace("    G=rot(ex,Q['G']); R=","""    for L,g in Q.get('cadera',{}).items():
        for n in c.baja('upperleg01.'+L):
            if n in R: R[n]=rot(ex,g)@R[n]
    for L,g in Q.get('rodilla',{}).items():
        for n in c.baja('lowerleg01.'+L):
            if n in R: R[n]=rot(ex,g)@R[n]
    G=rot(ex,Q['G']); R=""")
_g=dict(vars(pose)); exec(compile(_s,'coloca2','exec'),_g); coloca2=_g['coloca2']
_f=POSTURAS['front']
POSTURAS['encogido']={**_f,'cadera':{'L':-118.,'R':-118.},'rodilla':{'L':128.,'R':128.}}
POSTURAS['unapierna']={**_f,'cadera':{'R':-108.},'rodilla':{'R':118.}}
