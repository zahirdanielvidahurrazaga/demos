"""Pasa las fotos del letrero a webp, con el resplandor que deja el tubo en la cámara. python sale.py <carpeta con f-si-h, f-no-h, f-si-p y f-no-p .png> <public/santuario/letrero>"""
import sys, os, numpy as np
from PIL import Image, ImageFilter
D, S = sys.argv[1:3]; os.makedirs(S, exist_ok=True)
for q in ('si', 'no'):
    for e in ('h', 'p'):
        if not os.path.exists(f'{D}/f-{q}-{e}.png'): print('falta', q, e); continue
        im = Image.open(f'{D}/f-{q}-{e}.png').convert('RGB'); im = im.resize((2400, 1350), Image.LANCZOS) if e == 'h' else im; a = np.asarray(im).astype(np.float32) / 255
        if q == 'si':
            w = max(im.size) * .8; fuerte = np.clip((a.max(2) - .66) / .34, 0, 1)[..., None] * a; f = Image.fromarray((fuerte * 255).astype(np.uint8)); suma = 0
            for r, k in ((.003, .16), (.012, .26), (.045, .34)): suma = suma + np.asarray(f.filter(ImageFilter.GaussianBlur(w * r))).astype(np.float32) / 255 * k * np.array([1.0, .70, .30])
            a = 1 - (1 - a) * (1 - np.clip(suma, 0, 1)); a = a + np.random.default_rng(3).normal(0, .5 / 255, a.shape)
        if e == 'p': H, W = a.shape[:2]; y0, y1, x0 = int(H * .362), int(H * .382), int(W * .93); a[y0:y1, x0:] = a[y0 - (y1 - y0):y0, x0:]   # se tapa la punta de la barra, que apenas asoma
        im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); im.save(f'{S}/{q}-{e}.webp', quality=82, method=6); va = [f'{q}-{e}']
        if e == 'h': W, H = im.size; x = int(W * .5 - H * .47); im.crop((x, 0, x + int(H * .94), H)).resize((1015, 1080), Image.LANCZOS).save(f'{S}/{q}-v.webp', quality=80, method=6); va.append(f'{q}-v')
        print([(n, os.path.getsize(f'{S}/{n}.webp') // 1024) for n in va])
