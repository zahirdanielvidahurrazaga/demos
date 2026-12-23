"""EL FONDO DE LA APP, FUERA DE FOCO (23-dic-2026): como en una foto de retrato, lo nítido es el teléfono.

    node placas.mjs <página> <carpeta> --app      retrata la ciudad a tres horas y la Estrella sola
    python3 desenfoque.py <carpeta>               las pasa por la lente → public/arda/app

No es un «blur» parejo: se hace en luz lineal y con la forma del diafragma (un disco), que es lo
que vuelve cada foco un círculo de luz. De la Estrella queda el aro, en blanco y con transparencia:
sus colores los pone la página, con los de la obra que se está viendo en el teléfono (app/luz.js).
Las que terminan en -n son las mismas SIN pasar por la lente: se ven un instante al entrar, antes de
que el enfoque se pase al teléfono.
"""
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image  # 11.3 o más: guarda AVIF con transparencia

T = os.path.join(os.path.abspath(sys.argv[1]), 'placas')
SALE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/arda/app')
W, H = 1944, 720
# por hora: qué tan abierta la lente (px a 720 de alto), exposición, cuánto se prenden los focos y contraste
HORAS = {'tarde': (22, .42, 5, 1), 'noche': (22, .8, 9, 1), 'manana': (26, 1.15, 0, 1.55)}


def lineal(x):
    return np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4).astype(np.float32)


def srgb(x):
    x = np.clip(x, 0, None)
    return np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)


def disco(r, filo):
    n = int(np.ceil(r)) + 2
    y, x = np.mgrid[-n:n + 1, -n:n + 1]
    d = np.hypot(x, y)
    k = np.clip(r - d + .5, 0, 1) * (1 + filo * np.clip((d / r - .6) / .4, 0, 1) ** 2)  # la orilla, un pelo más clara
    return (k / k.sum()).astype(np.float32)


def lente(im, r, filo=.35, suave=.12):
    b = int(r * 2.2)
    o = cv2.copyMakeBorder(im, b, b, b, b, cv2.BORDER_REPLICATE)
    o = cv2.GaussianBlur(cv2.filter2D(o, -1, disco(r, filo)), (0, 0), r * suave)
    return o[b:-b, b:-b]


def avif(o, nombre, crf):
    o = np.clip(o * 1023 + np.random.default_rng(3).uniform(-.5, .5, o.shape), 0, 1023).astype(np.uint16) * 64
    cv2.imwrite(f'{T}/_f.png', o)  # 10 bits: el cielo no hace escalones
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{T}/_f.png', '-vf', 'format=yuv420p10le', '-c:v', 'libsvtav1', '-crf', str(crf), '-preset', '3', '-frames:v', '1', f'{SALE}/{nombre}.avif'], check=True, stderr=subprocess.DEVNULL)
    return (o // 257).astype(np.uint8)


def webp(o, nombre, *mas):
    cv2.imwrite(f'{T}/_f.png', o)
    subprocess.run(['cwebp', '-quiet', '-m', '6', *mas, f'{T}/_f.png', '-o', f'{SALE}/{nombre}.webp'], check=True)


def ciudad(nombre):
    r, expo, focos, contraste = HORAS[nombre]
    im = lineal(cv2.imread(f'{T}/app-{nombre}.png')[:, :, :3].astype(np.float32) / 255)
    im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)
    if focos:  # solo los focos de la ciudad: las nubes no se encienden
        luz = np.clip((im.max(2, keepdims=True) - .5) / .5, 0, 1) ** 2
        abajo = np.clip((np.arange(H)[:, None, None] / H - .78) / .05, 0, 1)
        im = im * (1 + focos * luz * abajo)
    revela = lambda x: srgb(x * expo / (1 + x * .3)) ** contraste
    webp(avif(revela(lente(im, r)), nombre, 20), nombre, '-q', '86', '-sharp_yuv')
    avif(revela(im), f'{nombre}-n', 34)


def aro():
    a = lineal(cv2.imread(f'{T}/app-aro.png').astype(np.float32) / 255).max(2)
    n = a.shape[0]
    R = n / 2 / 1.3
    y, x = np.mgrid[0:n, 0:n] - (n - 1) / 2
    d = np.hypot(x, y) / R
    rayos = np.where((d > .16) & (d < 1.1), a, 0) * RAYOS
    # un foco por cabina: unos más prendidos que otros
    azar = np.random.default_rng(4)
    focos = np.zeros((n, n), np.float32)
    for k in range(54):
        t = k / 54 * 2 * np.pi
        c = (int((n / 2 + np.cos(t) * R * .985) * 16), int((n / 2 + np.sin(t) * R * .985) * 16))
        cv2.circle(focos, c, int(R * .011 * 16), float(azar.uniform(4, 17)), -1, cv2.LINE_AA, 4)
    def guarda(o, nombre, lado, calidad):
        o = cv2.resize(o, (lado, lado), interpolation=cv2.INTER_AREA)
        f = np.full((lado, lado, 4), 255, np.uint8)
        f[:, :, 3] = (np.clip(srgb(np.clip(o / np.percentile(o[o > .01], 99.5), 0, 1)), 0, 1) * 255).round()
        Image.fromarray(f).save(f'{SALE}/{nombre}.avif', quality=calidad, speed=3)  # en WebP la transparencia sale escalonada

    chico = cv2.resize(rayos + focos, (1000, 1000), interpolation=cv2.INTER_AREA)
    guarda(lente(chico, 1000 / 2 / 1.3 * .08, filo=.6, suave=.09), 'aro', 720, 62)
    guarda(np.where((d > .05) & (d < 1.12), a, 0), 'aro-n', 1200, 42)


RAYOS = .4
if __name__ == '__main__':
    os.makedirs(SALE, exist_ok=True)
    for h in HORAS:
        ciudad(h)
    aro()
    os.remove(f'{T}/_f.png')
    for f in sorted(os.listdir(SALE)):
        print(f'{os.path.getsize(os.path.join(SALE, f)) / 1024:6.1f} KB', f)
