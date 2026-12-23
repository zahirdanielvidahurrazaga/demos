# ─────────────────────────────────────────────────────────────────────────────
# TEXTURAS DE LA GALERÍA (El muro de la familia), hechas con código y que se repiten sin costura:
#   python3 galeria_tex.py <carpeta>
#   ladrillo.png   bóveda de ladrillo rojo de Cholula, hiladas a lo largo (1.15 × 0.52 m)
#   ladrillo_h.png su relieve      espiga.png  duela oscura en espiga (1.08 × 1.08 m)      espiga_h.png  su relieve
#   aplanado_h.png relieve fino de aplanado (1.6 × 1.6 m)      talavera.png  azulejo de talavera, 2 × 2 piezas de 15 cm
# ─────────────────────────────────────────────────────────────────────────────
import os, sys
import numpy as np
from PIL import Image


def ruido(h, w, celdas, semilla, octavas=5, k=.55):
    """ruido suave que se repite en los bordes"""
    r = np.random.default_rng(semilla); a = np.zeros((h, w), np.float32); f = 1; q = 1; tot = 0
    for _ in range(octavas):
        ch, cw = max(1, int(celdas[0] * f)), max(1, int(celdas[1] * f))
        if ch > h or cw > w:
            break
        g = r.random((ch, cw)).astype(np.float32); y = np.arange(h) / h * ch; x = np.arange(w) / w * cw; y0 = y.astype(int); x0 = x.astype(int); fy = y - y0; fx = x - x0; fy = (fy * fy * (3 - 2 * fy))[:, None]; fx = (fx * fx * (3 - 2 * fx))[None]
        A = g[y0 % ch][:, x0 % cw]; B = g[y0 % ch][:, (x0 + 1) % cw]; C = g[(y0 + 1) % ch][:, x0 % cw]; D = g[(y0 + 1) % ch][:, (x0 + 1) % cw]
        a += q * ((A * (1 - fx) + B * fx) * (1 - fy) + (C * (1 - fx) + D * fx) * fy); tot += q; q *= k; f *= 2
    return a / tot


paso = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
guarda = lambda a, f: Image.fromarray(np.clip(np.round(a * 255), 0, 255).astype(np.uint8)).save(f)
srgb = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - .055)


def ladrillo(sal, W=2048, H=928, LX=1.15, LY=.52, n=5, m=8, junta=.011):
    r = np.random.default_rng(5); x = (np.arange(W) + .5) / W * LX; y = (np.arange(H) + .5) / H * LY; X, Y = np.meshgrid(x, y); al, an = LY / m, LX / n
    X = X + (ruido(H, W, (12, 26), 1) - .5) * .007; Y = Y + (ruido(H, W, (14, 24), 2) - .5) * .007; f = np.floor(Y / al).astype(int) % m; U = X / an + (f % 2) * .5; c = np.floor(U).astype(int) % n; u = (U - np.floor(U)) * an; v = (Y / al - np.floor(Y / al)) * al
    d = np.minimum(np.minimum(u, an - u), np.minimum(v, al - v)) - junta / 2; cara = paso(-.0005, .0035, d)     # 0 junta, 1 ladrillo
    tono = r.random((m, n))[f, c]; mat = r.random((m, n))[f, c]; quem = (r.random((m, n)) > .84)[f, c]; fino = ruido(H, W, (60, 130), 3); medio = ruido(H, W, (9, 20), 4)
    col = np.stack([.40 + .12 * mat, .150 + .07 * mat, .078 + .045 * mat], -1) * (.68 + .56 * tono)[..., None]; col = np.where(quem[..., None], col * .52, col); col *= (.74 + .52 * fino)[..., None] * (.82 + .36 * medio)[..., None]
    cal = np.array([.36, .275, .205]) * (.72 + .5 * fino)[..., None]; velo = paso(.60, .82, medio)[..., None] * .22; col = col * (1 - velo) + cal * velo     # restos de cal
    guarda(srgb(cal * (1 - cara[..., None]) + col * cara[..., None]), os.path.join(sal, 'ladrillo.png'))
    sale = r.random((m, n))[f, c]; inc = (r.random((m, n))[f, c] - .5) * (u / an - .5) + (r.random((m, n))[f, c] - .5) * (v / al - .5); h = cara * (.62 + .24 * sale + .22 * inc) + .12 * fino + .06 * ruido(H, W, (140, 300), 6, 3); guarda(h / h.max(), os.path.join(sal, 'ladrillo_h.png'))


def espiga(sal, N=2048, n=6, W=.09, junta=.0016):
    L = 2 * n * W; q = (np.arange(N) + .5) / N * 2 * n; X, Y = np.meshgrid(q, q); i = np.floor(X).astype(int); j = np.floor(Y).astype(int); k = (i - j) % (2 * n); hor = k < n
    a0 = np.where(hor, i - k, j - (2 * n - 1 - k)); a = np.where(hor, X, Y) - a0; b = np.where(hor, Y - j, X - i); ident = np.where(hor, (a0 % (2 * n)) * 97 + (j % (2 * n)) * 7 + 1, (a0 % (2 * n)) * 53 + (i % (2 * n)) * 11 + 5000)
    r = np.random.default_rng(9); T = r.random(9000); T2 = r.random(9000); T3 = r.random(9000); tono = T[ident]; d = np.minimum(np.minimum(a, n - a), np.minimum(b, 1 - b)) * W - junta / 2; cara = paso(-.0003, .0011, d)
    vh = ruido(N, N, (170, 9), 1, 4); vv = ruido(N, N, (9, 170), 2, 4); veta = np.where(hor, np.roll(vh, 311, 0), vv); vh2 = ruido(N, N, (44, 5), 3, 4); vv2 = ruido(N, N, (5, 44), 4, 4); ancha = np.where(hor, vh2, vv2)
    base = np.stack([.098 + .045 * T2[ident], .052 + .022 * T2[ident], .029 + .010 * T2[ident]], -1); col = base * (.55 + .95 * tono)[..., None] * (.62 + .76 * veta)[..., None] * (.72 + .56 * ancha)[..., None]; col *= (.25 + .75 * cara)[..., None]
    guarda(srgb(col), os.path.join(sal, 'espiga.png'))
    h = cara * (.7 + .16 * T3[ident] + .10 * (r.random(9000)[ident] - .5) * (b - .5) * 2) + .07 * veta; guarda(h / h.max(), os.path.join(sal, 'espiga_h.png'))


def aplanado(sal, N=1024):
    a = ruido(N, N, (7, 7), 21, 7, .62); b = ruido(N, N, (30, 11), 22, 5); c = ruido(N, N, (3, 3), 23, 3); h = .55 * a + .3 * b + .15 * c; h = (h - h.min()) / (h.max() - h.min()); guarda(h, os.path.join(sal, 'aplanado_h.png'))


def talavera(sal, N=512):
    """dos dibujos que se alternan: flor de ocho pétalos y cuadrifolio, en azul cobalto sobre vidriado crema"""
    g = N // 2; q = (np.arange(g) + .5) / g * 2 - 1; X, Y = np.meshgrid(q, q); r = np.hypot(X, Y); a = np.arctan2(Y, X); px = 2.2 / g; s = lambda d: paso(px, -px, d)     # 1 adentro
    fino = ruido(g, g, (14, 14), 31, 4); crema = np.array([.62, .57, .47]); azul = np.array([.018, .045, .21]); medio = np.array([.07, .15, .42]); ocre = np.array([.50, .24, .045]); piezas = []
    for k in (0, 1):
        c = np.ones((g, g, 3)) * crema * (.9 + .2 * fino)[..., None]
        def pon(m, col, c=c):
            m = (m * (.82 + .18 * fino))[..., None]; c[:] = c * (1 - m) + col * m
        esq = np.hypot(np.abs(X) - 1, np.abs(Y) - 1)     # las esquinas se juntan con las de los vecinos
        if k == 0:
            pon(s(r - (.36 + .26 * np.abs(np.cos(4 * a)) ** .8)), medio); pon(s(np.abs(r - (.36 + .26 * np.abs(np.cos(4 * a)) ** .8)) - .022), azul); pon(s(r - .2), ocre); pon(s(np.abs(r - .2) - .022), azul)
        else:
            d = np.minimum(np.hypot(np.abs(X) - .36, np.abs(Y)), np.hypot(np.abs(X), np.abs(Y) - .36)) - .27; pon(s(d), azul); pon(s(d + .09), medio); pon(s(np.abs(X) + np.abs(Y) - .2), ocre)
        pon(s(esq - .42), azul); pon(s(esq - .3), crema); pon(s(esq - .17), ocre); borde = np.maximum(np.abs(X), np.abs(Y)); c *= (1 - .72 * paso(.965, .995, borde))[..., None]; piezas.append(c)
    a, b = piezas; guarda(srgb(np.concatenate([np.concatenate([a, b], 1), np.concatenate([b, a], 1)], 0)), os.path.join(sal, 'talavera.png'))


if __name__ == '__main__':
    s = sys.argv[1]; os.makedirs(s, exist_ok=True); ladrillo(s); espiga(s); aplanado(s); talavera(s); print('TEXTURAS', sorted(f for f in os.listdir(s) if f.split('.')[0] in ('ladrillo', 'ladrillo_h', 'espiga', 'espiga_h', 'aplanado_h', 'talavera')))
