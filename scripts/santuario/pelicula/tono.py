"""Los brillos de la piel salían blancos, como yeso: se bajan un poco y toman color de piel. Solo toca a la persona.
python tono.py <carpeta de exr> <carpeta de tejidos> <salida> <cuántos>"""
import numpy as np,cv2,json,OpenEXR,scipy.spatial as ss
FO='/home/claude/persona/foto/'; G=lambda v:np.stack([-v[...,0],v[...,2],v[...,1]],-1)
_f=np.load(FO+'an/fijo.npz'); _u=np.unique(_f['F'])
def mascara(P,i):
    """0 a 1: qué pixeles son piel, por su lugar en el espacio"""
    V=G(np.load(FO+f'an/p{i}.npz')['V'][_u]).astype(np.float32); X=P.astype(np.float32); m=(np.abs(X).sum(-1)>0)&(X>V.min(0)-.03).all(-1)&(X<V.max(0)+.03).all(-1); id_=np.nonzero(m.ravel())[0]
    d,_=ss.cKDTree(V).query(X.reshape(-1,3)[id_],k=1,workers=1,distance_upper_bound=.03); o=np.zeros(P.shape[:2],np.float32); o.ravel()[id_]=np.isfinite(d); o=cv2.morphologyEx(o,cv2.MORPH_CLOSE,np.ones((3,3))); return cv2.GaussianBlur(o,(0,0),.8)
def grada(a,m):
    """a: 0..1 RGB ya en pantalla; m: máscara de piel"""
    L=(a@np.array([.3,.59,.11],a.dtype))[...,None]; s=np.clip((L-.34)/.36,0,1); s=s*s*(3-2*s)
    L2=np.where(L<.58,L,.58+.52*(1-np.exp(-(L-.58)/.52)))*(1-.05*s); k=np.clip((L-.5)/.45,0,1); tinte=np.array([1.185,.945,.785])*(1-k)+np.array([1.095,.975,.89])*k
    n=a*(1-.62*s)+L2*tinte*.62*s; return np.clip(a+(n-a)*m[...,None],0,1)
def posicion(p):
    c={}
    for q in OpenEXR.File(p).parts:
        for k,v in q.channels.items():
            if 'Position' in k: c[k[-1]]=v.pixels
    return np.stack([c['X'],c['Y'],c['Z']],-1)
if __name__=='__main__':
    import sys,os
    d,e,s,n=sys.argv[1:5]; os.makedirs(s,exist_ok=True); cv2.setNumThreads(1)
    for j in range(int(n)):
        J=json.load(open(FO+f'an/{d}/{j:03d}.json')); a=cv2.imread(f'{e}/{j:03d}.png'); 
        if J['i']>=0: a=(grada(a[...,::-1]/255.,mascara(posicion(FO+f'an/{d}/{j:03d}.exr'),J['i']))[...,::-1]*255+.5).astype('u1')
        cv2.imwrite(f'{s}/{j:03d}.png',a)
    print('tono',d,n,flush=True)
