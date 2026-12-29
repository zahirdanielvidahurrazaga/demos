"""Cuadros de en medio: entre dos posturas seguidas se arma la que falta moviendo cada punto de la piel a la mitad del camino. Así el ciclo de cerca corre a 50 por segundo.
python medio.py <carpeta de exr> <carpeta de tejidos> <pares a-b> <salida>   escribe <salida>/{2i}.png (copia) y {2i+1}.png"""
import sys,os
DE,TJ,CU,SA=sys.argv[1:5]; sys.argv=['t',DE,'0',SA]; exec(open('/home/claude/persona/foto/teje.py').read().split("if __name__=='__main__'")[0])
TJ=FO+'an/'+TJ+'/'
def pos_(j):
    f=OpenEXR.File(D+f'{j:03d}.exr'); c={}
    for p in f.parts:
        for k,v in p.channels.items(): c[k.split('.',1)[1]]=v.pixels
    J=json.load(open(D+f'{j:03d}.json')); return dict(P=np.stack([c['Position.X'],c['Position.Y'],c['Position.Z']],-1).astype(np.float32),V=np.linalg.inv(np.array(J['M'])),f=J['lente']/36*max(J['W'],J['H']),W=J['W'],H=J['H'],i=J['i'],im=cv2.imread(TJ+f'{j:03d}.png').astype(np.float32))
def mueve(q,i2):
    """a dónde se va cada pixel de este cuadro si la persona avanza media postura hacia i2; devuelve el mapa de regreso"""
    H,W=q['H'],q['W']; X=q['P']; hay=np.abs(X).sum(-1)>0; Vj=verts(q['i']); lo,hi=Vj.min(0)-.04,Vj.max(0)+.04; id_=np.nonzero((hay&(X>lo).all(-1)&(X<hi).all(-1)).ravel())[0]; dd,ii=ss.cKDTree(Vj).query(X.reshape(-1,3)[id_],k=3,workers=2,distance_upper_bound=.034); ok=np.isfinite(dd[:,0]); id_=id_[ok]; dd=dd[ok]; ii=np.where(np.isfinite(dd),ii[ok],0); g=np.where(np.isfinite(dd),1/(dd+.0015),0); g/=g.sum(1,keepdims=True)
    Y=X.reshape(-1,3)[id_]+.5*np.einsum('ij,ijk->ik',g.astype(np.float32),(verts(i2)-Vj)[ii]); u0,v0,z0=proy(X.reshape(-1,3)[id_],q); u,v,z=proy(Y,q); mx=np.zeros((H,W),np.float32); my=mx.copy(); lleno=np.zeros((H,W),bool); yy,xx=np.divmod(id_,W); du=(u-u0).astype(np.float32); dv=(v-v0).astype(np.float32); es=np.zeros(H*W,bool); es[id_]=True; es=es.reshape(H,W)
    bien=np.hypot(u0-xx,v0-yy)<.6   # en la orilla la posición sale mezclada con el fondo: esos puntos no sirven
    z,du,dv,xx,yy=z[bien],du[bien],dv[bien],xx[bien],yy[bien]
    o=np.argsort(-z); tx=xx+du; ty=yy+dv; per=np.zeros((H,W),bool)
    for ox,oy in((0,0),(1,0),(0,1),(1,1)):
        a=np.floor(tx).astype(int)+ox; b=np.floor(ty).astype(int)+oy; m=(a>=0)&(a<W)&(b>=0)&(b<H); k=o[m[o]]; mx[b[k],a[k]]=du[k]; my[b[k],a[k]]=dv[k]; per[b[k],a[k]]=True
    # la orillita (pelo fino, luz de contorno) se mueve junto con la piel que tiene al lado
    dt,lb=cv2.distanceTransformWithLabels((~per).astype('u1'),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); by,bx=np.nonzero(per); lu_=np.zeros(lb.max()+1,int); lu_[lb[per]]=np.arange(len(by)); cer=(dt>0)&(dt<=4); k=lu_[lb[cer]]; mx[cer]=mx[by[k],bx[k]]; my[cer]=my[by[k],bx[k]]; per=per|cer; lej=cv2.distanceTransform((~es).astype('u1'),cv2.DIST_L2,5); es=cv2.dilate(es.astype('u1'),np.ones((23,23),'u1'))>0
    # lo que queda destapado (era persona y ya no): ahí este cuadro no sabe qué hay
    des=es&~per; xs,ys=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); im=cv2.remap(q['im'],xs-mx,ys-my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); fuera=((ys-my)>H-1)|((xs-mx)>W-1)|((ys-my)<0); return im,np.where(des|fuera,1e-3*np.clip(lej/12,0,1)**2+1e-6,1.),per
def medio(a,b):
    A_,da,pa=mueve(a,b['i']); B_,db,pb=mueve(b,a['i']); wa,wb=[(cv2.GaussianBlur(x.astype(np.float32),(0,0),.7)*y)[...,None] for x,y in((np.where(pb&~pa,.02,1.),da),(np.where(pa&~pb,.02,1.),db))]; return (A_*wa+B_*wb)/(wa+wb)
a0,b0=map(int,CU.split('-')); q=None
for i in range(a0,b0+1):
    t=time.time(); p=q or pos_(i); cv2.imwrite(SA+f'/{2*i:03d}.png',p['im'].astype('u1'))
    if i==b0 and b0<35 or i==35: break
    q=pos_(i+1); cv2.imwrite(SA+f'/{2*i+1:03d}.png',np.clip(medio(p,q),0,255).astype('u1')); print('medio',i,round(time.time()-t,1),'s',flush=True)
