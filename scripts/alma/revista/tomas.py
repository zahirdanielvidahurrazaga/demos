"""Tomas de la revista de Alma: cada video lleva pegada la silueta de la modelo.
   python3 scripts/alma/revista/tomas.py [nombre…]     (originales de Pexels en ~/alma-horno/revista/vid)
Quedan en public/alma/revista: <nombre>.mp4 (1920) y <nombre>-c.mp4 (1280), con la imagen arriba y
abajo su silueta a media altura; <nombre>.webp y <nombre>-c.webp son el primer cuadro.
Va y regresa, para que el ciclo no brinque. Antes: swiftc -O mascara.swift -o ~/alma-horno/revista/mascara"""
import os, shutil, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); H = os.path.expanduser('~/alma-horno/revista'); SAL = os.path.join(AQUI, '../../../public/alma/revista')
TOMAS = {'portada': ('7326293', 0.2, 8.0), 'basics': ('7322849', 7.6, 5.6), 'flow': ('7326292', 0.0, 8.4), 'barre': ('7322806', 2.2, 5.0), 'stretch': ('7322849', 0.3, 6.2), 'power': ('7322841', 7.0, 7.8), 'cierre': ('7326293', 9.4, 6.4)}
GRADO = 'hqdn3d=2:1.5:5:4,eq=contrast=1.07:saturation=1.06:gamma=1.02'
def corre(*a): subprocess.run(a, check=True)
def toma(n):
    vid, de, dura = TOMAS[n]; t = f'{H}/tmp-{n}'; shutil.rmtree(t, ignore_errors=True)
    for d in ('c', 'm', 'sc', 'sm'): os.makedirs(f'{t}/{d}')
    corre('ffmpeg', '-v', 'error', '-ss', str(de), '-t', str(dura), '-i', f'{H}/vid/{vid}.mp4', '-vf', f'scale=1920:1080:flags=lanczos,{GRADO}', '-q:v', '2', f'{t}/c/%04d.jpg')
    corre(f'{H}/mascara', f'{t}/c', f'{t}/m'); nombres = sorted(os.listdir(f'{t}/m'))
    for i, f in enumerate(nombres + nombres[-2:0:-1]):
        for a, b in (('c', 'sc'), ('m', 'sm')): os.symlink(f'{t}/{a}/{f}', f'{t}/{b}/{i:04d}.jpg')
    for suf, w, h, crf in (('', 1920, 1080, 24), ('-c', 1280, 720, 26)):
        filtro = f'[0]scale={w}:{h}:out_color_matrix=bt709,setsar=1,format=yuv420p[a];[1]scale={w}:{h//2},setsar=1,format=yuv420p[b];[a][b]vstack'
        corre('ffmpeg', '-v', 'error', '-y', '-framerate', '25', '-i', f'{t}/sc/%04d.jpg', '-framerate', '25', '-i', f'{t}/sm/%04d.jpg', '-filter_complex', filtro, '-c:v', 'libx264', '-preset', 'medium', '-crf', str(crf), '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-an', f'{SAL}/{n}{suf}.mp4')
        corre('ffmpeg', '-v', 'error', '-y', '-i', f'{SAL}/{n}{suf}.mp4', '-frames:v', '1', f'{t}/p.png'); corre('cwebp', '-quiet', '-q', '82', f'{t}/p.png', '-o', f'{SAL}/{n}{suf}.webp')
    shutil.rmtree(t); print(n, len(nombres), 'cuadros', round(os.path.getsize(f'{SAL}/{n}.mp4') / 1e6, 1), 'MB', flush=True)
os.makedirs(SAL, exist_ok=True)
for n in sys.argv[1:] or TOMAS: toma(n)
