"""De los cuadros de portada2.py a lo que baja la página. python empaca2.py <h|v> <quietas|persona> [--n 71|36]
Deja public/santuario/portada/<o>/{palabra,logo,quieto}.webp y persona.bin, y los números en src/demo/santuario/portadas/pelicula/guion.js"""
import sys,os,json,argparse,io,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'/home/claude/persona/foto'); from tono import grada
ap=argparse.ArgumentParser(); ap.add_argument('o'); ap.add_argument('que'); ap.add_argument('--n',type=int,default=71); A=ap.parse_args()
FO='/home/claude/persona/foto/an2/'; O=A.o; DE=f'/home/claude/demos/public/santuario/portada/{O}/'; os.makedirs(DE,exist_ok=True); GU=FO+f'guion-{O}.json'; g=json.load(open(GU)) if os.path.exists(GU) else {}
av=sys.argv; sys.argv=['t',f'{O}-lejos','0','an/x']; ns={}; exec(open('/home/claude/persona/foto/teje.py').read().split("if __name__=='__main__'")[0],ns); sys.argv=av; ver,lz,OpenEXR=ns['ver'],ns['lz'],ns['OpenEXR']
def exr(p): c={}; [c.update({k.split('.',1)[1]:v.pixels for k,v in q.channels.items()}) for q in OpenEXR.File(p).parts]; return c
def limpio(c): n=c['Combined'][...,:3].astype(np.float32); x=np.stack([c[f'Denoising Normal.{k}'] for k in 'XYZ'],-1); return ver(np.maximum(lz.limpia(n,np.clip(c['Denoising Albedo'],0,1),x),0))
u8=lambda a:(np.clip(a,0,1)*255+.5).astype('u1')
def webp(im,q,alfa=False): b=io.BytesIO(); Image.fromarray(im).save(b,'WEBP',quality=q,method=6,**(dict(alpha_quality=90,exact=False) if alfa else {})); return b.getvalue()
def dedos(F,umb=.45):
    m=F.mean(-1)>umb; y=np.nonzero(m.mean(1)>.004)[0]; x=np.nonzero(m.mean(0)>.004)[0]; return x,y
cF=f'{FO}{O}-fondo/001.npy'
def fondo():
    if not os.path.exists(cF): np.save(cF,limpio(exr(f'{FO}{O}-fondo/001.exr')).astype('f4'))
    return np.load(cF)
if A.que=='quietas':
    F=fondo(); h,w=F.shape[:2]; m=F[:int(h*(.70 if O=='h' else .87))].mean(-1)>.72; y=np.nonzero(m.mean(1)>.01)[0]; x=np.nonzero(m.mean(0)>.01)[0]
    b=webp(u8(F),82); open(DE+'palabra.webp','wb').write(b); g.update(ancho=w,alto=h,palabra=[int(x[0]),int(y[0]),int(x[-1]),int(y[-1])]); print('palabra',F.shape,len(b)//1000,'KB',g['palabra'])
    if O=='h' and os.path.exists(FO+'h-simbolo2/001.exr'):
        L=limpio(exr(FO+'h-simbolo2/001.exr')); mas=L.shape[0]-h; z=L[:mas+g['palabra'][1]-6]; ro=np.clip((z[...,0]-z[...,1]-.08)/.08,0,1)[...,None]; v=z.max(-1,keepdims=True); med=np.median(v[ro>.9]); z[:]=z*(1-ro)+ro*np.array([.70,.155,.155])*(v/med); m=L[:mas+g['palabra'][1]-4].mean(-1)>.12; y=np.nonzero(m.any(1))[0]; b=webp(u8(L),82); open(DE+'logo.webp','wb').write(b); g.update(mas=mas,punta=int(y[0])); print('logo',L.shape,len(b)//1000,'KB punta',y[0]); d=np.abs(L[mas+300:]-F[300:]).mean(); print('dif con la palabra sola',d)
else:
    C=json.load(open(f'{FO}{O}-lejos/caja.json')); F=fondo(); B=F[C['y']:C['y']+C['h'],C['x']:C['x']+C['w']]; ims=[]; paso=2 if A.n==36 else 1; ii=list(range(0,71,paso))
    yy,xx=np.mgrid[0:C['h'],0:C['w']]; bo=np.clip(np.minimum(np.minimum(xx,C['w']-1-xx),np.minimum(yy,C['h']-1-yy))/(C['w']*.08),0,1)[...,None]
    lb=B.mean(-1).astype(np.float32); gr=cv2.morphologyEx(lb,cv2.MORPH_GRADIENT,np.ones((3,3),'u1')); fi=(1-np.clip(cv2.GaussianBlur(cv2.dilate((gr>.07).astype(np.float32),np.ones((5,5),'u1')),(0,0),1.2)*1.3,0,1))[...,None]
    for i in ii:
        f=f'{FO}{O}-persona-{i:03d}.png'
        if not os.path.exists(f):
            W=limpio(exr(f'{FO}{O}-lejos/{i:03d}.exr')); a=np.clip(exr(f'{FO}{O}-suelto/{i:03d}.exr')['Combined'][...,3:4],0,1).astype(np.float64); a=np.where(a>.985,1,np.where(a<.02,0,a)); W=grada(W.astype(np.float64),a[...,0]); d=W-B; lu=d.mean(-1,keepdims=True); bl=B.mean(-1,keepdims=True)
            so=np.where(lu<0,np.clip(-lu/np.maximum(bl,.02),0,1),np.clip(lu/np.maximum(1-bl,.02),0,1))*(np.abs(lu)>.006); ce=cv2.dilate((a[...,0]>0).astype('u1'),np.ones((9,9),'u1'))[...,None]>0; so=np.where(ce&(lu>=0),0,so)[...,0].astype(np.float32); so=np.where(ce[...,0],so,cv2.morphologyEx(so,cv2.MORPH_OPEN,np.ones((7,7),'u1')))*fi[...,0]; so=cv2.GaussianBlur(so,(0,0),1.1)[...,None]*bo; cs=np.where(lu<0,0.,1.)
            al=a+(1-a)*so; m=(a>.92).astype(np.float32); bl_=lambda x:cv2.GaussianBlur(x,(0,0),1.6); m2=bl_(m[...,0])[...,None]; de=bl_((W*m).astype(np.float32))/np.maximum(m2,1e-3); k=np.clip((a-.55)/.3,0,1); col=np.clip(np.where(m2>2e-3,de*(1-k)+np.clip((W-(1-a)*B)/np.maximum(a,.3),0,1)*k,W),0,1); co=(col*a+cs*(1-a)*so)/np.maximum(al,1e-4); cv2.imwrite(f,np.dstack([u8(co),u8(al)])[...,[2,1,0,3]])
        ims.append(cv2.imread(f,-1)[...,[2,1,0,3]])
    al=np.max([x[...,3] for x in ims],0)>5; y=np.nonzero(al.any(1))[0]; x=np.nonzero(al.any(0))[0]; y0,y1,x0,x1=max(y[0]-2,0),y[-1]+3,max(x[0]-2,0),x[-1]+3; tr=[webp(q[y0:y1,x0:x1],80,True) for q in ims]; c=[0]
    for t in tr: c.append(c[-1]+len(t))
    open(DE+'persona.bin','wb').write(b''.join(tr)); g['persona']=dict(caja=[int(C['x']+x0),int(C['y']+y0),int(min(x1,C['w'])-x0),int(min(y1,C['h'])-y0)],cortes=c); print('persona',len(tr),round(c[-1]/1e6,2),'MB',g['persona']['caja'])
    q=ims[len(ims)//3]; R=F.copy(); s=R[C['y']:C['y']+C['h'],C['x']:C['x']+C['w']]; a=q[...,3:]/255; s[:]=s*(1-a)+q[...,:3]/255*a; b=webp(u8(R),80); open(DE+'quieto.webp','wb').write(b); print('quieto',len(b)//1000,'KB')
    cv2.imwrite(FO+f'ver-{O}.png',u8(R)[...,::-1])
json.dump(g,open(GU,'w')); G={k:json.load(open(FO+f'guion-{k}.json')) for k in 'hv' if os.path.exists(FO+f'guion-{k}.json')}
open('/home/claude/demos/src/demo/santuario/portadas/pelicula/guion.js','w').write('// GENERADO por scripts/santuario/pelicula/empaca2.py. h = pantalla ancha, v = parada. `palabra` = dónde quedan las letras en la foto; `mas` y `punta` = lo que la foto con el símbolo trae de más arriba y dónde empieza; `persona` = su recorte y dónde corta cada postura.\nexport const GUION = '+json.dumps(G,separators=(',',':'))+';\n')
