"""El video del hero de K: «Woman Doing Exercise» de Roman Odintsov (Pexels 6153806, licencia libre), 4096x2160, 11 s.
   python3 scripts/alma/marca/sol.py <original.mp4> [--foto s | --solo 2560,1920,c]      (pide opencv-python-headless, numpy y ffmpeg)
Deja en public/alma/marca: sol-2560.mp4 y sol-1920.mp4 (compu), sol-c.mp4 (celular: encuadre vertical que la sigue) y su primer
cuadro en webp. Va y regresa frenando en cada punta, así la repetición no brinca."""
import os, subprocess, sys
import cv2
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(AQUI, '../../../public/alma/marca'); os.makedirs(SAL, exist_ok=True); orig = sys.argv[1]; FPS = 30; HASTA = 5.3   # segundos que se usan: después ella se atraviesa donde va la marca
SALIDAS = {'2560': (2560, 1350, 19), '1920': (1920, 1012, 19), 'c': (1080, 1740, 20)}
# celular: centro del encuadre en x (0..1) a lo largo de la toma, para que ella quede en medio
EJE = ([0, .3, .55, .75, .9, 1], [.425, .435, .455, .49, .505, .505])
# color: la toma viene plana y fría; sombras hondas, sol más dorado, verde más vivo
x = np.linspace(0, 1, 256); s = np.clip((x - .055) / (.9 - .055), 0, 1); s = s ** .82; s = s * .72 + s * s * (3 - 2 * s) * .28; LUT = np.stack([s ** 1.05, s ** 1.0, s ** .96], 1); LUT = (np.clip(LUT, 0, 1) * 255).astype(np.uint8)[:, None, :].transpose(1, 0, 2)
def grado(f):
    # el tapete trae manchitas rojas y verdes de la cámara: se limpia solo el color, el detalle se queda
    y = cv2.cvtColor(f, cv2.COLOR_BGR2YCrCb); y[..., 1:] = cv2.GaussianBlur(cv2.medianBlur(cv2.medianBlur(y, 5), 5), (0, 0), 2.2)[..., 1:]; f = cv2.cvtColor(y, cv2.COLOR_YCrCb2BGR)
    f = cv2.LUT(f, LUT); h = cv2.cvtColor(f, cv2.COLOR_BGR2HSV).astype(np.float32); h[..., 1] = np.clip(h[..., 1] * 1.05, 0, 255); return cv2.cvtColor(h.astype(np.uint8), cv2.COLOR_HSV2BGR)
def saca(f, n, k):
    w, h, _ = SALIDAS[n]
    if n == 'c': H, W = f.shape[:2]; a = round(H * w / h); x0 = int(np.interp(k, *EJE) * W - a / 2); f = f[:, x0:x0 + a]
    return grado(cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA))
def orden(N, freno=34):
    """Índices (con decimales): arranca y termina despacio, y de regreso igual."""
    v = np.ones(N * 2); r = np.sin(np.linspace(0, np.pi / 2, freno)) ** 1.3; p = [0.0]; v[:freno] = r
    while p[-1] < N - 1:  # frena según lo que falta
        i = len(p); falta = N - 1 - p[-1]; vel = min(v[min(i, len(v) - 1)], max(.06, (falta / (freno * .62)) ** .62)); q = float(min(N - 1, p[-1] + vel)); p.append(float(round(q)) if vel > .985 else q)
    return p + p[-2:0:-1]
def medio(a, b, t):
    if t < .04: return a
    if t > .96: return b
    ga, gb = (cv2.cvtColor(cv2.resize(q, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY) for q in (a, b)); H, W = a.shape[:2]; D = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)); fa, fb = (cv2.resize(D.calc(p, q, None), (W, H)) * 4 for p, q in ((ga, gb), (gb, ga)))
    return cv2.addWeighted(cv2.remap(a, X - fa[..., 0] * t, Y - fa[..., 1] * t, 1, borderMode=cv2.BORDER_REPLICATE), 1 - t, cv2.remap(b, X - fb[..., 0] * (1 - t), Y - fb[..., 1] * (1 - t), 1, borderMode=cv2.BORDER_REPLICATE), t, 0)
if __name__ == '__main__':
    if '--solo' in sys.argv: SALIDAS = {k: v for k, v in SALIDAS.items() if k in sys.argv[sys.argv.index('--solo') + 1].split(',')}
    v = cv2.VideoCapture(orig); TODOS = int(v.get(7)); N = round(HASTA * 29.97)
    if '--foto' in sys.argv:
        v.set(1, int(float(sys.argv[-1]) * 29.97)); k = int(v.get(1)); f = v.read()[1]; [cv2.imwrite(f'/home/claude/k/prueba/sol-{n}.png', saca(f, n, k / TODOS)) for n in SALIDAS]; sys.exit()
    cu = {n: [] for n in SALIDAS}
    for k in range(N):
        ok, f = v.read()
        if not ok: break
        for n in SALIDAS: cu[n].append(cv2.imencode('.jpg', saca(f, n, k / TODOS), [cv2.IMWRITE_JPEG_QUALITY, 98])[1])
    N = len(next(iter(cu.values()))); p = orden(N); print(N, 'cuadros ->', len(p), f'{len(p) / FPS:.1f} s', flush=True); lee = lambda n, i: cv2.imdecode(cu[n][i], 1)
    for n, (w, h, crf) in SALIDAS.items():
        a = f'{SAL}/sol-{n}.mp4'; e = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-', '-vf', 'hqdn3d=.8:1.4:2.5:4,scale=out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', str(crf), '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an', a], stdin=subprocess.PIPE)
        for q in p:
            i = min(int(q), N - 1); t = float(q - i); im = lee(n, i); e.stdin.write((im if t < .04 or i + 1 >= N else medio(im, lee(n, i + 1), t)).tobytes())
        e.stdin.close(); e.wait(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '86', a.replace('.mp4', '.webp')], check=True); print(n, f'{os.path.getsize(a) / 1e6:.1f} MB', flush=True)
