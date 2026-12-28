"""Fotos fijas del sitio hechas con las mismas tomas: las franjas del horario (tira-*.webp) y el retrato de la coach sin foto.
   python3 scripts/alma/estudio-vivo/tiras.py     (después de tomas.py)"""
import os, subprocess
import cv2
import numpy as np
from capas import capas
from tomas import SAL, H, grado
hexa = lambda c: np.array([int(c[k:k + 2], 16) for k in (5, 3, 1)], np.float32)
def guarda(i, n, q=84): cv2.imwrite(f'/tmp/{n}.png', np.clip(i, 0, 255).astype(np.uint8)); subprocess.run(['cwebp', '-quiet', '-q', str(q), f'/tmp/{n}.png', '-o', f'{SAL}/{n}.webp'], check=True); os.remove(f'/tmp/{n}.png')
def cuadro(f, t):
    v = cv2.VideoCapture(f); v.set(cv2.CAP_PROP_POS_MSEC, t * 1000); ok, i = v.read(); assert ok, f; return i
def muro(w, h, c, lx, ly): y, x = np.mgrid[0:h, 0:w].astype(np.float32); d = ((x - lx * w) / w * 1.4) ** 2 + ((y - ly * h) / w * 1.4) ** 2; return hexa(c) * (.5 + .75 * np.exp(-d * 2.4))[..., None]
# nombre: (segundo, color, ancho de ella en la franja, centro x, qué altura de ella queda al centro)
for n, (t, c, an, cx, al) in {'basics': (2, '#a98a5e', .62, .6, .4), 'flow': (6, '#59672f', .66, .6, .36), 'barre': (6, '#a05a38', .78, .56, .3), 'restore': (2, '#6f7d58', .5, .55, .5), 'power': (3, '#7b3a24', .56, .58, .36)}.items():
    i = cuadro(f'{SAL}/{n}.mp4', t); W = i.shape[1]; HH = i.shape[0] * 2 // 3; w, h = 2000, 300; e = an * w / W; tam = (int(W * e), int(HH * e)); col = cv2.resize(i[:HH], tam, interpolation=cv2.INTER_AREA).astype(np.float32); fig = cv2.resize(i[HH:, :W // 2], tam, interpolation=cv2.INTER_AREA)[..., :1].astype(np.float32) / 255
    b = muro(w, h, c, .4, .2); x0 = int(cx * w - tam[0] / 2); y0 = int(h / 2 - al * tam[1]); a, z = max(0, y0), min(h, y0 + tam[1]); xa, xz = max(0, x0), min(w, x0 + tam[0]); r = (slice(a - y0, z - y0), slice(xa - x0, xz - x0)); b[a:z, xa:xz] = b[a:z, xa:xz] * (1 - fig[r]) + col[r] * fig[r]; guarda(b, f'tira-{n}')
i = cuadro(f'{H}/vid/6800272.mp4', 1.6); i = cv2.resize(i, (2560, 1350), interpolation=cv2.INTER_AREA); d = '/tmp/alma-coach'; os.makedirs(f'{d}/c', exist_ok=True); os.makedirs(f'{d}/m', exist_ok=True); cv2.imwrite(f'{d}/c/a.jpg', i, [cv2.IMWRITE_JPEG_QUALITY, 97]); subprocess.run([os.path.expanduser('~/alma-horno/revista/mascara'), f'{d}/c', f'{d}/m'], check=True)
col, fig, _, _ = capas(i, cv2.imread(f'{d}/m/a.jpg', 0), 3); b = muro(2560, 1350, '#a98d63', .6, .3); b = b * (1 - fig[..., None]) + grado(col) * fig[..., None]; xs = np.where((fig > .5).any(0))[0]; cx = int((xs[0] + xs[-1]) / 2); guarda(cv2.resize(b[:, max(0, cx - 506):max(0, cx - 506) + 1012], (900, 1200), interpolation=cv2.INTER_AREA), 'coach', 86)
