"""Ella: mismo esqueleto y mismas posturas, otro cuerpo (MakeHuman, CC0). python mujer.py 6 20 30"""
import sys; sys.path.insert(0,'/home/claude/persona'); sys.path.insert(0,'/home/claude/persona/foto'); sys.path.insert(0,'/home/claude/persona/sitio')
import cuerpo
L_=cuerpo.lados
cuerpo.ATLETA={'macrodetails/caucasian-female-young':.45,'macrodetails/asian-female-young':.25,'macrodetails/african-female-young':.30,
 'macrodetails/universal-female-young-maxmuscle-averageweight':.62,'macrodetails/universal-female-young-maxmuscle-minweight':.23,'macrodetails/universal-female-young-averagemuscle-averageweight':.15,
 'breast/female-young-maxmuscle-averageweight-mincup-maxfirmness':.5,'torso/torso-vshape-incr':.12,'torso/torso-muscle-dorsi-incr':.35,
 **L_('arms/*-upperarm-shoulder-muscle-incr',.35),**L_('arms/*-upperarm-muscle-incr',.25),**L_('arms/*-lowerarm-muscle-incr',.25)}
from comun import *; from pose import *; from dominada import *; from prendas import campos
import scipy.spatial as ss
print('alto',np.ptp(c.v[np.unique(np.array(base()[1]['body']))][:,1]))
NI=36; s5=lambda x:x*x*x*(x*(x*6-15)+10); D_=np.load(FO+'D1.npy'); D2=np.load(FO+'D2.npy'); sal='/home/claude/persona/sitio/'; rep=S2@(S1@c.v)
br=np.clip(S2@(S1@c.W[:,[i for i,n_h in enumerate(HUESOS) if any(q in n_h for q in ('upperarm','lowerarm','wrist','finger','metacarpal'))]].sum(1)),0,1)
J=dict(upperarm=c.j('upperarm01.L'),neck=c.j('neck01')[1],neckz=c.j('neck01')[2],spine05=c.j('spine05')[1],spine01=c.j('spine01')[1],foot=c.j('foot.L')[1]); print(J)
CM=campos(rep,J,br); mn=np.clip(S2@(S1@c.W[:,[ID[n] for n in HUESOS if any(q in n for q in ('wrist','finger','metacarpal'))]].sum(1)),0,1)
A2=vecinos(F2,len(rep)); src=open(FO+'pelo.py').read().replace("d=np.load(FO+sys.argv[1]); sal=FO+sys.argv[2];","sal=SAL_; d=D__;").replace("RH,PH,_=coloca(c,float(d['u']),0.,0.)","RH=RH_")
for i in map(int,sys.argv[1:]):
    u=float(.93*s5(i/(NI-1))); f=.5; w0,P,R,Pp,_=cuadro(u,0.,2.,f); w=S1@P; n=normales(w,F1); w=w+n*(D_*.34)[:,None]; w2=S2@w; n2=normales(w2,F2); w2=w2+n2*(D2*.35)[:,None]
    pr={}; import cv2; from scipy.ndimage import map_coordinates; mk_=np.maximum(cv2.imread(FO+'pelo_a.png',0),cv2.imread(FO+'pelo_b.png',0)).astype(float)/255; T_=mk_.shape[0]; qv=np.zeros(len(rep)); uvf=map_coordinates(mk_,[np.clip((1-UV2.reshape(-1,2)[:,1])*T_-.5,0,T_-1),np.clip(UV2.reshape(-1,2)[:,0]*T_-.5,0,T_-1)],order=1); np.maximum.at(qv,F2.ravel(),uvf); CM['gorro']=np.where(rep[:,1]>rep[:,1].max()-.24,alisa(A2,qv[:,None],3)[:,0]*.03-.013,-1.)
    for k in ('top','mallas','gorro'):
        q=CM[k]; fa=(q[F2]>-.012).any(1); m=np.zeros(len(w2)); m[np.unique(F2[fa])]=1; nn=normales(w2,F2); X=w2+nn*(.0030 if k!='gorro' else .0022)
        for _ in range(8): X=X+(.6*m)[:,None]*((A2@X)-X)
        al=((X-w2)*nn).sum(1); X=X+nn*np.clip(.0024-al,0,None)[:,None]; pr['P_'+k]=X.astype('f4'); pr['Q_'+k]=q.astype('f4'); pr['F_'+k]=F2[fa]
    d=dict(V=w2.astype('f4'),F=F2,UV=UV2,rep=rep.astype('f4'),mano=mn.astype('f4'),Rcab=R['head'],u=u)
    np.savez(sal+f'p-m{i}.npz',**d,**pr)
    # pelo recogido: corto y peinado hacia un chongo, con cola
    g=dict(globals()); g.update(D__={**d,'V':w2},SAL_=sal+f'h-m{i}.npz',RH_=R)
    s_=src; a=s_.index("def cabeza("); b=s_.index("def largo_hueso(")
    s_=s_[:a]+'''def cabeza(n=150000):
    m=muestra(mk,uvc); m=np.where(m>.10,m,0); cen=rep[F].mean(1); m*=(cen[:,1]>rep[:,1].max()-.30)
    pr,nn,pv,nnv,uv=siembra(m**.5,n); top=rep[:,1].max(); zmin=rep[cab_[:,0]>.5][:,2].min(); at=np.array([0,top-.078,zmin-.004]); usn=np.where((cab_[:,0]>.5)&(rep[:,1]>top-.24))[0]; kq=__import__('scipy.spatial',fromlist=['x']).cKDTree(rep[usn])
    K=7; s=np.linspace(0,1,K); L=np.minimum(.075*rg.uniform(.6,1.15,n),np.linalg.norm(at-pr,axis=1)*1.02); alt=.0032+.0052*rg.random(n)**1.6; gr=ruido(pr,55.,3)*.10+rg.normal(0,.035,(n,3)); x=pr.copy(); pts=np.zeros((n,K,3))
    for i in range(1,K):
        t=at-x; un=lambda v:v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-6); t=un(t)+gr; x=x+un(t)*(L/(K-1))[:,None]; dd,ii=kq.query(x,k=3); q0=rep[usn][ii].mean(1); nq=un(np.nan_to_num(nr[usn][ii]).mean(1)); h=((x-q0)*nq).sum(1); x=x+nq*(alt*min(1,i/1.6)-h)[:,None]; pts[:,i]=x-pr
    ok=np.isfinite(pts).all((1,2)); print('rizos malos',(~ok).sum()); pts[~ok]=0; pts[:,0]=-nn*.0006; P=pv[:,None]+pts@Rc.T; ra=np.stack([np.full(n,.000085)*(1-.35*y_**2) for y_ in s],1)
    # cola de caballo: sale del amarre y cae
    kd=__import__('scipy.spatial',fromlist=['x']).cKDTree(rep); ii=kd.query(at)[1]; o=V[ii]; nw_=nv[ii]; M=9000; u_=rg.normal(size=(M,3)); u_=u_/np.linalg.norm(u_,axis=1,keepdims=True)*(rg.random(M)**.5)[:,None]*.013; Lc=.25*rg.uniform(.72,1.05,M); q=[]
    for x in s: q.append(o+u_*(1+1.3*np.sin(np.pi*min(x*.85+.05,1)))[...,None]*(1-.55*x**3)+nw_*(.055*np.sin(np.pi*min(1,.5*x+.12)))+np.array([0,-1.,0])*(Lc*(x**1.35))[:,None])
    Q=np.stack(q,1); P=np.concatenate([P,Q]); ra=np.concatenate([ra,np.stack([np.full(M,.00010)*(1-.6*x**3) for x in s],1)]); return P,ra
'''+s_[b:]
    g['cab_']=np.stack([S2@(S1@c.W[:,ID['head']])]*2,1); exec(compile(s_,'pelo','exec'),g); print('m',i,round(u,2),flush=True)
