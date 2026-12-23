"""LA CANCIÓN DE LA CASA (23-dic-2026): una sola canción que cada sala toca a su manera.

Dieciséis compases en fa a 84 pulsos por minuto, con swing. La firma son cuatro notas, el
nombre de la casa: A·R·D·A = la-re-re-la, larga-corta-larga-corta («CA-sa AR-da»). Esas dos
notas caben en todos los acordes, por eso la firma puede sonar en cualquier compás.

Cada instrumento es una pista aparte y todas miden lo mismo (45.714 s): el sitio las prende y
apaga según la sala y nunca se pierde el compás.

  python3 cancion.py <carpeta con las muestras en wav> <carpeta de salida> [pista …]
"""
import os
import subprocess
import sys

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), subprocess.check_output(['/usr/bin/env', 'python3', '-m', 'site', '--user-site'], text=True).strip()]

import numpy as np  # noqa: E402
from scipy.io import wavfile  # noqa: E402
from scipy.signal import butter, sosfilt  # noqa: E402

from instrumentos import (  # noqa: E402
    LARGO, PULSO, SR, Bateria, Contrabajo, Piano, Pista, con_swing, copa, cuarto, cuchillo, db, doma, estante, filtro, hz, metal, moja, pan, seg)

# ── LA PARTITURA ────────────────────────────────────────────────────────────
# por compás: (tiempo en que entra, acorde). La voz es la mano izquierda del piano
# (sin raíz: esa la toca el contrabajo) y se mueve lo menos posible entre acordes.
VOZ = {
    'Gm9': (53, 57, 58, 62), 'C13': (52, 57, 58, 62), 'Fmaj9': (52, 55, 57, 60), 'F69': (50, 55, 57, 60), 'Am7': (55, 60, 62, 64),
    'D7b9': (54, 57, 60, 63), 'D7alt': (54, 58, 60, 63), 'Bbmaj9': (50, 57, 60, 65), 'C13sus': (53, 57, 58, 62),
}
ABIERTA = {  # la misma, abierta: para los acordes que se riegan como pintura
    'Gm9': (50, 58, 65, 69), 'C13': (52, 58, 62, 69), 'Fmaj9': (52, 57, 60, 67), 'F69': (50, 57, 60, 67), 'Am7': (52, 60, 62, 67),
    'D7b9': (54, 60, 63, 69), 'Bbmaj9': (53, 57, 62, 69), 'C13sus': (53, 58, 62, 69),
}
RAIZ = {'Gm9': 43, 'C13': 48, 'Fmaj9': 41, 'F69': 41, 'Am7': 45, 'D7b9': 50, 'Bbmaj9': 46, 'C13sus': 48}
ARMONIA = [
    [(0, 'Gm9')], [(0, 'C13')], [(0, 'Fmaj9')], [(0, 'F69')], [(0, 'Am7')], [(0, 'D7b9')], [(0, 'Gm9')], [(0, 'C13')],
    [(0, 'Gm9')], [(0, 'C13')], [(0, 'Am7')], [(0, 'D7b9')], [(0, 'Bbmaj9')], [(0, 'C13sus'), (2, 'C13')], [(0, 'F69')], [(0, 'Am7'), (2, 'D7b9')],
]


def acorde(compas, tiempo=0.0):
    compas = (compas - 1) % 16 + 1
    if compas == 8 and tiempo < 1:
        return 'C13sus'  # la melodía llega con un fa: el mi espera un tiempo
    if compas == 16 and tiempo >= 2:
        return 'D7alt'  # y aquí baja re-do-si bemol: con el la natural chocaría
    de = ARMONIA[compas - 1]
    return [a for t, a in de if t <= tiempo][-1]


LA, RE = 69, 74
# (compás, tiempo, nota, cuánto dura en tiempos, fuerza). La firma va en 1, 5, 9 y 15
MELODIA = [
    (1, 0, LA, 1.4, .62), (1, 1.5, RE, .45, .5), (1, 2, RE, 1.4, .66), (1, 3.5, LA, 2.0, .54),
    (2, 2, 67, .45, .42), (2, 2.5, 69, .45, .45), (2, 3, 72, .45, .5), (2, 3.5, 76, 2.4, .58),
    (3, 2, 72, .9, .46), (3, 3, 69, .45, .42), (3, 3.5, 67, 2.4, .42),
    (5, 0, LA, 1.4, .6), (5, 1.5, RE, .45, .5), (5, 2, RE, 1.4, .64), (5, 3.5, LA, 2.0, .52),
    (6, 2, 66, .45, .42), (6, 2.5, 69, .45, .45), (6, 3, 72, .45, .5), (6, 3.5, 75, .55, .56),
    (7, 0, 74, 1.4, .6), (7, 1.5, 70, .45, .44), (7, 2, 72, .9, .47), (7, 3, 74, .45, .48), (7, 3.5, 77, 1.4, .58),
    (8, 1, 76, .9, .54), (8, 2, 74, .45, .46), (8, 2.5, 72, .45, .43), (8, 3, 69, 1.8, .46),
    (9, 0, (65, LA), 1.4, .58), (9, 1.5, (70, RE), .45, .48), (9, 2, (70, RE), 1.4, .62), (9, 3.5, (64, LA), 1.8, .52),
    (10, 1.5, 72, .45, .42), (10, 2, 74, .45, .46), (10, 2.5, 76, .45, .5), (10, 3, 79, 1.0, .57),
    (11, 0, 76, 1.4, .55), (11, 1.5, 72, .45, .42), (11, 2, 74, .45, .46), (11, 2.5, 72, .45, .42), (11, 3, 69, .9, .46),
    (12, 0, 66, .9, .42), (12, 1, 69, .45, .44), (12, 1.5, 72, .45, .47), (12, 2, 75, 1.4, .57), (12, 3.5, 72, .45, .42),
    (13, 0, 74, 2.4, .62), (13, 2.5, 77, .45, .5), (13, 3, 81, 2.3, .63),
    (14, 1.5, 79, .45, .48), (14, 2, 76, .9, .5), (14, 3, 74, .45, .44), (14, 3.5, 72, .45, .42),
    (15, 0, LA, 1.4, .52), (15, 1.5, RE, .45, .4), (15, 2, RE, 1.4, .52), (15, 3.5, LA, 2.3, .44),
    (16, 2.5, 74, .45, .36), (16, 3, 72, .45, .36), (16, 3.5, 70, .45, .38),
]
# la mano izquierda: (compás, tiempo, cuánto dura, fuerza)
ACOMPANA = [
    (1, 0, 2.6, .40), (2, 0, 1.3, .38), (2, 1.5, 1.9, .34), (3, 0, 3.2, .38), (4, 0, 1.0, .36), (4, 1.5, .4, .36), (4, 3, .9, .40),
    (5, 0, 2.6, .40), (6, 0, 1.3, .38), (6, 1.5, 1.9, .36), (7, 0, 1.3, .38), (7, 2.5, 1.2, .36), (8, 0, 1.3, .38), (8, 1.5, .4, .34), (8, 3, .9, .38),
    (9, 0, 1.3, .40), (9, 2.5, 1.2, .36), (10, 0, 1.3, .40), (10, 3.5, 2.6, .38), (11, 2.5, 1.2, .34), (12, 0, 1.3, .40), (12, 1.5, 1.9, .36),
    (13, 0, 3.4, .42), (14, 0, 1.4, .40), (14, 2, 1.8, .38), (15, 0, 3.2, .36), (16, 0, 1.7, .34), (16, 2, 1.7, .34),
]
# el contrabajo: los primeros ocho «en dos», luego camina; al final descansa
CAMINA = [
    (1, 0, 43, 1.9, .72), (1, 2, 50, 1.4, .62), (1, 3.5, 38, .3, .42),
    (2, 0, 36, 1.9, .72), (2, 2, 43, 1.4, .62), (2, 3.5, 40, .4, .5),
    (3, 0, 41, 1.9, .74), (3, 2, 48, 1.6, .6),
    (4, 0, 41, 1.4, .68), (4, 1.5, 45, .4, .5), (4, 2, 48, .9, .62), (4, 3, 44, .9, .6),
    (5, 0, 45, 1.9, .72), (5, 2, 40, 1.4, .62), (5, 3.5, 45, .3, .44),
    (6, 0, 50, 1.9, .72), (6, 2, 45, 1.4, .6), (6, 3.5, 42, .4, .54),
    (7, 0, 43, 1.9, .74), (7, 2, 46, .95, .6), (7, 3, 47, .9, .62),
    (8, 0, 48, 1.4, .72), (8, 1.5, 43, .4, .5), (8, 2, 36, .95, .66), (8, 3, 40, .55, .6), (8, 3.5, 42, .4, .54),
    (9, 0, 43, .97, .74), (9, 1, 45, .97, .6), (9, 2, 46, .97, .64), (9, 3, 47, .95, .62),
    (10, 0, 48, .97, .74), (10, 1, 43, .97, .6), (10, 2, 40, .97, .64), (10, 3, 44, .95, .62),
    (11, 0, 45, .97, .72), (11, 1, 48, .97, .6), (11, 2, 52, .97, .64), (11, 3, 51, .6, .6), (11, 3.5, 45, .3, .4),
    (12, 0, 50, .97, .74), (12, 1, 48, .97, .6), (12, 2, 45, .97, .64), (12, 3, 47, .95, .62),
    (13, 0, 46, .97, .76), (13, 1, 50, .97, .62), (13, 2, 46, .97, .64), (13, 3, 47, .95, .62),
    (14, 0, 48, .97, .74), (14, 1, 43, .97, .6), (14, 2, 36, .97, .68), (14, 3, 40, .95, .62),
    (15, 0, 41, 1.9, .72), (15, 2, 48, .95, .58), (15, 3, 44, .9, .56),
    (16, 0, 45, .97, .68), (16, 1, 40, .97, .58), (16, 2, 50, .97, .66), (16, 3, 42, .92, .6),
]


def humano(rng, s=0.005, corre=0.0):
    return float(np.clip(rng.normal(corre, s), corre - 2.5 * s, corre + 2.5 * s))


# ── LAS PISTAS ──────────────────────────────────────────────────────────────
class Banda:
    def __init__(self, raiz):
        self.piano, self.bajo, self.bateria = Piano(raiz), Contrabajo(raiz), Bateria(raiz)
        self.terraza = cuarto()

    def contrabajo(self):
        p = Pista()
        rng = np.random.default_rng(1)
        for c, t, m, d, f in CAMINA:
            self.bajo.pulsa(p, seg(c, t, humano(rng, .0045, -.002)), m, np.clip(f + rng.normal(0, .025), .2, 1), d * PULSO)
        x = filtro(p.x, 'high', 34)
        arm = np.tanh(filtro(x, 'low', 240, 1) * 9 + .12) - np.tanh(.12)  # armónicos: que se oiga también en un celular
        x = estante(x, 650, 6) * .9 + .085 * filtro(arm, 'band', (150, 1500), 1)
        x = doma(x, -20, 2.6, .02, .16)
        return moja(x, self.terraza, .10, (120, 2500))

    def escobillas(self):
        p = Pista()
        rng = np.random.default_rng(2)
        b = self.bateria
        # el roce: un círculo por tiempo, que llega al 2 y al 4 con más peso
        n = np.arange(LARGO) / SR / PULSO
        f = n % 1
        peso = np.choose((n.astype(int)) % 4, [.70, 1.0, .74, .96])
        sig = np.roll(peso, -int(PULSO * SR))
        onda = np.where(f < .42, .5 - .5 * np.cos(np.pi * f / .42), .5 + .5 * np.cos(np.pi * (f - .42) / .58))
        nivel = (.30 + .70 * onda) * (peso * (1 - f) + sig * f)
        lija, piel = b.rosa(2, False, 3), b.rosa(2, True, 4)
        otra = b.rosa(1, False, 9)
        for s, g, l, tr in ((lija, -13, -.32, .55), (piel, -5, -.18, .3), (otra, -9, .28, .4)):
            v = s * nivel.astype(np.float32)
            claro = filtro(v, 'high', 3800, 1) * (tr + (1 - tr) * onda).astype(np.float32)
            iz, de = pan(l)
            m = (filtro(v, 'low', 3800, 1) + claro) * db(g)
            p.x += np.stack([m * iz, m * de], 1)
        # la otra mano: ding · ding-da sobre el parche
        for c in range(1, 17):
            golpes = [(0, 4, -11), (1, 6, -9.5), (1.5, 3, -11), (2, 4, -11), (3, 6, -9.5), (3.5, 3, -11)]
            if c == 8:
                golpes = golpes[:4] + [(3, 5, -10), (3 + 1 / 3, 4, -10), (3 + 2 / 3, 5, -9)]
            if c in (4, 12):
                golpes = [x for x in golpes if x[0] != 1.5]
            if c == 15:
                golpes = [(1, 5, -10), (3, 5, -10)]
            for t, capa, g in golpes:
                tt = ((c - 1) * 4 + t) * PULSO if c == 8 and t > 3 else seg(c, t)
                tt += humano(rng, .004, .001)
                g += rng.normal(0, .9)
                b.pega(p, tt, 'snare_main', f'snare_hit_vl{capa}_rr?_top', g, -.22)
                b.pega(p, tt, 'snare_main', f'snare_hit_vl{capa}_rr?_btm', g - 7, -.22)
            for t in (1, 3):
                b.pega(p, seg(c, t, humano(rng, .003)), 'hat_foot', 'hh_foot_vl3_rr?', -24 + rng.normal(0, .7), .34)
            for t in (0, 2):
                b.pega(p, seg(c, t, humano(rng, .003)), 'marching_kick', 'marching_kick_vl3_rr?_reso', -14 + (0 if t else 1.5), 0)
            if 9 <= c <= 14:  # al caminar entra el platillo, apenas
                for t, g in ((0, -6), (1, -4), (1.5, -8), (2, -6), (3, -4), (3.5, -8)):
                    b.pega(p, seg(c, t, humano(rng, .004)), 'ride', f'ride_vl{4 if t in (1, 3) else 3}_rr?', g + rng.normal(0, .8), .42)
        b.pega(p, seg(9, 0), 'splash', 'splash_vl3_rr?', -3, .3)
        x = doma(filtro(p.x, 'high', 60) * db(17), -20, 1.8, .008, .12)
        return moja(x, self.terraza, .16, (300, 8500))

    def _melodia(self, p, rng, mas=0.0, octava=0, corre=.012):
        for c, t, m, d, f in MELODIA:
            tt = seg(c, t, humano(rng, .006, corre))
            for k, nota in enumerate(m if isinstance(m, tuple) else (m,)):
                self.piano.nota(p, tt + k * .009, nota + octava, np.clip(f + mas + rng.normal(0, .02) - (.1 if isinstance(m, tuple) and k == 0 else 0), .12, 1), d * PULSO, .08)

    def piano_casa(self):
        p = Pista()
        rng = np.random.default_rng(3)
        for c, t, d, f in ACOMPANA:
            a = acorde(c + 1, 0) if t == 3.5 else acorde(c, t)
            tt = seg(c, t, humano(rng, .005, .010))
            for k, m in enumerate(VOZ[a]):
                self.piano.nota(p, tt + k * .005 + abs(rng.normal(0, .002)), m, np.clip(f - .04 + rng.normal(0, .018) + (.02 if k == 3 else 0), .12, 1), d * PULSO, .08)
        self._melodia(p, rng, .02)
        x = estante(estante(filtro(p.x, 'high', 70), 2200, 4.5), 260, -2, False)
        return moja(doma(x, -20, 1.7, .02, .25), self.terraza, .24)

    def piano_arte(self):
        """Noche de Arte: el piano casi no toca; cada acorde se riega y las gotas caen solas"""
        p = Pista()
        rng = np.random.default_rng(4)
        for c in range(1, 17):
            for t, a in ARMONIA[c - 1]:
                largo = 4 if len(ARMONIA[c - 1]) == 1 else 2
                if c % 4 == 0 and largo == 4:
                    t += .5
                tt = seg(c, t, humano(rng, .006, .012))
                for k, m in enumerate(ABIERTA[a]):
                    self.piano.nota(p, tt + k * (.085 if c % 2 else .055), m, .34 + rng.normal(0, .02) - .02 * k, (largo - (t % 1)) * PULSO * .98, -.05, .2)
        # la firma, al doble de lento y arriba
        for ini, oc in ((1, 0), (5, 12), (9, 12), (15, 0)):
            for c, t, m, d, f in ((ini, 0, LA, 2.8, .5), (ini, 3, RE, .9, .4), (ini + 1, 0, RE, 2.8, .5), (ini + 1, 3, LA, 3.2, .42)):
                self.piano.nota(p, seg(c, t, humano(rng, .008, .016)), m + oc, f - (.06 if oc else 0), d * PULSO, .12, .2)
        gotas = [(2, 1.5, 84), (3, 1, 79), (3, 1.5, 84), (4, 2.5, 86), (4, 3, 84), (6, 2.5, 87), (7, 1, 77), (7, 2.5, 82), (8, 1.5, 81), (8, 2, 88), (10, 2.5, 86),
                 (11, 1, 76), (11, 2, 79), (12, 1.5, 78), (12, 2.5, 87), (13, 1, 77), (13, 1.5, 81), (13, 2.5, 86), (14, 1.5, 81), (14, 3.5, 88), (16, 1, 79), (16, 3, 84)]
        for c, t, m in gotas:
            self.piano.nota(p, seg(c, t, humano(rng, .009, .01)), m, .3 + rng.normal(0, .03), 2.4 * PULSO, rng.uniform(-.5, .5), .25)
        x = estante(filtro(p.x, 'high', 80), 2200, 4)
        return moja(doma(x, -22, 1.6, .02, .3), cuarto((1.9, 1.7, .9), .022, 1.1, 8), .42)

    def cocina(self):
        """Taller: la percusión es la cocina (cuchillo, tabla, cazuela, cajón) y el piano la persigue"""
        p = Pista()
        rng = np.random.default_rng(5)
        b = self.bateria
        for c in range(1, 17):
            for t, capa, g in ((0, 5, -1), (1.5, 3, -2), (2, 4, -1.5)):  # el cajón
                b.pega(p, seg(c, t, humano(rng, .004)), 'cajon_kick', f'cajon_kick_vl{capa}_rr?_rear', g - 2 + rng.normal(0, .6), 0)
            for t, capa, g in ((0, 5, 4), (.5, 3, 5), (1, 4, 4.5), (1.5, 3, 5), (2, 5, 4), (2.5, 3, 5), (3.5, 4, 5)):  # el bongó martillea
                if rng.random() < .93:
                    b.pega(p, seg(c, t, humano(rng, .005)), 'hbongo', f'hbongo_vl{capa}_rr?', g + rng.normal(0, 1.1), .3)
            b.pega(p, seg(c, 3, humano(rng, .004)), 'lbongo', 'lbongo_vl5_rr?', 5.5, .22)
            if c % 2 == 0:
                b.pega(p, seg(c, 3.5, humano(rng, .004)), 'lbongo', 'lbongo_vl4_rr?', 5, .22)
            for t in (1, 3):  # el cuchillo en 2 y 4, y de vez en cuando pica parejo
                p.pon(seg(c, t, humano(rng, .003)), cuchillo(rng, .8 + rng.normal(0, .05)), *pan(-.36))
            if c % 4 == 0:
                for k in range(9):
                    p.pon(((c - 1) * 4 + 2 + k / 4.5) * PULSO + humano(rng, .004), cuchillo(rng, .34 + .035 * k), *pan(-.36 + .01 * k))
            for t in (.5, 2.5):  # la cuchara en la orilla de la cazuela
                p.pon(seg(c, t, humano(rng, .004)), metal(rng, 1480 if t < 1 else 1660, .55, .16), *pan(.52))
            if c in (3, 7, 11, 13):
                b.pega(p, seg(c, 2.5, humano(rng, .004)), 'darbouka', 'darbouka_vl5_rr?', 1, -.15)
                b.pega(p, seg(c, 3, humano(rng, .004)), 'darbouka', 'darbouka_vl7_rr?', 0, -.15)
        p.pon(seg(8, 3.5), copa(rng, 2210), *pan(.6))
        p.pon(seg(16, 1.5), copa(rng, 2480), *pan(-.6))
        # el molcajete: vuelta y vuelta, en la segunda mitad
        roce = b.rosa(1, True, 12) * db(3)
        n = np.arange(LARGO) / SR / PULSO
        giro = (.5 - .5 * np.cos(2 * np.pi * (n - .1))) ** 2 * ((n % 16) >= 8)
        mol = filtro(roce * giro.astype(np.float32), 'band', (500, 3200), 1)
        p.x += np.stack([mol * .7, mol * 1.2], 1)
        perc = moja(doma(filtro(p.x, 'high', 40), -19, 1.9, .006, .1), self.terraza, .13, (250, 7000))
        # el piano, cortito y a contratiempo; la firma en octavas
        q = Pista()
        for c in range(1, 17):
            for t, d, f in ((0, .35, .46), (1.5, .3, .42), (2.5, .3, .42), (3.5, .35, .46)) if c % 2 else ((.5, .3, .42), (1.5, .35, .46), (3, .5, .44)):
                a = acorde(c + 1, 0) if t == 3.5 else acorde(c, t)
                for k, m in enumerate(VOZ[a]):
                    self.piano.nota(q, seg(c, t, humano(rng, .004, .006)) + k * .003, m, f - .05 + rng.normal(0, .015), d * PULSO, .1, .07)
        for ini in (1, 5, 9, 15):
            for (c, t, m, d, f) in ((ini, 0, LA, .9, .56), (ini, 1.5, RE, .4, .5), (ini, 2, RE, .9, .6), (ini, 3.5, LA, 1.2, .52)):
                for o in (0, 12):
                    self.piano.nota(q, seg(c, t, humano(rng, .004, .008)), m + o, f - (.12 if o else 0), d * PULSO, .1, .09)
        for c, t, m, d, f in ((3, 0, 76, .4, .5), (3, .5, 72, .4, .44), (3, 1, 69, .9, .46), (7, 1, 77, .4, .5), (7, 1.5, 74, .4, .46), (7, 2, 70, .9, .48),
                              (11, 1, 76, .4, .5), (11, 1.5, 79, .4, .5), (11, 2, 76, .4, .48), (11, 2.5, 72, .9, .46), (13, 1.5, 77, .4, .5), (13, 2, 81, 1.2, .56)):
            self.piano.nota(q, seg(c, t, humano(rng, .004, .008)), m, f, d * PULSO, .1, .09)
        x = estante(filtro(q.x, 'high', 90), 2200, 5)
        x = perc + moja(doma(x, -20, 1.9, .012, .2), self.terraza, .18)
        return np.tanh(x / .36) * .36  # los golpes no pasan de -9 dB: así toda la canción puede ir más arriba

    def privada(self):
        """Terraza privada: el piano solo y el contrabajo con arco, como si tocaran para una mesa"""
        p = Pista()
        rng = np.random.default_rng(6)
        rubato = lambda c, t: .022 * np.sin((c * 4 + t) * .8) + (.03 if t == 0 and c % 4 == 1 else 0)
        for c in range(1, 17):
            for t, a in ARMONIA[c - 1]:
                largo = 4 if len(ARMONIA[c - 1]) == 1 else 2
                r = RAIZ[a] - (0 if RAIZ[a] <= 46 else 12)
                base = seg(c, t, rubato(c, t) + humano(rng, .007, .012))
                self.piano.nota(p, base, r, .4, largo * PULSO, -.1, .25)
                for k, m in enumerate(ABIERTA[a]):
                    en = base + (.5 + k * .5 if largo == 4 else .25 + k * .25) * PULSO * 1.02 if c % 2 else base + .06 * (k + 1)
                    self.piano.nota(p, en + humano(rng, .008), m, .31 + rng.normal(0, .02), max(.6, largo * PULSO - (en - base)), -.05, .25)
        quita = {(7, 3.5), (8, 1), (2, 2), (2, 2.5), (6, 2), (10, 1.5), (10, 2), (11, 1.5), (11, 2), (11, 2.5), (12, 1), (12, 3.5), (14, 1.5), (14, 3.5), (16, 2.5)}
        for c, t, m, d, f in [*MELODIA, (8, 0, 76, 1.9, .5)]:
            if (c, t) in quita:
                continue
            m = m[-1] if isinstance(m, tuple) else m
            self.piano.nota(p, seg(c, t, rubato(c, t) + humano(rng, .01, .026)), m, f - .06, d * PULSO * 1.5, .1, .25)
        pn = estante(filtro(p.x, 'high', 55), 2400, 3)
        q = Pista()
        # el arco: raíces largas; en 9 y 15 canta la firma
        lineas = [(1, 0, 43, 4, .5), (2, 0, 48, 4, .5), (3, 0, 41, 4, .5), (4, 0, 45, 4, .46), (5, 0, 45, 4, .5), (6, 0, 50, 4, .52), (7, 0, 43, 4, .5), (8, 0, 48, 2, .5), (8, 2, 52, 2, .5),
                  (9, 0, 57, 1.5, .62), (9, 1.5, 62, .5, .55), (9, 2, 62, 1.5, .64), (9, 3.5, 57, 2.5, .56), (10, 2, 55, 2, .5),
                  (11, 0, 52, 4, .52), (12, 0, 54, 4, .54), (13, 0, 53, 2.5, .56), (13, 2.5, 50, 1.5, .5), (14, 0, 53, 2, .54), (14, 2, 52, 2, .52),
                  (15, 0, 57, 1.5, .56), (15, 1.5, 62, .5, .48), (15, 2, 62, 1.5, .56), (15, 3.5, 57, 2.4, .5), (16, 2, 54, 2, .46)]
        for c, t, m, d, f in lineas:
            corta = d < 1
            self.bajo.arco(q, seg(c, t, rubato(c, t) + humano(rng, .008) - (.02 if corta else .07)), m, f, d * PULSO + (.02 if corta else .06), .05 if corta else .15, .1 if corta else .24, -.12)
        ar = estante(filtro(q.x, 'high', 45), 2200, -2)
        sala = cuarto((1.8, 1.6, .8), .024, 1.05, 11)
        return moja(doma(pn, -21, 1.6, .02, .3), sala, .34) + moja(doma(ar, -22, 2.0, .05, .3), sala, .40, (120, 3500)) * db(-3.5)

    # ── Noche Neón: la misma canción cuando se va la luz ─────────────────────
    def neon(self):
        rng = np.random.default_rng(7)
        t = np.arange(LARGO) / SR
        n = t / PULSO
        bombeo = 1 - .42 * np.exp(-((n % 2) * PULSO) / .16)
        # colchón: sierras desafinadas tras un filtro que respira
        p = Pista()
        for c in range(1, 17):
            for ti, a in ARMONIA[c - 1]:
                largo = (4 if len(ARMONIA[c - 1]) == 1 else 2) * PULSO
                m = int((largo + 1.1) * SR)
                tt = np.arange(m) / SR
                env = np.minimum(1, tt / .55) * np.where(tt > largo, np.exp(-(tt - largo) / .34), 1)
                for k, nota in enumerate(VOZ[a]):
                    s = np.zeros((m, 2))
                    for d, l in ((-9, -.8), (-4, .5), (3, -.3), (8, .8)):
                        f = hz(nota) * 2 ** (d / 1200)
                        fase = (f * tt + rng.random()) % 1
                        dt = f / SR
                        w = 2 * fase - 1  # sierra con las esquinas limadas (polyblep)
                        a1 = fase < dt
                        x1 = fase[a1] / dt
                        w[a1] -= x1 + x1 - x1 * x1 - 1
                        a2 = fase > 1 - dt
                        x2 = (fase[a2] - 1) / dt
                        w[a2] -= x2 * x2 + x2 + x2 + 1
                        iz, de = pan(l)
                        s[:, 0] += w * iz
                        s[:, 1] += w * de
                    p.pon(seg(c, ti), (s * env[:, None] * .013).astype(np.float32))
        colchon = _barrido(p.x, lambda s: 520 + 900 * (.5 - .5 * np.cos(2 * np.pi * s / (LARGO / SR) * 2)) + 260 * np.sin(2 * np.pi * s / (4 * PULSO)))
        colchon *= bombeo[:, None].astype(np.float32)
        # bajo de seno, las mismas raíces
        q = Pista()
        for c in range(1, 17):
            for ti, a in ARMONIA[c - 1]:
                largo = (4 if len(ARMONIA[c - 1]) == 1 else 2)
                r = RAIZ[a] - 12 if RAIZ[a] > 47 else RAIZ[a]
                for t0, d, g in ((ti, largo * .62, 1), (ti + largo * .62 + .02, largo * .34, .75)):
                    m = int((d * PULSO + .12) * SR)
                    tt = np.arange(m) / SR
                    f = hz(r)
                    s = np.sin(2 * np.pi * f * tt) + .32 * np.sin(4 * np.pi * f * tt + .4) + .12 * np.sin(6 * np.pi * f * tt)
                    e = np.minimum(1, tt / .018) * np.where(tt > d * PULSO, np.exp(-(tt - d * PULSO) / .03), 1) * (1 - .25 * np.minimum(1, tt / 1.2))
                    q.pon(((c - 1) * 4 + t0) * PULSO, (np.tanh(s * 1.1) * e * .085 * g).astype(np.float32))
        sub = q.x * bombeo[:, None].astype(np.float32)
        # campanitas en tresillos: el arpegio que flota
        w = Pista()
        arp = [0, 2, 3, 1, 3, 2]
        for paso in range(16 * 12):
            c, b = paso // 12 + 1, (paso % 12) / 3
            a = VOZ[acorde(c, b)]
            nota = a[arp[paso % 6]] + 12 + (12 if (paso // 6) % 4 == 3 and paso % 6 in (1, 4) else 0)
            if rng.random() < .10:
                continue
            f = .5 + .28 * (paso % 3 == 0) + .16 * np.sin(paso / 192 * 2 * np.pi * 3) + rng.normal(0, .05)
            w.pon(((c - 1) * 4 + b) * PULSO + humano(rng, .002), _campana(nota, .34, .030 * f, 2.0, 1.1), *pan(.55 * np.sin(paso * 1.9)))
        # la firma, de vidrio
        g = Pista()
        for ini, o in ((1, 0), (5, 12), (9, 0), (15, 12)):
            for c, ti, m, d, f in ((ini, 0, LA, 1.4, 1), (ini, 1.5, RE, .45, .8), (ini, 2, RE, 1.4, 1), (ini, 3.5, LA, 2.4, .85)):
                g.pon(seg(c, ti), _campana(m + o, 1.5, .085 * f * (.72 if o else 1), 3.5, 1.6), *pan(.1))
        eco = _eco(w.x * .9 + g.x * .55, PULSO * 2 / 3, .46, 5)
        # el pulso: un bombo redondo, un chasquido de dedos y polvo
        r = Pista()
        for c in range(1, 17):
            for ti, v in ((0, 1), (2, .82)) + (((3.5, .42),) if c % 4 == 0 else ()):
                m = int(.42 * SR)
                tt = np.arange(m) / SR
                f = 46 + 74 * np.exp(-tt / .028)
                r.pon(seg(c, ti), (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .13) * .24 * v * np.minimum(1, tt / .002)).astype(np.float32))
            for ti in (1, 3):
                m = int(.2 * SR)
                tt = np.arange(m) / SR
                s = sosfilt(butter(2, [1500 / (SR / 2), 5200 / (SR / 2)], 'band', output='sos'), rng.standard_normal(m))
                e = np.exp(-tt / .045) * (1 - np.exp(-tt / .001)) + .6 * np.exp(-np.maximum(0, tt - .011) / .03) * (tt > .011)
                r.pon(seg(c, ti), (s * e * .05).astype(np.float32), *pan(-.12))
            for k in range(12):
                if k % 3 or rng.random() < .3:
                    m = int(.05 * SR)
                    tt = np.arange(m) / SR
                    s = sosfilt(butter(2, 7000 / (SR / 2), 'high', output='sos'), rng.standard_normal(m)) * np.exp(-tt / .012)
                    r.pon(((c - 1) * 4 + k / 3) * PULSO + humano(rng, .003), (s * .011 * rng.uniform(.5, 1)).astype(np.float32), *pan(rng.uniform(-.7, .7)))
        grande = cuarto((2.2, 3.0, 1.9), .03, 1.25, 21)
        aire = moja(colchon * .9 + (w.x + g.x + eco), grande, .55, (250, 9000))
        return doma(aire + sub + moja(r.x, grande, .10, (300, 8000)), -17, 1.7, .02, .2)


def _campana(nota, dura, gana, razon, indice):
    """FM: una nota de vidrio"""
    n = int(dura * 5 * SR)
    t = np.arange(n) / SR
    f = hz(nota)
    mod = np.sin(2 * np.pi * f * razon * t) * indice * np.exp(-t / (dura * .35))
    s = np.sin(2 * np.pi * f * t + mod) * np.exp(-t / dura) + .3 * np.sin(2 * np.pi * f * 2.001 * t) * np.exp(-t / (dura * .5))
    s *= np.minimum(1, t / .003)
    return (s * gana).astype(np.float32)[:, None]


def _eco(x, retraso, vuelve, veces):
    """eco que brinca de un lado al otro, circular"""
    sal = np.zeros_like(x)
    y = x
    for k in range(1, veces + 1):
        y = filtro(np.roll(y, int(retraso * SR), 0), 'low', 4200, 1) * vuelve
        sal += y if k % 2 else y[:, ::-1]
    return sal


def _barrido(x, f_de):
    """filtro pasabajas que se mueve (bloques traslapados)"""
    bloque = 4096
    y = np.zeros((LARGO + bloque * 3, 2), np.float32)
    v = np.hanning(bloque * 2)[:, None].astype(np.float32)
    z = np.concatenate([x[-bloque * 4:], x, x[:bloque * 2]])
    for i in range(0, LARGO + bloque, bloque):
        a = i + bloque * 4 - bloque
        trozo = z[a - bloque * 3:a + bloque * 2]
        s = sosfilt(butter(2, max(120, f_de(i / SR)) / (SR / 2), 'low', output='sos'), trozo, axis=0)[-bloque * 2:]
        y[i:i + bloque * 2] += (s * v).astype(np.float32)
    y = y[bloque:]
    return y[:LARGO]


PISTAS = ['contrabajo', 'escobillas', 'piano_casa', 'piano_arte', 'neon', 'cocina', 'privada']


def firma(banda):
    """las cuatro notas solas: suenan al entrar, antes de que se oiga la fiesta"""
    p = Pista()
    for t, m, d, f in ((0, LA, 1.4, .62), (1.5, RE, .45, .52), (2, RE, 1.4, .66), (3.5, LA, 4, .56)):
        tt = con_swing(t) * PULSO + .05
        banda.piano.nota(p, tt, m, f, d * PULSO, 0, .3)
        banda.piano.nota(p, tt + .006, m - 12, f - .12, d * PULSO, 0, .3)
        if t == 3.5:
            for k, x in enumerate((53, 57, 60, 64, 67)):
                banda.piano.nota(p, tt + .05 * (k + 1), x, .34, 4 * PULSO, 0, .35)
    return moja(estante(filtro(p.x, 'high', 70), 2200, 4), cuarto((1.9, 1.7, .9), .022, 1.1, 8), .4)[:int(6.2 * SR)]


PINCEL = (69, 72, 74, 79, 81, 84, 86, 91)  # la, do, re y sol: caben en los ocho acordes, así que pintar nunca desafina


def notas(banda):
    """lo que suena al tocar algo: ocho notas, una cada 2 segundos (pintar el bastidor), y al
    final (segundo 16) la firma sola, sin acorde, para poder tocarla encima de la canción"""
    p = Pista()
    for k, m in enumerate(PINCEL):
        banda.piano.nota(p, k * 2 + .05, m, .42, 1.1, 0, .35)
    for t, m, d, f in ((0, LA, 1.4, .58), (1.5, RE, .45, .5), (2, RE, 1.4, .62), (3.5, LA, 2.6, .52)):
        for o in (0, 12):
            banda.piano.nota(p, 16.05 + con_swing(t) * PULSO + (.006 if o else 0), m + o, f - (.12 if o else 0), d * PULSO, 0, .35)
    return moja(estante(filtro(p.x, 'high', 120), 2200, 4), cuarto((1.5, 1.3, .8), .018, 1, 8), .3)[:23 * SR]


SUELTAS = {'firma': firma, 'notas': notas}

if __name__ == '__main__':
    raiz, sal = sys.argv[1], sys.argv[2]
    pide = sys.argv[3:] or [*PISTAS, *SUELTAS]
    os.makedirs(sal, exist_ok=True)
    b = Banda(raiz)
    for q in pide:
        x = SUELTAS[q](b) if q in SUELTAS else getattr(b, q)()
        wavfile.write(f'{sal}/{q}.wav', SR, x.astype(np.float32))
        print(q, x.shape, f'pico {20 * np.log10(np.abs(x).max()):.1f} dB  rms {20 * np.log10(np.sqrt((x ** 2).mean())):.1f} dB', flush=True)
