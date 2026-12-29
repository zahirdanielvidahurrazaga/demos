"""Un cuadro del cuerpo fino en la postura u: piel, corrección de pliegues, músculo tenso."""
from pose import *; from malla import *; import functools
C=np.array(base()[1]['body']); us0=np.unique(C)
c=Cuerpo(); S1,F1=subdivide(C,N); d=np.load('fino.npz'); D1=d['D']; A0=vecinos(C,N)
# qué tanto se corrige cada zona (nada en cara y dedos)
M=np.zeros(N); cab=ID['head']
for n in HUESOS:
    if any(k in n for k in ('shoulder','clavicle','upperarm','lowerarm','spine','upperleg','lowerleg','pelvis','root','neck','breast')): M+=c.W[:,ID[n]]
M=np.clip(M,0,1)**2
def marcos(v,F):
    n=normales(v,F); t=v[F[:,1]]-v[F[:,0]]; T=np.zeros_like(v)
    for i in range(4): np.add.at(T,F[:,i],v[F[:,(i+1)%4]]-v[F[:,i]] if i in(0,) else 0*t)
    T=T-(T*n).sum(1,keepdims=True)*n; q=np.linalg.norm(T,axis=1,keepdims=True); T=np.where(q>1e-9,T/np.maximum(q,1e-9),0); return np.stack([T,np.cross(n,T),n],2)
IT=26
sv=alisa(A0,c.v,IT,.6,M); MR=marcos(sv,C); DL=np.einsum('vji,vj->vi',MR,c.v-sv)
def mush(p):
    s=alisa(A0,p,IT,.6,M); return s+np.einsum('vij,vj->vi',marcos(s,C),DL)
Ea=np.unique(np.sort(np.concatenate([np.stack([C[:,i],C[:,(i+1)%4]],1) for i in range(4)]),1),axis=0); Lr=np.linalg.norm(c.v[Ea[:,0]]-c.v[Ea[:,1]],axis=1)
Zo=np.zeros(N)
for n in HUESOS:
    if any(k in n for k in ('shoulder','clavicle','upperarm','lowerarm01')): Zo+=c.W[:,ID[n]]
Zo=np.clip(Zo*1.4,0,1)
def aprieta(p):
    """0 donde la piel está normal, 1 donde quedó arrugada de más (axila, hombro, codo)"""
    r=np.linalg.norm(p[Ea[:,0]]-p[Ea[:,1]],axis=1)/Lr; m=np.full(N,9.); np.minimum.at(m,Ea[:,0],r); np.minimum.at(m,Ea[:,1],r); s=np.clip((.78-m)/.34,0,1)*Zo
    for _ in range(3): s=np.maximum(s,A0@s*1.25)
    return alisa(A0,np.clip(s,0,1)[:,None],3)[:,0]
ESP=dict(torso=blanco('torso/torso-muscle-dorsi-incr')*.1, bi=(blanco('arms/l-upperarm-muscle-incr')+blanco('arms/r-upperarm-muscle-incr'))*.1, de=(blanco('arms/l-upperarm-shoulder-muscle-incr')+blanco('arms/r-upperarm-shoulder-muscle-incr'))*.1)
_a=np.zeros(N)
for _u in (0,.15,.6,1.): _a=np.maximum(_a,aprieta(mush(piel(c,*coloca(c,_u)[:2]))))
D1=D1*(1-np.clip(S1@_a,0,1)*.9)
def cuadro(u,vel=0.,sway=0.,fuerza=None):
    f=np.sin(np.pi*min(u,1)*.5) if fuerza is None else fuerza
    v=c.v+ESP['torso']*(.35*(1-u)-.1*u)+ESP['bi']*.45*f+ESP['de']*.25*f
    R,P,e=coloca(c,u,vel,sway); p=mush(piel(c,R,P,v)); a=aprieta(p); p=p+a[:,None]*(alisa(A0,p,14)-p); w=S1@p; n=normales(w,F1); return w+n*(D1*mx(1.05,1.5,f))[:,None],p,R,P,e
