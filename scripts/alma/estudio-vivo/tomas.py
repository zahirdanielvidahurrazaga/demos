"""Las tomas de «Editorial»: la atleta recortada, para que el muro, la luz y las letras se dibujen en vivo.
   python3 scripts/alma/estudio-vivo/tomas.py [nombre…]    (originales 4K de Pexels en ~/alma-horno/estudio/vid)
Quedan en public/alma/estudio: <n>.mp4 y <n>-c.mp4 (celular) + su primer cuadro en webp. Cada cuadro trae arriba el
color de ella y abajo, a media altura, tres capas: silueta (1/2 del ancho), sombra del piso (1/4) y silueta difusa (1/4)."""
import os, shutil, subprocess, sys
from concurrent.futures import ProcessPoolExecutor as Pool
import cv2
import numpy as np
from capas import capas
cv2.setNumThreads(1)  # ya van varios procesos: con hilos propios se estorban
AQUI = os.path.dirname(os.path.abspath(__file__)); H = os.path.expanduser('~/alma-horno/estudio'); SAL = os.path.join(AQUI, '../../../public/alma/estudio'); FPS = 25; TRAB = 3072
# nombre: [(video, desde, dura, altura del suelo, zona x donde se cree la sombra)]
TOMAS = {
    'basics': [('6800267', 0.0, 6.0, .62, (.1, .8))], 'flow': [('6800269', 3.6, 6.6, .7, (.12, .86))], 'barre': [('6800272', 19.2, 6.4, .84, (.2, .8))],
    'restore': [('6809425', 0.6, 6.4, .7, (0, 1))], 'power': [('6809432', 0.4, 6.8, .62, (.08, .85))], 'cierre': [('6800272', 0.2, 4.6, 3, (0, 1))],
    'hero': [('6809424', 0.0, 3.2, .7, (.12, .8)), ('6800277', 1.0, 2.4, 3, (0, 1)), ('6809419', 9.0, 2.2, 3, (0, 1)), ('6800269', 6.0, 2.4, .7, (.12, .86)), ('6809425', 29.2, 2.4, 3, (0, 1)), ('6800272', 21.6, 2.4, .84, (.2, .8))],
}
def corre(*a): subprocess.run(a, check=True)
def grado(c):
    x = c.astype(np.float32) / 255 * np.array([.92, 1.0, 1.07], np.float32); x = np.clip(x * 1.07, 0, 1); return (np.clip(x * .72 + x * x * (3 - 2 * x) * .28, 0, 1) * 255).astype(np.uint8)
def cuadro(a):
    f, d, rec, (W, HH), sd, z, hu = a; i = cv2.imread(f'{d}/c/{f}'); ms = [cv2.imread(f'{d}/m/{q}', 0) for q in vecinos(d, f)]; m = np.median(np.stack(ms), 0).astype(np.uint8) if len(ms) == 3 else ms[0]
    c, fig, piso, dif = capas(i, m, sd, z, hu); h, w = m.shape; x0, y0, x1, y1 = rec
    corta = lambda q, t: cv2.resize(q[int(y0 * q.shape[0]):int(y1 * q.shape[0]), int(x0 * q.shape[1]):int(x1 * q.shape[1])], t, interpolation=cv2.INTER_AREA)
    abajo = np.hstack([corta(fig, (W // 2, HH // 2)), corta(piso, (W // 4, HH // 2)), corta(dif, (W // 4, HH // 2))]); abajo = np.repeat((np.clip(abajo, 0, 1) * 255).astype(np.uint8)[..., None], 3, 2)
    cv2.imwrite(f'{d}/s/{f}', np.vstack([grado(corta(c, (W, HH))), abajo]), [cv2.IMWRITE_JPEG_QUALITY, 97])
def vecinos(d, f):
    k = int(f[:-4]); v = [f'{q:04d}.jpg' for q in (k - 1, k, k + 1)]; return v if all(os.path.exists(f'{d}/m/{q}') for q in v) else [f]
def toma(n):
    trozos = []
    for j, (vid, de, dura, sd, z) in enumerate(TOMAS[n]):
        d = f'{H}/tmp-{n}-{j}'; shutil.rmtree(d, ignore_errors=True); [os.makedirs(f'{d}/{q}') for q in 'cms']; trozos.append(d)
        corre('ffmpeg', '-v', 'error', '-ss', str(de), '-t', str(dura), '-i', f'{H}/vid/{vid}.mp4', '-vf', f'hqdn3d=1:1:3:3,scale={TRAB}:-2:flags=lanczos', '-q:v', '2', f'{d}/c/%04d.jpg'); corre(os.path.expanduser('~/alma-horno/revista/mascara'), f'{d}/c', f'{d}/m')
        fs = sorted(os.listdir(f'{d}/m'))
        if n == 'hero': rec = (0, 0, 1, 1)
        else:  # recuadro que contiene todo el movimiento, con aire para la sombra
            t = np.max([cv2.resize(cv2.imread(f'{d}/m/{f}', 0), (512, 270)) for f in fs[::3]], 0) > 90; xs, ys = np.where(t.any(0))[0], np.where(t.any(1))[0]; q = lambda v: float(min(1, max(0, v))); rec = (q(xs[0] / 512 - .05), q(ys[0] / 270 - .06), q(xs[-1] / 512 + .06), q(ys[-1] / 270 + .09))
        an, al = (rec[2] - rec[0]) * 4096, (rec[3] - rec[1]) * 2160; W = 2560 if n == 'hero' else 2048; HH = round(W * al / an / 4) * 4
        if HH > 1400: W = round(W * 1400 / HH / 8) * 8; HH = 1400
        with Pool(3) as p: list(p.map(cuadro, [(f, d, rec, (W, HH), sd, z, n in ('basics', 'flow')) for f in fs], chunksize=4))
        shutil.rmtree(f'{d}/c'); shutil.rmtree(f'{d}/m')
    t = f'{H}/junta-{n}'; shutil.rmtree(t, ignore_errors=True); os.makedirs(t); todos = [f'{d}/s/{f}' for d in trozos for f in sorted(os.listdir(f'{d}/s'))]
    if n != 'hero': todos = todos + todos[-2:0:-1]  # va y regresa: el ciclo no brinca
    for k, f in enumerate(todos): os.symlink(f, f'{t}/{k:04d}.jpg')
    for suf, w, crf in (('', W, 20), ('-c', 1280, 22)):
        h = round(w * HH / W / 4) * 4; h3 = h + h // 2
        corre('ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{t}/%04d.jpg', '-vf', f'scale={w}:{h3}:flags=lanczos:out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', str(crf), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an', f'{SAL}/{n}{suf}.mp4')
        corre('ffmpeg', '-v', 'error', '-y', '-i', f'{SAL}/{n}{suf}.mp4', '-frames:v', '1', f'{t}/p.png'); corre('cwebp', '-quiet', '-q', '86', f'{t}/p.png', '-o', f'{SAL}/{n}{suf}.webp')
    [shutil.rmtree(q) for q in (*trozos, t)]; print(n, f'{W}x{HH}', 'recuadro', [round(v, 3) for v in rec], len(todos), 'cuadros', *(f'{os.path.getsize(f"{SAL}/{n}{s}.mp4") / 1e6:.1f}MB' for s in ('', '-c')), flush=True)
if __name__ == '__main__':
    os.makedirs(SAL, exist_ok=True)
    for n in sys.argv[1:] or TOMAS: toma(n)
