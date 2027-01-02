"""Pasa los relojes a webp con fondo transparente. python sale.py <carpeta con f-*.png> <public/santuario/reloj>"""
import sys, os, glob
from PIL import Image
D, S = sys.argv[1:3]; os.makedirs(S, exist_ok=True)
for f in sorted(glob.glob(f'{D}/f-*.png')):
    n = os.path.basename(f)[2:-4]; im = Image.open(f).convert('RGBA')
    if n.startswith('t-'): im = im.resize((560, 560), Image.LANCZOS)
    im.save(f'{S}/{n}.webp', quality=86, alpha_quality=92, method=6); print(n, im.size, os.path.getsize(f'{S}/{n}.webp') // 1024, 'KB')
