from dominada import *; from ciclo import U,vel,NF,T
import json,gzip,sys
P=np.load('ciclo.npz')['P'][:,us0].astype(float); q=-np.ones(N,int); q[us0]=np.arange(len(us0)); C_=q[C]; o=np.load('ropa_out.npz'); V=o['V'].astype(float); RF=o['F']
s=np.linspace(0,1,NF,endpoint=False); s=s*s*(3-2*s); R=V[-NF:]*(1-s)[:,None,None]+V[-2*NF:-NF]*s[:,None,None]
# la tela, sin temblor entre cuadros
ker=np.array([1,4,6,4,1])/16.; R=sum(k*np.roll(R,i-2,0) for i,k in enumerate(ker)); D=D1
import scipy.spatial as ss
f_=np.clip(.25+.75*np.sin(np.pi*np.clip(U,0,1)*.5)*np.where(vel>-.05,1,.82),0,1); uF=np.unique(F1); AR=vecinos(RF,R.shape[1])
for k in range(NF):
    p=np.zeros((N,3)); p[us0]=P[k]; w=S1@p; n=normales(w,F1); w=w+n*(D[:,None]*(1.05+.45*f_[k])); kd=ss.cKDTree(w[uF])
    for vuelta in range(3):
        dd,ii=kd.query(R[k],k=4); nn=n[uF][ii].mean(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True); d=((R[k]-w[uF][ii].mean(1))*nn).sum(1); falta=np.clip(.0105-d,0,.03)*(d>-.05); R[k]+=nn*(alisa(AR,falta[:,None],2)*.5+falta[:,None]*.5)
R=sum(k*np.roll(R,i-2,0) for i,k in enumerate(ker))
G=np.array([-1,1,-1.]); P=P*G; R=R*G
oc=np.load('oc_out.npz'); us1=np.unique(F1)
# el orden de la malla fina en la página: se reafina con los puntos ya compactados
S2,F2=subdivide(C_,len(us0)); w0=S1@c.v; w1=S2@c.v[us0]
import scipy.spatial as ss; kd=ss.cKDTree(w0[us1]); dd,ii=kd.query(w1); print('empata',dd.max()); rel=D[us1][ii]
f=np.clip(.25+.75*np.sin(np.pi*np.clip(U,0,1)*.5)*np.where(vel>-.05,1,.82),0,1); f=sum(k*np.roll(f,i-2) for i,k in enumerate(ker)); amp=1.05+.45*f
campos={};datos=b''
def suav(a,A): return np.clip(.16+.90*alisa(A,a,2,.6),0,1)
def mete(k,a,b,e=None):
    global datos
    a=np.asarray(a,float); a=a.reshape(len(a),-1); lim=32767 if b==2 else 127; e=e or max(np.abs(a).max(),1e-9)/lim; z=np.round(a/e).astype(int); err=np.abs(z*e-a).max()
    d=np.diff(z,axis=0,prepend=0).T.ravel(); campos[k]=dict(n=a.shape[0],c=a.shape[1],b=b,e=float(e),en=len(datos))
    if b==2: w=(d&0xffff).astype('u2'); datos+=(w&255).astype('u1').tobytes()+(w>>8).astype('u1').tobytes()
    else: datos+=(d&255).astype('u1').tobytes()
    return err
def pca(X,K,pre,b2):
    m=X.mean(0); A=(X-m).reshape(NF,-1); a,b,vt=np.linalg.svd(A,full_matrices=False); co=a[:,:K]*b[:K]; f=vt[:K]; e=np.abs(co).max(0); co=co/e; f=f*e[:,None]
    mete(pre+'m',m,2); r=np.zeros_like(A)
    for k in range(K): g=f[k].reshape(-1,3); er=mete(f'{pre}{k}',g,2 if k<b2 else 1); r+=co[:,k:k+1]*f[k]
    mete(pre+'c',co.reshape(-1,1),2); er=np.linalg.norm((r-A).reshape(NF,-1,3),axis=2)*1000; print(pre,K,'error mm: rms',np.sqrt((er**2).mean()).round(3),'p99.9',np.percentile(er,99.9).round(2),'máx',er.max().round(2))
KC,KR=6,14
mete('cq',C_,2,1.); pca(P,KC,'c',4); mete('co',suav(oc['A'].T,vecinos(C_,len(us0))),1); mete('cr',rel,1)
mete('rq',RF,2,1.); pca(R,KR,'r',3); mete('ro',suav(oc['R'].T,AR),1)
mete('amp',amp,2); mete('u',U,2)
cab=json.dumps(dict(NF=NF,T=T,cK=KC,rK=KR,campos=campos)).encode(); cab+=b' '*((-len(cab))%4)
b=len(cab).to_bytes(4,'little')+cab+datos; z=gzip.compress(b,9); open('../../../public/santuario/dominada.bin','wb').write(z); print('peso KB',len(b)//1024,len(z)//1024)
