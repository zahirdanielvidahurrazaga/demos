"""De un cuadro (BGR) y su silueta saca las capas que usa el cuarto vivo:
   color  = ella, con su color extendido hacia afuera (sin orilla gris del fondo)
   figura = silueta limpia · piso = su sombra real en el suelo · difusa = silueta borrosa (su sombra en el muro)"""
import cv2
import numpy as np

def suave(a, s): return cv2.GaussianBlur(a, (0, 0), s)

def afina(m, img):
    """La silueta de Vision trae escalones: se alisa y se pega a la orilla real de la imagen (filtro guiado)."""
    h, w = m.shape; r = max(5, w // 260) | 1; caja = lambda a: cv2.blur(a, (r, r)); g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255; p = suave(m, w / 900)
    mg, mp = caja(g), caja(p); a = (caja(g * p) - mg * mp) / (caja(g * g) - mg * mg + 4e-4); return np.clip(caja(a) * g + caja(mp - a * mg), 0, 1)

def capas(img, masc, sombra_desde=0.0, zona=(0.0, 1.0), huecos=False):
    """sombra_desde: altura (0 arriba, 1 abajo) a partir de la que hay suelo; zona: de qué x a qué x se cree la sombra (deja fuera tripiés)"""
    h, w = masc.shape; m = masc.astype(np.float32) / 255
    fig = np.clip((afina(m, img) - 0.4) / 0.42, 0, 1)                            # un pelo hacia adentro
    # huequitos que Vision se come (entre los brazos, en los cortes del top): gris parejo como el fondo y sin color. Solo donde no hay brillos del pantalón que se confundan.
    if huecos:
        f8 = img.astype(np.float32) / 255; luz = f8 @ np.array([.114, .587, .299], np.float32); sat = (f8.max(2) - f8.min(2)) / (f8.max(2) + 1e-3); lejos = 1 - cv2.dilate(cv2.resize(m, (w // 8, h // 8), interpolation=cv2.INTER_AREA), np.ones((5, 5))); lq = cv2.resize(luz, (w // 8, h // 8), interpolation=cv2.INTER_AREA)
        fondo = cv2.resize(suave(lq * lejos, 14) / (suave(lejos, 14) + 1e-3), (w, h)); hue = ((np.abs(suave(luz, 1.5) - fondo) < .1 * fondo + .03) & (suave(sat, 2) < .17) & (fondo > .12)).astype(np.uint8); n = max(3, w // 420) | 1; hue = cv2.morphologyEx(hue, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))); orilla = 1 - cv2.erode(m, np.ones((w // 45, w // 45)))
        hue = suave(cv2.dilate(hue * (cv2.blur(orilla, (9, 9)) > .3).astype(np.uint8), np.ones((3, 3))).astype(np.float32), 1.6); fig = fig * (1 - np.clip(hue * 1.3, 0, 1)); m = m * (1 - np.clip(hue * 1.3, 0, 1))
    dentro = np.clip((suave(m, w / 900) - 0.8) / 0.2, 0, 1)
    # el color de ella se estira hacia afuera: cerca con detalle, lejos borroso
    f = img.astype(np.float32); q = 4; peq = lambda a: cv2.resize(a, (w // q, h // q), interpolation=cv2.INTER_AREA); d = peq(dentro); fp = peq(f) * d[..., None]; rel = None
    for s in (2, 6, 20, 70):
        den = suave(d, s); num = suave(fp, s) / (den[..., None] + 1e-4); k = np.clip(den * 6, 0, 1)[..., None]; rel = num if rel is None else rel * (kp) + num * (1 - kp); kp = np.clip(kp + k, 0, 1) if s != 2 else k
        if s == 2: kp = k
    rel = cv2.resize(rel, (w, h), interpolation=cv2.INTER_LINEAR); color = f * dentro[..., None] + rel * (1 - dentro[..., None])
    # sombra del suelo: cada renglón contra lo más claro de ese renglón
    lp = peq(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)); fuera = 1 - cv2.dilate(peq(m), np.ones((9, 9))); piso = np.ones_like(lp); hh, ww = lp.shape; a, b = int(zona[0] * ww), int(zona[1] * ww)
    filas = np.array([np.percentile(lp[y, a:b][fuera[y, a:b] > 0.5], 82) if (fuera[y, a:b] > 0.5).sum() > 20 else np.nan for y in range(hh)]); ok = ~np.isnan(filas); filas = np.interp(np.arange(hh), np.arange(hh)[ok], filas[ok]) if ok.any() else np.full(hh, 128.)
    filas = np.convolve(np.pad(filas, 60, 'edge'), np.ones(121) / 121, 'valid'); r = np.clip(lp / filas[:, None], 0, 1)
    peso = fuera.astype(np.float32); r = suave(r * peso, 5) / (suave(peso, 5) + 1e-3); r = np.where(suave(peso, 5) < 0.03, 0.45, r)
    y = np.linspace(0, 1, hh)[:, None]; x = np.linspace(0, 1, ww)[None]; cree = np.clip((y - sombra_desde) / 0.08, 0, 1) * np.clip((x - zona[0]) / 0.04, 0, 1) * np.clip((zona[1] - x) / 0.04, 0, 1)
    cerca = np.clip(suave(peq(m), ww / 28) * 5, 0, 1); piso = 1 - np.clip((0.95 - r) * 1.25, 0, 1) * cree * cerca
    return np.clip(color, 0, 255).astype(np.uint8), fig, piso.astype(np.float32), suave(peq(m), ww / 75)
