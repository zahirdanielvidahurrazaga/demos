# El arte del pase de la billetera, 358x448 pt al triple (medidas del «poster generic pass» de Apple). Arriba la persona, abajo queda libre para el código.
import cv2, numpy as np
from PIL import Image
P='/home/claude/demos/public/santuario/'; W,H=1074,1344
def guarda(a,n):
    im=Image.fromarray(np.clip(a,0,255).astype('uint8')); im.save(P+f'pase/{n}.webp',quality=84,method=6); return im
rng=np.random.default_rng(3); yy,xx=np.mgrid[0:H,0:W].astype('float32')
# Santuario: negro, luz de arriba y la barra roja de orilla a orilla
m=230; by=int(H*.195); cx=W/2
luz=np.exp(-(((xx-cx)/(W*.46))**2+((yy-H*.33)/(H*.30))**2))
a=np.stack([9+34*luz,9+33*luz,10+35*luz],-1); a+=rng.normal(0,1.3,a.shape[:2])[...,None]
g=np.interp(np.arange(11),[0,2.6,7.7,10],[0,1,2,3]); c=np.array([[255,128,120],[233,38,43],[165,14,20],[80,6,10]],'float32')
for i,t in enumerate(g):
    k=int(t); f=t-k; a[by-5+i]=c[k]*(1-f)+c[min(3,k+1)]*f
f=np.clip(np.minimum(xx[0],W-xx[0])/60,0,1)
p=Image.open(P+'camino/dominada.webp').convert('RGBA'); w=int(1.2*m); h=int(2.3*m); p=np.asarray(p.resize((w,h),Image.LANCZOS)).astype('float32')
x0=int(cx-w/2); y0=int(by-(-0.85+2.3/2)*m); al=p[...,3:]/255; h=min(h,H-y0); a[y0:y0+h,x0:x0+w]=a[y0:y0+h,x0:x0+w]*(1-al[:h])+p[:h,:,:3]*al[:h]
A=guarda(a,'santuario')
# Elite: el front lever sobre el agua
e=np.asarray(Image.open(P+'lugares/elite-v.webp').convert('RGB')).astype('float32'); k=W/1000; e=cv2.resize(e,(W,int(1800*k)),interpolation=cv2.INTER_CUBIC); y=int(440*k)-150; B=guarda(e[y:y+H],'elite')
# Cancún: la misma pared, más chica, con las orillas reflejadas
c=np.asarray(Image.open(P+'lugares/cancun-v.webp').convert('RGB')).astype('float32'); k=.78; c=cv2.resize(c,(int(1000*k),int(1800*k)),interpolation=cv2.INTER_AREA); d=(W-c.shape[1])//2+1; c=cv2.copyMakeBorder(c,0,0,d,d,cv2.BORDER_REFLECT_101)[:,:W]; y=int(228*k); c=c[y:y+H]
if c.shape[0]<H: c=cv2.copyMakeBorder(c,0,H-c.shape[0],0,0,cv2.BORDER_REFLECT_101)
c[:, :26]=c[:, 26:52][:, ::-1]
s=np.exp(-(((xx-W*1.02)/(W*.6))**2+((yy+H*.02)/(H*.34))**2))[...,None]; c=c*(1-s*.72)+np.array([255,170,70],'float32')*s*.72
C=guarda(c,'cancun')
t=Image.new('RGB',(W*3//3+40,H//3)); [t.paste(i.resize((W//3,H//3)),(j*(W//3+10),0)) for j,i in enumerate([A,B,C])]; t.save('/tmp/ser/pases.png')
