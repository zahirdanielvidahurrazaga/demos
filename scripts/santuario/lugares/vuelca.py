"""De las fotos finales a lo que usa la página (webp)."""
from PIL import Image; import os,sys
D='/home/claude/persona/sitio/fin/'; P='/home/claude/demos/public/santuario/'
for n in ('colgado','dominada','front','arriba','manos'):
    if os.path.exists(D+f'p-{n}.png'): i=Image.open(D+f'p-{n}.png'); i.save(P+f'camino/{n}.webp',quality=86,alpha_quality=92,method=6); print(n,i.size,os.path.getsize(P+f'camino/{n}.webp')//1024)
for n in ('santuario','elite','cancun','agua'):
    for o in 'hv':
        f=D+f'{n}-{o}.png'
        if os.path.exists(f): i=Image.open(f).convert('RGB'); i.save(P+f'lugares/{n}-{o}.webp',quality=91,method=6); print(n,o,i.size,os.path.getsize(P+f'lugares/{n}-{o}.webp')//1024)
