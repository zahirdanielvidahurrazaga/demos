# ─────────────────────────────────────────────────────────────────────────────
# LOS CIELOS que se ven detrás de la Estrella (python3 normal, con numpy y PIL):
#   python3 cielos.py <carpeta con los .hdr> <carpeta de salida> [muestra.jpg]
# Son fotos de cielo de dominio público (Poly Haven, CC0):
#   noche  kloppenheim_07_puresky  (luna entre nubes)
#   tarde  the_sky_is_on_fire      (atardecer en llamas)
# De cada una se recorta la parte que cae detrás de la Estrella, se le da el color
# de la escena y se guarda como las salas: (luz/4)^(1/3) en webp.
# ─────────────────────────────────────────────────────────────────────────────
import sys, os, subprocess
import numpy as np
from PIL import Image

W, H = 2048, 768      # 160° de ancho × 60° de alto (de -4° a 56°)


def lee(f):
    w, h = map(int, subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', f], capture_output=True, text=True).stdout.strip().split('x'))
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'rawvideo', '-pix_fmt', 'gbrpf32le', '-'], capture_output=True).stdout
    a = np.frombuffer(b, np.float32).reshape(3, h, w); return np.stack([a[2], a[0], a[1]], -1)


def recorta(a, cx, el0=-4, el1=56, abre=160, estira=1.0):
    """cx = a qué fracción del panorama se mira; estira > 1 baja las nubes altas hacia el horizonte"""
    h, w = a.shape[:2]; u = (cx + (np.arange(W) + .5 - W / 2) / W * abre / 360) % 1 * w; el = np.linspace(el1, el0, H); el = np.where(el > 0, el * estira, el); v = (.5 - el / 180) * h
    x0 = np.floor(u - .5).astype(int); fx = (u - .5 - x0)[None, :, None]; y0 = np.floor(v - .5).astype(int); fy = (v - .5 - y0)[:, None, None]; g = lambda y, x: a[np.clip(y, 0, h - 1)][:, x % w]
    return (g(y0, x0) * (1 - fx) + g(y0, x0 + 1) * fx) * (1 - fy) + (g(y0 + 1, x0) * (1 - fx) + g(y0 + 1, x0 + 1) * fx) * fy


def lum(c):
    return (c * np.array([.25, .55, .2], np.float32)).sum(-1, keepdims=True)


def noche(a):
    c = recorta(a, .60, estira=1.45); l = lum(c); m = np.percentile(l, 50); n = l / m
    # contraste: los huecos se quedan en azul profundo y las orillas de las nubes agarran luna
    n = np.minimum(n, 6) ** 1.55; tono = c / np.maximum(l, 1e-6); tono = 1 + (tono - 1) * .75
    frio = np.array([.62, .72, 1.45], np.float32); base = n * tono * frio * .0175
    el = np.linspace(56, -4, H)[:, None, None]; brasa = np.exp(-np.maximum(el, 0) / 5.5)      # el resplandor de la ciudad en el horizonte
    return base * (1 - .25 * brasa) + brasa * np.array([.070, .026, .052], np.float32) * (.45 + .55 * np.minimum(n, 2.0))


def tarde(a):
    c = recorta(a, .63, estira=1.12); l = lum(c); m = np.percentile(l, 50); n = l / m
    tono = c / np.maximum(l, 1e-6); tono = np.maximum(1 + (tono - 1) * 1.3, .02); n = 4.2 * (1 - np.exp(-(n ** 1.6) / 4.2))
    el = np.linspace(56, -4, H)[:, None, None]; alto = np.clip((el - 6) / 34, 0, 1)
    tinte = np.array([1.02, .74, .80], np.float32) * (1 - alto) + np.array([.62, .52, 1.05], np.float32) * alto
    return n * tono * tinte * .125 * (1 - .4 * alto)


def codifica(c):
    r = np.cbrt(np.clip(c, 0, 4) / 4) * 255; r += np.random.default_rng(3).uniform(-.5, .5, r.shape); return Image.fromarray(np.clip(np.round(r), 0, 255).astype(np.uint8))


def aces(c):      # el mismo revelado de la página (three.js ACESFilmic), para ver la muestra
    M = np.array([[.59719, .35458, .04823], [.07600, .90834, .01566], [.02840, .13383, .83777]]); N = np.array([[1.60475, -.53108, -.07367], [-.10208, 1.10813, -.00605], [-.00327, -.07276, 1.07602]])
    v = c / .6 @ M.T; v = (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .4329510) + .238081); v = np.clip(v @ N.T, 0, 1); return np.where(v < .0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - .055)


if __name__ == '__main__':
    ent, sal = sys.argv[1:3]; ms = []
    for n, f, g in (('noche', 'kloppenheim_07_puresky', noche), ('tarde', 'the_sky_is_on_fire', tarde)):
        c = g(lee(os.path.join(ent, f + '.hdr'))); print(n, 'mediana', np.round(np.median(c.reshape(-1, 3), 0), 4), 'máx', np.round(c.max(), 2))
        im = codifica(c); im.save(os.path.join(sal, f'cielo-{n}.avif'), 'AVIF', quality=92, subsampling='4:4:4', speed=3); im.resize((W // 2, H // 2)).save(os.path.join(sal, f'cielo-{n}.webp'), quality=84); print(n, os.path.getsize(os.path.join(sal, f'cielo-{n}.avif')) // 1000, 'KB'); ms.append(aces(c))
    if len(sys.argv) > 3:
        Image.fromarray((np.concatenate(ms) * 255).astype(np.uint8)).resize((1344, 1008)).save(sys.argv[3], quality=88)
