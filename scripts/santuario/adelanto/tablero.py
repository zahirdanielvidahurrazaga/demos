"""Junta capturas en un tablero con título y pies. Uso: tablero.py fila|apila salida.jpg "Título" captura|recorte|pie [captura|recorte|pie …]  (recorte = x0,y0,x1,y1 en puntos de la captura, o vacío)."""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W = '/home/claude/persona/fuentes/t/mona-vf.ttf'
def letra(t, peso=430, ancho=108):
    f = ImageFont.truetype(W, t); ejes = [a['name'] for a in f.get_variation_axes()]
    f.set_variation_by_axes([{b'Weight': peso, b'Width': ancho}.get(n if isinstance(n, bytes) else n.encode(), a['default']) for n, a in zip(ejes, f.get_variation_axes())]); return f
def apila(sal, titulo, piezas, ancho=1560, m=84, gap=54):
    ims = []; H = m + 96
    for ruta, rec, pie in piezas:
        im = Image.open(ruta).convert('RGB'); im = im.crop(tuple(int(v) for v in rec.split(','))) if rec else im; w = ancho - 2 * m; im = im.resize((w, im.height * w // im.width), Image.LANCZOS); ims.append((im, pie)); H += 58 + im.height + gap
    T = Image.new('RGB', (ancho, H + m - gap), '#07090c'); d = ImageDraw.Draw(T); d.text((m, m - 14), titulo, font=letra(56, 400), fill='#eef2f5'); y = m + 96
    for im, pie in ims:
        d.text((m + 2, y), pie, font=letra(30, 450), fill='#a9b4bd'); y += 58; k = Image.new('L', (im.width * 2, im.height * 2), 0); ImageDraw.Draw(k).rounded_rectangle((0, 0, im.width * 2 - 1, im.height * 2 - 1), 44, fill=255); T.paste(im, (m, y), k.resize(im.size, Image.LANCZOS)); y += im.height + gap
    T.save(sal, quality=92)
def tablero(sal, titulo, piezas, ancho=2000, m=90, gap=60, alto=None):
    ims = []
    for ruta, rec, pie in piezas:
        im = Image.open(ruta).convert('RGB')
        if rec: im = im.crop(tuple(int(v) for v in rec.split(',')))
        ims.append((im, pie))
    util = ancho - 2 * m - gap * (len(ims) - 1); s = util / sum(i.width / i.height for i, _ in ims); h = int(min(s, alto) if alto else s)
    H = m + 74 + 56 + h + 74 + m - 20; T = Image.new('RGB', (ancho, H), '#07090c'); d = ImageDraw.Draw(T); d.text((m, m - 14), titulo, font=letra(58, 400), fill='#eef2f5'); y = m + 74 + 40
    total = sum(int(i.width * h / i.height) for i, _ in ims) + gap * (len(ims) - 1); x = (ancho - total) // 2
    for im, pie in ims:
        w = int(im.width * h / im.height); q = im.resize((w, h), Image.LANCZOS); k = Image.new('L', (w * 2, h * 2), 0); ImageDraw.Draw(k).rounded_rectangle((0, 0, w * 2 - 1, h * 2 - 1), 44, fill=255); T.paste(q, (x, y), k.resize((w, h), Image.LANCZOS)); d.text((x + 4, y + h + 24), pie, font=letra(30, 450), fill='#a9b4bd'); x += w + gap
    T.save(sal, quality=92)
if __name__ == '__main__': (apila if sys.argv[1] == 'apila' else tablero)(sys.argv[2], sys.argv[3], [tuple(a.split('|')) for a in sys.argv[4:]])
