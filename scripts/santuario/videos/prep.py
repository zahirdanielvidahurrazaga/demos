"""Prepara los cuadros de un ejercicio: cuerpo fino, short y dónde va la cabeza (el pelo la sigue). python prep.py <ejercicio> [cuadros]"""
import sys; nom=sys.argv[1]; NC=int(sys.argv[2]) if len(sys.argv)>2 else 20; sys.path.insert(0,'/home/claude/persona/videos'); sys.path.insert(0,'/home/claude/persona/foto')
from comun import *; from ciclo import NF,S as SW,U; from libre import coloca3,entre,pon_pie; from poses import P as EJ; import scipy.spatial as ss, os, time
E=EJ[nom]; DIR=f'/home/claude/persona/videos/c/{nom}/'; os.makedirs(DIR,exist_ok=True)
D_=np.load(FO+'D1.npy'); D2=np.load(FO+'D2.npy')
o=np.load('ropa_out.npz'); VR=o['V'].astype(float)[-NF:]; RF=o['F']; PC=np.load('ciclo.npz')['P'].astype(float); ro0=VR[0]; R0,P0,_=coloca(c,U[0],0.,SW[0]*16)
us=np.unique(np.array(base()[1]['body'])); kd=ss.cKDTree(PC[0][us]); dd,ii=kd.query(ro0,k=10); g_=1/(dd+.006); g_/=g_.sum(1,keepdims=True); W=np.einsum('ij,ijk->ik',g_,c.W[us][ii])
E_=np.sort(np.stack([RF,np.roll(RF,-1,1)],2).reshape(-1,2),1); eu,cu_=np.unique(E_,axis=0,return_counts=True); bo=np.unique(eu[cu_==1]); Ar=vecinos(RF,len(ro0)); W=alisa(Ar,W,12,.6)
y=ro0[:,1]; arr=bo[y[bo]>y.mean()]; dist=ss.cKDTree(ro0[arr]).query(ro0)[0]; pe=np.clip(1-(dist-.034)/.045,0,1); pe=pe*pe*(3-2*pe)
kc=np.clip(1-(dist-.030)/.095,0,1); kc=kc*kc*(3-2*kc); cad=np.zeros(W.shape[1]); cad[ID['root']]=1.; W=W*(1-kc[:,None])+cad[None]*kc[:,None]
br=np.clip(S2@(S1@c.W[:,[i for i,n_h in enumerate(HUESOS) if any(q in n_h for q in ('arm','wrist','finger','metacarpal'))]].sum(1)),0,1)>.3
def postura(t):
    if E.get('viejo'): return (*coloca(c,t,0.,0.)[:2],None)
    ps=E['p']; i=max(j for j,(u,_) in enumerate(ps) if u<=t+1e-9); i=min(i,len(ps)-2); a,b=ps[i],ps[i+1]; k=(t-a[0])/(b[0]-a[0]); q=entre(a[1],b[1],k)
    if E.get('pie'): q=pon_pie(c,q,*E['pie'])
    return (*coloca3(c,q)[:2],q)
f0,f1=E['f']; info=[]; mn=9
for n in range(NC):
    x=n/(NC-1); t=x*x*(3-2*x) if len(E.get('p',[0,0]))<=2 else x; f=f0+(f1-f0)*np.sin(np.pi*min(t,1)*.5) if len(E.get('p',[0,0]))<=2 else f1
    R,Pp,q=postura(t); v=c.v+ESP['bi']*.45*f+ESP['de']*.25*f+ESP['torso']*(.35*(1-t)-.1*t if E.get('viejo') else .08)
    p=mush(piel(c,R,Pp,v)); a=aprieta(p); p=p+a[:,None]*(alisa(A0,p,14)-p); w=S1@p; n_1=normales(w,F1); w=w+n_1*(D_*mx(1.05,1.5,f)*(1-np.clip(S1@a,0,1)*.9))[:,None]; w2=S2@w; n2=normales(w2,F2); w2=w2+n2*D2[:,None]
    M=np.stack([R[h]@R0[h].T for h in HUESOS]); T_=np.stack([Pp[h]-R[h]@R0[h].T@P0[h] for h in HUESOS]); ro=np.einsum('vij,vj->vi',np.einsum('vb,bij->vij',W,M),ro0)+W@T_
    fx=max(0,((q or {}).get('hipL',0)+(q or {}).get('hipR',0))/2-40)/80; ro=ro+(R['root']@np.array([0,1.,0]))[None]*(.030*min(fx,1.2)*kc)[:,None]
    k2=ss.cKDTree(np.where(br[:,None],99.,w2)); nw=normales(w2,F2)
    for _ in range(5): d2,i2=k2.query(ro,k=6); nn=nw[i2].mean(1); nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-3); al=((ro-w2[i2].mean(1))*nn).sum(1); ro=ro-nn*((al-.0016)*pe)[:,None]+nn*(np.clip(.004-al,0,.03)*(1-pe)*(al>-.06))[:,None]
    j=lambda h:Pp[h]
    np.savez(DIR+f'p{n:02d}.npz',V=w2.astype('f4'),ropa=ro.astype('f4'),Rcab=R['head'],Pcab=Pp['head'],Rcin=R['root'],Pcin=(Pp['upperleg01.L']+Pp['upperleg01.R'])/2,muL=Pp['wrist.L'],muR=Pp['wrist.R'],RmL=R['wrist.L'],RmR=R['wrist.R'],nuL=(Pp['finger2-1.L']+Pp['finger5-1.L'])/2,nuR=(Pp['finger2-1.R']+Pp['finger5-1.R'])/2,H=np.array(q['H'] if q else (0,0,0),float),pieR=Pp['foot.R'],pieL=Pp['foot.L'],caja=np.array([w2.min(0),w2.max(0)]),dist=dist.astype('f4'))
print(nom,'listo',NC,flush=True)
