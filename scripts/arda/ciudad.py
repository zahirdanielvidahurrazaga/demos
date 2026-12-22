#!/usr/bin/env python3
"""Convierte datos de OpenStreetMap (© colaboradores de OpenStreetMap, ODbL) de la zona
de Casa Arda en src/demo/arda/versiones/ciudadDatos.js (coordenadas locales en metros).

Uso: python3 scripts/arda/ciudad.py edif.json extra.json
  edif.json  = Overpass: way[building] + highways principales + waterway=river
  extra.json = Overpass: highways chicas, landuse, parques, natural, waterway
Ejes: origen = la terraza (19.038209, -98.230669); -z = hacia la Estrella; +x = a la derecha.
"""
import json, math, sys

LA0, LO0 = 19.038209, -98.230669
EST = (19.0344327, -98.2322847)
KX = 111320 * math.cos(math.radians(LA0)); KY = 110560

def en(lat, lon): return ((lon - LO0) * KX, (lat - LA0) * KY)  # este, norte
ee, nn = en(*EST)
rumbo_est = math.atan2(ee, nn)  # rumbo de la Estrella (desde el norte, horario)
BETA = rumbo_est + math.atan2(25, 455)  # así la Estrella cae en x≈-25, z≈-455
def loc(lat, lon):
    e, n = en(lat, lon); d = math.hypot(e, n); a = math.atan2(e, n) - BETA
    return (round(d * math.sin(a) * 2) / 2, round(-d * math.cos(a) * 2) / 2)

RADIO = 2600
datos = []
for f in sys.argv[1:]:
    try: datos += json.load(open(f))['elements']
    except Exception as ex: print('sin', f, ex)
vistos = set(); el = []
for x in datos:
    if x['id'] in vistos or 'geometry' not in x: continue
    vistos.add(x['id']); el.append(x)

def pts(x): return [loc(p['lat'], p['lon']) for p in x['geometry']]
def area(p):
    a = 0
    for i in range(len(p) - 1): a += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1]
    return abs(a) / 2
def num(v):
    try: return float(str(v).split()[0].replace(',', '.'))
    except Exception: return None

# torres que conocemos (es.wikipedia, ene-2026): alturas de azotea
CONOCIDAS = {'Torre JV Inxignia': 225, 'Artema Torre': 137}
edificios = []
for x in el:
    t = x.get('tags', {})
    if 'building' not in t or t.get('building') in ('roof',): continue
    p = pts(x)
    if len(p) < 4 or min(math.hypot(*q) for q in p) > RADIO: continue
    if max(math.hypot(*q) for q in p) < 14: continue  # la terraza misma
    a = area(p); h = CONOCIDAS.get(t.get('name'))
    if h is None: h = num(t.get('height'))
    if h is None and num(t.get('building:levels')): h = num(t['building:levels']) * 3.3
    tipo = 0  # 0 casa/bajo · 1 edificio · 2 torre de vidrio · 3 comercial/grande
    if h is None:
        b = t.get('building')
        if b in ('retail', 'commercial', 'supermarket') or a > 4000: h = 9 + (x['id'] % 5); tipo = 3
        elif b in ('apartments', 'hotel', 'office'): h = 18 + (x['id'] % 4) * 6; tipo = 1
        else: h = 6 + (x['id'] % 3) * 3
    else:
        tipo = 2 if h >= 45 else (1 if h >= 14 else (3 if a > 4000 else 0))
    anillo = p[:-1] if p[0] == p[-1] else p
    edificios.append({'h': round(h, 1), 't': tipo, 'p': [c for q in anillo for c in q]})

# Torre Platea no está en OSM: huella aproximada (cuadro de 34 m) en su coordenada
px, pz = loc(19.02922, -98.22827)
edificios.append({'h': 152, 't': 2, 'p': [px - 17, pz - 17, px + 17, pz - 17, px + 17, pz + 17, px - 17, pz + 17], 'n': 'platea'})

CLASES = {'motorway': 0, 'trunk': 0, 'primary': 0, 'primary_link': 1, 'secondary': 1, 'secondary_link': 2, 'tertiary': 2,
          'unclassified': 3, 'residential': 3, 'living_street': 3}
calles = []
for x in el:
    t = x.get('tags', {}); c = CLASES.get(t.get('highway'))
    if c is None: continue
    p = pts(x)
    if min(math.hypot(*q) for q in p) > RADIO: continue
    calles.append({'c': c, 'p': [v for q in p for v in q], 'v': 1 if t.get('bridge') == 'yes' or 'Viaducto' in (t.get('name') or '') else 0})

rio = []; verdes = []; agua = []
for x in el:
    t = x.get('tags', {})
    if t.get('waterway') in ('river', 'stream', 'canal'):
        rio.append([v for q in pts(x) for v in q])
    elif t.get('leisure') in ('park', 'garden') or t.get('natural') in ('wood', 'scrub') or t.get('landuse') in ('grass', 'forest', 'recreation_ground', 'meadow'):
        p = pts(x)
        if len(p) > 3 and min(math.hypot(*q) for q in p) < RADIO: verdes.append([v for q in p[:-1] for v in q])
    elif t.get('natural') == 'water':
        p = pts(x)
        if len(p) > 3: agua.append([v for q in p[:-1] for v in q])

out = {'edificios': edificios, 'calles': calles, 'rio': rio, 'verdes': verdes, 'agua': agua}
txt = json.dumps(out, separators=(',', ':'))
dest = __file__.rsplit('/scripts/', 1)[0] + '/src/demo/arda/versiones/ciudadDatos.js'
open(dest, 'w').write('// GENERADO por scripts/arda/ciudad.py — no editar a mano.\n// Datos © colaboradores de OpenStreetMap (ODbL): openstreetmap.org/copyright\nexport default ' + txt + ';\n')
print(len(edificios), 'edificios ·', len(calles), 'calles ·', len(rio), 'ríos ·', len(verdes), 'verdes ·', len(txt) // 1024, 'KB')
print('Estrella en', loc(*EST), '· Inxignia', loc(19.02254, -98.24526), '· Platea', (px, pz))
