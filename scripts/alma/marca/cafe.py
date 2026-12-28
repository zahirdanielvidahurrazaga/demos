"""Las bebidas del Café Alma, de bulto y con la misma luz de la sala (cuarto.py).
   python3 scripts/alma/marca/cafe.py <carpeta> <pieza|escena> [ancho] [muestras] [letra.ttf]     (pide bpy)
Cada pieza sale sola y sin fondo (latte, matcha, coldbrew, avena, rojos, verde, acai, chai, pan; llena:0…llena:23 es el vaso del
pedido llenándose, con BEBIDA=avena|matcha|coldbrew|rojos|verde); «escena» es la portada: la palabra
café y las bebidas en la sala rosa; «eventos» y «recetas», las de esas pantallas (piden la letra: Mona Sans 900, OFL). También salen de
aquí el pastel (pastel, pastelluz) y los platillos (yogur, quinoa, salmon). Todo es geometría de aquí: ninguna foto ni modelo de otros."""
import math, os, random, sys
import bpy
from mathutils import Vector
sal, que = sys.argv[1:3]; a = sys.argv[3:] + ['', '', '']; W = int(a[0] or 720); M = int(a[1] or 128); LETRA = a[2]; sc = bpy.context.scene; random.seed(4)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def hexa(h): return (*[(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))], 1)
MAT = {}
def mat(n, color, rug=.4, trans=0, ior=1.45, sss=0, capas=None, coat=0, ruido=None):
    """capas = [(altura, color)…]: el color cambia con la altura del vaso. ruido = (color, escala)."""
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; q = t.nodes['Principled BSDF']; I = q.inputs; I['Base Color'].default_value = hexa(color); I['Roughness'].default_value = rug; I['Transmission Weight'].default_value = trans; I['IOR'].default_value = ior; I['Coat Weight'].default_value = coat
    if sss: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.06, .04, .03); I['Subsurface Scale'].default_value = 1
    if capas or ruido:
        r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
        if capas:
            g = t.nodes.new('ShaderNodeNewGeometry'); s = t.nodes.new('ShaderNodeSeparateXYZ'); no = t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 3; no.inputs['Distortion'].default_value = 1.6; t.links.new(g.outputs['Position'], no.inputs['Vector']); t.links.new(g.outputs['Position'], s.inputs[0])
            ma = t.nodes.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = .75; ma.inputs[2].default_value = -.37; t.links.new(no.outputs[0], ma.inputs[0]); su = t.nodes.new('ShaderNodeMath'); t.links.new(s.outputs['Z'], su.inputs[0]); t.links.new(ma.outputs[0], su.inputs[1]); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs['From Max'].default_value = 3; t.links.new(su.outputs[0], mr.inputs[0]); t.links.new(mr.outputs[0], r.inputs[0])
            while len(e) < len(capas): e.new(.5)
            for x, (z, c) in zip(e, capas): x.position = z / 3; x.color = hexa(c)
        else:
            no = t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = ruido[1]; no.inputs['Detail'].default_value = 8; t.links.new(t.nodes.new('ShaderNodeTexCoord').outputs['Object'], no.inputs['Vector']); t.links.new(no.outputs[0], r.inputs[0]); e[0].position = .4; e[1].position = .62; e[0].color = hexa(color); e[1].color = hexa(ruido[0])
        t.links.new(r.outputs[0], I['Base Color'])
    if trans:   # la luz sí entra al vaso: para sombras y rebotes, el vidrio no está
        l = t.nodes.new('ShaderNodeLightPath'); mx = t.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; tr = t.nodes.new('ShaderNodeBsdfTransparent'); mz = t.nodes.new('ShaderNodeMixShader'); t.links.new(l.outputs['Is Shadow Ray'], mx.inputs[0]); t.links.new(l.outputs['Is Diffuse Ray'], mx.inputs[1]); t.links.new(mx.outputs[0], mz.inputs[0]); t.links.new(q.outputs[0], mz.inputs[1]); t.links.new(tr.outputs[0], mz.inputs[2]); t.links.new(mz.outputs[0], t.nodes['Material Output'].inputs[0])
    MAT[n] = m; return m
def pon(o, m, papa=None, liso=True):
    sc.collection.objects.link(o); o.data.materials.append(MAT[m]); o.parent = papa
    if liso and o.type == 'MESH': [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    return o
def torno(n, perfil, m, papa=None, lados=96):
    """Da vuelta a un perfil [(radio, alto)…]."""
    v = []; f = []; N = len(perfil)
    for i in range(lados):
        q = math.tau * i / lados; v += [(r * math.cos(q), r * math.sin(q), z) for r, z in perfil]
    for i in range(lados):
        j = (i + 1) % lados
        for k in range(N - 1): f.append((i * N + k, j * N + k, j * N + k + 1, i * N + k + 1))
    me = bpy.data.meshes.new(n); me.from_pydata(v, [], f); me.validate(); o = pon(bpy.data.objects.new(n, me), m, papa); w = o.modifiers.new('w', 'WELD'); w.merge_threshold = .0004; return o
def curva(ps, n=8):
    """Redondea las esquinas de un perfil: ps = [(r, z, radio)…]."""
    r = []
    for i, (x, y, b) in enumerate(ps):
        if not b or i in (0, len(ps) - 1): r.append((x, y)); continue
        P = Vector((x, y)); A = (Vector(ps[i - 1][:2]) - P).normalized() * b; B = (Vector(ps[i + 1][:2]) - P).normalized() * b
        for k in range(n + 1): t = k / n; q = (P + A) * (1 - t) ** 2 + P * 2 * t * (1 - t) + (P + B) * t * t; r.append((q.x, q.y))
    return r
def bola(n, c, r, m, papa=None, esc=(1, 1, 1), giro=(0, 0, 0), sub=4):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=sub, location=c, rotation=giro); o = bpy.context.object; o.name = n; o.scale = esc; sc.collection.objects.unlink(o) if o.name in sc.collection.objects else None; return pon(o, m, papa)
def dado(c, t, m, papa=None, giro=(0, 0, 0), b=.09):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=giro); o = bpy.context.object; o.scale = t if isinstance(t, tuple) else (t, t, t); sc.collection.objects.unlink(o) if o.name in sc.collection.objects else None; bpy.context.view_layer.update(); pon(o, m, papa); d = o.modifiers.new('b', 'BEVEL'); d.width = b; d.segments = 5; d.limit_method = 'NONE'; return o
def tubo(ps, r, m, papa=None, tapa=True):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; c.use_fill_caps = tapa; s = c.splines.new('NURBS'); s.points.add(len(ps) - 1); s.use_endpoint_u = True; s.order_u = 3
    for q, p in zip(s.points, ps): q.co = (*p, 1)
    o = bpy.data.objects.new('t', c); sc.collection.objects.link(o); c.materials.append(MAT[m]); o.parent = papa; return o
def fresa(c, r, p, giro):
    h = grupo(); h.parent = p; h.location = c; h.rotation_euler = giro; torno('fresa', [(0, -1.15 * r), (.3 * r, -1.02 * r), (.62 * r, -.62 * r), (.88 * r, -.08 * r), (.93 * r, .3 * r), (.72 * r, .62 * r), (.3 * r, .72 * r), (0, .7 * r)], 'fresa', h, 48)
    for i in range(6): q = i * math.tau / 6; bola('hoja', (.34 * r * math.cos(q), .34 * r * math.sin(q), .76 * r), .42 * r, 'hoja', h, (1, .42, .16), (0, .25, q), 2)
def grupo(x=0, y=0, g=0, e=1): o = bpy.data.objects.new('g', None); sc.collection.objects.link(o); o.location = (x, y, 0); o.rotation_euler[2] = g; o.scale = (e, e, e); return o

mat('vidrio', '#ffffff', .0, 1, 1.45); mat('hielo', '#ffffff', .08, 1, 1.31); mat('losa', '#fff3e8', .22, coat=.6); mat('roja', '#e2401c', .25, coat=.6); mat('rosa', '#ff9fb8', .25, coat=.6); mat('amarilla', '#ffd23f', .3, coat=.4); mat('azul', '#394ee1', .28, coat=.5); mat('vino', '#6a1430', .28, coat=.5)
mat('espuma', '#fbeedd', .55, sss=.3); mat('leche', '#fff6ea', .5, sss=.3); mat('cafe', '#9a5a2e', .4); mat('canela', '#8a4420', .8, ruido=('#5f2a12', 9)); mat('hoja', '#3f8a35', .45); mat('mora', '#33306e', .45, ruido=('#5a5aa0', 3)); mat('fresa', '#d8202c', .3, coat=.5); mat('platano', '#ffe9ac', .5, sss=.3); mat('semilla', '#7a5526', .7); mat('granola', '#c98a3c', .75, ruido=('#8f5a22', 7)); mat('zarza', '#4a1034', .3, coat=.5)
mat('crema', '#ffc2d0', .5, sss=.25); mat('betun', '#fff3e4', .5, sss=.3); mat('flama', '#ffb52e', .4); MAT['flama'].node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = hexa('#ffae2a'); MAT['flama'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 2.6
mat('salmon', '#f58a62', .4, sss=.25, coat=.3); mat('salmon2', '#ffc6a4', .5, sss=.2); mat('aguacate', '#dbe28a', .45, sss=.2); mat('aguacate2', '#7fa03a', .5); mat('cascara', '#2f4a22', .6); mat('hueso', '#7a4a26', .35, coat=.4); mat('quinoa', '#f1dcb0', .7); mat('jitomate', '#e03a24', .22, coat=.6); mat('yogur', '#fffaf2', .45, sss=.3); mat('limon', '#ffe04a', .35, coat=.3); mat('pulpa', '#fff2a0', .4, sss=.2)
mat('naranja', '#ff8a1f', .5, coat=.2)

def vaso(p, liquido, alto=2.75, r0=.62, r1=.82, lleno=2.35):
    """Vaso de vidrio con su bebida adentro. El radio crece de r0 a r1."""
    g = .055; rz = lambda z: r0 + (r1 - r0) * z / alto
    torno('vaso', curva([(0, 0, 0), (r0, 0, .09), (r1, alto, .025), (r1 - g, alto, .025), (rz(.17) - g, .17, .1), (0, .17, 0)]), 'vidrio', p)
    torno('bebida', curva([(0, .176, 0), (rz(.176) - g - .006, .176, .1), (rz(lleno) - g - .006, lleno, .03), (0, lleno, 0)]), liquido, p); return rz(lleno) - g
def hielos(p, z, r, n=4, t=.46):
    for i in range(n): q = math.tau * i / n + .5; dado((r * .5 * math.cos(q), r * .5 * math.sin(q), z + .06 * (i % 2) - .02), t, 'hielo', p, (.35 * (i + 1), .5 - .3 * i, q), .08)
def popote(p, m, z, r, q=.7, largo=1.5): c, s = math.cos(q), math.sin(q); tubo([(-c * r * .3, -s * r * .3, .4), (c * r * .45, s * r * .45, z), (c * (r * .45 + .17 * largo), s * (r * .45 + .17 * largo), z + largo)], .068, m, p)
def onda_espuma(p, z, r, m, grueso=.035, n=3):
    """La onda de la marca dibujada en la espuma."""
    for k in range(n):
        y = (k - (n - 1) / 2) * r * .42; w = math.sqrt(max(.02, (r * .82) ** 2 - y * y)); tubo([(-w + 2 * w * i / 40, y + .085 * math.sin(i / 40 * math.tau * 1.5 + .6), z) for i in range(41)], grueso, m, p)

def taza(p, m, cafe, plato=None, alto=1.35, r=1.02):
    g = .085; torno('taza', curva([(0, .06, 0), (.5, .06, .05), (.6, .1, .06), (r - .1, .72, .4), (r, alto, .04), (r - g, alto, .04), (r - .19, .75, .4), (.5, .2, .1), (0, .2, 0)]), m, p)
    q = [(r - .12 + .52 * math.sin(math.pi * i / 16) * 1.0, 0, 1.12 - .72 * i / 16) for i in range(17)]; tubo([(r - .1, 0, 1.14)] + q[1:-1] + [(r - .24, 0, .42)], .085, m, p)
    torno('cafe', [(0, alto - .13), (r - g - .035, alto - .13), (r - g - .012, alto - .1)], cafe, p)
    if plato: torno('plato', curva([(0, 0, 0), (.9, 0, .1), (1.62, .16, .05), (1.62, .2, .04), (.86, .075, .1), (0, .075, 0)]), plato, p)
    return alto - .12
def latte(p): z = taza(p, 'rosa', 'cafe', 'roja'); onda_espuma(p, z + .005, .92, 'espuma', .085)
def chai(p):
    z = taza(p, 'losa', 'espuma', None, 1.75, 1.0); tubo([(-.35, .3, z - .3), (.35, -.1, z + .95)], .11, 'canela', p); tubo([(-.15, .42, z - .3), (.52, .1, z + .8)], .1, 'canela', p)
    for i in range(170): q = random.random() * math.tau; d = math.sqrt(random.random()) * .62; bola('polvo', (d * math.cos(q) - .1, d * math.sin(q) - .28, z + .015), .012 + .014 * random.random(), 'canela', p, sub=1)
def matcha(p): mat('l-matcha', '#8fb04a', .35, capas=[(.2, '#fff4e2'), (.95, '#f3efcf'), (1.35, '#a9c466'), (2.0, '#6f9a33')]); r = vaso(p, 'l-matcha'); hielos(p, 2.35, r); popote(p, 'roja', 2.35, r)
def coldbrew(p): mat('l-cold', '#2a120a', .06, capas=[(.2, '#7a3a16'), (.8, '#3f1a0b'), (2.3, '#1e0b06')]); r = vaso(p, 'l-cold', 3.0, .6, .74, 2.55); hielos(p, 2.55, r, 4, .42); popote(p, 'amarilla', 2.55, r, .5, 1.35)
def avena(p): mat('l-avena', '#c08a5a', .35, capas=[(.2, '#fff1de'), (.9, '#f0d3b0'), (1.45, '#c18450'), (2.1, '#7a4017')]); r = vaso(p, 'l-avena'); hielos(p, 2.35, r); popote(p, 'azul', 2.35, r, .9)
def rojos(p):
    mat('l-rojos', '#d23a5e', .4, capas=[(.2, '#b01840'), (1.2, '#d8406a'), (2.3, '#ee7f9b')], sss=.2); r = vaso(p, 'l-rojos', 2.9, .58, .84, 2.72); popote(p, 'losa', 2.72, r, .5, 1.3)
    torno('copete', curva([(0, 2.70, 0), (r - .02, 2.72, .1), (r * .72, 2.95, .18), (0, 3.0, 0)]), 'l-rojos', p)
    fresa((-.3, -.2, 3.2), .27, p, (-.9, -.5, .3))
    for x, y, m, t in ((.08, -.34, 'mora', .15), (.02, .12, 'zarza', .18), (.3, -.12, 'mora', .14)): bola(m, (x, y, 3.05 + t * .55), t, m, p, sub=3)
def verde(p):
    mat('l-verde', '#7fae3a', .4, capas=[(.2, '#4f8a2a'), (1.4, '#83b33c'), (2.4, '#b4cf62')], sss=.2); r = vaso(p, 'l-verde', 2.9, .58, .84, 2.72); popote(p, 'rosa', 2.72, r, .5, 1.3); torno('copete', curva([(0, 2.70, 0), (r - .02, 2.72, .1), (r * .72, 2.93, .18), (0, 2.96, 0)]), 'l-verde', p)
    bpy.ops.mesh.primitive_torus_add(major_radius=.34, minor_radius=.13, major_segments=64, minor_segments=20); o = bpy.context.object; [k.objects.unlink(o) for k in list(o.users_collection)]; pon(o, 'amarilla', p); o.scale = (1, 1, .55); o.location = (-.2, -.14, 3.26); o.rotation_euler = (1.2, .1, -.35)
    for q, t in ((2.6, .5), (3.5, .42), (4.4, .34)): bola('hoja', (.22 + .16 * math.cos(q), .1 + .16 * math.sin(q), 3.12), t, 'hoja', p, (.5, .24, .05), (.2, -.9, q), 3)
def acai(p):
    mat('l-acai', '#5b1c4e', .45, ruido=('#7a2c66', 2.2)); torno('tazon', curva([(0, .05, 0), (.6, 0, .05), (.66, .06, .05), (1.5, .75, .5), (1.62, 1.18, .04), (1.53, 1.18, .04), (1.38, .8, .4), (.5, .2, .1), (0, .2, 0)]), 'amarilla', p)
    torno('acai', curva([(0, 1.12, 0), (.9, 1.1, .3), (1.46, 1.0, .02), (1.44, .9, 0), (0, .9, 0)]), 'l-acai', p)
    for i in range(6): o = torno(f'pl{i}', curva([(0, -.045, 0), (.27, -.045, .03), (.27, .045, .03), (0, .045, 0)]), 'platano', p); o.location = (-.98 + .3 * i, -.28 - .16 * math.sin(i / 5 * math.pi), 1.22 + .03 * (i % 2)); o.rotation_euler = (.35, .42, .1 * i)
    for i in range(80): x = random.uniform(-.95, .95); y = random.uniform(.12, .55); dado((x, y, 1.17 + random.random() * .09), tuple(.05 + .09 * random.random() for _ in range(3)), 'granola', p, tuple(random.random() * 3 for _ in range(3)), .02)
    for x, y in ((-.7, .8), (-.42, .9), (-.12, .94), (.2, .92), (.5, .84), (.78, .68)): bola('mora', (x, y, 1.23), .15, 'mora', p, sub=3)
    for x, y in ((.72, -.72), (.4, -.86), (1.02, -.44)): fresa((x, y, 1.26), .24, p, (-1.1, .2, x * 2))
def pan(p):
    mat('miga', '#e6b56c', .8, sss=.2, ruido=('#c98d42', 5)); mat('costra', '#9a5522', .55, ruido=('#6f3713', 3), coat=.15); torno('plato', curva([(0, 0, 0), (1.05, 0, .1), (1.75, .14, .05), (1.75, .19, .04), (1.0, .08, .1), (0, .08, 0)]), 'azul', p)
    def rebanada(x, g, gz, z=.1, inc=0):
        ps = [(-.86, 0), (-.8, .95), (-.66, 1.2), (-.4, 1.38), (0, 1.46), (.4, 1.38), (.66, 1.2), (.8, .95), (.86, 0)]; h = grupo(); h.parent = p; h.location = (x, 0, z); h.rotation_euler = (inc, 0, gz)
        for n, e, m, d in (('costra', 1, 'costra', g), ('miga', .925, 'miga', g + .022)):
            c = bpy.data.curves.new(n, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = d / 2; c.bevel_depth = .02; s = c.splines.new('NURBS'); s.points.add(len(ps) - 1); s.use_cyclic_u = True; s.order_u = 3
            for q, (a, b) in zip(s.points, ps): q.co = (a * e, (b - .7) * e + .7, 0, 1)
            o = bpy.data.objects.new(n, c); sc.collection.objects.link(o); c.materials.append(MAT[m]); o.parent = h; o.rotation_euler = (math.pi / 2, 0, 0)
        return h
    rebanada(0, 1.35, .5, .1).location = (.42, .5, .1); r = rebanada(0, .3, .16, .1, -.62); r.location = (-.42, -.98, .14)
    for x, z in ((-.3, .75), (.06, .9), (.4, .7)): o = torno('rueda', curva([(0, -.03, 0), (.2, -.03, .02), (.2, .03, .02), (0, .03, 0)]), 'platano', r); o.location = (x, -.2, z); o.rotation_euler = (math.pi / 2, 0, 0)
def velita(c, m, p, prendida, alto=.62):
    x, y, z = c; tubo([(x, y, z - .1), (x, y, z + alto)], .052, m, p); tubo([(x, y, z + alto), (x + .01, y, z + alto + .09)], .012, 'granola', p)
    if prendida: f = torno('flama', [(0, 0), (.055, .05), (.07, .12), (.05, .2), (.02, .29), (0, .34)], 'flama', p, 32); f.location = (x, y, z + alto + .05)
def pastel(p, luz=0):
    """Pastel de dos pisos: el betún cae en forma de la onda de la marca."""
    torno('base', curva([(0, .55, 0), (1.72, .55, .05), (1.78, .62, .04), (1.72, .68, .04), (0, .68, 0)]), 'amarilla', p); torno('pie', curva([(0, 0, 0), (.95, 0, .05), (.95, .07, .04), (.24, .22, .15), (.2, .56, .05), (0, .56, 0)]), 'amarilla', p)
    def piso(z, r, h, m, caida, n, b):
        torno('piso', curva([(0, z, 0), (r, z, .05), (r, z + h, .1), (0, z + h, 0)]), m, p); v = []; f = []; N = 240; K = 14
        for i in range(N):
            q = math.tau * i / N; baja = caida * (.62 + .38 * math.sin(q * n)); prof = [(r * .1, z + h + .055), (r - .1, z + h + .055), (r + .02, z + h + .03), (r + .055, z + h - .06)] + [(r + .055 - .012 * k / 9, z + h - .06 - (baja - .06) * k / 9) for k in range(1, 9)] + [(r + .03, z + h - baja - .015), (r - .02, z + h - baja - .01)]; v += [(a * math.cos(q), a * math.sin(q), c) for a, c in prof]
        for i in range(N):
            j = (i + 1) % N
            for k in range(K - 1): f.append((i * K + k, j * K + k, j * K + k + 1, i * K + k + 1))
        me = bpy.data.meshes.new('betun'); me.from_pydata(v, [], f); pon(bpy.data.objects.new('betun', me), b, p); torno('tapa', [(0, z + h + .055), (r * .1, z + h + .055)], b, p)
    piso(.68, 1.32, .86, 'crema', .46, 9, 'roja'); piso(1.6, .84, .74, 'betun', .38, 7, 'rosa')
    for i in range(22): q = math.tau * i / 22; bola('perla', (1.36 * math.cos(q), 1.36 * math.sin(q), .74), .085, 'losa', p, sub=2)
    for i in range(16): q = math.tau * i / 16; bola('perla', (.88 * math.cos(q), .88 * math.sin(q), 1.64), .065, 'amarilla', p, sub=2)
    for i, m in enumerate(('azul', 'amarilla', 'losa', 'azul', 'roja')): q = math.pi * (1.08 + .21 * i); velita((.5 * math.cos(q), .3 * math.sin(q) + .06, 2.38), m, p, luz)
    for i in range(3): fresa((1.08 * math.cos(-.5 - i * .32), 1.08 * math.sin(-.5 - i * .32), 1.78), .17, p, (-.3, .2, i))
def pastelluz(p): pastel(p, 1)
def tazon(p, m, r=1.5):
    e = r / 1.62; torno('tazon', [(a * e, b * e) for a, b in curva([(0, .05, 0), (.6, 0, .05), (.66, .06, .05), (1.5, .75, .5), (1.62, 1.18, .04), (1.53, 1.18, .04), (1.38, .8, .4), (.5, .2, .1), (0, .2, 0)])], m, p); return e
def yogur(p):
    tazon(p, 'azul', 1.62); torno('yogur', curva([(0, 1.15, 0), (.9, 1.11, .3), (1.46, 1.0, .02), (1.44, .9, 0), (0, .9, 0)]), 'yogur', p)
    for i in range(110): q = random.random() * math.tau; d = math.sqrt(random.random()) * .5; dado((-.55 + d * math.cos(q), .3 + d * .8 * math.sin(q), 1.17 + random.random() * .1), tuple(.05 + .1 * random.random() for _ in range(3)), 'granola', p, tuple(random.random() * 3 for _ in range(3)), .02)
    for x, y in ((.3, .5), (.62, .32), (.55, .66), (.9, .5), (.1, .8), (.86, .1), (.35, .16)): bola('mora', (x, y, 1.24), .155, 'mora', p, sub=3)
    for x, y, g in ((-.35, -.55, 0), (.05, -.72, .7), (.42, -.5, 1.4), (.02, -.3, 2.2)): fresa((x, y, 1.3), .24, p, (-1.0, .2, g))
    tubo([(-1.0 + i * .05, -.12 + .13 * math.sin(i * .55), 1.15) for i in range(38)], .026, 'limon', p)
def medio_aguacate(c, giro, p, e=1):
    h = grupo(0, 0, 0, e); h.parent = p; h.location = c; h.rotation_euler = giro
    for r, m, z, a in ((.5, 'cascara', 0, 1), (.465, 'aguacate2', .02, 1), (.43, 'aguacate', .035, 1)):
        o = bola(m, (0, 0, z), r, m, h, (1, 1.28, .62), sub=5)
        for q in o.data.vertices:
            if q.co.z > 0: q.co.z = 0
            if q.co.y > 0: q.co.x *= 1 - .34 * (q.co.y / r)
    bola('hueso', (0, -.12, .03), .2, 'hueso', h, (1, 1, .9), sub=4)
def quinoa(p):
    tazon(p, 'rosa', 1.62); torno('hojas', curva([(0, 1.05, 0), (1.3, 1.02, .2), (1.46, .95, .02), (1.44, .85, 0), (0, .85, 0)]), 'aguacate2', p)
    for i in range(26): q = random.random() * math.tau; d = .75 + .55 * random.random(); bola('hoja', (d * math.cos(q), d * math.sin(q), 1.1 + .1 * random.random()), .3, 'hoja', p, (.62, 1, .13), (random.uniform(-.5, .5), random.uniform(-.5, .5), q), 3)
    for i in range(620): q = random.random() * math.tau; d = math.sqrt(random.random()) * .82; bola('q', (d * math.cos(q) - .2, d * math.sin(q) + .1, 1.12 + .26 * (1 - (d / .82) ** 2) + random.random() * .03), .042, 'quinoa', p, sub=1)
    medio_aguacate((.62, -.32, 1.34), (.55, .25, .5), p, .92)
    for x, y in ((-.72, -.62), (-.4, -.8), (-.05, -.86), (-.92, -.3), (.3, .92), (-.1, 1.0)): bola('jitomate', (x, y, 1.27), .165, 'jitomate', p, sub=4)
def salmon(p):
    torno('plato', curva([(0, 0, 0), (1.1, 0, .1), (1.78, .16, .05), (1.78, .21, .04), (1.05, .085, .1), (0, .085, 0)]), 'losa', p)
    for i in range(6): y = -.02 + .17 * i; tubo([(-1.15, y - .1, .16), (-.2, y, .2), (.72 + .05 * (i % 2), y + .1, .17)], .068, 'aguacate2', p); bola('punta', (.82 + .05 * (i % 2), y + .11, .17), .1, 'hoja', p, (1.9, .8, .8), (0, 0, .1), 3)
    h = grupo(); h.parent = p; h.location = (.1, -.5, .12); h.rotation_euler = (0, 0, .16)
    ps = [(-1.02, 0), (-1.0, .32), (-.6, .5), (.2, .56), (.85, .44), (1.06, .16), (1.02, 0)]
    c = bpy.data.curves.new('filete', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = .36; c.bevel_depth = .07; c.bevel_resolution = 4; s = c.splines.new('NURBS'); s.points.add(len(ps) - 1); s.use_cyclic_u = True; s.order_u = 3
    for q, (a, b) in zip(s.points, ps): q.co = (a, b, 0, 1)
    o = bpy.data.objects.new('filete', c); sc.collection.objects.link(o); c.materials.append(MAT['salmon']); o.parent = h; o.rotation_euler = (math.pi / 2, 0, 0)
    for i in range(6): x = -.72 + .29 * i; a = .47 + .1 * math.sin(i / 5 * math.pi); tubo([(x - .1, -.445, .06), (x, -.45, a * .55), (x + .12, -.42, a + .02), (x + .14, 0, a + .085), (x + .1, .4, a)], .022, 'salmon2', h)
    for x, y, g in ((-.98, -.95, .4), (-.66, -1.12, .1)): r = grupo(); r.parent = p; r.location = (x, y, .3); r.rotation_euler = (1.0, .2, g); torno('limon', curva([(0, -.04, 0), (.3, -.04, .03), (.3, .04, .03), (0, .04, 0)]), 'limon', r); torno('pulpa', [(0, .046), (.245, .046)], 'pulpa', r)
def tapete(p, m, largo=2.6, ancho=.95, rollo=.2):
    dado((0, 0, .03), (largo, ancho, .05), m, p, b=.02); torno('rollo', [(0, -ancho / 2), (rollo, -ancho / 2), (rollo, ancho / 2), (0, ancho / 2)], m, p).rotation_euler = (math.pi / 2, 0, 0); bpy.data.objects['rollo'].location = (largo / 2, 0, rollo); bpy.data.objects['rollo'].name = 'rollo_'
def pelota(p, m, r=.8): bola('pelota', (0, 0, r), r, m, p, sub=5)
def aro(p, m, r=.72, inc=1.2): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=.055, major_segments=96, minor_segments=20); o = bpy.context.object; [k.objects.unlink(o) for k in list(o.users_collection)]; pon(o, m, p); o.location = (0, 0, r * math.sin(inc) + .05); o.rotation_euler = (inc, 0, 0)
def termo(p, m, t): torno('termo', curva([(0, 0, 0), (.3, 0, .06), (.3, 1.2, .14), (.17, 1.36, .05), (.17, 1.45, .02), (0, 1.45, 0)]), m, p); torno('tapa', curva([(0, 1.42, 0), (.2, 1.42, .03), (.2, 1.68, .05), (0, 1.68, 0)]), t, p)
def naranja(p): bola('naranja', (0, 0, .62), .62, 'naranja', p, (1, 1, .94), sub=5); bola('hoja', (.14, 0, 1.22), .26, 'hoja', p, (1, .5, .1), (0, -.3, .4), 3)
def aguacates(p): medio_aguacate((-.5, 0, .5), (.95, 0, .2), p, 1.25); bola('entero', (.62, .25, .52), .5, 'cascara', p, (1, 1.25, 1), (0, 0, .6), 5)
LLENAS = dict(avena=[(.2, '#fff1de'), (.9, '#f0d3b0'), (1.45, '#c18450'), (2.1, '#7a4017')], matcha=[(.2, '#fff4e2'), (.95, '#f3efcf'), (1.35, '#a9c466'), (2.0, '#6f9a33')], coldbrew=[(.2, '#7a3a16'), (.8, '#3f1a0b'), (2.3, '#1e0b06')], rojos=[(.2, '#b01840'), (1.2, '#d8406a'), (2.3, '#ee7f9b')], verde=[(.2, '#4f8a2a'), (1.4, '#83b33c'), (2.4, '#b4cf62')])
def llena(p, u=1):
    """El vaso del pedido: u va de 0 (solo hielo) a 1 (servido y con popote)."""
    s = lambda a, b: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (u - a) / (b - a)))); z = .26 + 2.09 * s(.0, .84); de = os.environ.get('BEBIDA', 'avena'); mat('l-llena', '#c08a5a', .06 if de == 'coldbrew' else .35, capas=LLENAS[de], sss=.2 if de in ('rojos', 'verde') else 0); r = vaso(p, 'l-llena', lleno=z); b = max(z, .44)
    for i in range(0 if de in ('rojos', 'verde') else 4): q = math.tau * i / 4 + .5 + u * 1.3; dado((r * .5 * math.cos(q), r * .5 * math.sin(q), b + .06 * (i % 2) - .02 + (.34 if i % 2 and u < .3 else .34 * (1 - s(.3, .5)) if i % 2 else 0)), .46, 'hielo', p, (.35 * (i + 1) + u * 2 * (1 - u), .5 - .3 * i, q), .08)
    if u > .8: h = grupo(); h.parent = p; h.location = (0, 0, 2.6 * (1 - s(.8, 1))); popote(h, dict(avena='azul', matcha='roja', coldbrew='amarilla', rojos='losa', verde='rosa')[de], 2.35, r, .7)
PIEZAS = dict(llena=llena, pastel=pastel, pastelluz=pastelluz, yogur=yogur, quinoa=quinoa, salmon=salmon, latte=latte, matcha=matcha, coldbrew=coldbrew, avena=avena, rojos=rojos, verde=verde, acai=acai, chai=chai, pan=pan)

def luces(fuerza=4.2, cielo=.75):
    az, el = math.radians(-38), math.radians(38); d = Vector((-math.cos(el) * math.cos(az), -math.cos(el) * math.sin(az), -math.sin(el))); l = bpy.data.lights.new('sol', 'SUN'); o = bpy.data.objects.new('sol', l); sc.collection.objects.link(o); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); l.energy = fuerza; l.angle = math.radians(1.4); l.color = (1, .94, .85)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (1, .96, .94, 1); b.inputs[1].default_value = cielo; return az
def camara(pos, mira, mm):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(mira) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); c.lens = mm; sc.camera = o
def motor(w, h):
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = M; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 14; c.transmission_bounces = 12; c.transparent_max_bounces = 12; c.sample_clamp_indirect = 4; c.caustics_reflective = False; c.caustics_refractive = False
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = -.2; sc.render.image_settings.file_format = 'PNG'
def luz(n, pos, mira, t, w, c=(1, 1, 1)):
    l = bpy.data.lights.new(n, 'AREA'); l.size = t; l.energy = w; l.color = c; o = bpy.data.objects.new(n, l); sc.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(mira) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False
os.makedirs(sal, exist_ok=True); que, _, cuadro = que.partition(':')   # llena:7 = el cuadro 7 de 24
ESCENAS = {   # muro, letras, palabra, tamaño, y qué hay en el piso: (pieza, x, y, giro, tamaño, material…)
    'escena': ('#ff9fb8', 'roja', 'café', 8.6, [(matcha, -3.15, -1.5, 0, 1.12), (rojos, -.95, -2.2, .3, 1.12), (coldbrew, 1.2, -1.4, 0, 1.1), (avena, 3.3, -2.0, 0, 1.12), (latte, -2.65, -5.6, -.5, .96), (acai, .35, -6.3, 0, .94), (pan, 3.2, -5.9, .1, .84)]),
    'eventos': ('#2f49dd', 'rosa', 'eventos', 4.35, [(tapete, -1.9, -1.5, .12, 1.3, 'rosa'), (tapete, 1.5, -3.3, .3, 1.3, 'amarilla'), (tapete, -2.5, -4.1, .16, 1.3, 'roja'), (pelota, 3.2, -.5, 0, 1.35, 'roja'), (pelota, .75, -.8, 0, .7, 'amarilla'), (aro, -.15, -2.7, .5, 1.1, 'losa'), (termo, 4.25, -2.7, 0, 1.15, 'rosa', 'roja'), (termo, -4.35, -2.6, 0, 1.1, 'losa', 'amarilla'), (pelota, .9, -5.2, 0, .55, 'rosa')]),
    'recetas': ('#ffd23f', 'roja', 'recetas', 4.55, [(naranja, -3.5, -1.0, .4, 1.15), (verde, -1.7, -1.5, .2, 1.0), (naranja, 3.6, -1.1, 2, .95), (aguacates, 1.2, -1.4, .1, 1.15), (yogur, -2.5, -5.0, .1, .98), (quinoa, 2.4, -4.4, 0, 1.0), (salmon, .1, -7.0, -.1, .86)]),
}
if que not in ESCENAS:
    p = grupo(); PIEZAS[que](p, *([int(cuadro) / 23] if cuadro else [])); luces(3.6, .8); luz('orilla', (-5, 4, 5), (0, 0, 1.4), 3, 260); bajo = que in ('latte', 'acai', 'pan', 'chai', 'yogur', 'quinoa', 'salmon')
    if que.startswith('pastel'): camara((0, -14, 6.6), (0, 0, 1.75), 104)
    elif bajo: camara((.2, -11.5, 8.2), (.12, 0, .62 if que != 'chai' else 1.15), 112 if que != 'chai' else 118)
    else: camara((0, -14, 6.2), (.06, 0, 2.02), 116)
    motor(W, W); sc.render.film_transparent = True; sc.cycles.film_transparent_glass = True; sc.render.image_settings.color_mode = 'RGBA'
else:
    MURO, TINTA, PALABRA, TAM, COSAS = ESCENAS[que]; mat('muro', MURO, .85); mat('piso', MURO, .5); R = 1.6; Y = 6.2; me = bpy.data.meshes.new('fondo'); v = []; f = []; perfil = [(-30, 0), (0, 0)] + [(R * math.sin(k * math.pi / 48), R - R * math.cos(k * math.pi / 48)) for k in range(1, 25)] + [(R, 22)]
    for y, z in perfil: v += [(-30, Y - R + y, z), (30, Y - R + y, z)]
    for i in range(len(perfil) - 1): f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    me.from_pydata(v, [], f); pon(bpy.data.objects.new('fondo', me), 'muro')
    c = bpy.data.curves.new('cafe', 'FONT'); c.body = PALABRA; c.font = bpy.data.fonts.load(LETRA); c.size = TAM; c.extrude = .5; c.bevel_depth = .03; c.space_character = .93; c.align_x = 'CENTER'; o = bpy.data.objects.new('cafe', c); sc.collection.objects.link(o); c.materials.append(MAT[TINTA]); o.location = (0, 4.4, 0); o.rotation_euler = (math.pi / 2, 0, 0)
    for f, x, y, g, e, *mas in COSAS: f(grupo(x, y, g, e), *mas)
    az = luces(4.6, .62); n = Vector((math.cos(az), math.sin(az), 0)); t = Vector((-n.y, n.x, 0)); base = n * 14
    def liston(u, z, a, h):
        bpy.ops.mesh.primitive_cube_add(size=1, location=base + t * u + Vector((0, 0, z))); q = bpy.context.object; q.scale = (.1, a, h); q.rotation_euler[2] = math.atan2(n.y, n.x); q.visible_camera = q.visible_diffuse = q.visible_glossy = q.visible_transmission = False
    for u in (-9, -4.6, -.2, 4.2, 8.6): liston(u, 12, .3, 16)
    liston(0, 13.6, 26, .3); liston(0, 4.4, 26, 1.5)
    camara((.4, -20, 13.5), (.12, 0, .55), 50); motor(W, round(W * 1.25))
sc.render.filepath = os.path.abspath(f'{sal}/{que}{cuadro and f"{int(cuadro):02d}"}.png'); bpy.ops.render.render(write_still=True); print('LISTO', que, flush=True)
