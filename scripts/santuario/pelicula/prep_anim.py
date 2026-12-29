"""36 posturas de la subida (0 colgado, 35 arriba). De ida suben, de regreso bajan. python prep_anim.py parte de"""
from comun import *; import ciclo; from ciclo import U,S as SW,NF
import scipy.spatial as ss
NI=36; parte,de=int(sys.argv[1]),int(sys.argv[2]); sal=FO+'an/'
D_=np.load(FO+'D1.npy'); D2=np.load(FO+'D2.npy'); o=np.load('ropa_out.npz'); VR=o['V'].astype(float)[-NF:]; RF=o['F']; PC=np.load('ciclo.npz')['P'].astype(float)
ks=np.arange(9,37); uk=U[ks]
E_=np.sort(np.stack([RF,np.roll(RF,-1,1)],2).reshape(-1,2),1); eu,cu_=np.unique(E_,axis=0,return_counts=True); bo=np.unique(eu[cu_==1])
s5=lambda x:x*x*x*(x*(x*6-15)+10); sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
u_i=lambda i: .93*s5(i/(NI-1))
us0b=np.unique(np.array(base()[1]['body']))
for i in range(parte,NI,de):
    u=float(u_i(i)); x=np.interp(u,uk,ks); a=int(np.floor(x)); b=min(a+1,36); t=x-a; k_=i/(NI-1); s=float(((1-t)*SW[a]+t*SW[b])*sm(k_,0,.35)*(1-sm(k_,.72,1.)))
    f=float(.25+.75*np.sin(np.pi*u*.5)); w0,P,R,Pp,_=cuadro(u,0.,s*16,f)
    w=S1@P; n=normales(w,F1); w=w+n*(D_*mx(1.05,1.5,f))[:,None]; w2=S2@w; n2=normales(w2,F2); w2=w2+n2*D2[:,None]
    # la tela sale de la simulación más cercana y se corrige con lo que se movió la piel debajo
    ro=(1-t)*VR[a]+t*VR[b]; Pv=(1-t)*PC[a]+t*PC[b]; kd=ss.cKDTree(Pv[us0b]); dd,ii=kd.query(ro,k=8); g=1/(dd+.004); g/=g.sum(1,keepdims=True); ro=ro+np.einsum('ij,ijk->ik',g,(P-Pv)[us0b][ii])
    y=ro[:,1]; arr=bo[y[bo]>y.mean()]; dist=ss.cKDTree(ro[arr]).query(ro)[0]
    kd=ss.cKDTree(w2); nw=normales(w2,F2); pe=np.clip(1-(dist-.034)/.045,0,1); pe=pe*pe*(3-2*pe)
    for _ in range(5): dd,ii=kd.query(ro,k=6); nn=nw[ii].mean(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True); al=((ro-w2[ii].mean(1))*nn).sum(1); ro=ro-nn*((al-.0016)*pe)[:,None]+nn*(np.clip(.004-al,0,.03)*(1-pe)*(al>-.04))[:,None]
    np.savez(sal+f'p{i}.npz',V=w2.astype('f4'),ropa=ro.astype('f4'),dist=dist.astype('f4'),Rcab=R['head'],u=u,f=f,s=s,base=P.astype('f4')); print(i,round(u,3),round(s,3),flush=True)
if parte==0:
    mn=np.clip(S2@(S1@c.W[:,[ID[n] for n in HUESOS if any(q in n for q in ('wrist','finger','metacarpal'))]].sum(1)),0,1)
    np.savez(sal+'fijo.npz',mano=mn,F=F2,UV=UV2,rep=S2@(S1@c.v),RF=RF)
