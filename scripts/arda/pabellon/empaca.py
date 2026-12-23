# ─────────────────────────────────────────────────────────────────────────────
# EMPACA lo que sale del horno para la página (python3 normal, con PIL y numpy):
#   python3 empaca.py <carpeta del horno> <carpeta de salida> sala [sala…]
#   python3 empaca.py <carpeta del horno> <carpeta de salida> sala… --solo=tinta     (rehace solo la gente entintada)
#   python3 empaca.py hojas <hojas.npy> <carpeta de salida>
# Cada textura guarda (luz/4)^(1/3): así lo oscuro no se escalona en 8 bits y lo
# muy brillante (velas, faroles) no se quema; el sombreador la regresa con c³·4.
# Deja AVIF en dos tamaños (compu y celular), una copia chica en webp por si el
# navegador es viejo, malla.bin y un solo salas.json.
# ─────────────────────────────────────────────────────────────────────────────
import sys, os, json, subprocess, tempfile
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor

TOPE = 4.0
az = np.random.default_rng(7)


def limpia_ruido(a, fuerza):
    """promedio entre vecinos parecidos (en logaritmo): quita el grano del cálculo sin borrar orillas"""
    if fuerza <= 0:
        return a
    l = np.log2(np.maximum(a[..., :3], 0) + .004); s = np.zeros_like(l); w = np.zeros(l.shape[:2] + (1,), np.float32); L = l.mean(-1, keepdims=True)
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            q = np.roll(np.roll(l, dy, 0), dx, 1); Q = np.roll(np.roll(L, dy, 0), dx, 1); k = np.exp(-(dx * dx + dy * dy) / 4.5 - ((Q - L) / fuerza) ** 2); s += q * k; w += k
    r = a.copy(); r[..., :3] = np.maximum(np.exp2(s / w) - .004, 0); return r


def codifica(a, alfa=False):
    c = np.cbrt(np.clip(a[..., :3], 0, TOPE) / TOPE) * 255; c = c + az.uniform(-.5, .5, c.shape) * (c > 1.5); r = np.clip(np.round(c), 0, 255).astype(np.uint8)
    if not alfa:
        return Image.fromarray(r)
    return Image.fromarray(np.dstack([r, np.clip(np.round(a[..., 3] * 255), 0, 255).astype(np.uint8)]))


def reduce(a, n):
    h, w = a.shape[0] // n * n, a.shape[1] // n * n; return a[:h, :w].reshape(h // n, n, w // n, n, a.shape[2]).mean((1, 3))


def dilata(v, m, n=6):
    """rellena lo vacío con el promedio de sus vecinos (para que las orillas no agarren basura)"""
    for _ in range(n):
        s = np.zeros_like(v); w = np.zeros_like(m)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            s += np.roll(np.roll(v * (m if v.ndim == 2 else m[..., None]), dy, 0), dx, 1); w += np.roll(np.roll(m, dy, 0), dx, 1)
        f = (m < .5) & (w > 0); v = v.copy(); v[f] = (s / np.maximum(w, 1e-6) if v.ndim == 2 else s / np.maximum(w, 1e-6)[..., None])[f]; m = np.maximum(m, f.astype(np.float32))
    return v


def guarda(im, ruta, q):
    if ruta.endswith('.avif'):      # lo oscuro y parejo sale limpio (en webp se veía a cuadros)
        im.save(ruta, 'AVIF', quality=q, subsampling='4:4:4', speed=4); return
    with tempfile.NamedTemporaryFile(suffix='.png') as f:
        im.save(f.name, compress_level=1); subprocess.run(['cwebp', '-quiet', *(['-lossless', '-m', '5'] if q == 100 else ['-q', str(q), '-m', '5', '-sharp_yuv', '-exact', '-alpha_q', '100']), f.name, '-o', ruta], check=True)


def main(hornos, sale, salas, solo=None):
    os.makedirs(sale, exist_ok=True); jf = os.path.join(sale, 'salas.json'); todo = json.load(open(jf)) if os.path.exists(jf) else {}; tareas = []
    for s in salas:
        d = os.path.join(hornos, s); dj = json.load(open(os.path.join(d, 'datos.json')))
        b = open(os.path.join(d, 'malla.bin'), 'rb').read(); n, m = dj['malla']['v'], dj['malla']['i']
        if len(b) == n * 12 + m * 4 and n < 65536:      # índices en 16 bits: la mitad de peso
            b = b[:n * 12] + np.frombuffer(b, np.uint32, m, n * 12).astype(np.uint16).tobytes()
        open(os.path.join(sale, f'{s}.bin'), 'wb').write(b)
        for k, fz, q in (('malla', .55, 76), ('piso', .6, 72), ('gente', 0, 74), ('tinta', 0, 74), ('tablas', 0, 72)):
            f = os.path.join(d, k + '.npy')
            if not os.path.exists(f):
                continue
            a = np.load(f).astype(np.float32)
            if k == 'tablas':
                dj['tablas'] = 1
            if k == 'gente':     # se recorta el alto que no se usó (a múltiplos de 64)
                n = a.shape[0]; alto = int(np.ceil(max(c['r'][3] for c in dj['carteles']) * n / 64) * 64); a = a[:alto]
                for c in dj['carteles']:
                    c['r'] = [round(c['r'][0], 5), round(c['r'][1] * n / alto, 5), round(c['r'][2], 5), round(c['r'][3] * n / alto, 5)]
            if k == 'tinta':     # la misma hoja con la gente de un solo color (entinta.py)
                a = a[:alto]; dj['tinta'] = 1
            if k == 'gente':
                pr = np.load(os.path.join(d, 'prof.npy')).astype(np.float32)[:alto]; m = pr[..., 1:]; z = reduce(pr[..., :1] * m, 4) / np.maximum(reduce(m, 4), 1e-3); m4 = (reduce(m, 4)[..., 0] > .02).astype(np.float32); z = dilata(z[..., 0], m4, 8)
                solo or tareas.append((Image.fromarray(np.clip(np.round((z + 1) * 127.5), 0, 255).astype(np.uint8)).convert('RGB'), os.path.join(sale, f'{s}-prof.webp'), 100))
            if k == 'piso':     # color de la orilla: con él se pinta el piso general y no se nota la unión
                n = a.shape[0]; f = np.concatenate([a[int(n * .3):int(n * .8), :int(n * .06), :3].reshape(-1, 3), a[int(n * .3):int(n * .8), -int(n * .06):, :3].reshape(-1, 3)]); dj['piso']['orilla'] = [round(float(v), 5) for v in np.median(f, 0)]
            if solo and k not in solo:
                continue
            a = limpia_ruido(a, 0)
            chica = codifica(reduce(a, 2), k in ('gente', 'tinta')); tareas += [(codifica(a, k in ('gente', 'tinta')), os.path.join(sale, f'{s}-{k}.avif'), q), (chica, os.path.join(sale, f'{s}-{k}-c.avif'), q), (chica, os.path.join(sale, f'{s}-{k}-c.webp'), 80)]
        todo[s] = {k: dj[k] for k in ('cuerdas', 'flamas', 'mio', 'toma', 'piso', 'malla', 'carteles', 'tablas', 'tinta') if k in dj}
        if isinstance(todo[s].get('malla'), dict):
            todo[s]['malla']['peso'] = os.path.getsize(os.path.join(sale, f'{s}.bin'))
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda t: guarda(*t), tareas))
    json.dump(todo, open(jf, 'w'), separators=(',', ':'), ensure_ascii=False)
    print('EMPACADO', ' '.join(salas), round(sum(os.path.getsize(os.path.join(sale, f)) for f in os.listdir(sale)) / 1e6, 2), 'MB en total', {os.path.basename(t[1]): os.path.getsize(t[1]) // 1000 for t in tareas})


def hojas(npy, sale):
    """las hojas del primer plano (hojas.py)"""
    a = np.load(npy).astype(np.float32)
    guarda(codifica(a, True), os.path.join(sale, 'hojas.avif'), 60)
    guarda(codifica(reduce(a, 2), True), os.path.join(sale, 'hojas-c.webp'), 78)
    print('HOJAS', os.path.getsize(os.path.join(sale, 'hojas.avif')) // 1000, 'KB')


if __name__ == '__main__':
    if sys.argv[1] == 'hojas':
        sys.exit(hojas(*sys.argv[2:4]))
    solo = [a[7:].split(',') for a in sys.argv if a.startswith('--solo=')]     # p. ej. --solo=tinta: rehace nada más esa hoja
    main(sys.argv[1], sys.argv[2], [a for a in sys.argv[3:] if not a.startswith('--')], *solo)
