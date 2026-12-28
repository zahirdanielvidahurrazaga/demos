# Calca los animales del Colegio Amate: PNG plano (fondo gris) → capas vectoriales con potrace.
# Uso: python3 scripts/escuela/calcar.py <carpeta con los PNG> [nombre …]
# Salen, GENERADOS (no editar a mano):
#   public/escuela/animales/<animal>.svg      completo (listas, credenciales, impresión)
#   public/escuela/animales/<animal>-c.svg    solo el color   } en el sitio van encimados y se mueven
#   public/escuela/animales/<animal>-t.svg    solo la tinta   } por separado, como registro corrido
#   src/demo/escuela/medidas.js               ancho y alto de cada uno
#
# Cada animal queda en capas apiladas: base (silueta en color de cuerpo) · blanco · acento · mochila · tinta.
# Debajo de la tinta, el color llega hasta la mitad del trazo: así nunca se asoma un filo de otro color.
import sys, os, re, json, subprocess, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage
from concurrent.futures import ThreadPoolExecutor

ESC = 3
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
SVG = f'{RAIZ}/public/escuela/animales'
MEDIDAS = f'{RAIZ}/src/demo/escuela/medidas.js'
TINTA, MOCHILA, BLANCO = (21, 21, 26), (35, 60, 205), (255, 255, 255)
# color pedido de cada quien; el real se afina con la mediana de lo que salió
FICHA = {
    'ajolote': dict(cuerpo=(255, 143, 168), acento=(229, 67, 46)),
    'teporingo': dict(cuerpo=(252, 183, 44)),
    'armadillo': dict(cuerpo=(201, 129, 83)),
    'tlacuache': dict(cuerpo=(180, 157, 232)),
    'cacomixtle': dict(cuerpo=(183, 196, 55)),
    'mono': dict(cuerpo=(232, 69, 47)),
    'jaguar': dict(cuerpo=(245, 139, 30)),
    'tecolote': dict(cuerpo=(98, 191, 224)),
    'quetzal': dict(cuerpo=(16, 155, 108), acento=(229, 67, 46)),
}

def potrace(m, t, O='0.9', a='1.15', junto=True):
    with tempfile.TemporaryDirectory() as d:
        Image.fromarray(np.where(m, 0, 255).astype('uint8')).convert('1').save(f'{d}/m.pbm')
        subprocess.run(['potrace', f'{d}/m.pbm', '-b', 'svg', '-o', f'{d}/m.svg', '-t', str(t), '-a', a, '-O', O, '-u', '1'] + (['--flat'] if junto else []), check=True)
        s = open(f'{d}/m.svg').read()
    p = [' '.join(x.split()) for x in re.findall(r'<path d="([^"]+)"', s, re.S)]
    return (p[0] if p else '') if junto else p

def limpia(m, abre, minimo):
    m = ndimage.binary_opening(m, iterations=abre)
    lab, n = ndimage.label(m)
    if not n: return m
    sz = ndimage.sum(m, lab, range(1, n + 1))
    return np.isin(lab, 1 + np.where(sz > minimo)[0])

def calcar(nombre, ruta):
    f = FICHA[nombre]
    im = Image.open(ruta).convert('RGB')
    W, H = im.size
    a = np.asarray(im.resize((W * ESC, H * ESC), Image.LANCZOS)).astype(np.float32)
    fondo = np.median(np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3)]), axis=0)
    pal = {'fondo': fondo, 'tinta': np.array(TINTA), 'mochila': np.array(MOCHILA), 'blanco': np.array(BLANCO), 'cuerpo': np.array(f['cuerpo'])}
    if 'acento' in f: pal['acento'] = np.array(f['acento'])
    claves = list(pal)
    chico = a[::ESC, ::ESC].reshape(-1, 3)
    for _ in range(3):                                   # afinar centros con lo que de verdad salió
        c = np.stack([pal[k] for k in claves]).astype(np.float32)
        lab = ((chico[:, None] - c[None]) ** 2).sum(-1).argmin(1)
        for i, k in enumerate(claves):
            if k in ('blanco',): continue
            sel = chico[lab == i]
            if len(sel) > 200: pal[k] = np.median(sel, axis=0)
    c = np.stack([pal[k] for k in claves]).astype(np.float32)
    dist = np.stack([((a - q) ** 2).sum(-1) for q in c])
    lum = a @ np.array([.3, .59, .11], dtype=np.float32)
    tinta = (dist.argmin(0) == claves.index('tinta')) | (lum < 62)
    tinta &= ~((a[..., 2] - a[..., 0] > 70) & (a[..., 2] > 110))      # lo azul de la mochila no es tinta
    tinta = limpia(tinta, 1, 40)
    capas = {}
    for k in claves:
        if k == 'tinta': continue
        m = (dist.argmin(0) == claves.index(k)) & ~tinta
        capas[k] = limpia(m, 3 if k in ('blanco', 'acento', 'mochila') else 2, 700 if k == 'blanco' else 1500)
    # lo que quedó sin dueño (orillas, y todo lo que tapa la tinta) toma el color más cercano
    idx = np.zeros(tinta.shape, np.int16)
    for i, k in enumerate(capas): idx[capas[k]] = i + 1
    _, (yy, xx) = ndimage.distance_transform_edt(idx == 0, return_indices=True)
    idx = idx[yy, xx]
    nombres = list(capas)
    es = lambda k: idx == nombres.index(k) + 1
    base = ~es('fondo')
    todo = base | tinta
    lab, n = ndimage.label(ndimage.binary_dilation(todo, iterations=14))
    sz = ndimage.sum(todo, lab, range(1, n + 1)); grande = 1 + int(np.argmax(sz))
    quedo = lab == grande
    base &= quedo; tinta &= quedo
    ys, xs = np.where(base | tinta)
    pad = 6
    x0, y0, x1, y1 = max(0, xs.min() - pad), max(0, ys.min() - pad), xs.max() + pad, ys.max() + pad
    r = lambda m: m[y0:y1, x0:x1]
    alto, ancho = y1 - y0, x1 - x0
    orden = [('cuerpo', base, 60), ('blanco', es('blanco') & base, 40)]
    if 'acento' in f: orden.append(('acento', es('acento') & base, 60))
    orden += [('mochila', es('mochila') & base, 60), ('tinta', tinta, 14)]
    sal = [[k, potrace(r(m), t)] for k, m, t in orden if m.any()]
    hexa = lambda v: '#%02X%02X%02X' % tuple(int(round(x)) for x in v)
    pinta = {'cuerpo': hexa(f['cuerpo']), 'blanco': '#FFFFFF', 'acento': hexa(f.get('acento', (0, 0, 0))), 'mochila': '#2342D6', 'tinta': '#15151A'}
    def svg(cuales, sufijo):
        g = ''.join(f'<path fill="{pinta[k]}" d="{d}"/>' for k, d in sal if k in cuales and d)
        t = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ancho} {alto}" width="{round(ancho / ESC)}" height="{round(alto / ESC)}"><g transform="translate(0 {alto}) scale(1 -1)">{g}</g></svg>'
        open(f'{SVG}/{nombre}{sufijo}.svg', 'w').write(t)
        return round(len(t) / 1024)
    kb = [svg(('cuerpo', 'blanco', 'acento', 'mochila', 'tinta'), ''), svg(('cuerpo', 'blanco', 'acento', 'mochila'), '-c'), svg(('tinta',), '-t')]
    print(nombre, ancho, alto, 'salió', {k: hexa(pal[k]) for k in pal if k != 'fondo'}, 'KB', kb, flush=True)
    return nombre, [int(ancho), int(alto)]

if __name__ == '__main__':
    os.makedirs(SVG, exist_ok=True)
    carpeta = sys.argv[1]
    cuales = sys.argv[2:] or [k for k in FICHA if os.path.exists(f'{carpeta}/{k}.png')]
    with ThreadPoolExecutor(3) as ex:
        res = dict(ex.map(lambda k: calcar(k, f'{carpeta}/{k}.png'), cuales))
    viejo = {}
    if os.path.exists(MEDIDAS):
        viejo = json.loads(re.search(r'= (\{.*\});', open(MEDIDAS).read(), re.S).group(1))
    viejo.update(res)
    orden = {k: viejo[k] for k in FICHA if k in viejo}
    open(MEDIDAS, 'w').write('// GENERADO por scripts/escuela/calcar.py: [ancho, alto] de cada animal.\nexport const MEDIDAS = ' + json.dumps(orden) + ';\n')
