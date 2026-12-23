"""El boceto a lápiz de cada pintura de la temporada (23-dic-2026).

Sale de public/arda/cuadros/<obra>.webp y queda en public/arda/cuadros/boceto/<obra>.webp:
solo el grafito, con transparencia; el lino lo pone el sitio. Lo usan los centros de control
(Anfitrión y Dueño): el cuadro está a lápiz y se pinta conforme llega la gente o se vende la noche.
También deja las copias chicas (chico/ y boceto/chico/) para el calendario del Dueño: 22 cuadros
de 720 px pesaban 4 MB. En las chicas el lápiz va más cargado, si no se pierde.
Al agregar una obra nueva:  python3 scripts/arda/bocetos.py <obra>  (pide numpy, scipy y Pillow)
"""
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

RAIZ = Path(__file__).resolve().parents[2] / 'public' / 'arda' / 'cuadros'
SALE = RAIZ / 'boceto'
W, H = 480, 600
CHICO = (264, 330)
GRAFITO = (52, 43, 37)


def ruido(rng, s, forma=(H, W)):
    r = nd.gaussian_filter(rng.standard_normal(forma).astype(np.float32), s)
    return r / (np.abs(r).max() + 1e-6)


def liso(a, talla=9, veces=3):
    """quita las cerdas del óleo y deja las orillas"""
    for _ in range(veces):
        a = nd.median_filter(a, talla)
    return a


def orillas(rgb):
    """contorno por canal: un rojo sobre azul cuenta aunque tengan la misma luz"""
    f = np.zeros((H, W), np.float32)
    for c in range(3):
        a = nd.gaussian_filter(liso(rgb[..., c]), 1.3)
        gx, gy = nd.sobel(a, 1), nd.sobel(a, 0)
        f = np.maximum(f, np.hypot(gx, gy))
    return f


def tiembla(a, rng, cuanto):
    """la mano no traza derecho: cada línea se mueve un poco"""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    return nd.map_coordinates(a, [y + ruido(rng, 11) * cuanto, x + ruido(rng, 11) * cuanto], order=1, mode='nearest')


def boceto(ruta):
    rgb = np.asarray(Image.open(ruta).convert('RGB').resize((W, H), Image.LANCZOS), np.float32) / 255
    rng = np.random.default_rng(sum(map(ord, ruta.stem)))
    f = orillas(rgb)
    # cresta: solo el centro de cada orilla, para que quede línea y no mancha
    cresta = np.clip(f - 0.72 * nd.maximum_filter(f, 7), 0, None)
    fuerza = np.clip((f - 0.18) / 0.85, 0, 1) ** 0.6
    linea = nd.gaussian_filter(np.clip(cresta / (0.28 * nd.maximum_filter(f, 7) + 0.05), 0, 1) * fuerza, 0.75)
    linea = np.clip(linea * 1.75, 0, 1)
    trazo = np.maximum(tiembla(linea, rng, 3.2), 0.55 * tiembla(linea, rng, 6.5))  # repasado dos veces
    # sombra de lápiz: rayas en diagonal y solo donde la pintura es de verdad oscura
    gris = nd.gaussian_filter(liso(rgb @ np.array([.3, .59, .11], np.float32), 11, 2), 5)
    oscuro = np.clip((0.40 - gris) / 0.40, 0, 1)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    raya = np.clip(np.sin((x * 0.86 + y + ruido(rng, 14) * 16) * 2 * np.pi / 8.5) * 1.6 - .35, 0, 1)
    carga = np.clip(.62 + ruido(rng, 22) * .9, 0, 1)
    sombra = oscuro * raya * carga * 0.30
    papel = np.clip(.80 + ruido(rng, .8) * 1.1, .15, 1)  # el grafito solo agarra en lo alto del lino
    tinta = np.clip(trazo * 0.92 + sombra * (1 - trazo), 0, 1) * papel
    sal = np.dstack([np.full((H, W), g, np.uint8) for g in GRAFITO] + [(np.clip(tinta, 0, 1) * 255).astype(np.uint8)])
    for d in (SALE / 'chico', RAIZ / 'chico'):
        d.mkdir(parents=True, exist_ok=True)
    fuera = SALE / ruta.name
    im = Image.fromarray(sal)
    im.save(fuera, 'WEBP', quality=40, alpha_quality=50, method=6)
    r, g, b, a = im.resize(CHICO, Image.LANCZOS).split()
    a = a.point(lambda v: min(255, int(v * 1.9)))
    Image.merge('RGBA', (r, g, b, a)).save(SALE / 'chico' / ruta.name, 'WEBP', quality=30, alpha_quality=22, method=6)
    Image.open(ruta).convert('RGB').resize(CHICO, Image.LANCZOS).save(RAIZ / 'chico' / ruta.name, 'WEBP', quality=74, method=6)
    return f'{ruta.stem:28s}{fuera.stat().st_size // 1024:4d} KB'


if __name__ == '__main__':
    quiere = set(sys.argv[1:])
    with Pool(4) as varios:
        for x in varios.imap(boceto, [r for r in sorted(RAIZ.glob('*.webp')) if not quiere or r.stem in quiere]):
            print(x)
