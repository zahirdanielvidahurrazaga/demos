"""Empaca los cuadros de cuarto.py: completa los que faltan entre uno y otro con flujo óptico y hace el video (que da la vuelta sin brinco) y su foto.
   python3 scripts/alma/marca/cuarto-video.py <carpeta con NNNN.png> <salida sin extensión>      (pide opencv y ffmpeg)"""
import glob, os, subprocess, sys
import cv2, numpy as np
d, sal = sys.argv[1:3]; N = 48; SAL = next((v for c, v in (('soltar', 144), ('fluir', 84), ('activar', 50)) if c in sal), 48)   # cuánto dura la vuelta: cada ritmo a su paso (24 por segundo)
ks = sorted(int(os.path.basename(f)[:4]) for f in glob.glob(f'{d}/[0-9]*.png')); C = {k: cv2.imread(f'{d}/{k:04d}.png') for k in ks}; H, W = C[ks[0]].shape[:2]
DIS = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)); g = lambda i: cv2.cvtColor(i, cv2.COLOR_BGR2GRAY)
def entre(a, b, ab, ba, t):
    t = float(t); A = cv2.remap(a, X - ab[..., 0] * t, Y - ab[..., 1] * t, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); B = cv2.remap(b, X - ba[..., 0] * (1 - t), Y - ba[..., 1] * (1 - t), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(A, 1 - t, B, t, 0)
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '24', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '19', '-preset', 'slow', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', f'{sal}.mp4'], stdin=subprocess.PIPE)
flujo = {}
for m in range(SAL):   # cuadro m de la película → momento k (con decimales) de la vuelta
    k = m * N / SAL; i = max(j for j, q in enumerate(ks) if q <= k + 1e-6); s = ks[(i + 1) % len(ks)]; a, b = C[ks[i]], C[s]; t = (k - ks[i]) / ((s - ks[i]) % N or N)
    if t < .02: p.stdin.write(a.tobytes()); continue
    if i not in flujo: flujo = {i: (DIS.calc(g(a), g(b), None), DIS.calc(g(b), g(a), None))}
    p.stdin.write(entre(a, b, *flujo[i], t).astype(np.uint8).tobytes())
p.stdin.close(); p.wait(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{sal}.mp4', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '86', f'{sal}.webp']); print(sal, os.path.getsize(f'{sal}.mp4') // 1024, 'KB')
