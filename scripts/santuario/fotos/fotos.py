"""De los renders a las fotos del sitio: poco grano, un punto de contraste y webp. python fotos.py"""
import os, numpy as np
from PIL import Image
S='/home/claude/persona/sitio/fin/'; P='/home/claude/persona/spa/fin/'; V='/tmp/pv/'; D='/home/claude/demos/public/santuario/'; os.makedirs(D+'secciones',exist_ok=True); rg=np.random.default_rng(3); falta=[]
def abre(*op):
    for f in op:
        if f and os.path.exists(f): return Image.open(f).convert('RGB'), f.startswith('/tmp') 
    return None, True
def guarda(im,sal,tam=None,q=82,grano=2.0,con=.06):
    if tam and im.size!=tam: im=im.resize(tam,Image.LANCZOS)
    a=np.asarray(im).astype(np.float32); x=a/255; x=x+con*(x-.5)*4*x*(1-x); a=x*255; g=rg.normal(0,1,a.shape[:2])[...,None]; lum=a.mean(2,keepdims=True)/255; a=a+g*grano*(.35+1.3*np.sqrt(np.clip(lum*(1-lum),0,1)))*(lum>.004); Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(D+sal,quality=q,method=6); print(sal,im.size,os.path.getsize(D+sal)//1024,'KB')
def recorta(im,x0,y0,x1,y1): w,h=im.size; return im.crop((round(x0*w),round(y0*h),round(x1*w),round(y1*h)))
def pon(sal,op,tam=None,cor=None,**k):
    im,prov=abre(*op)
    if im is None: falta.append(sal); return
    if prov: falta.append(sal+' (provisional)')
    if cor: im=recorta(im,*cor)
    guarda(im,sal,tam,**k)
pon('lugares/santuario-h.webp',[S+'santuario2-h.png']); pon('lugares/santuario-v.webp',[S+'santuario2-v.png'])
pon('lugares/spa-h.webp',[P+'spa-h.png',V+'spa-h.png'],(2560,1440)); pon('lugares/spa-v.webp',[P+'spa-v.png',V+'spa-v.png'],(1080,1920)); pon('lugares/sauna.webp',[P+'sauna.png',V+'sauna.png'],(2240,1260)); pon('lugares/agua.webp',[P+'agua.png',V+'agua.png'],(2240,1260))
pon('secciones/fuerza.webp',[S+'fuerza.png',V+'fuerza.png'],(1200,1420)); pon('secciones/tecnica.webp',[S+'tecnica.png',V+'tecnica.png'],(1200,1420))
n=[abre(S+f'n-{q}.png',V+f'n-{q}.png')[0] for q in ('encogido','unapierna','front')]
if all(n): 
    c=Image.new('RGB',(1200,1420)); [c.paste(im.resize((888,370)),(156,10+i*325)) for i,im in enumerate(n)]; guarda(c,'secciones/niveles.webp')
else: falta.append('niveles')
pon('secciones/clases.webp',[S+'santuario2-h.png'],(2000,1125),(.0,.02,1,.985)); pon('secciones/abierto.webp',[P+'s-abierto.png','/tmp/ab.png'],(2000,1125)); pon('secciones/kids.webp',[P+'s-kids.png','/tmp/ki.png'],(2000,1125)); pon('secciones/personal.webp',[S+'personal.png',S+'elite-h.png'])
pon('secciones/fondo-elite.webp',[P+'spa-h.png',V+'spa-h.png'],(1920,1080)); pon('secciones/fondo-santuario.webp',[P+'s-abierto.png','/tmp/ab.png'],(1920,1080)); pon('secciones/fondo-cancun.webp',[P+'c-fondo.png','/tmp/fo.png'],(1920,1080),con=0)
pon('secciones/cancun-0.webp',[P+'c0.png',S+'cancun-h.png'],(1200,1200),None if os.path.exists(P+'c0.png') else (.40,.10,.9625,1.0),con=0); pon('secciones/cancun-1.webp',[P+'c1.png','/tmp/hy.png'],(1200,1200),con=0); pon('secciones/cancun-2.webp',[P+'c2.png','/tmp/ks.png'],(1200,1200),con=0)
print('FALTA',falta)
