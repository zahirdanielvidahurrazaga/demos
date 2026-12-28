# Calca el amate del mural: PNG (gris = cuerpo, negro = tinta, blanco = fondo) → public/escuela/arbol.json
# { w, h, tono: [[x0,y0,x1,y1,"path"]…], trazo: […] } en unidades de 1000 de ancho; cada trozo trae su caja para
# pintar solo lo que se ve. También arma public/escuela/mural.svg (el árbol en azul con los nueve animales).
# Uso: python3 scripts/escuela/arbol.py <arbol.png>   (después de calcar los animales)
import sys, json, os, re
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from calcar import potrace

ESC = 3
im = Image.open(sys.argv[1]).convert('L'); W, H = im.size
g = np.asarray(im.resize((W * ESC, H * ESC), Image.LANCZOS)).astype(int)
tinta = ndimage.binary_opening(ndimage.binary_closing(g < 84, iterations=2), iterations=1)
cuerpo = ndimage.binary_opening(g < 205, iterations=2) | tinta
def limpia(m, n):
    lab, k = ndimage.label(m); s = ndimage.sum(m, lab, range(1, k + 1)); return np.isin(lab, 1 + np.where(s > n)[0])
tinta, cuerpo = limpia(tinta, 260), limpia(cuerpo, 2000)
k = 1000 / (W * ESC)
def achica(d):   # potrace da coordenadas relativas enteras: se pasan a unidades de 1000 con un decimal
    sal, x, y, X0, Y0 = [], 0, 0, 0, 0
    for c, nums in re.findall(r'([MmLlCcZz])([^MmLlCcZz]*)', d):
        n = [float(v) for v in re.findall(r'-?\d+\.?\d*', nums)]
        if c in 'Zz': sal.append('Z'); x, y = X0, Y0; continue
        paso = 6 if c in 'Cc' else 2; i = 0
        while i < len(n):
            p = n[i:i + paso]
            if c.islower(): p = [v + (x if j % 2 == 0 else y) for j, v in enumerate(p)]
            x, y = p[-2], p[-1]
            if c in 'Mm' and i == 0: X0, Y0 = x, y
            q = [round((v if j % 2 == 0 else H * ESC - v) * k, 1) for j, v in enumerate(p)]
            sal.append(('M' if c in 'Mm' and i == 0 else 'L' if paso == 2 else 'C') + ' '.join(f'{v:g}' for v in q)); i += paso
    return ''.join(sal)
def trozos(m, t, O):
    l = []
    for d in potrace(m, t, O=O, a='1.25', junto=False):
        q = achica(d); n = [float(v) for v in re.findall(r'-?\d+\.?\d*', q)]
        l.append([round(min(n[::2])), round(min(n[1::2])), round(max(n[::2])) + 1, round(max(n[1::2])) + 1, q])
    return l
sal = {'w': 1000, 'h': round(H * ESC * k), 'tono': trozos(cuerpo, 200, '5'), 'trazo': trozos(tinta, 220, '5')}
PUB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/escuela')
json.dump(sal, open(f'{PUB}/arbol.json', 'w'), separators=(',', ':'))
print(sal['w'], sal['h'], {c: (len(sal[c]), sum(len(x[4]) for x in sal[c]) // 1024, sum(x[4].count('C') for x in sal[c])) for c in ('tono', 'trazo')}, '(trozos, KB, curvas)')

# el mural entero, para el reverso de la credencial y para imprimirlo como cartel
SITIOS = json.loads(re.search(r'SITIOS = (\{.*?\});', open(f'{PUB}/../../src/demo/escuela/sitio/sitios.js').read(), re.S).group(1))
sin = ''.join(f'<path d="{x[4]}" fill="#DDE4FA"/>' for x in sal['tono']) + ''.join(f'<path d="{x[4]}" fill="#2342D6"/>' for x in sal['trazo'])
def figura(n, x, y, w):
    t = open(f'{PUB}/animales/{n}.svg').read(); a, b = map(int, re.search(r'viewBox="0 0 (\d+) (\d+)"', t).groups()); e = w / a
    return f'<g transform="translate({x - w / 2:.1f} {y - b * e / 2:.1f}) scale({e:.5f})">' + re.search(r'<svg[^>]*>(.*)</svg>', t, re.S).group(1) + '</g>'
onda = 'M-140 1478' + ''.join(f'q40 {-16 if i % 2 else 16} 80 0' for i in range(16)) + 'V1860H-140Z'
open(f'{PUB}/arbol.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1500">{sin}</svg>')
t = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-140 -260 1280 2120">{sin}<path d="{onda}" fill="#7FD0CC"/>' + ''.join(figura(n, *v) for n, v in SITIOS.items()) + '</svg>'
open(f'{PUB}/mural.svg', 'w').write(t); print('mural.svg', len(t) // 1024, 'KB')
