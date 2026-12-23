# ─────────────────────────────────────────────────────────────────────────────
# ENTINTA: pinta a la gente de UN SOLO COLOR por sala (python3 normal, sin Blender):
#   python3 entinta.py <carpeta del horno> sala [sala…]
# Toma las tres pasadas de `tintas.py` y deja `tinta.npy`, con el mismo acomodo que
# `gente.npy` (misma orilla, misma profundidad): plantas, copas y candelabros quedan igual.
# La regla, como en los sueños de Tiana: una sola tinta para todos, pocos tonos, la luz
# de la sala dibuja la orilla, los de atrás más claros… y UNA persona en luz.
# ─────────────────────────────────────────────────────────────────────────────
import sys, os, json
import numpy as np
from scipy.ndimage import distance_transform_edt as distancia


def lin(h):
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


# tinta: de lo más oscuro a lo más claro · orilla: el color de la luz que los dibuja · lejos: hacia dónde se aclaran los de atrás
# luz: quién va en claro (la protagonista) y su propia escala
SALAS = {
    'mirador': dict(piel=.66, ropa=.27, tinta=('#050308', '#140A16', '#33172A', '#8A4038'), orilla='#FFA65E', k=1.0, lejos='#5A2A3C', aire=.16),
    'arte': dict(piel=.7, ropa=.3, tinta=('#04050E', '#0B0F24', '#1C2350', '#5A5590'), orilla='#FFA65E', k=1.0, lejos='#2C3568', aire=.18),
    'neon': dict(piel=.6, ropa=.3, tinta=('#030108', '#0D0420', '#2A0C62', '#8A46FF'), orilla='#BE6BFF', k=1.0, lejos='#2C0F60', aire=.18),
    'taller': dict(piel=.86, ropa=.3, claro=.52, tinta=('#080305', '#1E090C', '#54201A', '#B4552E'), orilla='#FFB064', k=1.0, lejos='#74342A', aire=.18),
    'privada': dict(piel=.92, ropa=.3, tinta=('#070305', '#1C080E', '#4C161E', '#A84832'), orilla='#FFA65E', k=1.0, lejos='#5E2430', aire=.18),
}


def paso(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def escalones(x, n=3, suave=.3):
    """pocos tonos con orilla suave (como gouache): ni degradado de maniquí ni corte duro"""
    y = x * n; k = np.floor(y); return (k + paso(.5 - suave, .5 + suave, y - k)) / n


def rampa(t, colores):
    """entre los colores de la tinta, en raíz cúbica (parejo para el ojo)"""
    c = np.cbrt(np.stack([lin(h) for h in colores])); x = np.clip(t, 0, 1) * (len(colores) - 1); i = np.clip(np.floor(x).astype(int), 0, len(colores) - 2); f = (x - i)[..., None]; return (c[i] * (1 - f) + c[i + 1] * f) ** 3


def main(hornos, salas):
    for s in salas:
        d = os.path.join(hornos, s); J = json.load(open(os.path.join(d, 'datos.json'))); C = SALAS[s]
        G, L, T, F, P = (np.load(os.path.join(d, k + '.npy')).astype(np.float32) for k in ('gente', 'luz', 'tono', 'forma', 'prof')); R = G.copy(); n = G.shape[0]
        gente = [c for c in J['carteles'] if c.get('vivo')]; cerca, lejos = min(c['d'] for c in gente), max(c['d'] for c in gente)
        for c in gente:
            x0, y0, x1, y1 = [round(v * n) for v in c['r']]; q = np.s_[y0:y1, x0:x1]; a = G[q][..., 3]; ta = np.maximum(T[q][..., 3], 1e-3)
            es = np.clip(T[q][..., 1] / ta, 0, 1); v = T[q][..., 0] / np.maximum(T[q][..., 1], 1e-3) * (es > .02)
            l = L[q][..., :3].mean(-1) / np.maximum(L[q][..., 3], 1e-3) / .62; ref = np.percentile(l[(a > .5) & (es > .5)], 97); l = np.clip(l / ref, 0, 1.4)
            fo = F[q][..., :2] / np.maximum(F[q][..., 3:], 1e-3) * 2 - 1; nz = np.sqrt(np.clip(1 - (fo ** 2).sum(-1), 0, 1)); canto = paso(.45, .95, 1 - nz)
            # el contorno: la orilla del cuerpo y donde una parte pasa por delante de otra (el brazo sobre el pecho)
            pr = np.where(P[q][..., 1] > .5, P[q][..., 0], -9); vec = np.max([np.abs(pr - np.roll(pr, (dy, dx), (0, 1))) * (pr > np.roll(pr, (dy, dx), (0, 1))) for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0))], 0)
            m = (y1 - y0) / (c['v'][1] - c['v'][0]); grueso = 1.7 * (m / 156) ** .3; borde = 1 - paso(.4 * grueso, 2 * grueso, distancia((a > .5) & (vec < .05)))     # fino y parejo en pantalla, estén cerca o lejos
            mueble = paso(.24, .18, v)     # sillas y bancos: casi sin orilla
            # luz en pocos tonos × qué es cada cosa (pelo, ropa, piel)
            g = np.interp(np.clip(v, 0, 1.1), (0, .16, .3, .46, .59, .8, 1), (0, .04, .16, C['ropa'], C['ropa'] * 1.9, C['piel'], C.get('claro', 1.08))); t = (.08 + .92 * escalones(np.clip(l, 0, 1) ** .9, 4, .34)) * g
            col = rampa(t, C['tinta'])
            # la orilla: donde el cuerpo se da la vuelta Y le pega la luz de la sala
            col = col + lin(C['orilla']) * (np.maximum(canto, .35) * borde * (1 - .75 * mueble) * np.clip(l, 0, 1.2) ** 1.4 * .7 * C['k'])[..., None]
            # aire: los de atrás se aclaran hacia el color de la sala
            z = (c['d'] - cerca) / max(lejos - cerca, .1); col = col * (1 - C['aire'] * z) + lin(C['lejos']) * C['aire'] * z * .5
            R[q] = np.dstack([G[q][..., :3] * (1 - es[..., None]) + col * a[..., None] * es[..., None], a])
        np.save(os.path.join(d, 'tinta.npy'), R.astype(np.float16)); print('ENTINTADA', s, len(gente), 'personas')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:])
