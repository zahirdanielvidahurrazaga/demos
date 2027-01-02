"""Pasa los relojes a webp con fondo transparente. python sale.py <carpeta con f-*.png> <public/santuario/reloj>"""
import sys, os, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D, S = sys.argv[1:3]; os.makedirs(S, exist_ok=True)
for f in sorted(glob.glob(f'{D}/f-*.png')):
    n = os.path.basename(f)[2:-4]; im = Image.open(f).convert('RGBA')
    if n.startswith('t-'): im = im.resize((560, 560), Image.LANCZOS)
    if n in ('t-cuadrado', 't-redondo'):   # el reflejo de la ventana, a media luz: que se note el vidrio sin comerse la pantalla
        z = np.asarray(im).astype(np.float32); L = Image.new('L', im.size); ImageDraw.Draw(L).polygon({'t-cuadrado': [(360, 172), (394, 176), (399, 262), (364, 240)], 't-redondo': [(350, 182), (376, 190), (397, 220), (410, 250), (410, 272), (364, 252)]}[n], fill=255)
        m = np.asarray(L.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)[..., None] / 255; frio = np.clip((z[..., 2:3] - z[..., :1] - 6) / 14, 0, 1); z[..., :3] *= 1 - .66 * m * (1 - frio); im = Image.fromarray(z.astype(np.uint8), 'RGBA')
    im.save(f'{S}/{n}.webp', quality=86, alpha_quality=92, method=6); print(n, im.size, os.path.getsize(f'{S}/{n}.webp') // 1024, 'KB')
