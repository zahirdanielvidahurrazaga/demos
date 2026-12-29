import numpy as np, scipy.sparse as sp
def subdivide(F,n):
    """Matriz de Catmull-Clark para una malla de cuadros con bordes. Devuelve S (nuevos x n) y caras nuevas."""
    F=np.asarray(F); m=len(F); E=np.sort(np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2),1); eu,inv,cu=np.unique(E,axis=0,return_inverse=True,return_counts=True); inv=inv.reshape(m,4); ne=len(eu)
    Pf=sp.csr_matrix((np.full(m*4,.25),(np.repeat(np.arange(m),4),F.ravel())),(m,n))
    EF=sp.csr_matrix((np.ones(m*4),(inv.ravel(),np.repeat(np.arange(m),4))),(ne,m))
    Me=sp.csr_matrix((np.full(ne*2,.5),(np.repeat(np.arange(ne),2),eu.ravel())),(ne,n))
    bor=cu==1; D=sp.diags(np.where(bor,0,.25)); Pe=sp.diags(np.where(bor,1.,.5))@Me+D@EF@Pf
    val=np.bincount(eu.ravel(),minlength=n); VF=sp.csr_matrix((np.ones(m*4),(F.ravel(),np.repeat(np.arange(m),4))),(n,m)); nf=np.bincount(F.ravel(),minlength=n)
    VE=sp.csr_matrix((np.ones(ne*2),(eu.ravel(),np.repeat(np.arange(ne),2))),(n,ne))
    vb=np.zeros(n,bool); vb[eu[bor].ravel()]=True; k=np.maximum(val,1)
    A=sp.diags(1/(k*np.maximum(nf,1)))@VF@Pf+sp.diags(2/(k*k*1.))@VE@Me+sp.diags((k-3)/k)
    VEb=VE@sp.diags(bor*1.); B=sp.diags(np.full(n,.5))+sp.diags(np.full(n,.25))@VEb@Me
    ais=(nf==0); Pv=sp.diags(np.where(vb|ais,0.,1.))@A+sp.diags(np.where(vb,1.,0.))@B+sp.diags(ais*1.)
    S=sp.vstack([Pv,Pe,Pf]).tocsr(); e=n+inv; c=n+ne+np.arange(m)
    N=np.concatenate([np.stack([F[:,i],e[:,i],c,e[:,(i-1)%4]],1) for i in range(4)]); return S,N
def normales(v,F):
    a=np.cross(v[F[:,2]]-v[F[:,0]],v[F[:,3]]-v[F[:,1]]); n=np.zeros_like(v)
    for i in range(4): np.add.at(n,F[:,i],a)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def vecinos(F,n):
    F=np.asarray(F); a=np.concatenate([F[:,i] for i in range(4)]); b=np.concatenate([F[:,(i+1)%4] for i in range(4)])
    A=sp.csr_matrix((np.ones(len(a)*2),(np.r_[a,b],np.r_[b,a])),(n,n)); A.data[:]=1; d=np.asarray(A.sum(1)).ravel(); return sp.diags(1/np.maximum(d,1))@A
def alisa(A,v,k,l=.5,m=None):
    for _ in range(k):
        q=A@v; v=v+(l if m is None else l*m[:,None])*(q-v)
    return v
