# Calca los Larry de los pines (dibujos planos sobre magenta, hechos con Codex a partir del Larry final)
# → src/demo/cafeteria/larryPinesTrazos.js. Uso: python3 scripts/barista/pines.py <carpeta con upaep.png, medicina.png…>
# Cada pixel se asigna a UN color de la paleta; las orillas (antialias) se reparten entre tinta y lo de al lado.
# Capas de atrás hacia adelante: silueta (lana) · colores (metidos bajo la tinta para que no quede raya) · tinta.
import sys, re, subprocess, tempfile, os, json
import numpy as np
from PIL import Image
from scipy import ndimage
from concurrent.futures import ProcessPoolExecutor

NOMBRES = ['upaep', 'medicina', 'bravo', 'huexo', 'centro', 'completo']
PALETA = {'lana': (255, 253, 248), 'tinta': (21, 20, 19), '#E8672C': (232, 103, 44), '#EDB23B': (237, 178, 59),
          '#1E6B67': (30, 107, 103), '#86CFC6': (134, 207, 198), '#8A5C3B': (138, 92, 59), 'fondo': (255, 0, 255)}
ESC = 2

def potrace(m):
    with tempfile.TemporaryDirectory() as t:
        Image.fromarray(np.where(m, 0, 255).astype('uint8')).convert('1').save(f'{t}/m.pbm')
        subprocess.run(['potrace', f'{t}/m.pbm', '-b', 'svg', '-o', f'{t}/m.svg', '-t', '60', '-a', '1.25', '-O', '2.2', '-u', '1', '--flat'], check=True)
        s = open(f'{t}/m.svg').read()
    r = re.search(r'<path d="([^"]+)"', s, re.S)
    return ' '.join(r.group(1).split()) if r else ''

def bola(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r

def sin_motas(m, minimo):
    lab, n = ndimage.label(m)
    if not n: return m
    tam = ndimage.sum(m, lab, range(1, n + 1))
    return np.isin(lab, [i + 1 for i, s in enumerate(tam) if s > minimo])

def calca(nombre):
    ruta = os.path.join(sys.argv[1], f'{nombre}.png')
    if not os.path.exists(ruta): print('falta', nombre); return None
    im = Image.open(ruta).convert('RGB')
    im = im.resize((1254, 1254), Image.LANCZOS) if im.size != (1254, 1254) else im
    im = im.resize((1254 * ESC, 1254 * ESC), Image.LANCZOS)
    a = np.array(im).astype(int); H, W, _ = a.shape
    claves = list(PALETA); ref = np.array([PALETA[k] for k in claves])
    d = ((a[:, :, None, :] - ref[None, None]) ** 2 * np.array([3, 4, 2])).sum(-1)
    cerca = d.argmin(-1)
    lum = (a[..., 0] * 3 + a[..., 1] * 6 + a[..., 2]) / 10
    masc = {}
    asignado = np.zeros((H, W), bool)
    for k in claves:
        if k in ('lana', 'tinta', 'fondo'): continue
        m = sin_motas(ndimage.binary_opening(cerca == claves.index(k), bola(4)), 900)
        masc[k] = m; asignado |= m
    fondo = sin_motas(ndimage.binary_opening(cerca == claves.index('fondo'), bola(3)), 4000)
    # la tinta: lo oscuro que no es de ningún color; las orillas a medias caen por luminosidad
    magenta = (a[..., 0] - a[..., 1] > 70) & (a[..., 2] - a[..., 1] > 70)
    tinta = ~asignado & ~fondo & np.where(magenta, a[..., 0] < 150, lum < 128)
    tinta = sin_motas(tinta, 500)
    fondo = sin_motas(~asignado & ~tinta & (fondo | magenta), 4000)
    # abajo Larry va cortado: se quita la tirita de fondo que a veces queda en la orilla
    filas = np.where((~fondo).mean(1) > .3)[0]; corte = int(filas.max())
    for m in [fondo, tinta, *masc.values()]: m[corte + 1:] = False
    sil = ~fondo; sil[corte + 1:] = False
    sil = sin_motas(ndimage.binary_fill_holes(sil) if nombre not in ('bravo',) else sil, 9000)
    gorda = ndimage.binary_dilation(tinta, bola(1))
    capas = [['lana', potrace(ndimage.binary_erosion(sil, bola(3)) | (sil & gorda))]]
    for k, m in masc.items():
        if m.sum() < 1500: continue
        crece = ndimage.binary_dilation(m, bola(7)) & (gorda | m)
        capas.append([k, potrace(crece)])
    suave = ndimage.gaussian_filter((tinta & sil).astype(float), 4) > .5   # sin temblor de pixeles: menos nodos
    capas.append(['tinta', potrace(suave & sil)])
    ys, xs = np.where(sil)
    print(nombre, [(c, len(p)) for c, p in capas])
    return {'lado': W, 'alto': H, 'caja': [int(xs.min()), int(ys.min()), int(xs.max()), corte], 'capas': capas}

if __name__ == '__main__':
    with ProcessPoolExecutor(3) as todos: pines = {n: p for n, p in zip(NOMBRES, todos.map(calca, NOMBRES)) if p}
    salida = ['// GENERADO por scripts/barista/pines.py (no editar a mano). Larry de cada pin, calcado de los dibujos',
              '// planos que hizo Codex a partir del Larry final (26-dic-2026). Cada capa va con',
              '// transform="translate(0 alto) scale(1 -1)"; `caja` = lo que ocupa Larry [x0, y0, x1, y1] (y1 = donde se corta).',
              'export const PINES_LARRY = ' + json.dumps(pines, ensure_ascii=False) + ';', '']
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/demo/cafeteria/larryPinesTrazos.js'), 'w').write('\n'.join(salida))
