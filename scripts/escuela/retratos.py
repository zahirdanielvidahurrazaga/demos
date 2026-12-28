# Parte las hojas de retratos (3×4, separadas por líneas blancas), les quita el fondo con Vision
# (scripts/giro/recortar.swift) y deja public/escuela/retratos/<hoja>-NN.webp + chico/<hoja>-NN.webp
# Uso: python3 scripts/escuela/retratos.py <carpeta de trabajo> <hoja.png> …
# Las personas son FICTICIAS, generadas con Codex: no poner aquí fotos de alumnos reales.
import sys, os, subprocess, glob, shutil
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '../..')
SAL = f'{RAIZ}/public/escuela/retratos'

def tramos(blanco, n, largo):
    """Celdas entre líneas blancas: n tramos no blancos de más de medio paso."""
    t, ini = [], None
    for i, b in enumerate(list(blanco) + [True]):
        if not b and ini is None: ini = i
        if b and ini is not None:
            if i - ini > largo / n * 0.5: t.append((ini, i))
            ini = None
    assert len(t) == n, (len(t), n, t)
    return t

def partir(hoja, crudos):
    im = Image.open(hoja).convert('RGB'); a = np.asarray(im).astype(int); n = os.path.splitext(os.path.basename(hoja))[0]
    claro = a.min(2) > 236
    xs = tramos(claro.mean(0) > .9, 3, im.width); ys = tramos(claro.mean(1) > .9, 4, im.height)
    k = 0
    for y0, y1 in ys:
        for x0, x1 in xs:
            im.crop((x0 + 2, y0 + 2, x1 - 2, y1 - 2)).save(f'{crudos}/{n}-{k:02d}.png'); k += 1
    print(n, [b - a for a, b in xs], [b - a for a, b in ys], flush=True)

def tijera(im):
    """La foto corta hombros y pelo en línea recta en la orilla. En grande se nota: desde donde empieza el corte, la
    orilla se mete poco a poco hacia abajo, como brazo recortado con tijera."""
    a = np.asarray(im).copy(); al = a[..., 3].astype(float); h, w = al.shape; xs = np.arange(w)
    for lado in (0, 1):
        toca = al[:, 1 if lado == 0 else w - 2] > 120
        if toca.sum() < h * .03: continue
        y0 = int(np.where(toca)[0][0]); y0 = max(0, y0 - int(h * .03)); t = np.clip((np.arange(h) - y0) / max(1, h - y0), 0, 1)
        mete = (h - y0) * .25 * (t ** 1.5) + (t > 0) * 2   # mientras más corto el corte, menos se mete: el brazo cuelga
        d = xs[None, :] - mete[:, None] if lado == 0 else (w - 1 - xs)[None, :] - mete[:, None]
        al = np.where(t[:, None] > 0, al * np.clip(d / 2 + .5, 0, 1), al)
    a[..., 3] = al.astype(np.uint8); return Image.fromarray(a)

def terminar(ruta):
    n = os.path.splitext(os.path.basename(ruta))[0]
    im = tijera(Image.open(ruta).convert('RGBA'))
    # todos con el mismo aire: 6% sobre la cabeza, centrados por la cara (tercio de arriba) y pegados abajo
    al = np.asarray(im)[..., 3] > 40
    ys = np.where(al.any(1))[0]; y0, y1 = ys[0], ys[-1]
    arriba = al[y0:y0 + int((y1 - y0) * .5)]; xs = np.where(arriba.any(0))[0]; cx = (xs[0] + xs[-1]) / 2
    alto = (y1 - y0) * 1.06; ancho = alto * 0.92
    x = int(cx - ancho / 2); y = int(y1 - alto)
    c = im.crop((x, y, x + int(ancho), y + int(alto)))
    c.resize((736, 800), Image.LANCZOS).save(f'{SAL}/{n}.webp', quality=84, method=4, alpha_quality=92)
    c.resize((166, 180), Image.LANCZOS).save(f'{SAL}/chico/{n}.webp', quality=80, method=4)

if __name__ == '__main__':
    if sys.argv[1] == '--terminar':   # solo volver a encuadrar lo ya recortado: retratos.py --terminar <carpeta de trabajo>
        with ThreadPoolExecutor(6) as ex: list(ex.map(terminar, sorted(glob.glob(f'{sys.argv[2]}/limpios/*.png'))))
        print('listo', len(glob.glob(f'{SAL}/*.webp'))); sys.exit()
    trabajo = sys.argv[1]; crudos, limpios = f'{trabajo}/crudos', f'{trabajo}/limpios'
    for d in (crudos, limpios, f'{SAL}/chico'): os.makedirs(d, exist_ok=True)
    for h in sys.argv[2:]: partir(h, crudos)
    bin_ = f'{trabajo}/recortar'
    if not os.path.exists(bin_): subprocess.run(['swiftc', '-O', f'{RAIZ}/scripts/giro/recortar.swift', '-o', bin_], check=True)
    subprocess.run([bin_, crudos, limpios], check=True)
    with ThreadPoolExecutor(6) as ex: list(ex.map(terminar, sorted(glob.glob(f'{limpios}/*.png'))))
    print('listo', len(glob.glob(f'{SAL}/*.webp')))
