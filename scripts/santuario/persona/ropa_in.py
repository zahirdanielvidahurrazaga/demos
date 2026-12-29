from dominada import *; from ciclo import U,S,vel,NF
Fr=np.array(base()[1]['helper-tights']); v=c.v; cy=v[Fr][:,:,1].mean(1); cx=np.abs(v[Fr][:,:,0].mean(1))
q=(cy<.225)&(cy>-.150)&(cx<.3); Fr=Fr[q]; us=np.unique(Fr); inv=-np.ones(N,int); inv[us]=np.arange(len(us)); F=inv[Fr]
S_,F2=subdivide(F,len(us)); S2=S_
full=sp.csr_matrix((np.ones(len(us)),(np.arange(len(us)),us)),(len(us),N))
r0=S2@(full@v)
E_=np.sort(np.stack([F2,np.roll(F2,-1,1)],2).reshape(-1,2),1); eu,cu_=np.unique(E_,axis=0,return_counts=True); bo=np.unique(eu[cu_==1]); hem=bo[r0[bo,1]<.05]; A=vecinos(F2,len(r0))
def dobladillo(x): return -.178+(np.abs(x)-.135)*.26
r1=r0.copy(); r1[hem,1]=dobladillo(r0[hem,0]); lib=(r0[:,1]<-.02)*1.; lib[hem]=0
for _ in range(120): r1+=(.5*lib)[:,None]*((A@r1)-r1)
# al repartir las filas se conserva el contorno de la pierna
arb=r0; import scipy.spatial as ssp
kd=ssp.cKDTree(S1@v if False else (S1@c.v)[np.unique(F1)]); pts=(S1@c.v)[np.unique(F1)]; nn=normales(S1@c.v,F1)[np.unique(F1)]
q_=lib+0; q_[hem]=1
for i in np.where(q_>0)[0]:
    dd,ii=kd.query(r1[i]); n_i=nn[ii]; r1[i]=[*(pts[ii]+n_i*.006)] if i not in set(hem) else [pts[ii][0]+n_i[0]*.006,r1[i,1],pts[ii][2]+n_i[2]*.006]
r0=r1; n0=normales(r0,F2); y=r0[:,1]; y1=y.max(); print('ropa',r0.shape,F2.shape,y.min(),y1)
kk=np.clip((y1-.03-y)/(y1-.03-y.min()),0,1)
dentro=np.clip(1-np.abs(r0[:,0])/.075,0,1)*np.clip(-(n0[:,0]*np.sign(r0[:,0])),0,1)*(y<.09)
off=.007+.030*kk**.8*(1-.85*np.clip(dentro*3,0,1))
W2=S2@(full@c.W); W2/=W2.sum(1,keepdims=True)
# el talle: parejo, como resorte
base_=r0+n0*off[:,None]; fj=np.ones(len(r0)); fj[hem]=0; base_=alisa(A,base_,8,.5,fj)
pin=np.clip((y-(y1-.034))/.012,0,1); y=r0[:,1]; den=np.clip(1-np.abs(r0[:,0])/.095,0,1)**.7*(y<.10); hm=np.zeros(len(r0)); hm[hem]=1; hm=alisa(A,hm[:,None],3)[:,0]; pin=np.maximum(pin,np.clip(.05+.42*den+.14*hm,0,.5)); print('meta',pin.min(),np.median(pin))
P=np.load('ciclo.npz')['P']; R_=[]
for k in range(NF):
    R,Pp,_=coloca(c,U[k],0.,S[k]*16); Am=np.stack([R[n] for n in HUESOS]); t=np.stack([Pp[n]-R[n]@c.j(n) for n in HUESOS])
    M_=np.einsum('vb,bij->vij',W2,Am); R_.append(np.einsum('vij,vj->vi',M_,base_)+W2@t)
from collections import Counter
np.savez('ropa_in.npz',P=P[:,:13380],R=np.array(R_),F=F2,C=C,pin=pin)
