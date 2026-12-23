"""Los instrumentos de la canción de la casa (23-dic-2026): contrabajo, escobillas y piano
GRABADOS (muestras libres, ver LEEME.md) y, para la Noche Neón, sintetizadores hechos aquí.
Todo trabaja a 44,100 Hz en float32 estéreo; `Pista` es circular: lo que suena después del
último compás cae al principio, así la vuelta no se nota."""
import glob
import os
import re

import numpy as np
from scipy import ndimage as nd
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt, sosfiltfilt

SR = 44100
BPM = 84
PULSO = 60 / BPM
COMPASES = 16
LARGO = int(round(COMPASES * 4 * PULSO * SR))  # 2,016,000 muestras exactas
SWING = 0.64
NOTA = {'c': 0, 'cs': 1, 'd': 2, 'ds': 3, 'eb': 3, 'e': 4, 'f': 5, 'fs': 6, 'gb': 6, 'g': 7, 'gs': 8, 'a': 9, 'as': 10, 'b': 11}


def db(x):
    return 10 ** (x / 20)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def con_swing(b):
    """de tiempos parejos (x.5) a los tiempos con swing (la «y» cae al 64 %)"""
    i = np.floor(b)
    f = b - i
    return i + (f * 2 * SWING if f < 0.5 else SWING + (f - 0.5) * 2 * (1 - SWING))


def seg(compas, tiempo, suelto=0.0):
    """segundo en que cae un tiempo; compás desde 1, tiempo desde 0"""
    return ((compas - 1) * 4 + con_swing(tiempo)) * PULSO + suelto


def filtro(x, tipo, f, orden=2):
    return sosfilt(butter(orden, np.asarray(f) / (SR / 2), btype=tipo, output='sos'), x, axis=0).astype(np.float32)


def estante(x, f, ganancia, alto=True):
    """sube o baja los agudos (o los graves) desde f, suave"""
    y = filtro(x, 'low', f, 1)
    return y + (x - y) * db(ganancia) if alto else y * db(ganancia) + (x - y)


def lee(ruta):
    sr, x = wavfile.read(ruta)
    assert sr == SR, ruta
    x = x.astype(np.float32)
    x = x if x.ndim > 1 else x[:, None]
    e = np.abs(x).max(1)
    ini = max(0, int(np.argmax(e > e.max() * 0.06)) - 40)  # sin aire antes del ataque
    x = x[ini:]
    x[:24] *= np.linspace(0, 1, 24)[:, None]
    return x


def afina(x, razon):
    """cambia la altura leyendo la muestra más rápido o más lento (cúbica)"""
    if abs(razon - 1) < 1e-5:
        return x
    n = int(len(x) / razon) - 4
    k = np.arange(n) * razon
    return np.stack([nd.map_coordinates(x[:, c], [k], order=3, mode='constant') for c in range(x.shape[1])], 1).astype(np.float32)


def cents(x, esperada):
    """qué tan desafinada viene la muestra"""
    y = x[int(0.12 * SR):int(0.95 * SR)].mean(1)
    if len(y) < 6000:
        return 0.0
    y = y - y.mean()
    n = 1 << int(np.ceil(np.log2(len(y) * 2)))
    ac = np.fft.irfft(np.abs(np.fft.rfft(y * np.hanning(len(y)), n)) ** 2)
    t = SR / esperada
    a, b = int(t * 0.96), int(t * 1.04) + 2
    k = a + int(np.argmax(ac[a:b]))
    d = (ac[k - 1] - ac[k + 1]) / (2 * (ac[k - 1] - 2 * ac[k] + ac[k + 1]) + 1e-12)
    c = 1200 * np.log2(SR / (k + d) / esperada)
    return float(c) if abs(c) < 40 else 0.0


class Pista:
    """una grabación circular del largo exacto de la canción"""

    def __init__(self):
        self.x = np.zeros((LARGO, 2), np.float32)

    def pon(self, t, s, izq=1.0, der=1.0):
        i = int(round(t * SR)) % LARGO
        if s.ndim == 1:
            s = np.stack([s, s], 1)
        elif s.shape[1] == 1:
            s = np.repeat(s, 2, 1)
        s = s * np.array([izq, der], np.float32)
        while len(s):
            n = min(len(s), LARGO - i)
            self.x[i:i + n] += s[:n]
            s = s[n:]
            i = 0


def pan(p):
    """-1 izquierda … 1 derecha, con la misma fuerza en medio"""
    a = (p + 1) * np.pi / 4
    return float(np.cos(a) * np.sqrt(2)), float(np.sin(a) * np.sqrt(2))


def apaga(s, dur, suelta):
    """corta la nota en `dur` segundos y la deja morir en `suelta`"""
    n = int(dur * SR)
    if n >= len(s):
        return s
    m = int(suelta * 5 * SR)
    s = s[:n + m].copy()
    c = np.exp(-np.arange(len(s) - n) / (suelta * SR)).astype(np.float32)
    c *= np.linspace(1, 0, len(c)) ** 0.3
    s[n:] *= c[:, None]
    return s


# ── PIANO: Splendid Grand (Steinway, dominio público) ───────────────────────
class Piano:
    def __init__(self, raiz):
        self.capas = {}
        for capa in ('PP', 'Mp'):
            de = {}
            for f in glob.glob(f'{raiz}/piano/{capa}_*.wav'):
                m = re.match(rf'{capa}_([A-G]s?)(\d)\.wav$', os.path.basename(f))
                if not m:
                    continue
                midi = NOTA[m.group(1).lower()] + 12 * (int(m.group(2)) + 2)
                if 36 <= midi <= 96:
                    x = lee(f)
                    a, b = x.mean(1, keepdims=True), (x[:, :1] - x[:, 1:]) / 2
                    x = np.concatenate([a + b * 0.34, a - b * 0.34], 1)  # menos abierto: es un piano en una terraza, no adentro de la caja
                    c = cents(x, hz(midi)) if midi < 90 else 8.0
                    r = float(np.sqrt((x[int(0.02 * SR):int(0.45 * SR)] ** 2).mean()))
                    de[midi] = [x, c, r]
            # parejo: cada nota se empareja con la curva suave de todas
            k = np.array(sorted(de))
            r = np.log(np.array([de[i][2] for i in k]))
            curva = np.poly1d(np.polyfit(k, r, 2))
            for i in k:
                de[i][2] = float(np.exp(curva(i)) / np.exp(np.log(de[i][2])) * np.exp(curva(62) - curva(i)) ** 0.55)
            self.capas[capa] = de
        self.hechas = {}

    def _nota(self, capa, midi):
        llave = (capa, midi)
        if llave not in self.hechas:
            de = self.capas[capa]
            k = min(de, key=lambda i: (abs(i - midi), i))
            x, c, g = de[k]
            self.hechas[llave] = afina(x, 2 ** ((midi - k - c / 100) / 12)) * g
        return self.hechas[llave]

    def nota(self, pista, t, midi, fuerza, dur, lado=0.0, suelta=0.11):
        """fuerza 0 a 1: escoge capa, volumen y brillo, como en la tecla"""
        mezcla = np.clip((fuerza - 0.27) / 0.23, 0, 1)
        s = self._nota('PP', midi)
        if mezcla > 0:
            o = self._nota('Mp', midi)
            n = min(len(s), len(o))
            s = o * mezcla if mezcla == 1 else s[:n] * (1 - mezcla) + o[:n] * mezcla
        s = apaga(s[:int((dur + suelta * 5) * SR) + 64], dur, suelta * (1.5 if midi < 55 else 1))
        s = filtro(s, 'low', min(18000, 5000 + 14000 * fuerza), 1)
        pista.pon(t, s * db(-30 + 26 * fuerza), *pan(lado + (midi - 62) / 90))


# ── CONTRABAJO: Meatbass (Karoryfer, CC0), pulsado y con arco ───────────────
class Contrabajo:
    def __init__(self, raiz):
        self.p = {}
        self.a = {}
        for f in sorted(glob.glob(f'{raiz}/bajo/pizz/*.wav')):
            n, o, v, _ = re.match(r'([a-g]b?)(\d)_vl(\d)_rr(\d)', os.path.basename(f)).groups()
            self.p.setdefault((NOTA[n] + 12 * (int(o) + 1), int(v)), []).append(lee(f))
        for f in sorted(glob.glob(f'{raiz}/bajo/arco/*.wav')):
            n, o, v, _ = re.match(r'([a-g]b?)(\d)_vl(\d)_(\w+)', os.path.basename(f)).groups()
            self.a.setdefault((NOTA[n] + 12 * (int(o) + 1), int(v)), []).append(lee(f))
        self.vuelta = {}
        self.parejo = {}
        for tipo, de in (('p', self.p), ('a', self.a)):
            for (m, v), xs in de.items():
                rs = [float(np.sqrt((x[int(0.01 * SR):int(0.5 * SR)] ** 2).mean())) for x in xs]
                cs = [cents(x, hz(m)) for x in xs]
                self.parejo[(tipo, m, v)] = [(1 / r, c) for r, c in zip(rs, cs)]

    def _saca(self, tipo, midi, capa):
        de = self.p if tipo == 'p' else self.a
        notas = sorted({m for m, v in de if v == capa})
        k = min(notas, key=lambda i: (abs(i - midi), -i))
        n = self.vuelta.get((tipo, k, capa), 0)
        self.vuelta[(tipo, k, capa)] = n + 1
        j = n % len(de[(k, capa)])
        g, c = self.parejo[(tipo, k, capa)][j]
        return afina(de[(k, capa)][j], 2 ** ((midi - k - c / 100) / 12)) * g

    def pulsa(self, pista, t, midi, fuerza, dur):
        s = self._saca('p', midi, 3 if fuerza > 0.62 else 2)
        s = apaga(s, dur, 0.045)
        s = filtro(s, 'low', 4500 + 6000 * fuerza, 1)
        pista.pon(t, s * 0.1 * db(-12 + 12 * fuerza))

    def arco(self, pista, t, midi, fuerza, dur, entra=0.16, sale=0.22, lado=0.0):
        s = self._saca('a', midi, 1 if fuerza < 0.6 else 2)
        n = min(len(s), int((dur + sale) * SR))
        s = s[:n].copy()
        a, b = int(entra * SR), int(sale * SR)
        s[:a] *= (np.sin(np.linspace(0, np.pi / 2, a)) ** 2)[:, None].astype(np.float32)
        s[-b:] *= (np.cos(np.linspace(0, np.pi / 2, b)) ** 2)[:, None].astype(np.float32)
        # parejo a lo largo de la nota: el arco se va cayendo
        e = np.sqrt(nd.uniform_filter1d((s ** 2).mean(1), int(0.25 * SR))) + 1e-5
        obj = np.median(e[a:max(a + 1, len(e) - b)])
        g = np.clip((obj / e) ** 0.55, 0.5, 2.2)
        s = filtro(s * nd.uniform_filter1d(g, int(0.1 * SR))[:, None].astype(np.float32), 'low', 5200, 1)
        pista.pon(t, s * 0.085 * db(-12 + 12 * fuerza), *pan(lado))


# ── ESCOBILLAS Y PERCUSIÓN: Swirly Drums (Karoryfer, CC0) ───────────────────
class Bateria:
    def __init__(self, raiz):
        self.raiz = f'{raiz}/escobillas'
        self.de = {}
        self.vuelta = {}

    def _familia(self, carpeta, patron):
        llave = (carpeta, patron)
        if llave not in self.de:
            fs = sorted(glob.glob(f'{self.raiz}/{carpeta}/{patron}.wav'))
            assert fs, llave
            self.de[llave] = [lee(f) for f in fs]
        return self.de[llave]

    def pega(self, pista, t, carpeta, patron, gana, lado=0.0, corta=None, alto=1.0):
        xs = self._familia(carpeta, patron)
        n = self.vuelta.get((carpeta, patron), 0)
        self.vuelta[(carpeta, patron)] = n + 1
        s = xs[n % len(xs)]
        if alto != 1.0:
            s = afina(s, alto)
        if corta:
            s = apaga(s, corta, 0.03)
        pista.pon(t, s * db(gana), *pan(lado))

    def rosa(self, capa, piel, semilla):
        """la escobilla que no se levanta del parche: un roce continuo del largo de la canción"""
        rng = np.random.default_rng(semilla)
        xs = self._familia('snare_stir', f'stir_dl{capa}{"_skin" if piel else ""}_rr?')
        cruza = int(0.35 * SR)
        sal = np.zeros(LARGO, np.float32)
        i = -cruza
        k = int(rng.integers(len(xs)))
        sube = np.sin(np.linspace(0, np.pi / 2, cruza)).astype(np.float32)
        while i < LARGO:
            x = xs[k % len(xs)][:, 0]
            a = int(0.4 * SR)
            x = x[a:len(x) - a].copy()
            x[:cruza] *= sube
            x[-cruza:] *= sube[::-1]
            j = np.arange(i, i + len(x)) % LARGO
            if i + len(x) > LARGO + cruza:  # el último pedazo llega hasta donde empezó el primero
                m = LARGO + 0 - i
                x = x[:m]
                x[-cruza:] *= sube[::-1]
                j = j[:m]
                np.add.at(sal, j, x)
                break
            np.add.at(sal, j, x)
            i += len(x) - cruza
            k += 1
        return sal


# ── LA COCINA: lo que no viene en ninguna batería ───────────────────────────
def cuchillo(rng, fuerza=1.0, dura=1.0):
    """el cuchillo sobre la tabla: el golpe seco de la madera y el filo"""
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for f, d, a in ((395, 0.042, 1), (742, 0.034, 0.75), (1280, 0.022, 0.55), (2110, 0.013, 0.4), (3350, 0.008, 0.28)):
        f *= 1 + rng.normal(0, 0.012)
        s += a * np.sin(2 * np.pi * f * t + rng.uniform(0, 0.6)) * np.exp(-t / (d * dura))
    filo = rng.standard_normal(n) * np.exp(-t / 0.0035)
    filo = sosfilt(butter(2, [2600 / (SR / 2), 9500 / (SR / 2)], btype='band', output='sos'), filo)
    timbre = 0.05 * np.sin(2 * np.pi * 5230 * t) * np.exp(-t / 0.05)
    s = s * 0.35 + filo * 0.9 + timbre
    s[:12] *= np.linspace(0, 1, 12)
    return (s * 0.25 * fuerza).astype(np.float32)[:, None]


def metal(rng, base=1480, fuerza=1.0, dura=0.35):
    """la orilla de una cazuela con la cuchara"""
    n = int((dura * 4) * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for k, a in ((1, 1), (1.503, 0.55), (2.11, 0.5), (2.74, 0.32), (3.76, 0.2), (5.1, 0.12)):
        s += a * np.sin(2 * np.pi * base * k * (1 + rng.normal(0, 0.002)) * t) * np.exp(-t / (dura / k ** 0.8))
    s += 0.5 * rng.standard_normal(n) * np.exp(-t / 0.0018)
    s[:10] *= np.linspace(0, 1, 10)
    return (s * 0.06 * fuerza).astype(np.float32)[:, None]


def copa(rng, f=2350, dura=1.3):
    """dos copas que chocan"""
    n = int(dura * 2.2 * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for k, a, d in ((1, 1, 1), (1.007, 0.6, 0.9), (2.32, 0.42, 0.55), (2.335, 0.3, 0.5), (4.25, 0.16, 0.25), (6.6, 0.06, 0.12)):
        s += a * np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6)) * np.exp(-t / (dura * d * 0.55))
    s += 0.35 * rng.standard_normal(n) * np.exp(-t / 0.0012)
    s[:8] *= np.linspace(0, 1, 8)
    return (s * 0.05).astype(np.float32)[:, None]


# ── EL CUARTO: reverberación ────────────────────────────────────────────────
def cuarto(rt=(1.1, 0.95, 0.55), previo=0.014, ancho=1.0, semilla=5):
    """respuesta de un cuarto: rebotes tempranos y una cola que se apaga antes en los agudos"""
    rng = np.random.default_rng(semilla)
    n = int((max(rt) * 1.25 + previo) * SR)
    t = np.arange(n) / SR
    ir = np.zeros((n, 2))
    for c in range(2):
        r = rng.standard_normal(n)
        for (a, b), d in zip(((None, 320), (320, 2600), (2600, 9000)), rt):
            sos = butter(2, b / (SR / 2), 'low', output='sos') if a is None else butter(2, [a / (SR / 2), b / (SR / 2)], 'band', output='sos')
            ir[:, c] += sosfiltfilt(sos, r) * np.exp(-6.91 * t / d)
        ir[:, c] *= 1 - np.exp(-t / 0.012)
    temprano = np.zeros((n, 2))
    for _ in range(26):
        d = rng.uniform(0.004, 0.062)
        k = int(d * SR)
        g = 0.75 * np.exp(-d / 0.03) * rng.choice([-1, 1])
        lado = rng.uniform(0.25, 0.75)
        temprano[k] += [g * lado * 2, g * (1 - lado) * 2]
    temprano = sosfilt(butter(1, 5200 / (SR / 2), 'low', output='sos'), temprano, axis=0)
    ir /= np.sqrt((ir ** 2).sum(0)).mean()
    temprano /= np.sqrt((temprano ** 2).sum(0)).mean()
    ir = ir + temprano * 0.7
    m = ir.mean(1, keepdims=True)
    ir = m + (ir - m) * ancho
    p = int(previo * SR)
    return np.concatenate([np.zeros((p, 2)), ir])[:n].astype(np.float32)


def moja(x, ir, cuanto, pasa=(140, 7500)):
    """mete la pista al cuarto; circular, para que la cola del final caiga en el principio"""
    e = sosfilt(butter(2, [pasa[0] / (SR / 2), pasa[1] / (SR / 2)], 'band', output='sos'), np.concatenate([x[-SR:], x]), axis=0)[SR:]
    y = np.stack([fftconvolve(e[:, c], ir[:, c]) for c in range(2)], 1)
    sal = y[:LARGO].copy()
    cola = y[LARGO:]
    sal[:len(cola)] += cola
    return x + sal.astype(np.float32) * cuanto


def doma(x, umbral=-18.0, razon=2.2, ataque=0.012, suelta=0.18, techo=None):
    """compresor suave y circular (mide la misma pista dos veces para que la vuelta quede pareja)"""
    e = np.sqrt((x ** 2).mean(1) + 1e-12)
    paso = 64
    e = e[:len(e) // paso * paso].reshape(-1, paso).max(1)
    e = np.concatenate([e, e])
    s = np.zeros_like(e)
    v = 0.0
    ca, cs = np.exp(-paso / SR / ataque), np.exp(-paso / SR / suelta)
    for i, q in enumerate(e):
        c = ca if q > v else cs
        v = c * v + (1 - c) * q
        s[i] = v
    s = s[len(s) // 2:]
    nivel = 20 * np.log10(s + 1e-9)
    g = db(-np.maximum(0, nivel - umbral) * (1 - 1 / razon))
    g = np.interp(np.arange(len(x)), np.arange(len(g)) * paso + paso / 2, g)
    y = x * g[:, None].astype(np.float32)
    return y if techo is None else np.tanh(y / db(techo)) * db(techo)
