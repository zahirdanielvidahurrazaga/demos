# Calca las 6 poses de Larry de la hoja de Gemini (cuenta de Zahir, chat «Hoja de Poses de Alpaca», 18-dic-2026)
# → src/demo/cafeteria/larryPosesTrazos.js. Uso: python3 scripts/barista/poses.py public/_tmp/poses-gemini-1.png
# Capas por pose: halo (lana alrededor de lo negro sólido, para fondos oscuros) · silueta (lana) · colores · tinta.
# La línea de Gemini es delgada: se engruesa para que pese como la del Larry sentado.
import sys, re, subprocess, tempfile, os, json
import numpy as np
from PIL import Image
from scipy import ndimage

NOMBRES = ['camina', 'saluda', 'termo', 'duerme', 'brinca', 'sella']
ESC = 4  # se calca a 4x para que la orilla salga suave

def potrace(m):
    h, w = m.shape
    with tempfile.TemporaryDirectory() as t:
        Image.fromarray(np.where(m, 0, 255).astype('uint8')).convert('1').save(f'{t}/m.pbm')
        subprocess.run(['potrace', f'{t}/m.pbm', '-b', 'svg', '-o', f'{t}/m.svg', '-t', '20', '-a', '1.1', '-O', '0.6', '--flat'], check=True)
        s = open(f'{t}/m.svg').read()
    m2 = re.search(r'<path d="([^"]+)"', s, re.S)
    return ' '.join(m2.group(1).split()) if m2 else ''

def capa(m):
    return m.any()

hoja = Image.open(sys.argv[1]).convert('RGB')
W, H = hoja.size
cw, ch = W // 3, H // 2
poses = {}
for k, nombre in enumerate(NOMBRES):
    cx, cy = (k % 3) * cw, (k // 3) * ch
    celda = hoja.crop((cx, cy, cx + cw, cy + ch)).resize((cw * ESC, ch * ESC), Image.LANCZOS)
    a = np.array(celda).astype(int)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    lum = (R * 3 + G * 6 + B) / 10
    tinta = lum < 95
    naranja = (R > 190) & (G < 130) & (B < 95)
    cafe = (R > 130) & (R < 225) & (G >= 100) & (G < 175) & (B < 120) & (R - B > 55) & ~naranja
    gris = (abs(R - G) < 16) & (abs(G - B) < 16) & (lum > 110) & (lum < 222)
    fondo = (R - B > 9) & (lum > 215) & ~cafe
    # limpiar colores sueltos (antialias de la tinta)
    def limpia(m, n=60):
        m = ndimage.binary_opening(m, iterations=2)
        lab, nn = ndimage.label(m)
        if nn == 0: return m
        sz = ndimage.sum(m, lab, range(1, nn + 1))
        return np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > n * ESC])
    naranja, cafe, gris = limpia(naranja), limpia(cafe), limpia(gris, 200)
    # silueta = todo lo que no es fondo, sin motitas ni hoyitos chicos
    sil = ~fondo
    sil = ndimage.binary_opening(sil, iterations=3)
    lab, nn = ndimage.label(sil)
    sz = ndimage.sum(sil, lab, range(1, nn + 1))
    sil = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > 4000])
    hoy, nh = ndimage.label(~sil)
    hs = ndimage.sum(~sil, hoy, range(1, nh + 1))
    borde = set(np.unique(np.concatenate([hoy[0], hoy[-1], hoy[:, 0], hoy[:, -1]])))
    for i, s in enumerate(hs):
        if (i + 1) not in borde and s < 900 * ESC * ESC / 4: sil |= hoy == i + 1
    # engrosar la línea (~1 px de la hoja por lado)
    tinta = ndimage.binary_dilation(tinta, iterations=ESC // 2 + 3) & ndimage.binary_dilation(sil, iterations=ESC)
    tinta = ndimage.binary_closing(tinta, iterations=1)
    # la orilla de afuera es SIEMPRE tinta: se recorta la banda de antialias que queda fuera de la línea
    sil = ndimage.binary_erosion(sil, iterations=ESC * 2) | tinta
    # halo: lo negro SÓLIDO (pezuñas, tapa) con un aro de lana
    solido = ndimage.binary_erosion(tinta, iterations=ESC * 7)
    solido = ndimage.binary_dilation(solido, iterations=ESC * 7) & tinta
    halo = ndimage.binary_dilation(solido, iterations=ESC * 2 + 2)
    ys, xs = np.where(sil | halo)
    pad = 6 * ESC
    vb = [int(xs.min() - pad), int(ys.min() - pad), int(xs.max() - xs.min() + 2 * pad), int(ys.max() - ys.min() + 2 * pad)]
    capas = []
    if halo.any(): capas.append(['lana', potrace(halo)])
    capas.append(['lana', potrace(sil)])
    if gris.any(): capas.append(['#BFC0BC', potrace(gris)])
    if cafe.any(): capas.append(['#B97B45', potrace(cafe)])
    if naranja.any(): capas.append(['acento', potrace(naranja)])
    capas.append(['tinta', potrace(tinta)])
    poses[nombre] = {'alto': int(ch * ESC), 'vb': vb, 'capas': capas}
    print(nombre, vb, [(c, len(d)) for c, d in capas])

out = ['// GENERADO por scripts/barista/poses.py (no editar a mano). Poses calcadas de la hoja de Gemini',
       '// (cuenta de Zahir, «Hoja de Poses de Alpaca», 18-dic-2026). Coordenadas de potrace: cada capa va con',
       '// transform="translate(0 alto) scale(.1 -.1)" y el viewBox es `vb`.',
       'export const POSES_CALCO = ' + json.dumps(poses, ensure_ascii=False) + ';', '']
open(os.path.join(os.path.dirname(__file__), '../../src/demo/cafeteria/larryPosesTrazos.js'), 'w').write('\n'.join(out))
