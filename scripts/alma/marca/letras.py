"""Las letras de la marca K como trazos que se pueden estirar: cada letra trae sus puntos angosta (75) y ancha (125) y se mezclan en vivo.
   python3 scripts/alma/marca/letras.py    mona-sans-latin-standard-normal.woff2 (de @fontsource-variable/mona-sans; pide fonttools y brotli) → src/demo/alma/sitio/marcaLetras.js. Letra: Mona Sans, OFL."""
import json, os, sys
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'); F = sys.argv[1]
class Pluma(BasePen):
    def __init__(s, g): super().__init__(g); s.o = ''; s.p = []
    def _moveTo(s, a): s.o += 'M'; s.p += a
    def _lineTo(s, a): s.o += 'L'; s.p += a
    def _curveToOne(s, a, b, c): s.o += 'C'; s.p += (*a, *b, *c)
    def _qCurveToOne(s, a, b): s.o += 'Q'; s.p += (*a, *b)
    def _closePath(s): s.o += 'Z'
def saca(w):
    f = instantiateVariableFont(TTFont(F), {'wdth': w, 'wght': 900}); g = f.getGlyphSet(); c = f.getBestCmap(); r = {}
    for l in 'almsotrfuicv':
        p = Pluma(g); g[c[ord(l)]].draw(p); r[l] = (p.o, [round(v) for v in p.p], g[c[ord(l)]].width)
    return r, f['head'].unitsPerEm, f['OS/2'].sxHeight
a, em, xh = saca(75); b, _, _ = saca(125); s = {}
for l in a: assert a[l][0] == b[l][0], l; s[l] = [a[l][0], a[l][1], b[l][1], a[l][2], b[l][2]]
asc = max(b['l'][1][1::2]); open(f'{R}/src/demo/alma/sitio/marcaLetras.js', 'w').write(f'// GENERADO por scripts/alma/marca/letras.py (Mona Sans, OFL): [trazo, puntos angosta, puntos ancha, avance angosta, avance ancha]\nexport const EM = {em}; export const EQUIS = {xh}; export const ALTO = {asc};\nexport const LETRAS = {json.dumps(s, separators=(",", ":"))};\n'); print(em, xh, asc, {l: (v[3], v[4]) for l, v in s.items()}, os.path.getsize(f'{R}/src/demo/alma/sitio/marcaLetras.js'))
