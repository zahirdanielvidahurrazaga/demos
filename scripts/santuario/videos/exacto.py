"""Cuadros intermedios sin manchas: en vez de adivinar el movimiento con las imágenes, lo toma del cuerpo mismo.
Para cada instante arma la pose, ve qué punto de la piel cae en cada pixel y trae su color de las dos imágenes grabadas más cercanas."""
import numpy as np,cv2,glob,os
V='/home/claude/persona/videos/'; SS=2
def mov(a): return np.stack([-a[...,0],a[...,2],a[...,1]],-1)
class Exacto:
    def __init__(s,k,I,N_):
        c=np.load(V+f'cam/{k}.npz'); s.R=c['M'][:3,:3].astype('f4'); s.T=c['M'][:3,3].astype('f4'); s.h,s.w=I[0].shape[:2]; s.f=float(c['lens']/c['sw'])*s.w
        F=c['F']; RF=c['RF']; p0=np.load(V+'pelo0.npz')['p'][::3][:,[0,2,4,6]].reshape(-1,3).astype('f4'); g=[(i/6,j/6) for i in range(1,6) for j in range(1,6-i)]
        s.P=[]
        for x in sorted(glob.glob(V+f'c/{k}/p*.npz')):
            q=np.load(x); v=q['V']; r=q['ropa']; a,b,d=(r[RF[:,i]] for i in range(3)); e=[a*(1-u-w)+b*u+d*w for u,w in g]
            s.P.append(s.pro(mov(np.concatenate([v[c['usC']],v[F].mean(1),r[c['usR']],*e,p0@q['Rcab'].T.astype('f4')+q['Pcab'].astype('f4')]).astype('f4'))))
        s.A=np.load(V+f'cam/{k}-a.npz')['D'] if os.path.exists(V+f'cam/{k}-a.npz') else None; s.N=[int(n) for n in N_]; s.I=[i.astype('f4') for i in I]; s.Z=[s.ve(s.P[n]) for n in s.N]
        bor=[cv2.dilate(m.astype('u1'),np.ones((17,17))) for _,_,m in s.Z]; pe=np.stack([1.-b for b in bor]).astype('f4'); al=pe.sum(0); med=(np.stack(s.I)*pe[...,None]).sum(0)/np.maximum(al,1)[...,None]
        hay=(al>0).astype('f4')   # donde él nunca se quita (las manos en la barra) se queda la imagen tal cual
        s.B=[]
        for i,b in zip(s.I,bor): a=cv2.GaussianBlur(b.astype('f4'),(0,0),5)[...,None]; a=np.maximum(a,b[...,None])*hay[...,None]; s.B.append(i*(1-a)+med*a)
    def pro(s,p): q=(p-s.T)@s.R; z=-q[:,2]; return np.stack([s.w/2+s.f*q[:,0]/z-.5,s.h/2-s.f*q[:,1]/z-.5,z],-1)
    def ve(s,p,e=1,con=False):
        """profundidad de lo que se ve en cada pixel y, si se pide, qué punto es"""
        h,w=s.h*e,s.w*e; u=np.rint((p[:,0]+.5)*e-.5).astype('i4'); v=np.rint((p[:,1]+.5)*e-.5).astype('i4'); ok=np.flatnonzero((u>=0)&(v>=0)&(u<w)&(v<h)); o=ok[np.argsort(-p[ok,2],kind='stable')]; id_=np.full(h*w,-1,'i4'); id_[v[o]*w+u[o]]=o; id_=id_.reshape(h,w)
        z=np.where(id_>=0,p[id_,2],99).astype('f4'); lo=cv2.erode(z,np.ones((2*e+3,2*e+3))); ok=(id_>=0)&(z<lo+.045); m=cv2.morphologyEx((lo<90).astype('u1'),cv2.MORPH_ERODE,np.ones((2*e+1,2*e+1)))>0
        return (id_,ok,m) if con else (lo,None,m)
    def pose(s,x):
        n=len(s.P); i=min(int(x),n-2); t=np.float32(x-i); a,b,c,d=(s.P[min(max(j,0),n-1)] for j in(i-1,i,i+1,i+2)); return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
    def __call__(s,x):
        j=min(max(int(np.searchsorted(s.N,x,'right'))-1,0),len(s.N)-2); t=(x-s.N[j])/(s.N[j+1]-s.N[j])
        if t<.02: return s.I[j].astype('u1')
        if t>.98: return s.I[j+1].astype('u1')
        q=s.pose(x); id_,ok,m=s.ve(q,SS,True); h,w=id_.shape; ce=cv2.dilate(m.astype('u1'),np.ones((25,25))); ys,xs=np.nonzero(ce); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        id_,ok,m,ce=(a[y0:y1,x0:x1] for a in(id_,ok,m,ce)); _,la=cv2.distanceTransformWithLabels((~ok).astype('u1'),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ta=np.zeros(la.max()+1,'i4'); ta[la[ok]]=id_[ok]; id_=ta[la]
        gy,gx=np.mgrid[y0:y1,x0:x1].astype('f4'); gx=(gx+.5)/SS-.5; gy=(gy+.5)/SS-.5; C=[]; W=[]
        for jj,pe in((j,1-t),(j+1,t)):
            P=s.P[s.N[jj]]; d=(P[:,:2]-q[:,:2])[id_]; d=cv2.GaussianBlur(d,(0,0),.9); mx,my=gx+d[...,0],gy+d[...,1]; C.append(cv2.remap(s.I[jj],mx,my,1,borderMode=1)); z=cv2.remap(s.Z[jj][0],mx,my,0,borderMode=1); vi=P[id_,2]<z+.05
            if s.A is not None: vi&=cv2.remap(cv2.erode(s.A,np.ones((5,5))),mx,my,0,borderMode=1)>P[id_,2]-.01   # ahí lo tapaba la barra
            W.append(pe*cv2.GaussianBlur(vi.astype('f4'),(0,0),1.2)+1e-3)
        W_=W[0]+W[1]; cu=(C[0]*W[0][...,None]+C[1]*W[1][...,None])/W_[...,None]; a=cv2.GaussianBlur(cv2.dilate(m.astype('u1'),np.ones((13,13))).astype('f4'),(0,0),2.5)[...,None]
        if s.A is not None:   # lo que no se mueve y pasa por delante de él
            de=(cv2.resize(s.A,(w,h),interpolation=0)[y0:y1,x0:x1]<q[id_,2]-.01).astype('u1'); de=cv2.GaussianBlur(cv2.dilate(de,np.ones((3,3))).astype('f4'),(0,0),.8)[...,None]; qu=cv2.resize(s.I[j]*(1-t)+s.I[j+1]*t,(w,h),interpolation=1)[y0:y1,x0:x1]; cu=cu*(1-de)+qu*de
        fo=s.B[j]*(1-t)+s.B[j+1]*t; G=cv2.resize(fo,(w,h),interpolation=1); G[y0:y1,x0:x1]=G[y0:y1,x0:x1]*(1-a)+cu*a; return np.clip(cv2.resize(G,(s.w,s.h),interpolation=3),0,255).astype('u1')
