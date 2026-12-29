"""De los cuadros hechos a los paquetes que baja la página.
python empaca.py <h|v> <cerca|viaje|elite|lejos|quietas> [--q 62]   -> public/santuario/pelicula/<o>/*.bin y su parte del guion (an/guion-<o>.json)"""
import sys,os,json,argparse,glob,io,numpy as np,cv2
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'/home/claude/persona/foto'); from tono import grada
ap=argparse.ArgumentParser(); ap.add_argument('o'); ap.add_argument('que'); ap.add_argument('--q',type=int,default=80); ap.add_argument('--dest',default='/home/claude/demos/public/santuario/pelicula/'); A=ap.parse_args()
FO='/home/claude/persona/foto/an/'; O=A.o; HO=O=='h'; DE=A.dest+O+'/'; os.makedirs(DE,exist_ok=True); GU=os.environ.get('TR',FO)+f'guion-{O}.json'; g=json.load(open(GU)) if os.path.exists(GU) else {}
N={'cerca':71,'viaje':60,'elite':36,'lejos':36}; W,H=(1600,900) if HO else (810,1440); g['ancho'],g['alto']=W,H; g['persona']=.70 if HO else .56; g['viga']=0 if HO else .185; g['hueco']=.137 if HO else 0
def webp(im,q,alfa=False):
    b=io.BytesIO(); Image.fromarray(im[...,[2,1,0,3]] if alfa else im[...,::-1]).save(b,'WEBP',quality=q,method=5,**(dict(alpha_quality=88,exact=False) if alfa else {})); return b.getvalue()
def paquete(n,trozos,orden=None):
    c=[0]
    for t in trozos: c.append(c[-1]+len(t))
    open(DE+n+'.bin','wb').write(b''.join(trozos)); g[n]={**({k:v for k,v in g.get(n,{}).items() if k not in('cortes','orden')}),'cortes':c,**({'orden':orden} if orden else {})}; print(n,len(trozos),'cuadros',round(c[-1]/1e6,2),'MB')
def proy(J,p):
    V=np.linalg.inv(np.array(J['M'])); x=V@np.array([*p,1.]); f=J['lente']/36*max(J['W'],J['H']); return x[0]/-x[2]*f+J['W']/2,-x[1]/-x[2]*f+J['H']/2
def barra(J):   # dónde cae la barra: x, y (parte del ancho y del alto) y cuánto mide un metro ahí (parte del ancho)
    a=proy(J,(0,0,0)); b=proy(J,(1,0,0)); return [round(a[0]/J['W'],6),round(a[1]/J['H'],6),round((b[0]-a[0])/J['W'],6)]
def salteado(n,pasos=(8,4,2,1)):
    o=[]; 
    for p in pasos: o+=[i for i in range(0,n,p) if i not in o]
    if n-1 not in o[:n//pasos[0]+2]: o.remove(n-1); o.insert(1,n-1)
    return o
if A.que in('cerca','viaje','elite'):
    n=N[A.que]; T=os.environ.get('TR',FO)+f'T-{O}-{A.que}/'; ims=[T+f'{i:03d}.png' for i in range(n)]; assert all(map(os.path.exists,ims)),[i for i in range(n) if not os.path.exists(ims[i])]
    orden=list(range(n-1,-1,-1)) if A.que=='cerca' else salteado(n)
    with ThreadPoolExecutor(3) as ex: tr=list(ex.map(lambda i:webp(cv2.imread(ims[i]),A.q),orden))
    paquete(A.que,tr,orden)
    if A.que!='cerca': g[A.que]['barra']=[barra(json.load(open(FO+f'{O}-{A.que}/{i:03d}.json'))) for i in range(n)]
    else: open(DE+'cerca.webp','wb').write(webp(cv2.imread(ims[-1]),72))
else:
    av=sys.argv; sys.argv=['t',f'{O}-lejos','0','an/x']; ns={}; exec(open('/home/claude/persona/foto/teje.py').read().split("if __name__=='__main__'")[0],ns); sys.argv=av; ver,lz,OpenEXR=ns['ver'],ns['lz'],ns['OpenEXR']
    def exr(p): c={}; [c.update({k.split('.',1)[1]:v.pixels for k,v in q.channels.items()}) for q in OpenEXR.File(p).parts]; return c
    def limpio(c): n=c['Combined'][...,:3].astype(np.float32); x=np.stack([c[f'Denoising Normal.{k}'] for k in 'XYZ'],-1); return ver(np.maximum(lz.limpia(n,np.clip(c['Denoising Albedo'],0,1),x),0))
    F={i:limpio(exr(FO+f'{O}-fondo/{i:03d}.exr')) for i in (1,2)}; u8=lambda a:(np.clip(a,0,1)*255+.5).astype('u1')
    if A.que=='quietas':
        for i,n in ((1,'santuario'),(2,'elite')): b=webp(u8(F[i][...,::-1]),80); open(DE+n+'.webp','wb').write(b); print(n,F[i].shape,len(b)//1000,'KB')
        h,w=F[1].shape[:2]; g['fondos']=[[int(round(x)) for x in np.median(F[i][int(h*.03):int(h*.06),int(w*.1):int(w*.9)].reshape(-1,3),0)*255] for i in (1,2)]
        L=[]
        for i in (1,2): m=(F[i][:int(h*(.70 if HO else .87))].mean(-1)>.45); y=np.nonzero(m.mean(1)>.01)[0]; x=np.nonzero(m.mean(0)>.01)[0]; L.append([round(float(v),4) for v in (x[0]/w,y[0]/h,x[-1]/w,y[-1]/h)])
        g['palabras']=L; print(g['fondos'],L)
    else:
        C=json.load(open(FO+f'{O}-lejos/caja.json')); B=F[1][C['y']:C['y']+C['h'],C['x']:C['x']+C['w']]; tr=[]
        yy,xx=np.mgrid[0:C['h'],0:C['w']]; bo=np.clip(np.minimum(np.minimum(xx,C['w']-1-xx),np.minimum(yy,C['h']-1-yy))/(C['w']*.08),0,1)[...,None]
        for i in range(36):
            Wi=limpio(exr(FO+f'{O}-lejos/{i:03d}.exr')); a=np.clip(exr(FO+f'{O}-suelto/{i:03d}.exr')['Combined'][...,3:4],0,1)
            a=np.where(a>.985,1,np.where(a<.02,0,a)); Wi=grada(Wi.astype(np.float64),a[...,0]); d=(Wi-B); lu=d.mean(-1,keepdims=True); bl=B.mean(-1,keepdims=True)
            # fuera de la persona: su sombra sobre la T es negro con transparencia; lo que aclara, blanco con transparencia
            so=np.where(lu<0,np.clip(-lu/np.maximum(bl,.02),0,1),np.clip(lu/np.maximum(1-bl,.02),0,1))*(np.abs(lu)>.006); ce=cv2.dilate((a[...,0]>0).astype('u1'),np.ones((9,9),'u1'))[...,None]>0; so=np.where(ce&(lu>=0),0,so); so=cv2.GaussianBlur(so.astype(np.float32),(0,0),.8)[...,None]*bo; cs=np.where(lu<0,0.,1.)
            al=a+(1-a)*so; m=(a>.92).astype(np.float32); bl_=lambda x:cv2.GaussianBlur(x,(0,0),1.6); m2=bl_(m[...,0])[...,None]; de=bl_((Wi*m).astype(np.float32))/np.maximum(m2,1e-3); k=np.clip((a-.55)/.3,0,1); col=np.clip(np.where(m2>2e-3,de*(1-k)+np.clip((Wi-(1-a)*B)/np.maximum(a,.3),0,1)*k,Wi),0,1); co=(col*a+cs*(1-a)*so)/np.maximum(al,1e-4); tr.append(webp(np.dstack([u8(co[...,::-1]),u8(al)]),min(A.q+6,90),True))
            if i==20: np.savez_compressed('/tmp/pr.npz',W=u8(Wi),R=u8(co*al+B*(1-al)))
        paquete('lejos',tr); g['lejos'].update(caja=[C['x'],C['y'],C['w'],C['h']],ancho=C['W'],alto=C['H'],barra=barra(json.load(open(FO+f'{O}-lejos/000.json'))))
json.dump(g,open(GU,'w')); json.dump(g,open(DE+'guion.json','w'),separators=(',',':'))
