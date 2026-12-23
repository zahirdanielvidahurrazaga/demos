#!/usr/bin/env python3
# ─────────────────────────────────────────────────────────────────────────────
# LOS VOLCANES como se ven desde la terraza: baja el relieve real (Terrain Tiles en
# AWS: SRTM de la USGS e INEGI, Continental relief 2016), lanza un rayo por cada
# punto del horizonte y guarda lo que toca. No es una foto: es una textura de datos
# que el sombreador de mundoPuebla.js pinta según la hora.
#   python3 volcanes.py <carpeta de trabajo> <carpeta de salida>
# R = sol rasante · G = luz del cielo · B = bruma por distancia · A = hay cerro
# Cubre del rumbo 47° al 97° a la derecha de la Estrella (Popo en 62.4°, Izta en 84.5°)
# y de −0.15° a 4.9° sobre el horizonte.
# ─────────────────────────────────────────────────────────────────────────────
import sys, os, math, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

LA0, LO0 = 19.038209, -98.230669            # la terraza
EST = (19.0344327, -98.2322847)              # la Estrella
KX, KY = 111320 * math.cos(math.radians(LA0)), 110560
BETA = math.atan2((EST[1] - LO0) * KX, (EST[0] - LA0) * KY) + math.atan2(25, 455)  # mismo giro que ciudad.py
AZ, EL, ANCHO, ALTO, M = (47.0, 97.0), (-0.15, 4.9), 2048, 256, 2


def tesela(la, lo, z):
    n = 2 ** z
    return (lo + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n


def mosaico(z, no, se, dir_):
    x0, y0 = map(int, tesela(*no, z)); x1, y1 = map(int, tesela(*se, z)); T = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]

    def baja(q):
        f = os.path.join(dir_, f'{z}_{q[0]}_{q[1]}.png')
        if not os.path.exists(f):
            r = urllib.request.Request(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{q[0]}/{q[1]}.png', headers={'User-Agent': 'python-relieve/1.0'})
            open(f, 'wb').write(urllib.request.urlopen(r, timeout=30).read())
        a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32); return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    A = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    with ThreadPoolExecutor(8) as ej:
        for (x, y), a in zip(T, ej.map(baja, T)):
            A[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a
    return A, z, x0, y0


def main(trabajo, salida):
    os.makedirs(trabajo, exist_ok=True)
    lejos = mosaico(11, (19.45, -98.80), (18.55, -98.10), trabajo); cerca = mosaico(13, (19.30, -98.74), (18.92, -98.50), trabajo)

    def lee(B, la, lo):
        A, z, x0, y0 = B; n = 2 ** z
        x = ((lo + 180) / 360 * n - x0) * 256 - .5; y = ((1 - np.arcsinh(np.tan(np.radians(la))) / np.pi) / 2 * n - y0) * 256 - .5
        d = (x > 1) & (y > 1) & (x < A.shape[1] - 2) & (y < A.shape[0] - 2); x = np.clip(x, 0, A.shape[1] - 1.001); y = np.clip(y, 0, A.shape[0] - 1.001)
        i, j = x.astype(int), y.astype(int); u, v = x - i, y - j
        return (A[j, i] * (1 - u) + A[j, i + 1] * u) * (1 - v) + (A[j + 1, i] * (1 - u) + A[j + 1, i + 1] * u) * v, d

    def alt(e, n):  # metros al este y al norte de la terraza
        la, lo = LA0 + n / KY, LO0 + e / KX; h, _ = lee(lejos, la, lo); g, d = lee(cerca, la, lo); return np.where(d, g, h)
    ojo = float(alt(np.array(0.), np.array(0.))) + 13.6
    W, H = ANCHO * M, ALTO * M
    phi = np.radians(np.linspace(*AZ, W, endpoint=False) + (AZ[1] - AZ[0]) / W / 2) + BETA
    d = np.concatenate([600 * 1.0035 ** np.arange(0, 1100), np.arange(28000, 62000, 24.)]); d = np.unique(np.round(d[d < 62000]))
    tita = np.linspace(EL[1], EL[0], H, endpoint=False) - (EL[1] - EL[0]) / H / 2
    R = np.zeros((H, W, 4), np.float32)
    sol = np.array([math.sin(math.radians(228)) * math.cos(math.radians(9)), math.cos(math.radians(228)) * math.cos(math.radians(9)), math.sin(math.radians(9))])
    az = np.random.default_rng(3); ruido = az.random((64, 64)).astype(np.float32)
    for c0 in range(0, W, 256):
        p = phi[c0:c0 + 256]; s, c = np.sin(p)[:, None], np.cos(p)[:, None]; h = alt(s * d, c * d)
        e = np.degrees(np.arctan((h - ojo - d * d * .87 / (2 * 6371000)) / d)); cm = np.maximum.accumulate(e, 1)
        for k in range(len(p)):
            q = np.searchsorted(cm[k], tita[::-1])[::-1]; ok = q < len(d); q = np.minimum(q, len(d) - 1)
            D = d[q]; E, N = s[k, 0] * D, c[k, 0] * D; z = alt(E, N); u = 34.
            gx = (alt(E + u, N) - alt(E - u, N)) / (2 * u); gy = (alt(E, N + u) - alt(E, N - u)) / (2 * u); nz = 1 / np.sqrt(gx * gx + gy * gy + 1); nx, ny = -gx * nz, -gy * nz
            rz = ruido[(N / 260).astype(int) % 64, (E / 260).astype(int) % 64]; pend = 1 - nz
            nieve = np.clip((z - 4650 - 330 * rz + 500 * ny) / 260, 0, 1) * np.clip((.42 - pend) / .12, 0, 1)
            roca = np.clip((z - 3750 - 200 * rz) / 350, 0, 1); alb = .30 + .24 * roca; alb = alb + (1. - alb) * nieve
            R[:, c0 + k, 0] = np.clip(nx * sol[0] + ny * sol[1] + nz * sol[2], 0, 1) * alb
            R[:, c0 + k, 1] = (.30 + .70 * nz ** 3) * alb
            R[:, c0 + k, 2] = np.clip(1 - np.exp(-D / 60000) + .42 * np.exp(-np.maximum(z - 2150, 0) / 650) * np.clip(D / 30000, 0, 1), 0, 1)
            R[:, c0 + k, 3] = ok
    a = R[..., 3:]; r = (R[..., :3] * a).reshape(ALTO, M, ANCHO, M, 3).sum((1, 3)); w = a.reshape(ALTO, M, ANCHO, M, 1).sum((1, 3)); col = r / np.maximum(w, 1); cob = w[..., 0] / M / M
    for _ in range(6):  # el color sigue tantito más allá de la orilla, para que no se le cuele negro
        v = cob <= 0; n = np.roll(col, -1, 0); lleno = np.roll(cob > 0, -1, 0); g = v & lleno; col[g] = n[g]; cob = np.where(g, 1e-6, cob)
    np.save(os.path.join(trabajo, 'volcanes.npy'), np.dstack([col, np.clip(cob, 0, 1)]))
    im = Image.fromarray(np.clip(np.round(np.dstack([col, cob]) * 255), 0, 255).astype(np.uint8)); os.makedirs(salida, exist_ok=True)
    im.save(os.path.join(salida, 'volcanes.avif'), 'AVIF', quality=78, subsampling='4:4:4', speed=4); im.resize((1024, 128), Image.LANCZOS).save(os.path.join(salida, 'volcanes.webp'), quality=82, exact=True)
    print('volcanes', [os.path.getsize(os.path.join(salida, f)) // 1024 for f in ('volcanes.avif', 'volcanes.webp')], 'KB')


if __name__ == '__main__':
    main(*sys.argv[1:3])
