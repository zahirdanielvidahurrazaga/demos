"""De las pistas en wav a lo que carga el sitio (public/arda/musica):
  · una .m4a por pista, con un pedacito del final antes y uno del principio después
    (PRE y POST): el códec ensucia las orillas y así la vuelta queda limpia;
  · latido.json: qué tan fuerte va cada pista, 24 veces por segundo, para que las
    luces del pabellón laten con la música sin analizar el audio en vivo.

  python3 empaca.py <carpeta con los wav> <public/arda/musica>
"""
import base64
import json
import os
import subprocess
import sys

sys.path[:0] = [subprocess.check_output(['/usr/bin/env', 'python3', '-m', 'site', '--user-site'], text=True).strip()]

import numpy as np  # noqa: E402
from scipy.io import wavfile  # noqa: E402
from scipy.signal import butter, sosfilt  # noqa: E402

SR, PRE, POST, CADA = 44100, 0.25, 0.4, 24
KBPS = {'contrabajo': 64, 'escobillas': 96, 'piano_casa': 96, 'piano_arte': 96, 'neon': 112, 'cocina': 104, 'privada': 96, 'firma': 96, 'notas': 64}
MONO = {'contrabajo', 'notas'}

ent, sal = sys.argv[1], sys.argv[2]
os.makedirs(sal, exist_ok=True)
latido = {}
total = 0
for n, k in KBPS.items():
    x = wavfile.read(f'{ent}/{n}.wav')[1].astype(np.float32)
    suelta = n in ('firma', 'notas')
    if not suelta:
        a = x[:, :].mean(1)
        e = np.concatenate([a[-SR:], a])
        if n in ('contrabajo', 'neon', 'cocina'):  # lo que se siente en el pecho
            e = sosfilt(butter(2, 180 / (SR / 2), 'low', output='sos'), e)
        e = np.abs(e[SR:])
        paso = SR / CADA
        v = np.array([e[int(i * paso):int((i + 1) * paso)].max() for i in range(int(len(e) / paso))])
        v = np.clip(v / np.percentile(v, 97), 0, 1) ** 1.4
        s = 0.0
        for i in list(range(len(v))) * 2:  # sube de golpe y baja suave
            s = max(v[i], s * 0.87)
            v[i] = s
        latido[n] = base64.b64encode((v * 255).astype(np.uint8).tobytes()).decode()
        x = np.concatenate([x[-int(PRE * SR):], x, x[:int(POST * SR)]])
    if n in MONO:
        x = x.mean(1, keepdims=True)
    tmp = f'{ent}/_{n}.wav'
    wavfile.write(tmp, SR, x)
    f = f'{sal}/{n.replace("_", "-")}.m4a'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-c:a', 'aac_at', '-b:a', f'{k}k', '-map_metadata', '-1', '-movflags', '+faststart', f], check=True)
    os.remove(tmp)
    total += os.path.getsize(f)
    print(f'{n:12s} {os.path.getsize(f) / 1024:6.0f} KB')
with open(f'{sal}/latido.json', 'w') as f:
    json.dump({'cada': CADA, **{k.replace('_', '-'): v for k, v in latido.items()}}, f, separators=(',', ':'))
print(f'total {total / 1e6:.2f} MB · latido {os.path.getsize(f"{sal}/latido.json") / 1024:.0f} KB')
