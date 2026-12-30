"""Calco de los logos: de la captura a trazos limpios. Cada orilla recta se mide con todos sus pixeles y las esquinas salen de cruzar dos orillas."""
import cv2,numpy as np,json
K=6
X2=lambda a,b:a[0]*b[1]-a[1]*b[0]
def mascara(f,cual):
    a=cv2.imread(f)[...,:3].astype(np.float32)[...,::-1]/255.
    r,g,b=a[...,0],a[...,1],a[...,2]
    if cual=='blanco': m=np.minimum(g,b)          # el rojo tiene poco verde y azul
    else: m=(r-np.maximum(g,b))
    return m
def nivel(m,cual):
    fondo=np.median(m); alto=np.percentile(m[m>(fondo+m.max())/2],60); return np.clip((m-fondo)/(alto-fondo),0,1.2)
def contornos(m,caja):
    x0,y0,x1,y1=caja; r=m[y0:y1,x0:x1]; h,w=r.shape
    M=np.float32([[K,0,(K-1)/2],[0,K,(K-1)/2]]); g=cv2.warpAffine(r,M,(w*K,h*K),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    # contorno a medio tono con precisión de fracción de pixel
    c,j=cv2.findContours((g>.5).astype('u1'),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); out=[]
    gy,gx=np.gradient(cv2.GaussianBlur(g,(0,0),1.2))
    for q,h_ in zip(c,j[0]):
        p=q[:,0,:].astype(float)
        if len(p)<40: continue
        ix,iy=p[:,0].astype(int),p[:,1].astype(int); G=np.stack([gx[iy,ix],gy[iy,ix]],-1); n=(G**2).sum(-1); d=(.5-g[iy,ix])/np.maximum(n,1e-6); s=np.clip(d,-6,6)[:,None]*G; s=np.where(np.linalg.norm(s,axis=1,keepdims=True)>2.5,0,s); p=p+s
        out.append(((p-(K-1)/2)/K+[x0,y0],h_[3]>=0))
    return out
def rectas(p,eps,minimo):
    """tramos rectos: por dónde pasa cada orilla. Devuelve [(punto, dirección, largo)]"""
    n=len(p); i0=int(np.argmax(np.linalg.norm(p-p.mean(0),axis=1))); p=np.roll(p,-i0,0); d=cv2.approxPolyDP(p.astype(np.float32)[:,None],eps,True)[:,0]
    idx=[int(np.argmin(np.linalg.norm(p-q,axis=1))) for q in d]; idx=sorted(set(idx)); S=[]
    for a,b in zip(idx,idx[1:]+[idx[0]+n]):
        L=np.linalg.norm(p[a]-p[b%n])
        if L<minimo: continue
        k=max(int((b-a)*.16),2); q=p[np.arange(a+k,b-k+1)%n]; 
        if len(q)<4: continue
        c=q.mean(0); u,s,vt=np.linalg.svd(q-c); v=vt[0]; v=v if v@(p[b%n]-p[a])>0 else -v; S.append((c,v,L,s[1]/np.sqrt(len(q))))
    # junta tramos seguidos que son la misma orilla
    T=[]
    for q in S:
        if T and abs(X2(T[-1][1],q[1]))<.05 and abs(X2(T[-1][1],q[0]-T[-1][0]))<.8 and T[-1][1]@q[1]>0:
            a=T[-1]; w=a[2]+q[2]; T[-1]=((a[0]*a[2]+q[0]*q[2])/w,(lambda v:v/np.linalg.norm(v))(a[1]*a[2]+q[1]*q[2]),w,max(a[3],q[3])); continue
        T.append(q)
    if len(T)>2 and abs(X2(T[-1][1],T[0][1]))<.05 and abs(X2(T[-1][1],T[0][0]-T[-1][0]))<.8 and T[-1][1]@T[0][1]>0: a=T.pop(); q=T[0]; w=a[2]+q[2]; T[0]=((a[0]*a[2]+q[0]*q[2])/w,(lambda v:v/np.linalg.norm(v))(a[1]*a[2]+q[1]*q[2]),w,max(a[3],q[3]))
    return T
def cruza(T):
    o=[]
    for i in range(len(T)):
        a,b=T[i-1],T[i]; den=X2(a[1],b[1])
        if abs(den)<.03: o.append((a[0]+a[1]*a[2]/2+b[0]-b[1]*b[2]/2)/2); continue
        t=X2(b[0]-a[0],b[1])/den; o.append(a[0]+a[1]*t)
    return np.array(o)
def dibuja(polis,r,tam,caja=None,K2=4):
    """pinta polígonos con esquinas redondeadas (r por polígono), con orillas suaves"""
    from shapely.geometry import Polygon
    im=np.zeros((tam[0]*K2,tam[1]*K2),'u1')
    for p,h in polis: cv2.fillPoly(im,[np.round((redondea(p,r)*K2+(K2-1)/2)*16).astype(np.int32)],0 if h else 255,lineType=cv2.LINE_8,shift=4)
    return cv2.resize(im,(tam[1],tam[0]),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def redondea(p,r,n=6):
    """esquina redonda de radio r (o lista de radios)"""
    if np.isscalar(r): r=[r]*len(p)
    o=[]
    for i in range(len(p)):
        a,b,c=p[i-1],p[i],p[(i+1)%len(p)]; u=a-b; v=c-b; lu,lv=np.linalg.norm(u),np.linalg.norm(v); u,v=u/lu,v/lv; an=np.arccos(np.clip(u@v,-1,1))
        t=min(r[i]/np.tan(an/2),lu*.48,lv*.48)
        if t<.02: o.append(b); continue
        for k in np.linspace(0,1,n+1): o.append((1-k)**2*(b+u*t)+2*k*(1-k)*b+k*k*(b+v*t))
    return np.array(o)
