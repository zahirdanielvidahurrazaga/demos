"""Postura nueva lista para foto: cuerpo fino, short y pelo. python prepara.py front|arriba|manos"""
import sys; nom=sys.argv[1]; sys.path.insert(0,'/home/claude/persona/sitio'); sys.path.insert(0,'/home/claude/persona/foto')
from comun import *; from posturas import coloca2,POSTURAS; from ciclo import NF,S as SW,U
import scipy.spatial as ss
Q=POSTURAS[nom]; f=Q.get('f',.85); D_=np.load(FO+'D1.npy'); D2=np.load(FO+'D2.npy')
v=c.v+ESP['bi']*.45*f+ESP['de']*.25*f+ESP['torso']*(.10 if nom!='front' else -.05)
R,P,e=coloca2(c,0.,Q=Q); p=mush(piel(c,R,P,v)); a=aprieta(p); p=p+a[:,None]*(alisa(A0,p,14)-p)
w=S1@p; n=normales(w,F1); w=w+n*(D1*mx(1.05,1.5,f)*0+D_*mx(1.05,1.5,f)*(1-np.clip(S1@a,0,1)*.9))[:,None]; w2=S2@w; n2=normales(w2,F2); w2=w2+n2*D2[:,None]
# el short: de la tela ya simulada (colgado) se lleva a la postura nueva con los huesos de cadera y piernas
o=np.load('ropa_out.npz'); VR=o['V'].astype(float)[-NF:]; RF=o['F']; PC=np.load('ciclo.npz')['P'].astype(float); k0=0; ro0=VR[k0]
R0,P0,_=coloca(c,U[k0],0.,SW[k0]*16)
us=np.unique(np.array(base()[1]['body'])); H=[i for i,n_h in enumerate(HUESOS) if any(q in n_h for q in ('root','spine05','spine04','pelvis','upperleg','lowerleg01'))]
kd=ss.cKDTree(PC[k0][us]); dd,ii=kd.query(ro0,k=10); g_=1/(dd+.006); g_/=g_.sum(1,keepdims=True); W=np.einsum('ij,ijk->ik',g_,c.W[us][ii]); 
E_=np.sort(np.stack([RF,np.roll(RF,-1,1)],2).reshape(-1,2),1); eu,cu_=np.unique(E_,axis=0,return_counts=True); bo=np.unique(eu[cu_==1]); Ar=vecinos(RF,len(ro0)); W=alisa(Ar,W,12,.6)
M=np.stack([R[n]@R0[n].T for n in HUESOS]); t=np.stack([P[n]-R[n]@R0[n].T@P0[n] for n in HUESOS]); ro=np.einsum('vij,vj->vi',np.einsum('vb,bij->vij',W,M),ro0)+W@t
y=ro0[:,1]; arr=bo[y[bo]>y.mean()]; dist=ss.cKDTree(ro0[arr]).query(ro0)[0]
br=np.clip(S2@(S1@c.W[:,[i for i,n_h in enumerate(HUESOS) if any(q in n_h for q in ('arm','wrist','finger','metacarpal'))]].sum(1)),0,1)>.3; kd=ss.cKDTree(np.where(br[:,None],99.,w2)); nw=normales(w2,F2); pe=np.clip(1-(dist-.034)/.045,0,1); pe=pe*pe*(3-2*pe)
for _ in range(6): dd,ii=kd.query(ro,k=6); nn=nw[ii].mean(1); nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-3); al=((ro-w2[ii].mean(1))*nn).sum(1); ro=ro-nn*((al-.0016)*pe)[:,None]+nn*(np.clip(.004-al,0,.03)*(1-pe)*(al>-.05))[:,None]
fijo=dict(np.load(FO+'an/fijo.npz')); sal='/home/claude/persona/sitio/'
np.savez(sal+f'p-{nom}.npz',V=w2.astype('f4'),ropa=ro.astype('f4'),dist=dist.astype('f4'),Rcab=R['head'],u=0.)
# pelo
s_=open(FO+'pelo.py').read().replace("d=np.load(FO+sys.argv[1]); sal=FO+sys.argv[2];","sal=SAL_; d=D__;").replace("RH,PH,_=coloca(c,float(d['u']),0.,0.)","RH=RH_")
gg=dict(globals()); gg.update(D__={**fijo,'V':w2,'Rcab':R['head'],'u':0.},SAL_=sal+f'h-{nom}.npz',RH_=R); exec(compile(s_,'pelo','exec'),gg)
print(nom,'listo')
