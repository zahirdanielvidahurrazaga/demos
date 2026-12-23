"""LAS ETAPAS DE CADA OBRA (23-dic-2026) — para la guía «paso a paso» de la app.

De cada pintura salen dos etapas intermedias, como las va dejando quien pinta:
  <obra>-2.webp  el fondo: manchas grandes y aguadas, todavía con las líneas del lápiz
  <obra>-3.webp  las formas: ya se reconoce todo, falta el detalle y las luces
La 1 es el boceto (scripts/arda/bocetos.py) y la 4 es la obra terminada.
También saca los cuatro colores que se usan en cada etapa → src/demo/arda/app/paletas.js

Uso, desde la raíz del repo:  python3 scripts/arda/pasos.py
Al agregar una obra: correr primero bocetos.py y luego este.
"""
import glob
import json
import os

import cv2
import numpy as np

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CUADROS = f'{RAIZ}/public/arda/cuadros'
W, H = 480, 600
NEON = {'medusas', 'galaxia', 'calavera-de-luz', 'ondas'}
TELA = np.array([214, 230, 239], np.float32)  # lino, en BGR


def brochazos(im, lienzo, radio, cada, largo, semilla, umbral=0.0):
    """Pinta `im` sobre `lienzo` con una brocha de ese radio: cada brochazo toma el color de donde
    empieza, sigue la forma (perpendicular al cambio de luz) y se corta donde el color ya es otro."""
    azar = np.random.default_rng(semilla)
    ref = cv2.GaussianBlur(im.astype(np.float32), (0, 0), radio * 0.55)
    luz = cv2.GaussianBlur(cv2.cvtColor(ref, cv2.COLOR_BGR2GRAY), (0, 0), radio * 0.8)
    gx = cv2.Sobel(luz, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(luz, cv2.CV_32F, 0, 1, ksize=3)
    sale = lienzo.astype(np.float32).copy()
    ys, xs = np.meshgrid(np.arange(0, H + cada, cada), np.arange(0, W + cada, cada), indexing='ij')
    puntos = np.stack([xs.ravel(), ys.ravel()], 1) + azar.integers(-cada // 2, cada // 2 + 1, (xs.size, 2))
    azar.shuffle(puntos)
    for x0, y0 in puntos:
        x, y = float(np.clip(x0, 0, W - 1)), float(np.clip(y0, 0, H - 1))
        color = ref[int(y), int(x)].copy()
        if umbral and np.abs(sale[int(y), int(x)] - color).sum() < umbral:
            continue
        linea = [(x, y)]
        ang = azar.uniform(-0.35, 0.35)
        dx, dy = np.cos(ang), np.sin(ang)
        for i in range(largo):
            u, v = gx[int(y), int(x)], gy[int(y), int(x)]
            m = np.hypot(u, v)
            if m > 1.2:
                nx, ny = -v / m, u / m
                if nx * dx + ny * dy < 0:
                    nx, ny = -nx, -ny
                dx, dy = 0.55 * dx + 0.45 * nx, 0.55 * dy + 0.45 * ny
                q = np.hypot(dx, dy) or 1
                dx, dy = dx / q, dy / q
            x, y = x + dx * radio, y + dy * radio
            if not (0 <= x < W and 0 <= y < H):
                break
            if i > 1 and np.abs(ref[int(y), int(x)] - color).sum() > 74:
                break
            linea.append((x, y))
        if len(linea) < 2:
            linea.append((x0 + radio * 0.6, y0 + radio * 0.2))
        pts = np.array(linea, np.float32)
        color = np.clip(color * azar.uniform(0.94, 1.06), 0, 255)
        cv2.polylines(sale, [np.round(pts * 8).astype(np.int32)], False, color.tolist(), int(radio * 2), cv2.LINE_AA, 3)
        # las cerdas: hilos un poco más claros y más oscuros a lo largo
        d = pts[-1] - pts[0]
        n = np.array([-d[1], d[0]]) / (np.hypot(*d) or 1)
        for k in np.linspace(-0.8, 0.8, max(3, int(radio / 2.6))):
            tono = np.clip(color * azar.uniform(0.84, 1.17), 0, 255)
            corte = azar.integers(0, 2)
            hilo = (pts + n * k * radio)[corte:]
            if len(hilo) > 1:
                cv2.polylines(sale, [np.round(hilo * 8).astype(np.int32)], False, tono.tolist(), max(1, int(radio * 0.12)), cv2.LINE_AA, 3)
    return sale


def paleta(im, n=4, minimo=0.0):
    """Los n colores que más se usan, separados entre sí (en Lab, para que se vean distintos)."""
    chica = cv2.resize(im, (60, 75), interpolation=cv2.INTER_AREA).astype(np.uint8)
    lab = cv2.cvtColor(chica, cv2.COLOR_BGR2LAB).reshape(-1, 3).astype(np.float32)
    cv2.setRNGSeed(7)
    _, cual, centros = cv2.kmeans(lab, 9, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 60, 0.4), 6, cv2.KMEANS_PP_CENTERS)
    cuantos = np.bincount(cual.ravel(), minlength=9)
    croma = np.hypot(centros[:, 1] - 128, centros[:, 2] - 128)
    orden = np.argsort(-(cuantos ** 0.5) * (0.35 + croma / 60))
    elegidos = []
    for i in orden:
        if all(np.linalg.norm(centros[i] - centros[j]) > 34 for j in elegidos):
            elegidos.append(i)
        if len(elegidos) == n:
            break
    bgr = cv2.cvtColor(centros[elegidos].reshape(1, -1, 3).astype(np.uint8), cv2.COLOR_LAB2BGR)[0]
    return ['#%02X%02X%02X' % (c[2], c[1], c[0]) for c in bgr]


def main():
    os.makedirs(f'{CUADROS}/pasos', exist_ok=True)
    paletas = {}
    for ruta in sorted(glob.glob(f'{CUADROS}/*.webp')):
        obra = os.path.basename(ruta)[:-5]
        im = cv2.resize(cv2.imread(ruta), (W, H), interpolation=cv2.INTER_AREA)
        # el boceto es puro trazo sobre transparente: su opacidad es lo oscuro del lápiz
        lapiz = cv2.resize(cv2.imread(f'{CUADROS}/boceto/{obra}.webp', cv2.IMREAD_UNCHANGED)[..., 3], (W, H)).astype(np.float32)[..., None] / 255
        neon = obra in NEON
        base = np.full((H, W, 3), (8, 8, 8) if neon else TELA, np.float32)
        # 2 · el fondo: brocha ancha, un poco aguada, con el lápiz asomando
        fondo = brochazos(im, base, 23, 26, 6, 3)
        fondo = fondo * 0.8 if neon else (fondo * 0.86 + TELA * 0.14) * (1 - 0.62 * lapiz)
        # 3 · las formas: dos pinceles más chicos encima, y casi no se ve el lápiz
        formas = brochazos(im, brochazos(im, fondo, 10, 13, 8, 5), 5.5, 9, 9, 9, umbral=26)
        if not neon:
            formas *= 1 - 0.16 * lapiz
        for n, x in ((2, fondo), (3, formas)):
            cv2.imwrite(f'{CUADROS}/pasos/{obra}-{n}.webp', np.clip(x, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 74])
        paletas[obra] = [paleta(cv2.GaussianBlur(im, (0, 0), s)) for s in (22, 7, 1)]
    with open(f'{RAIZ}/src/demo/arda/app/paletas.js', 'w') as f:
        f.write('// GENERADO por scripts/arda/pasos.py: los colores de cada etapa (fondo, formas, luces). No editar a mano.\nexport const PALETAS = {\n')
        for o, p in paletas.items():
            f.write(f"  '{o}': {json.dumps(p).replace(chr(34), chr(39))},\n")
        f.write('};\n')
    peso = sum(os.path.getsize(x) for x in glob.glob(f'{CUADROS}/pasos/*.webp'))
    print(len(paletas), 'obras,', round(peso / 1024), 'KB')


main()
