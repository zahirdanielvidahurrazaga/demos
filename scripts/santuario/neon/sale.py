"""Pasa las dos fotos del letrero a webp, con el resplandor que deja el tubo en la cámara. python sale.py <carpeta con si.png y no.png> <public/santuario/letrero>"""
import sys, os, numpy as np
from PIL import Image, ImageFilter
D, S = sys.argv[1:3]; os.makedirs(S, exist_ok=True)
for q in ('si', 'no'):
    im = Image.open(f'{D}/{q}.png').convert('RGB'); a = np.asarray(im).astype(np.float32) / 255
    if q == 'si':
        w = im.width; fuerte = np.clip((a.max(2) - .62) / .38, 0, 1)[..., None] * a; f = Image.fromarray((fuerte * 255).astype(np.uint8)); suma = 0
        for r, k in ((.004, .30), (.014, .34), (.05, .42)): suma = suma + np.asarray(f.filter(ImageFilter.GaussianBlur(w * r))).astype(np.float32) / 255 * k * np.array([1.0, .62, .46])
        a = 1 - (1 - a) * (1 - np.clip(suma, 0, 1))
        a = a + np.random.default_rng(3).normal(0, .5 / 255, a.shape)
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); im.save(f'{S}/{q}.webp', quality=84, method=6)
    W, H = im.size; x = int(W * .5 - H * .47); v = im.crop((x, 0, x + int(H * .94), H)).resize((1015, 1080), Image.LANCZOS); v.save(f'{S}/{q}-v.webp', quality=82, method=6)
    print(q, [os.path.getsize(f'{S}/{q}{e}.webp') // 1024 for e in ('', '-v')])
