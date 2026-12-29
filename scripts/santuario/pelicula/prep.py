"""Cuadro k del ciclo listo para foto: cuerpo fino, short, y marco de la cabeza y brazos."""
from comun import *; from ciclo import U,vel,NF,S as SW
k=int(sys.argv[1]); sal=FO+sys.argv[2]
P=np.load('ciclo.npz')['P'][k].astype(float); f=float(np.clip(.25+.75*np.sin(np.pi*np.clip(U[k],0,1)*.5)*(1 if vel[k]>-.05 else .82),0,1))
w=S1@P; n=normales(w,F1); D_=np.load(FO+'D1.npy') if os.path.exists(FO+'D1.npy') else D1
w=w+n*(D_*mx(1.05,1.5,f))[:,None]; w2=S2@w; n2=normales(w2,F2); w2=w2+n2*np.load(FO+'D2.npy')[:,None]
R,Pp,_=coloca(c,U[k],0.,SW[k]*16)
o=np.load('ropa_out.npz'); V=o['V'].astype(float); RF=o['F']; ro=V[-NF:][k]
rep=S2@(S1@c.v)
# la pretina va pegada a la piel
import scipy.spatial as ss
E_=np.sort(np.stack([RF,np.roll(RF,-1,1)],2).reshape(-1,2),1); eu,cu_=np.unique(E_,axis=0,return_counts=True); bo=np.unique(eu[cu_==1]); y=ro[:,1]; arr=bo[y[bo]>y.mean()]; dist=ss.cKDTree(ro[arr]).query(ro)[0]
kd=ss.cKDTree(w2); nw=normales(w2,F2); pe=np.clip(1-(dist-.034)/.045,0,1); pe=pe*pe*(3-2*pe)
for _ in range(5): dd,ii=kd.query(ro,k=6); nn=nw[ii].mean(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True); al=((ro-w2[ii].mean(1))*nn).sum(1)-.0016; ro=ro-nn*(al*pe)[:,None]
np.savez(sal+'.pret',d=dist)
mn=np.clip(S2@(S1@c.W[:,[ID[n] for n in HUESOS if any(q in n for q in ('wrist','finger','metacarpal'))]].sum(1)),0,1)
np.savez(sal,mano=mn,V=w2,F=F2,UV=UV2,rep=rep,ropa=ro,RF=RF,Rcab=R['head'],Pcab=Pp['head'],Jcab=c.j('head'),u=U[k],f=f,base=P,C=C)
print('u',U[k],'f',f)
