"""El sauna y la tina, de foto a webp. python sale.py <carpeta con f-*.png> <public/santuario>"""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D, S = sys.argv[1:3]; rg = np.random.default_rng(5)
def sale(f, a, tam, q=80, caja=None):
    p = f'{D}/f-{f}.png'
    if not os.path.exists(p): print('falta', f); return
    im = Image.open(p).convert('RGB'); w, h = im.size
    if caja: im = im.crop((round(caja[0] * w), round(caja[1] * h), round(caja[2] * w), round(caja[3] * h)))
    if f == 'sauna': z = np.asarray(im).copy(); y0, y1, x0, x1 = round(.755 * h), round(.80 * h), round(.374 * w), round(.405 * w); t = z[y0:y1, x0:x1].astype(np.float32); z[y0:y1, x0:x1] = np.where(t.min(2, keepdims=True) > 120, t * .42, t); im = Image.fromarray(z)   # la bisagra de abajo no deslumbra
    if f == 'agua':   # el agua se ve fría, no blanca
        z = np.asarray(im).copy(); y0, y1, x0, x1 = (round(v * h / 1080) for v in (350, 400, 105, 151)); t = z[y0:y1, x0:x1].astype(np.float32); z[y0:y1, x0:x1] = np.where(t.min(2, keepdims=True) > 90, t * .36, t); im = Image.fromarray(z)   # la bisagra
        m = Image.new('L', (w, h)); ImageDraw.Draw(m).polygon([(a * w / 1920, b * h / 1080) for a, b in ((500, 700), (930, 485), (1412, 560), (1400, 600), (1150, 872), (1090, 878))], fill=255); m = np.asarray(m.filter(ImageFilter.GaussianBlur(w / 320))).astype(np.float32)[..., None] / 255
        z = np.asarray(im).astype(np.float32) / 255; l = np.clip((z.mean(2, keepdims=True) - .45) / .5, 0, 1); b = np.asarray(im.filter(ImageFilter.GaussianBlur(w / 90))).astype(np.float32) / 255; z = z * (1 - m * l * np.array([.3, .14, .07], np.float32)) + m * 1.1 * (z - b); im = Image.fromarray((np.clip(z, 0, 1) * 255).astype(np.uint8))
    im = im.resize(tam, Image.LANCZOS); x = np.asarray(im).astype(np.float32) / 255; x = x + .07 * (x - .5) * 4 * x * (1 - x); lum = x.mean(2, keepdims=True); x = x + rg.normal(0, 1, x.shape[:2])[..., None] * (1.5 / 255) * np.sqrt(np.clip(lum * (1 - lum), 0, 1)) * 2
    Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{S}/{a}.webp', quality=q, method=6); print(a, tam, os.path.getsize(f'{S}/{a}.webp') // 1024, 'KB')
sale('jardin', 'lugares/spa-h', (2560, 1440), 78); sale('alto', 'lugares/spa-v', (1080, 1920), 78); sale('sauna', 'lugares/barril', (1600, 900)); sale('dentro', 'lugares/sauna', (1920, 1080)); sale('agua', 'lugares/agua', (1920, 1080))
sale('jardin', 'secciones/fondo-elite', (1920, 1080), 72)
