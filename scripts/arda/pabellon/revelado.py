# El «revelado» del sitio (cine.js) en numpy, para que la vista previa de Blender
# se vea igual que en la página: resplandor, viñeta y la curva ACES de three.js.
import bpy, os, math
import numpy as np


def leer(ruta):
    im = bpy.data.images.load(ruta, check_existing=False); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im)
    return a.reshape(h, w, 4)[::-1]


def guardar(a, ruta):
    h, w = a.shape[:2]; f = np.ones((h, w, 4), np.float32); f[..., :a.shape[2]] = np.clip(a, 0, 1); im = bpy.data.images.new('s', w, h, alpha=True); im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(f[::-1].ravel()); im.filepath_raw = ruta; im.file_format = 'PNG'; im.save(); bpy.data.images.remove(im)


def srgb(x):
    x = np.clip(x, 0, 1); return np.where(x <= .0031308, x * 12.92, 1.055 * np.power(np.maximum(x, 1e-9), 1 / 2.4) - .055)


def aces(c):
    A = np.array([[.59719, .35458, .04823], [.076, .90834, .01566], [.0284, .13383, .83777]], np.float32); B = np.array([[1.60475, -.53108, -.07367], [-.10208, 1.10813, -.00605], [-.00327, -.07276, 1.07602]], np.float32)
    v = (c / .6) @ A.T; v = (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .432951) + .238081); return np.clip(v @ B.T, 0, 1)


def _desenfoca(a, s):
    r = max(1, int(s * 2.5)); k = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    for eje in (0, 1):
        p = [(0, 0)] * a.ndim; p[eje] = (r, r); b = np.pad(a, p, mode='edge'); c = np.zeros_like(a)
        for i, q in enumerate(k):
            c += q * (b[i:i + a.shape[0]] if eje == 0 else b[:, i:i + a.shape[1]])
        a = c
    return a


def resplandor(c):
    l = c.max(-1, keepdims=True); k = np.clip((l - .9) / .6, 0, 1); u = c * k * k * np.minimum(1, 6 / np.maximum(l, 1e-4)); h, w = c.shape[:2]; q = 4; h4, w4 = h // q * q, w // q * q
    b = u[:h4, :w4].reshape(h4 // q, q, w4 // q, q, 3).mean((1, 3)); g = _desenfoca(b, 1) * .5 + _desenfoca(b, 2) * .6 + _desenfoca(b, 4) * .7 + _desenfoca(b, 8) * .8
    g = np.repeat(np.repeat(g, q, 0), q, 1); r = np.zeros_like(c); r[:h4, :w4] = g; return r


def placa(ruta, w, h, giro, cab, fov, FOV=62, CAB=6):
    """recorta la vista de la ciudad (tomada del sitio) para otra cámara"""
    p = leer(ruta)[..., :3]; H, W = p.shape[:2]; t = math.tan(math.radians(fov / 2)); T = math.tan(math.radians(FOV / 2))
    x = (np.arange(w) + .5) / w * 2 - 1; y = 1 - (np.arange(h) + .5) / h * 2; X, Y = np.meshgrid(x * t * w / h, y * t); d = np.stack([X, Y, -np.ones_like(X)], -1)
    c, s = math.cos(math.radians(cab)), math.sin(math.radians(cab)); d = np.stack([d[..., 0], c * d[..., 1] - s * d[..., 2], s * d[..., 1] + c * d[..., 2]], -1)
    c, s = math.cos(math.radians(-giro)), math.sin(math.radians(-giro)); d = np.stack([c * d[..., 0] + s * d[..., 2], d[..., 1], -s * d[..., 0] + c * d[..., 2]], -1)
    c, s = math.cos(math.radians(-CAB)), math.sin(math.radians(-CAB)); d = np.stack([d[..., 0], c * d[..., 1] - s * d[..., 2], s * d[..., 1] + c * d[..., 2]], -1)
    u = (d[..., 0] / -d[..., 2] / (T * W / H) + 1) / 2 * W; v = (1 - d[..., 1] / -d[..., 2] / T) / 2 * H
    u0 = np.clip(u.astype(int), 0, W - 1); v0 = np.clip(v.astype(int), 0, H - 1); r = p[v0, u0]; r[(u < 0) | (u >= W) | (v < 0) | (v >= H)] = .01; return r


def revela(exr, sal, fondo=None, vineta=.5, expo=1.0):
    a = leer(exr); c = a[..., :3] * expo; al = np.clip(a[..., 3:], 0, 1); h, w = c.shape[:2]; g = resplandor(c) * .32
    X, Y = np.meshgrid((np.arange(w) + .5) / w - .5, (np.arange(h) + .5) / h - .5); q = np.hypot(X * w / h, Y); t = np.clip((1.05 - q) / .8, 0, 1); vi = (1 - vineta + vineta * t * t * (3 - 2 * t))[..., None]
    r = srgb(aces((c + g) * vi)); r = r + (fondo * (1 - al) * vi ** .5 if fondo is not None else 0); guardar(np.clip(r, 0, 1), sal)
