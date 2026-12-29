"""Pelo de la cabeza (corto, degradado) y vello de brazos, piernas y espalda. Se siembra en reposo y se peina en la postura."""
from comun import *; import cv2
from scipy.ndimage import map_coordinates
d=np.load(FO+sys.argv[1]); sal=FO+sys.argv[2]; rg=np.random.default_rng(7)
rep=d['rep']; F=d['F']; UV=d['UV']; V=d['V']; Rc=d['Rcab']; nr=normales(rep,F); nv=normales(V,F)
a=rep[F]; area=.5*np.linalg.norm(np.cross(a[:,2]-a[:,0],a[:,3]-a[:,1]),axis=1)
mk=np.maximum(cv2.imread(FO+'pelo_a.png',0),cv2.imread(FO+'pelo_b.png',0)).astype(float)/255; uvc=UV.mean(1); T=mk.shape[0]
muestra=lambda im,uv: map_coordinates(im,[np.clip((1-uv[:,1])*im.shape[0]-.5,0,im.shape[0]-1),np.clip(uv[:,0]*im.shape[1]-.5,0,im.shape[1]-1)],order=1)
cab=c.W[:,ID['head']]; 
def siembra(peso,n):
    p=area*peso; q=rg.choice(len(F),n,p=p/p.sum()); u=rg.random((n,2)); W=np.stack([(1-u[:,0])*(1-u[:,1]),u[:,0]*(1-u[:,1]),u[:,0]*u[:,1],(1-u[:,0])*u[:,1]],1); g=lambda X:np.einsum('ij,ijk->ik',W,X[F[q]]); return g(rep),n_(g(nr)),g(V),n_(g(nv)),np.einsum('ij,ijk->ik',W,UV[q])
def ruido(p,e,s):
    # ruido suave barato: suma de senos con fases al azar
    r=np.random.default_rng(s); o=np.zeros((len(p),3))
    for _ in range(10): k=r.normal(size=(3,3))*e; f=r.random(3)*6.28; o+=np.sin(p@k.T+f)
    return o/np.sqrt(5)
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def cabeza(n=140000):
    m=muestra(mk,uvc); m=np.where(m>.12,m,0); cen=rep[F].mean(1); m*=(cen[:,1]>.70)
    pr,nn,pv,nnv,uv=siembra(m**.7,n); top=pr[:,1].max(); y=top-pr[:,1]; z=pr[:,2]
    corona=np.array([.010,top-.030,pr[:,2].min()+.040])
    t=pr-corona; t=t-(t*nn).sum(1,keepdims=True)*nn; t=n_(t); 
    ab=np.array([0,-1.,.25]); ab=ab-(nn@ab)[:,None]*nn; t=n_(t+ab*(.9*sm(y,.03,.10))[:,None])
    L=.0014+.0052*sm(-y,-.128,-.078)+.0125*sm(-y,-.082,-.030); L*=.55+.45*sm(m_:=muestra(mk,uv),.1,.8); L*=rg.uniform(.72,1.12,n)
    largo=sm(L,.004,.018); fi=np.radians(50+24*largo+rg.normal(0,7,n)); gr=ruido(pr,130.,3); gr-= (gr*nn).sum(1,keepdims=True)*nn; j=rg.normal(0,.16,(n,3))
    d0=n_(nn*np.cos(fi)[:,None]+t*np.sin(fi)[:,None]+gr*(.08+.26*largo)[:,None]+j)
    d1=n_(t+gr*(.35*largo)[:,None]+nn*.16+j*.6+np.array([0,-.10,0]))
    K=7; s=np.linspace(0,1,K); pts=np.zeros((n,K,3)); cur=np.zeros((n,3))-nn*.0006
    for i in range(1,K): w=(s[i]-.5/(K-1))**1.0*(.25+.65*largo); dr=n_(d0*(1-w)[:,None]+d1*w[:,None]); cur=cur+dr*(L/(K-1))[:,None]; pts[:,i]=cur
    pts[:,0]=-nn*.0006; P=pv[:,None]+pts@Rc.T
    ra=np.stack([np.full(n,0.000060)*rg.uniform(.8,1.2,n)*(1-.55*x**2) for x in s],1); return P,ra
def largo_hueso(nombres):
    return np.clip(S2@(S1@c.W[:,[ID[n] for n in HUESOS if any(k in n for k in nombres)]].sum(1)),0,1)
def vello(peso,n,L,r,eje,fi=68,cur=.25,K=5,sd=.35):
    pr,nn,pv,nnv,uv=siembra(peso,n); t=eje(pr); 
    # dirección: tangente en la postura a partir del eje ya puesto
    t=t-(t*nnv).sum(1,keepdims=True)*nnv; t=n_(t+rg.normal(0,sd,(n,3))); t=n_(t-(t*nnv).sum(1,keepdims=True)*nnv); f=np.radians(fi+rg.normal(0,8,n))[:,None]; l=(L*rg.uniform(.5,1.2,n))[:,None]
    s=np.linspace(0,1,K); d0=nnv*np.cos(f)+t*np.sin(f); P=np.stack([pv+l*(d0*x+(t-d0)*cur*x*x) for x in s],1); return P,np.stack([np.full(n,r)*(1-.7*x) for x in s],1)
R={}; k=d
from ciclo import U
RH,PH,_=coloca(c,float(d['u']),0.,0.)
def dire(h): return n_(RH[h]@(c.T[ID[h]]-c.J[ID[h]]))
sale={}
P,ra=cabeza(); sale['pelo']=(P,ra)
fa=[];
for sd_ in 'LR':
    pe=largo_hueso(['lowerarm01.'+sd_,'lowerarm02.'+sd_])[F].mean(1); cen=rep[F].mean(1); wr=c.j('wrist.'+sd_); pe=pe*(pe>.4)
    fa.append(vello(pe,2600,.0095,.000024,lambda p,q=sd_:np.repeat(dire('lowerarm02.'+q)[None],len(p),0)))
    pl=largo_hueso(['lowerleg01.'+sd_,'lowerleg02.'+sd_])[F].mean(1); fa.append(vello(pl*(pl>.4),4200,.0125,.000028,lambda p,q=sd_:np.repeat(dire('lowerleg02.'+q)[None],len(p),0),fi=60))
sale['vello']=(np.concatenate([x[0] for x in fa]),np.concatenate([x[1] for x in fa]))
tr=largo_hueso(['spine','clavicle','shoulder','upperarm','neck','lowerarm'])[F].mean(1); m=muestra(mk,uvc); sale['pelusa']=vello(tr*(tr>.3)*(m<.1),60000,.0024,.000010,lambda p:np.repeat(np.array([[0,-1.,0]]),len(p),0),fi=58,K=4)
np.savez(sal,**{k_+x:v[i].astype('f4') for k_,v in sale.items() for i,x in ((0,'_p'),(1,'_r'))}); print({k_:v[0].shape for k_,v in sale.items()})
