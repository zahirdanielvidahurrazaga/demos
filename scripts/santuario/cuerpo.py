# LA PERSONA de la portada «Letra»: recorta la foto y la pasa a blanco y negro con volumen.
# Uso:  python cuerpo.py foto.png public/santuario/cuerpo.webp      (pip install opencv-python-headless pillow numpy scipy)
# La foto es Pexels 4662470 (Elina Fairytale, licencia libre) a 904x1329; los puntos de abajo están medidos sobre ese tamaño.
import sys, tempfile, os
FOTO, SALE = sys.argv[1], sys.argv[2]
CORTE = os.path.join(tempfile.mkdtemp(), 'corte.png')

# 1. recorte
import cv2,numpy as np
im=cv2.imread(FOTO); print(im.shape)
im=im[24:1306,24:880]; h,w=im.shape[:2]
m=np.full((h,w),cv2.GC_BGD,np.uint8)
ox,oy=24,24
def poly(p,v): cv2.fillPoly(m,[np.array([(x-ox,y-oy) for x,y in p],np.int32)],v)
# zona probable amplia
poly([(415,245),(525,245),(535,640),(565,640),(560,800),(545,960),(575,1040),(580,1140),(590,1270),(615,1275),(612,1306),(505,1306),(505,1270),(515,1160),(495,1135),(400,1135),(385,1150),(362,1270),(395,1275),(395,1306),(285,1306),(290,1270),(305,1140),(315,1040),(340,900),(360,810),(340,780),(345,640),(375,640)],cv2.GC_PR_FGD)
# seguro cuerpo
for p in [[(440,290),(455,290),(455,345),(440,400),(425,540),(400,650),(385,650),(415,520)],[(480,290),(498,290),(495,350),(505,480),(515,640),(485,650),(485,540),(480,400)],
 [(370,665),(545,660),(540,785),(365,775)],[(390,800),(515,800),(530,930),(535,1000),(370,1000),(375,900)],[(420,1040),(480,1040),(480,1100),(455,1115),(425,1090)],
 [(345,1030),(370,1040),(350,1150),(338,1270),(322,1270),(332,1130)],[(530,1030),(552,1050),(552,1130),(568,1270),(552,1270),(535,1130)]]:
    poly(p,cv2.GC_FGD)
bg=np.zeros((1,65));fg=np.zeros((1,65))
cv2.grabCut(im,m,None,bg,fg,8,cv2.GC_INIT_WITH_MASK)
a=np.where((m==1)|(m==3),255,0).astype(np.uint8)
# solo pieza grande
n,l,s,_=cv2.connectedComponentsWithStats(a); k=1+np.argmax(s[1:,4]); a=np.where(l==k,255,0).astype(np.uint8)
cv2.fillPoly(a,[np.array([(441,322),(447,330),(455,362),(449,420),(449,480),(444,560),(441,640),(433,668),(428,640),(430,560),(434,480),(434,420),(432,370)],np.int32)],0)
a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
a=cv2.erode(a,np.ones((3,3),np.uint8)); a=cv2.GaussianBlur(a,(0,0),1.1)
out=np.dstack([im,a]); cv2.imwrite(CORTE,out)

# 2. orilla limpia, blanco y negro, volumen
import cv2,numpy as np
from PIL import Image,ImageOps,ImageFilter
c=Image.open(CORTE); b=c.getchannel('A').getbbox(); m=8; b=(b[0]-m,b[1]-m,b[2]+m,b[3]); c=c.crop(b); print('recorte',b,c.size)
w,h=c.size; K=1.6; W,H=round(w*K),round(h*K)
from scipy.ndimage import gaussian_filter1d as gf
m0=(np.asarray(c.getchannel('A'))>120).astype(np.uint8)*255
m0=cv2.morphologyEx(m0,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
m0=np.pad(m0,20); cs,_=cv2.findContours(m0,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cs=max(cs,key=cv2.contourArea)[:,0,:].astype(float)-20
a=np.zeros((H*2,W*2),np.uint8)
def suave(cs):
    n=len(cs); y=cs[:,1]; f=gf(cs,2.2,axis=0,mode='wrap'); g_=gf(cs,11,axis=0,mode='wrap'); med=gf(cs,5,axis=0,mode='wrap')
    p=np.clip((y-60)/40,0,1)*np.clip((1000-y)/25,0,1)            # pies y manos: poco suavizado
    q=1-np.clip(1-np.abs(y-470)/95,0,1)**.5                        # short: medio
    c1=g_*q[:,None]+med*(1-q[:,None]); return c1*p[:,None]+f*(1-p[:,None])
cs=suave(cs); cv2.fillPoly(a,[np.round((cs+.5)*K*2*16).astype(np.int32)],255,cv2.LINE_AA,4)
# hueco entre las piernas (se dibuja a mano, limpio)
hu=np.array([(181,84),(187,108),(192,140),(188.5,190),(187,250),(183,330),(179.5,400),(169,462),(162,400),(161.5,330),(164.5,250),(165.5,190),(166,135)],float); hu=np.repeat(hu,12,0); hu=gf(hu,10,axis=0,mode='wrap')
cv2.fillPoly(a,[np.round((hu+.5)*K*2*16).astype(np.int32)],0,cv2.LINE_AA,4)
cv2.fillPoly(a,[np.round((np.array([(178,52),(180.5,52),(181.5,84),(178.5,84)],float)+.5)*K*2*16).astype(np.int32)],0,cv2.LINE_AA,4)
a=cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255; a=cv2.GaussianBlur(a,(0,0),1.0); a=np.clip((a-.25)/.7,0,1)
g=c.convert('RGB').resize((W,H),Image.LANCZOS); g=np.asarray(g.convert('L')).copy(); g[660:700,398:425]=np.median(g[700:730,380:410]); g=cv2.bilateralFilter(g,7,10,4).astype(np.float32)/255
v=g[a>.9]; lo,hi=np.percentile(v,1.5),np.percentile(v,99); g=np.clip((g-lo)/(hi-lo),0,1)
s=cv2.GaussianBlur(g,(0,0),2.2); g=np.clip(g+(g-s)*.7,0,1)            # nitidez
s=cv2.GaussianBlur(g,(0,0),60); g=np.clip(g+(g-s)*.22,0,1)            # volumen
g=np.clip(g**1.12,0,1); g=g*g*(3-2*g)*.55+g*.45
d=cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5); g=g*(1-.52*np.exp(-(d/9.)**1.2)); g=g*(1-.10*np.exp(-d/34.))
o=np.array([13,11,11.]);k=np.array([246,241,232.]); g=np.clip(g+np.random.default_rng(3).normal(0,.016,g.shape)*(1-np.abs(2*g-1)*.6),0,1); rgb=o+(k-o)*g[...,None]
im=Image.fromarray(np.dstack([rgb,a*255]).astype('uint8'),'RGBA'); im.save(SALE,quality=90,method=6)
ys,xs=np.where(a[-40:]>.5); print('manos x',xs.min()/W,xs.max()/W,'tam',W,H)
