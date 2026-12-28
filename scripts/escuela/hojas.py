# Dónde va cada hoja del árbol de la puerta: una por alumno, pegada a las ramas y agrupada por grado.
# Entra una captura del árbol solo (public/escuela/arbol.svg a 600 × 900 sobre blanco) y sale src/demo/escuela/puerta/ramas.js
# Uso: python3 scripts/escuela/hojas.py <arbol.png>
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.optimize import linear_sum_assignment

K = 1000 / 600
im = np.asarray(Image.open(sys.argv[1]).convert('RGB').crop((0, 0, 600, 900))).astype(int)
hay = im.sum(2) < 735
suelta = ndimage.binary_opening(hay, iterations=3)              # corta los rabitos: las hojas claras quedan sueltas
lab, n = ndimage.label(suelta); tam = ndimage.sum(suelta, lab, range(1, n + 1))
tronco = ndimage.binary_dilation(lab == 1 + int(np.argmax(tam)), iterations=2) | (im[..., 2] - im[..., 0] > 120)
dist, (iy, ix) = ndimage.distance_transform_edt(~tronco, return_indices=True)
H, W = tronco.shape
AZAR = np.random.default_rng(14)
LUGARES = 14                                                   # 12 del grupo + 2 por si llegan nuevos

# un centro por grado, de abajo hacia arriba, sobre su rama (en unidades de 1000)
CENTROS = np.array([[800, 880], [150, 735], [830, 570], [300, 480], [90, 330], [660, 330], [900, 250], [255, 90], [560, 70]], float)
puntos = []
intentos = AZAR.uniform([-26, -34], [626, 640], (60000, 2))
for x, y in intentos:
    xi, yi = int(np.clip(x, 0, W - 1)), int(np.clip(y, 0, H - 1)); d = dist[yi, xi] + np.hypot(x - xi, y - yi)
    if not 9 < d < 45: continue
    if any(np.hypot(x - a, y - b) < 26 for a, b, _ in puntos): continue
    by, bx = iy[yi, xi], ix[yi, xi]
    puntos.append((x, y, np.degrees(np.arctan2(y - by, x - bx))))
P = np.array(puntos); xy = P[:, :2] * K; print(len(P), 'lugares posibles')
costo = np.concatenate([np.repeat(((xy - c) ** 2).sum(1)[None], LUGARES, 0) for c in CENTROS]); fila, col = linear_sum_assignment(costo)
sal = []
for g in range(9):
    l = [col[i] for i in range(g * LUGARES, (g + 1) * LUGARES)]; l.sort(key=lambda j: costo[g * LUGARES, j]); r = []
    for j in l:
        giro = P[j, 2] + AZAR.uniform(-26, 26); r += [round(float(xy[j, 0])), round(float(xy[j, 1])), round(float(giro)), round(float(AZAR.uniform(2.5, 3.2)), 2)]
    sal.append(r)
aqui = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/demo/escuela/puerta/ramas.js')
open(aqui, 'w').write('// GENERADO por scripts/escuela/hojas.py. Por grado, 14 lugares: x, y, giro, tamaño (en el lienzo de 1000 × 1500 del árbol).\nexport const RAMAS = ' + json.dumps(sal, separators=(',', ':')) + ';\n')
print('listo', sum(len(r) // 4 for r in sal))
