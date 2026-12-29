"""Mapa de posición: a cada punto de la textura le toca su lugar en el cuerpo en reposo."""
from comun import *; import cv2
T=int(sys.argv[1]) if len(sys.argv)>1 else 4096
w=S1@c.v; n=normales(w,F1); w=w+n*(D1*1.05)[:,None]; w2=S2@w; n2=normales(w2,F2)
idm=np.zeros((T,T),np.int32); px=UV2*[T,-T]+[0,T]; pi=np.round((px-.5)*256).astype(np.int32)
for f in range(len(F2)): cv2.fillConvexPoly(idm,pi[f],f+1,cv2.LINE_8,8)
yy,xx=np.nonzero(idm); f=idm[yy,xx]-1; p=np.stack([xx+.5,yy+.5],1); q=px[f]
def tri(a,b,c_):
    v0=b-a; v1=c_-a; v2=p-a; d=v0[:,0]*v1[:,1]-v0[:,1]*v1[:,0]; d=np.where(np.abs(d)<1e-9,1e-9,d); s=(v2[:,0]*v1[:,1]-v2[:,1]*v1[:,0])/d; t=(v0[:,0]*v2[:,1]-v0[:,1]*v2[:,0])/d; return s,t
s,t=tri(q[:,0],q[:,1],q[:,2]); s2,t2=tri(q[:,0],q[:,2],q[:,3]); A=t2<=0
W=np.zeros((len(p),4)); W[A,0]=1-s[A]-t[A]; W[A,1]=s[A]; W[A,2]=t[A]; B=~A; W[B,0]=1-s2[B]-t2[B]; W[B,2]=s2[B]; W[B,3]=t2[B]; W=np.clip(W,-.3,1.3); W/=W.sum(1,keepdims=True)
P=np.zeros((T,T,3),np.float32); Nn=np.zeros((T,T,3),np.float32); P[yy,xx]=np.einsum('ij,ijk->ik',W,w2[F2[f]]); Nn[yy,xx]=np.einsum('ij,ijk->ik',W,n2[F2[f]])
np.savez(FO+f'mapa{T}.npz',P=P,N=Nn,M=idm>0); print((idm>0).mean(),P[idm>0].min(0),P[idm>0].max(0))
# cuánto mide un pixel en el torso
d=np.linalg.norm(np.diff(P,axis=1),axis=2); m=(idm>0)[:,1:]&(idm>0)[:,:-1]; print('mm por pixel',np.percentile(d[m]*1000,[5,50,95]))
