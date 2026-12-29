# junta los renders en public/santuario: s/e (imagen) y zs/ze (profundidad), h (compu) y v (celular)
import sys
from PIL import Image, ImageFilter
D='/home/claude/demos/public/santuario/'
import os
os.makedirs(D,exist_ok=True)
for m,l in (('santuario','s'),('elite','e')):
    for f,(w,h) in (('h',(1920,1080)),('v',(1080,1920))):
        a=f'final/{l}-{f}.png'; b={'santuario':'s','elite':'e'}[m]+('2' if f=='h' else 'v'); a=a if os.path.exists(a) else f'pruebas/{b}.png'
        Image.open(a).convert('RGB').resize((w,h),Image.LANCZOS).save(f'{D}{l}-{f}.webp',quality=84,method=6)
        z=f'final/z-{l}-{f}.png'; z=z if os.path.exists(z) else f'rapido/z-{m}-{f}.png'
        # la orilla cercana manda un poco de más, para que al asomarse no se le pegue el fondo
        Image.open(z).convert('L').resize((w//2,h//2),Image.BICUBIC).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.2)).save(f'{D}z{l}-{f}.webp',quality=90,method=6)
        print(a,z)
