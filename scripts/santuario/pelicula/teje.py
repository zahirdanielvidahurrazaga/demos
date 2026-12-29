"""Junta cada cuadro con sus vecinos siguiendo la piel punto por punto: el detalle fino se queda y el ruido se va.
python teje.py <carpeta> <cuadros> <salida> [--rad 3]"""
import sys,os,json,argparse,time,numpy as np,cv2,OpenEXR,scipy.spatial as ss
import PyOpenColorIO as OC
sys.path.insert(0,'/home/claude/persona/foto'); import limpia as lz; lz.arranca(int(os.environ.get('HILOS','4')))
ap=argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('cua'); ap.add_argument('sal'); ap.add_argument('--rad',type=int,default=3); ap.add_argument('--n',type=int,default=999); ap.add_argument('--par',default='0/1'); ap.add_argument('--ext',default='png'); A=ap.parse_args()
FO='/home/claude/persona/foto/'; D=FO+'an/'+A.dir+'/'; os.makedirs(A.sal,exist_ok=True); cv2.setNumThreads(1)
cfg=OC.Config.CreateFromFile([l for l in (os.popen('find /home/claude/blender -name config.ocio').read().split())][0])
g=OC.DisplayViewTransform(src=OC.ROLE_SCENE_LINEAR,display='sRGB',view='AgX'); gt=OC.GroupTransform([OC.LookTransform(src=OC.ROLE_SCENE_LINEAR,dst=OC.ROLE_SCENE_LINEAR,looks='')]) if False else None
lvp=OC.LegacyViewingPipeline(); lvp.setDisplayViewTransform(g); lvp.setLooksOverrideEnabled(True); lvp.setLooksOverride('AgX - Medium High Contrast'); proc=lvp.getProcessor(cfg).getDefaultCPUProcessor()
def ver(a): b=np.ascontiguousarray(a[...,:3].astype(np.float32)).copy(); proc.applyRGB(b); return np.clip(b,0,1)
cache={}
def abre(j):
    if j in cache: return cache[j]
    f=OpenEXR.File(D+f'{j:03d}.exr'); c={}
    for p in f.parts:
        for k,v in p.channels.items(): c[k.split('.',1)[1]]=v.pixels
    J=json.load(open(D+f'{j:03d}.json')); P=np.stack([c['Position.X'],c['Position.Y'],c['Position.Z']],-1); M=np.array(J['M']); V=np.linalg.inv(M); L_=max(J['W'],J['H']); fp=J['lente']/36*L_
    N=np.stack([c['Denoising Normal.X'],c['Denoising Normal.Y'],c['Denoising Normal.Z']],-1)
    n=np.ascontiguousarray((c.get('Noisy Image',c['Combined']))[...,:3]).astype(np.float32); x=np.concatenate([c['Denoising Albedo'],N],-1).astype(np.float32); cc=np.maximum(lz.limpia(n,np.clip(x[...,:3],0,1),x[...,3:]),0)
    r=dict(c=cc,n=n,x=x,P=P,V=V,f=fp,W=J['W'],H=J['H'],i=J['i']); cache[j]=r
    if len(cache)>2*A.rad+2: cache.pop(min(cache,key=lambda q:abs(q-j)*-1))
    return r
G=lambda v:np.stack([-v[...,0],v[...,2],v[...,1]],-1)
pos={}
fijo=np.load(FO+'an/fijo.npz'); us=np.unique(fijo['F']); uR=np.unique(fijo['RF'])
def verts(i):
    if i not in pos: a=np.load(FO+f'an/p{i}.npz'); pos[i]=np.concatenate([G(a['V'][us]),G(a['ropa'][uR])]).astype(np.float32)
    return pos[i]
def proy(X,q):
    x=X@q['V'][:3,:3].T.astype(np.float32)+q['V'][:3,3].astype(np.float32); z=-x[...,2]; return x[...,0]/z*q['f']+q['W']/2-.5, -x[...,1]/z*q['f']+q['H']/2-.5, z
def cuadro(j):
    q=abre(j); H,W=q['H'],q['W']; X=q['P'].astype(np.float32); hay=np.abs(X).sum(-1)>0; ac=np.minimum(q['n'],q['c']*6+.06).astype(np.float64); sx=q['x'].astype(np.float64); s1=ac.copy(); s2=ac**2; w=np.ones((H,W,1)); n0=w.copy()
    dis=None
    if q['i']>=0:
        Vj=verts(q['i']); lo,hi=Vj.min(0)-.04,Vj.max(0)+.04; m=hay&(X>lo).all(-1)&(X<hi).all(-1); id_=np.nonzero(m.ravel())[0]; t=ss.cKDTree(Vj); dd,ii=t.query(X.reshape(-1,3)[id_],k=3,workers=1,distance_upper_bound=.034); ok=np.isfinite(dd[:,0]); id_=id_[ok]; dd=dd[ok]; ii=np.where(np.isfinite(dd),ii[ok],0); g_=np.where(np.isfinite(dd),1/(dd+.0015),0); g_/=g_.sum(1,keepdims=True); dis=(id_,ii,g_.astype(np.float32))
    zj=proy(X,q)[2]; tau=np.maximum(zj/q['f']*2.2,.0022)[...,None]
    for d in range(-A.rad,A.rad+1):
        k=j+d
        if d==0 or k<0 or k>=A.n or not os.path.exists(D+f'{k:03d}.exr'): continue
        p=abre(k); Y=X.copy()
        if dis is not None and p['i']!=q['i']: id_,ii,g_=dis; dl=(verts(p['i'])-verts(q['i']))[ii]; Y.reshape(-1,3)[id_]+=np.einsum('ij,ijk->ik',g_,dl)
        u,v,z=proy(Y,p); u=np.where(hay,u,-9).astype(np.float32); v=np.where(hay,v,-9).astype(np.float32); cn=cv2.remap(np.minimum(p['n'],p['c']*6+.06),u,v,cv2.INTER_CUBIC,borderValue=-1); pk=cv2.remap(p['P'],u,v,cv2.INTER_LINEAR,borderValue=(99,99,99)); cd=cv2.remap(p['c'],u,v,cv2.INTER_LINEAR,borderValue=(-1,-1,-1))
        e=np.linalg.norm(pk-Y,axis=-1,keepdims=True)/tau; lu=lambda a:np.log(np.maximum(a,0).mean(-1,keepdims=True)+.02); e2=(lu(cd)-lu(q['c']))/.22; g=np.exp(-e*e-e2*e2)*np.exp(-(d/(A.rad+.5))**2*.6); g*=(cn.min(-1,keepdims=True)>-.5)
        # el brillo que cambió de un cuadro a otro se compensa con la versión limpia
        cn=np.maximum(cn,0)*np.clip((q['c']+.01)/(np.maximum(cd,0)+.01),.6,1.6); xk=np.concatenate([cv2.remap(p['x'][...,:3],u,v,cv2.INTER_CUBIC),cv2.remap(p['x'][...,3:],u,v,cv2.INTER_CUBIC)],-1); sx+=g*xk; s1+=g*cn; s2+=g*cn**2; w+=g; n0+=g**2
    m_=s1/w; va=np.maximum(s2/w-m_**2,0)*n0/(w*w)      # ruido que le queda al promedio
    sx/=w; al=np.clip(sx[...,:3],0,1).astype(np.float32); no=sx[...,3:].astype(np.float32); m_=m_.astype(np.float32)
    o=lz.limpia(m_,al,no,aux=True)
    return o,q['c'],w,m_
if __name__=='__main__':
    a,b=map(int,A.par.split('/')); L=[]
    for p in A.cua.split(','): x=p.split('-'); L+=list(range(int(x[0]),int(x[-1])+1))
    for j in L[a*len(L)//b:(a+1)*len(L)//b]:
        t=time.time(); o,c,w,m_=cuadro(j); im=ver(o); cv2.imwrite(A.sal+f'/{j:03d}.{A.ext}',(im[...,::-1]*255+.5).astype('u1')); print('tejido',j,'vecinos',round(float(w.mean()),2),round(time.time()-t,1),'s',flush=True)
