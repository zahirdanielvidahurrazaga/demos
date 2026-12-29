"""La dominada: de u=0 (colgado) a u=1 (barbilla arriba). La barra corre en x, en y=0, z=0; él mira hacia +z."""
import numpy as np, scipy.sparse as sp
from cuerpo import *
n_=lambda a: a/np.linalg.norm(a,axis=-1,keepdims=True)
def rot(e,g):
    e=n_(np.asarray(e,float)); a=np.radians(g); K=np.array([[0,-e[2],e[1]],[e[2],0,-e[0]],[-e[1],e[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def ejeang(R):
    a=np.arccos(np.clip((np.trace(R)-1)/2,-1,1))
    if a<1e-6: return np.array([1.,0,0]),0.
    w=np.array([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]])
    if np.linalg.norm(w)<1e-6: M=(R+np.eye(3))/2; return n_(M[np.argmax(np.diag(M))]),np.degrees(a)
    return n_(w),np.degrees(a)
def parte(R,k): e,a=ejeang(R); return rot(e,a*k)
def gira(a,b):
    a,b=n_(a),n_(b); c=np.cross(a,b); s=np.linalg.norm(c); return np.eye(3) if s<1e-8 else rot(c,np.degrees(np.arctan2(s,a@b)))
def giro_en(R,e):   # cuánto gira R alrededor de e, en grados
    p=n_(np.cross(e,[.3,.5,.8])); q=R@p; b=gira(R@e,e)@q; return np.degrees(np.arctan2(np.cross(p,b)@e,p@b))
marco=lambda d,h: np.stack([d,h,np.cross(d,h)],1)
mx=lambda a,b,t:a+(b-a)*t
RAD=.045          # radio de la barra
AG=.30            # medio ancho del agarre
CARNE=.012
TH1=35.
class Cuerpo:
    def __init__(s,extra=None):
        s.v=forma(extra); s.J,s.T=cabezas(s.v); s.W=pesos(); s.j=lambda n:s.J[ID[n]]
        s.hijos={n:[m for m in HUESOS if PADRE[m]==n] for n in HUESOS}
    def baja(s,n):
        r=[n]
        for h in s.hijos[n]: r+=s.baja(h)
        return r
def coloca(c,u,vel=0.,sway=0.):
    """u: altura 0..1; vel: velocidad (retraso de piernas); devuelve R[hueso], P[hueso]"""
    R={};P={};j=c.j
    lean=mx(4,17,u)+2*np.sin(np.pi*u); pel=mx(6,2,u)
    ex=np.array([1.,0,0])
    # tronco: raíz provisional en el origen; al final se traslada para que el hombro quede en su sitio
    Rr=rot(ex,-(lean*.55)); R['root']=Rr
    curva={'spine05':-(lean*.62),'spine04':-(lean*.72),'spine03':-(lean*.85),'spine02':-(lean*1.0),'spine01':-(lean*1.12)}
    for n,g in curva.items(): R[n]=rot(ex,g)
    mira=mx(-16,-13,u)-4*np.sin(np.pi*u)
    for n,k in (('neck01',.25),('neck02',.5),('neck03',.75),('head',1.)): R[n]=rot(ex,mx(-(lean*1.12),mira,k))
    # piernas juntas, punta estirada
    hip=mx(3,9,u)+vel*5+sway
    for L,sg in (('L',1),('R',-1)):
        R['pelvis.'+L]=Rr
        junta=rot([0,0,1],-sg*mx(9.3,9.0,u)); R['upperleg01.'+L]=parte(rot(ex,-hip)@junta,.75); R['upperleg02.'+L]=rot([0,1,0],sg*6)@rot(ex,-hip)@junta
        rod=mx(7,13,u)+vel*4
        R['lowerleg01.'+L]=rot(ex,rod)@R['upperleg02.'+L]; R['lowerleg02.'+L]=R['lowerleg01.'+L]
        R['foot.'+L]=rot(ex,46)@R['lowerleg02.'+L]
        for n in c.baja('foot.'+L)[1:]: R[n]=rot(ex,14)@R['foot.'+L]
    # posiciones por cadena
    def sube(n):
        if n in P: return P[n]
        p=PADRE[n]
        if p is None: P[n]=j(n).copy(); return P[n]
        if p not in R: arma(p)
        P[n]=sube(p)+R[p]@(j(n)-j(p)); return P[n]
    def arma(n):
        if n not in R: 
            p=PADRE[n]; arma(p); R[n]=R[p]
    Rt=R['spine01']
    # dónde va el hombro (articulación) respecto a la barra
    hs=np.array([0,mx(-.615,-.120,u),mx(-.075,-.200,u)-.018*np.sin(np.pi*u)])
    est={}
    for it in range(9):
        if it: hs=hs+np.array([0,(est['L']['dy']+est['R']['dy'])/2,0])
        for L,sg in (('L',1),('R',-1)):
            f=lambda n:n+'.'+L
            if it==0: est[L]=dict(u=Rt@n_(j(f('lowerarm01'))-j(f('upperarm01'))))
            u0=n_(j(f('lowerarm01'))-j(f('upperarm01'))); f0=n_(j(f('wrist'))-j(f('lowerarm01')))
            sw=gira(Rt@u0,est[L]['u']); e,a=ejeang(sw)
            dep=mx(0,1,u)
            R[f('clavicle')]=rot(e,a*.24)@rot([0,0,1],-sg*7*dep)@rot([0,1,0],sg*8*dep)@Rt
            R[f('shoulder01')]=rot(e,a*.50)@rot([0,0,1],-sg*4*dep)@rot([0,1,0],sg*5*dep)@Rt
        P.clear(); 
        med=(sube('upperarm01.L')+sube('upperarm01.R'))/2
        d=hs-med; P.clear(); P['root']=j('root')+d
        for L,sg in (('L',1),('R',-1)):
            f=lambda n:n+'.'+L
            u0=n_(j(f('lowerarm01'))-j(f('upperarm01'))); f0=n_(j(f('wrist'))-j(f('lowerarm01')))
            S=sube(f('upperarm01')); la=np.linalg.norm(j(f('lowerarm01'))-j(f('upperarm01'))); lb=np.linalg.norm(j(f('wrist'))-j(f('lowerarm01')))
            # mano: el dorso hacia atrás, nudillos sobre la barra
            al=np.radians(39.); ab=sg*np.radians(-2.)
            dm=n_(np.array([np.sin(ab),np.cos(al)*np.cos(ab),np.sin(al)*np.cos(ab)])); pal=n_(np.array([0,-np.sin(al),np.cos(al)])); pal=n_(pal-(pal@dm)*dm)
            k0=(j(f('finger2-1'))+j(f('finger3-1'))+j(f('finger4-1'))+j(f('finger5-1')))/4
            d0=n_(k0-j(f('wrist'))); tr=j(f('finger5-1'))-j(f('finger2-1')); p0=n_(np.cross(d0,tr)*sg*-1); p0=n_(p0-(p0@d0)*d0)
            # la barra pasa por la base de los dedos
            ap=RAD+CARNE; barra=np.array([sg*AG,0,0]); nud=barra-pal*ap*1.0+dm*ap*.42
            Rh=marco(dm,pal)@marco(d0,p0).T
            Wp=nud-Rh@(k0-j(f('wrist'))); 
            D=Wp-S; th=np.radians(mx(171,TH1,u)); dist=np.sqrt(la*la+lb*lb-2*la*lb*np.cos(th)); est[L]['dy']=D[1]-np.sqrt(max(dist**2-D[0]**2-D[2]**2,1e-4)); est[L]['d']=(np.linalg.norm(D),dist); D=D-np.array([0,est[L]['dy'],0]); dd=n_(D)
            polo=n_(np.array([sg*mx(1.,.62,u),mx(-.1,-.35,u),mx(.55,.42,u)])); polo=n_(polo-(polo@dd)*dd)
            x=(la*la-lb*lb+dist*dist)/(2*dist); y=np.sqrt(max(la*la-x*x,0)); E=S+dd*x+polo*y; Wq=S+dd*dist
            uu=n_(E-S); ff=n_(Wq-E); h=n_(np.cross(uu,dd)) if y>1e-4 else n_(np.cross(-polo,dd)); h=n_(np.cross(polo,dd))*1.
            h0=n_(np.cross(u0,f0)); h=n_(np.cross(polo,dd))
            est[L].update(u=uu,Wq=Wq,falta=np.linalg.norm(Wp-Wq),hs=hs)
            RU=marco(uu,h)@marco(u0,h0).T; RF=marco(ff,h)@marco(f0,h0).T
            dy=est[L]['dy']
            # el giro del brazo se reparte entre los dos huesos
            rel=RU@R[f('shoulder01')].T; s1=gira(R[f('shoulder01')]@u0,uu)@R[f('shoulder01')]; tw=giro_en(RU@s1.T,uu)
            R[f('upperarm01')]=rot(uu,tw*.45)@s1; R[f('upperarm02')]=rot(uu,tw*.9)@s1
            tf=giro_en(Rh@(gira(RF@d0,Rh@d0)@RF).T,Rh@d0)
            est[L]['tw']=(tw,tf)
            R[f('lowerarm01')]=rot(ff,tf*.12)@RF; R[f('lowerarm02')]=rot(ff,tf*.62)@RF; R[f('wrist')]=Rh
            for m in range(1,5): R[f(f'metacarpal{m}')]=Rh
    # dedos alrededor de la barra
    for L,sg in (('L',1),('R',-1)):
        f=lambda n:n+'.'+L
        eje=np.array([1.,0,0])
        pm=pal_(c,R,f,sg); d3=n_(R[f('wrist')]@(c.T[ID[f('finger3-1')]]-j(f('finger3-1'))))
        for q in range(2,6):
            n1=f(f'finger{q}-1'); dq=n_(R[f('wrist')]@(c.T[ID[n1]]-j(n1))); 
            a3=d3-(d3@pm)*pm; aq=dq-(dq@pm)*pm; ju=parte(gira(aq,a3),{2:.80,3:0.,4:.85,5:.80}[q])
            r_=ju; ejem=n_(np.cross(d3,pm))
            for k in (1,2,3):
                n=f(f'finger{q}-{k}'); base_=sube(n); lar=c.T[ID[n]]-j(n); Rp=r_@R[f('wrist')]
                obj=RAD+CARNE*(1.0 if k==1 else .55 if k==2 else .40); g=0.
                angs=np.arange(-20,96,.5); dis=[]
                for ang in angs:
                    M=rot(ejem,ang)@Rp; dis.append(min(np.hypot(*(base_+M@lar*t)[1:]) for t in (.4,.75,1.)))
                dis=np.array(dis); im=int(np.argmin(dis)); baja_=np.where(dis[:im+1]>=obj)[0]; g=angs[baja_[-1]] if len(baja_) else angs[0]
                g=min(g,{1:80,2:85,3:55}[k])
                r_=rot(ejem,g)@r_; R[n]=rot(ejem,g)@Rp; P[n]=base_
        # pulgar: abraza por debajo
        dirs=[(-.50,.55,.42),(-.42,.05,.90),(-.16,.62,.78)]
        for k in (1,2,3):
            n=f(f'finger1-{k}'); l0=n_(c.T[ID[n]]-j(n)); obj=n_(np.array(dirs[k-1])*[sg,1,1]); Rp=R[f('wrist')] if k==1 else R[f(f'finger1-{k-1}')]
            R[n]=parte(gira(Rp@l0,obj),{1:.55,2:.9,3:.95}[k])@Rp
    for n in HUESOS:
        if n not in R: arma(n)
    P2={}
    def pos(n):
        if n in P2: return P2[n]
        p=PADRE[n]; P2[n]=P['root'] if p is None else pos(p)+R[p]@(j(n)-j(p)); return P2[n]
    for n in HUESOS: pos(n)
    return R,P2,est
def pal_(c,R,f,sg):
    j=c.j; k0=(j(f('finger2-1'))+j(f('finger3-1'))+j(f('finger4-1'))+j(f('finger5-1')))/4
    d0=n_(k0-j(f('wrist'))); tr=j(f('finger5-1'))-j(f('finger2-1')); p0=n_(np.cross(d0,tr)*sg*-1); return R[f('wrist')]@n_(p0-(p0@d0)*d0)
def piel(c,R,P,v=None):
    v=c.v if v is None else v
    A=np.stack([R[n] for n in HUESOS]); t=np.stack([P[n]-R[n]@c.j(n) for n in HUESOS])
    M=np.einsum('vb,bij->vij',c.W,A); T=c.W@t; return np.einsum('vij,vj->vi',M,v)+T
