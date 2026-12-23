# ─────────────────────────────────────────────────────────────────────────────
# EMPACA LA GALERÍA para la página (python3 normal, con PIL, numpy y scipy):
#   python3 galeria_empaca.py <horneado> <texturas> <salida> [--sin-texturas]
#   python3 galeria_empaca.py fondo <pareja.npy> <ciudad.png> <salida>
# De cada luz horneada se quita el color del material (queda cuánta luz llega y
# de qué tinte por los rebotes) y se juntan en cuatro imágenes por juego:
#   galeria-arcos    la luz escondida de todos los arcos
#   galeria-lampara  la lámpara del cuadro de este tramo
#   galeria-noche    la noche que entra por las ventanas
#   galeria-mezcla   R = cuánto de «arcos» es del arco propio · G y B = lámparas del tramo de antes y del siguiente
# Juego normal = cuadros alternados (compu); `-c` = todos del mismo lado y a la mitad (celular en vertical).
# Las texturas finas (ladrillo, duela, aplanado, talavera) se repiten y van aparte.
# ─────────────────────────────────────────────────────────────────────────────
import json, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter
from concurrent.futures import ThreadPoolExecutor

TOPE = 4.0
az = np.random.default_rng(5)
raiz = lambda a, tope=TOPE: np.cbrt(np.clip(a, 0, tope) / tope)
lineal = lambda s: np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4)


def img(a):
    c = a * 255; return Image.fromarray(np.clip(np.round(c + az.uniform(-.5, .5, c.shape) * (c > 1.5)), 0, 255).astype(np.uint8))


def mitad(a):
    h, w = a.shape[:2]; return a[:h // 2 * 2, :w // 2 * 2].reshape(h // 2, 2, w // 2, 2, -1).mean((1, 3))


def main(horno, tex, sale, con_tex=True):
    d = json.load(open(os.path.join(horno, 'datos.json'))); col = np.load(os.path.join(horno, 'color.npy')).astype(np.float32); N = col.shape[0]; os.makedirs(sale, exist_ok=True); tareas = []
    hay = col.max(-1) > .012; cerca = distance_transform_edt(~hay, return_distances=False, return_indices=True)
    def luz(k):
        """irradiancia: lo horneado entre el color del material; lo vacío se rellena con lo más cercano"""
        a = np.load(os.path.join(horno, k + '.npy')).astype(np.float32); e = a / np.maximum(col, .012); return np.maximum(e[tuple(cerca)], 0)
    L = {k: luz(k) for k in ('arco', 'arcos_vecinos', 'lampara', 'antes_A', 'despues_A', 'noche_A', 'antes_F', 'despues_F', 'noche_F')}

    # el piso: lo que se ve en la orilla de un tramo tiene que ser igual a la orilla del que sigue
    p = np.array(d['piso'])[:, 3:]; q = p * N; q[:, 1] = N - q[:, 1]; (x0, y0), (x1, y1) = q.min(0), q.max(0); x0, y0, x1, y1 = int(np.floor(x0)), int(np.floor(y0)), int(np.ceil(x1)), int(np.ceil(y1)); eje = int(abs(q[2][1] - q[0][1]) < abs(q[2][0] - q[0][0]))     # 1 = el largo del pasillo corre en x de la imagen
    def piso(e, pon=None):
        """el pedazo del piso como [largo: de cerca a lejos, ancho: de izquierda a derecha]"""
        r = e[y0:y1, x0:x1]; r = r.transpose(1, 0, 2) if eje else r; iz = q[1][1 - 0 if eje else 0] < q[0][1 if eje else 0]; le = q[2][0 if eje else 1] < q[0][0 if eje else 1]
        r = r[::-1] if le else r; r = r[:, ::-1] if iz else r
        if pon is None:
            return r.copy()
        r[...] = pon
    m = 10     # lo que se recorta de la orilla (ahí cae el relleno)
    def pares(cerca_, lejos_, voltea):
        a, b = piso(L[cerca_]), piso(L[lejos_]); ea = a[m]; eb = b[-1 - m]; eb = eb[::-1] if voltea else eb; dif = gaussian_filter((eb - ea) / 2, (3, 0)); n = a.shape[0]; t = np.clip(np.arange(n) / (n - 1), 0, 1)[:, None, None]
        a += dif[None] * (1 - t) ** 2; dl = dif[:, :][::-1] if voltea else dif; b -= dl[None] * t ** 2; piso(L[cerca_], np.maximum(a, 0)); piso(L[lejos_], np.maximum(b, 0)); return float(np.abs(eb - ea).mean())
    un = {'antes_A': pares('antes_A', 'lampara', True), 'despues_A': pares('lampara', 'despues_A', True), 'noche_A': pares('noche_A', 'noche_A', True), 'noche_F': pares('noche_F', 'noche_F', False)}
    arcos = L['arco'] + L['arcos_vecinos']; L['arcos'] = arcos; un['arcos'] = pares('arcos', 'arcos', False)

    lum = lambda a: a @ np.array([.4, .4, .2], np.float32); parte = lum(L['arco']) / np.maximum(lum(arcos), 1e-4)
    for juego, s in (('A', ''), ('F', '-c')):
        mez = np.stack([np.clip(parte, 0, 1), raiz(lum(L['antes_' + juego]), .5), raiz(lum(L['despues_' + juego]), .5)], -1)
        for k, a in (('arcos', raiz(L['arcos'])), ('lampara', raiz(L['lampara'])), ('noche', raiz(L['noche_' + juego])), ('mezcla', mez)):
            a = mitad(a) if s else a
            if k == 'mezcla':
                a = mitad(a)
            i = img(a); b = os.path.join(sale, f'galeria-{k}{s}')
            tareas.append((i, b + '.avif', 78 if k != 'mezcla' else 70))
            if s:
                tareas.append((i, b + '.webp', 86))
    if con_tex:
        T = lambda f: np.asarray(Image.open(os.path.join(tex, f)).convert('RGB' if not f.endswith('_h.png') else 'L')).astype(np.float32) / 255
        def achica(a, w, h):
            a = a if a.ndim == 3 else a[..., None]; return np.stack([np.asarray(Image.fromarray(a[..., k]).resize((w, h), Image.BOX)) for k in range(a.shape[2])], -1)
        def relieve(h, w, a, fx, fy):
            """R = altura, G y B = pendiente a lo ancho y a lo alto (0.5 = plano)"""
            h = achica(h, w, a)[..., 0]; gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * fx; gy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * fy; return np.stack([h, np.clip(.5 + gx, 0, 1), np.clip(.5 + gy, 0, 1)], -1)
        for s, k in (('', 1), ('-c', 2)):
            lad = achica(lineal(T('ladrillo.png')), 1024 // k, 464 // k); esp = achica(lineal(T('espiga.png')), 1024 // k, 1024 // k); tal = achica(lineal(T('talavera.png')), 512 // k, 512 // k)
            med = {'ladrillo': lad.mean((0, 1)), 'espiga': esp.mean((0, 1)), 'talavera': tal.mean((0, 1))}; d['medio'] = {a: [round(float(x), 5) for x in b] for a, b in med.items()}
            for n, a, c in (('ladrillo', np.sqrt(np.clip(lad / .8, 0, 1)), 72), ('espiga', np.sqrt(np.clip(esp / .25, 0, 1)), 66), ('talavera', np.sqrt(np.clip(tal / .8, 0, 1)), 70), ('ladrillo-r', relieve(T('ladrillo_h.png'), 1024 // k, 464 // k, .8, .8), 62), ('espiga-r', relieve(T('espiga_h.png'), 1024 // k, 1024 // k, 1.2, 1.2), 60), ('aplanado-r', relieve(T('aplanado_h.png'), 512 // k, 512 // k, 3.2, 3.2), 60)):
                i = img(a); b = os.path.join(sale, f'galeria-{n}{s}'); tareas.append((i, b + '.avif', c)); s and tareas.append((i, b + '.webp', 80))
    else:
        d['medio'] = json.load(open(os.path.join(sale, 'galeria.json')))['medio']
    def guarda(t):
        i, f, c = t; i.save(f, 'AVIF', quality=c, subsampling='4:4:4', speed=5) if f.endswith('.avif') else i.save(f, 'WEBP', quality=c, method=5)
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(guarda, tareas))
    b = open(os.path.join(horno, 'malla.bin'), 'rb').read(); open(os.path.join(sale, 'galeria.bin'), 'wb').write(b); json.dump({k: d[k] for k in ('P', 'A', 'Y0', 'RC', 'FC', 'YC', 'AW', 'AH', 'MW', 'MH', 'ventana', 'ids', 'plano', 'medio', 'pintura', 'malla')}, open(os.path.join(sale, 'galeria.json'), 'w'), separators=(',', ':'))
    fs = [f for f in os.listdir(sale) if f.startswith('galeria')]; kb = lambda c: sum(os.path.getsize(os.path.join(sale, f)) for f in fs if c(f)) // 1000
    print('GALERÍA compu', kb(lambda f: '-c.' not in f), 'KB · celular', kb(lambda f: '-c.avif' in f or f in ('galeria.bin', 'galeria.json')), 'KB · unión del piso', {k: round(v, 4) for k, v in un.items()}); print({f: os.path.getsize(os.path.join(sale, f)) // 1000 for f in sorted(fs)})


def fondo(pareja, ciudad, sale):
    """lo del balcón: la ciudad sin la Estrella (esa va viva) y la pareja a una tinta"""
    paso = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); p = np.load(pareja).astype(np.float32); l, v, nx, ny, z, a = np.moveaxis(p, -1, 0); al = p.shape[0]; dentro = a > .5
    l = np.clip(l / np.percentile(l[dentro], 97), 0, 1.2); y = l * 3; k = np.floor(y); l = (k + paso(.2, .8, y - k)) / 3     # pocos tonos, como gouache
    tono = np.interp(v, (0, .14, .16, .3, .34, .54, .8, 1), (0, .04, .10, .22, .26, .5, .95, 1)) * (.2 + .8 * l)
    # la orilla que les enciende la Estrella: el contorno, y donde el brazo pasa por delante de ella
    q = np.where(dentro, z, 9.); salto = np.max([(np.roll(q, (dy, dx), (0, 1)) - q) for dy, dx in ((0, 2), (0, -2), (2, 0), (-2, 0))], 0) > .03; g = al / 1024 * 5.5; d = distance_transform_edt(dentro & ~salto); fx = nx * 2 - 1; fy = ny * 2 - 1; canto = 1 - np.sqrt(np.clip(1 - fx ** 2 - fy ** 2, 0, 1)); fuera = distance_transform_edt(dentro) < distance_transform_edt(dentro & ~salto) + .5
    orilla = np.exp(-(d / g) ** 1.4) * (.35 + .65 * paso(.2, .8, canto)) * (.42 + .58 * np.clip(fy * .5 + .62, 0, 1)) * np.where(fuera, 1, .5) * (1 - .8 * (np.arange(al)[:, None] / al) ** 2)
    i = img(np.stack([tono * a, np.clip(orilla, 0, 1) * a, a], -1)); i.save(os.path.join(sale, 'galeria-pareja.avif'), 'AVIF', quality=72, subsampling='4:4:4', speed=4); i.resize((i.width // 2, i.height // 2), Image.LANCZOS).save(os.path.join(sale, 'galeria-pareja-c.webp'), 'WEBP', quality=86)
    c = lineal(np.asarray(Image.open(ciudad).convert('RGB')).astype(np.float32) / 255); lu = c.max(-1); h, w = lu.shape; alto = np.arange(h)[:, None] / h
    cielo = (alto < .645) & (np.arange(w)[None] < w * .838); m = cielo.astype(np.float32); b = lambda x, s: gaussian_filter(x, (s, s) + (0,) * (x.ndim - 2)); liso = b(c * m[..., None], 9) / np.maximum(b(m, 9), 1e-3)[..., None]; k = (b(m, 5) > .97)[..., None] * paso(.01, .05, 1 - lu)[..., None]; c = c * (1 - k) + liso * k     # el cielo, sin cuadritos
    brillo = b(c * paso(.18, .6, lu)[..., None], 7); c = c + brillo * .55; s = np.where(c <= 1, np.clip(c, 0, 1) ** (1 / 2.2), 1)
    i = img(s); i.save(os.path.join(sale, 'galeria-ciudad.avif'), 'AVIF', quality=62, subsampling='4:4:4', speed=4); i.resize((w // 2, h // 2), Image.LANCZOS).save(os.path.join(sale, 'galeria-ciudad-c.webp'), 'WEBP', quality=80)
    print('BALCÓN', {f: os.path.getsize(os.path.join(sale, f)) // 1000 for f in ('galeria-pareja.avif', 'galeria-pareja-c.webp', 'galeria-ciudad.avif', 'galeria-ciudad-c.webp')})


if __name__ == '__main__' and sys.argv[1] == 'fondo':
    fondo(*sys.argv[2:5])
elif __name__ == '__main__':
    main(*sys.argv[1:4], con_tex='--sin-texturas' not in sys.argv)
