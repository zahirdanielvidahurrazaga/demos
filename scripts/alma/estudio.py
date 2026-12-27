# STUDIO ALMA — el estudio y el reformer, armados con código en Blender (Cycles).
# Un solo cuarto para los conceptos A (el resorte) y C (la luz).
#   blender -b -P estudio.py -- <resorte|luz> <carpeta> <ancho> <muestras> <t0,t1,...|N:ini:fin>
# Texturas y plantas: Poly Haven (CC0), en ~/alma-horno (ver baja.py).
import bpy, bmesh, sys, os, math, time
from mathutils import Vector, Matrix
H = os.path.expanduser('~/alma-horno')
sc = bpy.context.scene
TAU = math.tau

def limpia():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)

def hexa(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)

# ── Materiales ───────────────────────────────────────────────────────────────
MATS = {}
def mat(n, color='#ffffff', rug=.5, metal=0, tex=None, esc=1.0, giro=0, tinte=None, relieve=.3, brillo=0, mezcla=1.0, coat=0):
    if n in MATS: return MATS[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexa(color); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if brillo: b.inputs['Sheen Weight'].default_value = brillo
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .25
    if tex:
        co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); nt.links.new(co.outputs['Object'], mp.inputs['Vector'])
        mp.inputs['Scale'].default_value = (esc,) * 3; mp.inputs['Rotation'].default_value = (0, 0, giro)
        def im(f, datos):
            p = f'{H}/tex/{tex}/{f}.jpg'
            if not os.path.exists(p): return None
            t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(p, check_existing=True); t.projection = 'BOX'; t.projection_blend = .15
            if datos: t.image.colorspace_settings.name = 'Non-Color'
            nt.links.new(mp.outputs[0], t.inputs[0]); return t
        c = im('color', False)
        if c:
            sal = c.outputs[0]
            if tinte:
                # el color de la foto se vuelve grises y se tiñe: conserva la veta, no el tono
                hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = 1 - mezcla; nt.links.new(sal, hs.inputs['Color'])
                mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
                nt.links.new(hs.outputs[0], mx.inputs['A']); mx.inputs['B'].default_value = tuple(min(4, x) for x in tinte) + (1,); sal = mx.outputs['Result']
            nt.links.new(sal, b.inputs['Base Color'])
        r = im('rough', True)
        if r:
            mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = max(0, rug - .18); mr.inputs['To Max'].default_value = min(1, rug + .18)
            nt.links.new(r.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
        nn = im('nor', True)
        if nn:
            bw = nt.nodes.new('ShaderNodeRGBToBW'); bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = relieve; bp.inputs['Distance'].default_value = .004
            nt.links.new(nn.outputs[0], bw.inputs[0]); nt.links.new(bw.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    MATS[n] = m; return m

def materiales():
    mat('roble', tex='oak_veneer_01', esc=1.1, rug=.42, tinte=(1.25, .98, .70), mezcla=.55, coat=.15)
    mat('duela', tex='laminate_floor_02', esc=.62, giro=math.pi / 2, rug=.40, tinte=(1.30, .98, .68), mezcla=.6, relieve=.15)
    mat('muro', tex='clay_plaster', esc=.35, rug=.86, tinte=(3.95, 3.35, 2.7), mezcla=.95, relieve=.35)
    mat('verde', tex='clay_plaster', esc=.45, rug=.8, tinte=(.36, .42, .24), mezcla=.95, relieve=.3)
    mat('piel', tex='leather_white', esc=3.2, rug=.46, tinte=(1.16, .87, .60), mezcla=1, relieve=.22)
    mat('vivo', '#6b5a3a', .5); mat('pasto', '#5d6338', .95)
    mat('bronce', '#2a261f', .34, 1); mat('acero', '#cfcac0', .2, 1); mat('laton', '#b08a4e', .28, 1)
    mat('hule', '#1b1a17', .7); mat('algodon', '#e9dfcc', .9, tex='rough_linen', esc=14, tinte=(1.9, 1.7, 1.42), mezcla=1, brillo=.3)
    mat('barro', '#a8623f', .8, tex='clay_plaster', esc=1.4, tinte=(.95, .50, .30), mezcla=1)
    for n, c in (('r-suave', '#cfbb99'), ('r-medio', '#889063'), ('r-fuerte', '#a4502f'), ('r-kombu', '#354024')): mat(n, c, .38, coat=.3)
    # lino que deja pasar la luz
    m = bpy.data.materials.new('cortina'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); s = nt.nodes.new('ShaderNodeOutputMaterial')
    d = nt.nodes.new('ShaderNodeBsdfDiffuse'); t = nt.nodes.new('ShaderNodeBsdfTranslucent'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); a = nt.nodes.new('ShaderNodeMixShader'); b = nt.nodes.new('ShaderNodeMixShader')
    d.inputs[0].default_value = t.inputs[0].default_value = hexa('#f6eddc'); a.inputs[0].default_value = .62; b.inputs[0].default_value = .16
    nt.links.new(d.outputs[0], a.inputs[1]); nt.links.new(t.outputs[0], a.inputs[2]); nt.links.new(a.outputs[0], b.inputs[1]); nt.links.new(tr.outputs[0], b.inputs[2]); nt.links.new(b.outputs[0], s.inputs[0]); MATS['cortina'] = m

# ── Piezas ───────────────────────────────────────────────────────────────────
def pon(o, m, papa=None):
    sc.collection.objects.link(o)
    if m: o.data.materials.append(MATS[m])
    if papa: o.parent = papa
    return o

def caja(n, c, t, m, r=.004, seg=3, papa=None, giro=None):
    me = bpy.data.meshes.new(n); b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=t, verts=b.verts); b.to_mesh(me); b.free()
    for p in me.polygons: p.use_smooth = True
    o = pon(bpy.data.objects.new(n, me), m, papa); o.location = c
    if giro: o.rotation_euler = giro
    if r: md = o.modifiers.new('b', 'BEVEL'); md.width = r; md.segments = seg; md.limit_method = 'NONE'; md.harden_normals = True
    return o

def cojin(n, c, t, m, papa=None, r=.02, inflado=.006):
    """tapicería: orilla redonda, se infla un poco al centro y lleva vivo"""
    me = bpy.data.meshes.new(n); b = bmesh.new(); bmesh.ops.create_grid(b, x_segments=24, y_segments=24, size=.5)
    ext = bmesh.ops.extrude_face_region(b, geom=b.faces[:]); vs = [v for v in ext['geom'] if isinstance(v, bmesh.types.BMVert)]
    for v in b.verts: v.co.z = -.5
    for v in vs:
        k = (1 - (2 * v.co.x) ** 6) * (1 - (2 * v.co.y) ** 6); v.co.z = .5 + inflado / t[2] * k
    bmesh.ops.recalc_face_normals(b, faces=b.faces); bmesh.ops.scale(b, vec=t, verts=b.verts); b.to_mesh(me); b.free()
    for p in me.polygons: p.use_smooth = True
    o = pon(bpy.data.objects.new(n, me), m, papa); o.location = c
    md = o.modifiers.new('b', 'BEVEL'); md.width = r; md.segments = 5; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(50)
    x, y, z = t[0] / 2 - .001, t[1] / 2 - .001, t[2] / 2 - r * .9; q = r * .9; pts = []
    for cx, cy, a0 in ((x - q, y - q, 0), (-x + q, y - q, 90), (-x + q, -y + q, 180), (x - q, -y + q, 270)):
        for i in range(7): a = math.radians(a0 + 15 * i); pts.append((cx + q * math.cos(a), cy + q * math.sin(a), z))
    tubo(n + '-vivo', pts, .0022, 'vivo', papa=o, cierra=True); return o

def tubo(n, pts, r, m, papa=None, cierra=False, suave=False, res=3):
    cu = bpy.data.curves.new(n, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = True
    s = cu.splines.new('NURBS' if suave else 'POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_cyclic_u = cierra
    if suave: s.order_u = 4; s.use_endpoint_u = True; s.resolution_u = 6
    s.use_smooth = True
    return pon(bpy.data.objects.new(n, cu), m, papa)

def cil(n, a, b, r, m, papa=None, lados=32, bisel=.002):
    a, b = Vector(a), Vector(b); d = b - a; me = bpy.data.meshes.new(n); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=lados, radius1=r, radius2=r, depth=d.length); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = pon(bpy.data.objects.new(n, me), m, papa); o.location = (a + b) / 2; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('Z', 'Y')
    if bisel: md = o.modifiers.new('b', 'BEVEL'); md.width = bisel; md.segments = 2; md.limit_method = 'ANGLE'; md.harden_normals = True
    return o

def arco(pts, r, n=8):
    """redondea las esquinas de una línea"""
    s = [Vector(p) for p in pts]; f = [s[0]]
    for i in range(1, len(s) - 1):
        a, b, c = s[i - 1], s[i], s[i + 1]; u, v = (a - b).normalized(), (c - b).normalized(); p, q = b + u * r, b + v * r
        f += [(1 - k / n) ** 2 * p + 2 * (1 - k / n) * (k / n) * b + (k / n) ** 2 * q for k in range(n + 1)]
    return [tuple(x) for x in f + [s[-1]]]

# ── El reformer: x = largo (pies a la izquierda), el carro corre hacia +x ─────
CARRO0, VIAJE = .44, .78
RESORTES = ((-.2, 'r-suave'), (-.1, 'r-medio'), (0, 'r-fuerte'), (.1, 'r-medio'), (.2, 'r-suave'))
def espira(x0, x1, y, z, vueltas=58, r=.0125, paso=14):
    n = vueltas * paso; L = x1 - x0; return [(x0 + L * i / n, y + r * math.cos(TAU * i / paso), z + r * math.sin(TAU * i / paso)) for i in range(n + 1)]

class Reformer:
    def __init__(s, n, x, y, fino=True, puestos=(0, 1, 2, 3, 4)):
        s.n, s.fino = n, fino; s.raiz = bpy.data.objects.new(n, None); sc.collection.objects.link(s.raiz); s.raiz.location = (x, y, 0); r = s.raiz; L = 2.40
        for q in (-1, 1):
            caja(n + 'riel', (L / 2, q * .345, .315), (L, .05, .15), 'roble', .009, papa=r)
            caja(n + 'via', (L / 2 + .06, q * .308, .325), (L - .2, .024, .01), 'acero', .002, papa=r)
            for px in (.09, L - .09): caja(n + 'pata', (px, q * .345, .122), (.075, .05, .236), 'roble', .008, papa=r); caja(n + 'pie', (px, q * .345, .005), (.08, .056, .012), 'hule', .003, papa=r)
        for px in (.0, L): caja(n + 'cabeza', (px + (.022 if px == 0 else -.022), 0, .315), (.044, .64, .15), 'roble', .008, papa=r)
        # plataforma, barra de resortes y barra de pies
        cojin(n + 'plataforma', (.075, 0, .415), (.15, .60, .04), 'piel', r, .014, .002)
        cil(n + 'eje', (.215, -.32, .315), (.215, .32, .315), .009, 'acero', r); caja(n + 'peine', (.19, 0, .30), (.02, .60, .035), 'bronce', .003, papa=r)
        for q in (-1, 1): cil(n + 'perno', (.30, q * .318, .40), (.30, q * .392, .40), .026, 'bronce', r); caja(n + 'placa', (.30, q * .374, .35), (.075, .008, .12), 'bronce', .003, papa=r)
        tubo(n + 'barra', arco([(.30, -.383, .40), (.17, -.383, .80), (.17, .383, .80), (.30, .383, .40)], .07, 12), .0135, 'bronce', r, res=6)
        cil(n + 'agarre', (.17, -.27, .80), (.17, .27, .80), .024, 'piel', r, bisel=.008)
        for q in (-1, 1): cil(n + 'aro', (.17, q * .27, .80), (.17, q * .283, .80), .0255, 'laton', r)
        # torres con polea
        for q in (-1, 1):
            cil(n + 'torre', (L - .06, q * .345, .39), (L - .06, q * .345, .60), .013, 'bronce', r)
            cil(n + 'polea', (L - .075, q * .345 - .008, .605), (L - .075, q * .345 + .008, .605), .034, 'bronce', r); cil(n + 'polea2', (L - .075, q * .345 - .013, .605), (L - .075, q * .345 + .013, .605), .012, 'laton', r)
        # el carro (todo cuelga de un vacío para correr junto)
        c = s.carro = bpy.data.objects.new(n + 'carro', None); sc.collection.objects.link(c); c.parent = r
        caja(n + 'base', (.45, 0, .372), (.92, .585, .026), 'roble', .006, papa=c); cojin(n + 'cama', (.42, 0, .414), (.84, .575, .058), 'piel', c)
        cojin(n + 'nuca', (.985, 0, .420), (.25, .27, .050), 'piel', c, .018); caja(n + 'nucab', (.93, 0, .385), (.3, .2, .018), 'roble', .004, papa=c)
        for q in (-1, 1):
            o = cojin(n + 'hombro', (.80, q * .185, .535), (.17, .115, .075), 'piel', c, .024); o.rotation_euler = (0, math.radians(-90 + 6), 0)
            caja(n + 'hombrob', (.853, q * .185, .50), (.016, .10, .19), 'bronce', .005, papa=c)
            for px in (.10, .82): cil(n + 'rueda', (px, q * .296, .346), (px, q * .318, .346), .017, 'hule', c)
            cil(n + 'gancho', (.89, q * .255, .385), (.89, q * .255, .42), .008, 'laton', c)
        s.puestos = puestos; s.res = []
        for i in puestos:
            y, m = RESORTES[i]; s.res.append((tubo(f'{n}res{i}', espira(.2, .5, y, .315), .0019, 'acero', r, res=2 if fino else 0), y))
            cil(n + 'manga', (.222, y, .315), (.285, y, .315), .0165, m, r, bisel=.004); s.res[-1] += (cil(n + 'ojal', (.0, y, .315), (.03, y, .315), .0150, m, c, bisel=.003),)
        s.cuerdas = [tubo(f'{n}cu{q}', [(0, 0, 0)] * 26, .0048, 'algodon', r, suave=True) for q in (-1, 1)]
        s.asas = [tubo(f'{n}asa{q}', [(0, 0, 0)] * 14, .0075, 'algodon', r, suave=True) for q in (-1, 1)]
        s.corre(0)
    def corre(s, k):
        """k: 0 cerrado … 1 carro hasta el fondo"""
        x = CARRO0 + VIAJE * k; s.carro.location.x = x
        for o, y, _ in s.res:
            for p, q in zip(o.data.splines[0].points, espira(.28, x + .004, y, .315)): p.co = (*q, 1)
        for i, q in enumerate((-1, 1)):
            pol = Vector((2.325, q * .345, .640)); hom = Vector((x + .80, q * .185, .632)); L = pol - hom; pts = []
            for j in range(26):
                u = j / 25; p = hom + L * u; p.z -= .10 * (1 - .55 * (1 - k)) * math.sin(math.pi * u) * L.length; pts.append(p)
            for p, v in zip(s.cuerdas[i].data.splines[0].points, pts): p.co = (*v, 1)
            asa = [(x + .80 + .012 * math.sin(a * 2), q * .185 + .046 * math.sin(a), .632 - .17 * (1 - math.cos(a)) / 2 * (1 if a else 1)) for a in [TAU * j / 13 for j in range(14)]]
            asa = [(px - .055 * math.sin((.632 - pz) / .17 * math.pi / 2), py, pz) for px, py, pz in asa]
            for p, v in zip(s.asas[i].data.splines[0].points, asa): p.co = (*v, 1)

# ── El cuarto: ventanal en x=0 (izquierda), muro verde al fondo ──────────────
YF, XD, ZT = 8.6, 10.5, 3.3; DX = 5.55
def planta(modelo, x, y, alto, giro=0, var=None):
    with bpy.data.libraries.load(f'{H}/modelos/{modelo}/{modelo}.blend') as (a, b): b.objects = list(a.objects)
    obs = [o for o in b.objects if o and o.type == 'MESH' and 'LOD1' not in o.name and 'LOD2' not in o.name and (not var or f'_{var}' in o.name)]
    e = bpy.data.objects.new('planta', None); sc.collection.objects.link(e)
    for o in obs: sc.collection.objects.link(o)
    bpy.context.view_layer.update(); mn = Vector((9e9,) * 3); mx = -mn
    for o in obs:
        for v in o.bound_box: w = o.matrix_world @ Vector(v); mn = Vector(map(min, mn, w)); mx = Vector(map(max, mx, w))
    print('PLANTA', modelo, [o.name for o in obs][:6], [round(v, 2) for v in mx - mn]); k = alto / (mx.z - mn.z); c = (mn + mx) / 2
    for o in obs:
        if not o.parent: o.parent = e
    e.scale = (k,) * 3; e.rotation_euler.z = giro; e.location = Vector((x, y, 0)) + Matrix.Rotation(giro, 3, 'Z') @ Vector((-c.x * k, -c.y * k, -mn.z * k)); return e

def cortina(y0, y1, x=.22, ondas=11):
    n = 220; nz = 10; me = bpy.data.meshes.new('cortina'); v = []; f = []
    for j in range(nz + 1):
        for i in range(n + 1):
            u = i / n; h = j / nz; a = .045 * (1.15 - .35 * h); v.append((x + a * math.sin(u * ondas * TAU + .5 * math.sin(u * 9)) + .015 * math.sin(u * 31 + h * 2), y0 + (y1 - y0) * u + .012 * math.sin(u * 40 + h * 3), .015 + h * (ZT - .06)))
    for j in range(nz):
        for i in range(n): a = j * (n + 1) + i; f.append((a, a + 1, a + n + 2, a + n + 1))
    me.from_pydata(v, [], f)
    for p in me.polygons: p.use_smooth = True
    return pon(bpy.data.objects.new('cortina', me), 'cortina')

def cuarto():
    caja('piso', (XD / 2, 2, -.05), (XD + .4, 14, .1), 'duela', 0); caja('techo', (XD / 2, 2, ZT + .1), (XD + .4, 14, .2), 'muro', 0)
    caja('derecha', (XD + .1, 2, ZT / 2), (.2, 14, ZT), 'muro', 0); caja('atras', (XD / 2, -5.0, ZT / 2), (XD + .4, .2, ZT), 'muro', 0)
    caja('fondo', (XD / 2, YF + .1, ZT / 2), (XD + .4, .2, ZT), 'muro', 0)
    # el disco: aplanado que flota sobre el muro; atrás lleva un aro de luz (de noche, eclipse)
    cil('disco', (DX, YF - .16, 1.86), (DX, YF - .09, 1.86), 1.18, 'muro', lados=160, bisel=.02)
    m = bpy.data.materials.new('halo'); m.use_nodes = True; q = m.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = hexa('#ffb978'); q.inputs['Emission Strength'].default_value = 0; MATS['halo'] = m
    cil('aro', (DX, YF - .07, 1.86), (DX, YF - .04, 1.86), 1.10, 'halo', lados=160, bisel=0)
    caja('banca', (8.75, YF - .5, .22), (2.3, .5, .44), 'muro', .03); caja('asiento', (8.75, YF - .5, .47), (2.34, .54, .05), 'roble', .008)
    for i in range(5): caja('toalla', (8.0, YF - .5, .515 + i * .036), (.34, .26, .034), 'algodon', .02, seg=4)
    me = bpy.data.meshes.new('pelota'); b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=48, v_segments=24, radius=.13); b.to_mesh(me); b.free()
    for q in me.polygons: q.use_smooth = True
    for x, m in ((8.9, 'r-fuerte'), (9.2, 'r-medio')): o = pon(bpy.data.objects.new('pelota', me.copy()), m); o.location = (x, YF - .5, .625)
    # ventanal: zoclo, dintel y montantes delgados
    caja('zoclo', (.0, 2, .05), (.16, 14, .10), 'muro', .004); caja('dintel', (.0, 2, ZT - .11), (.16, 14, .22), 'muro', .004)
    for i in range(10): caja('montante', (.0, -4.6 + i * 1.46, ZT / 2), (.09, .05, ZT), 'bronce', .003)
    caja('travesano', (.0, 2, 2.45), (.05, 14, .035), 'bronce', .003)
    tubo('riel', [(.22, -4.8, ZT - .03), (.22, YF, ZT - .03)], .012, 'laton')
    cortina(4.4, 8.5, ondas=17); cortina(-4.8, -2.4, ondas=10)
    # lámparas de papel
    for x, y, r in ((8.3, 5.2, .36), (9.1, 3.4, .26)):
        me = bpy.data.meshes.new('globo'); b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=64, v_segments=32, radius=r); b.to_mesh(me); b.free()
        for p in me.polygons: p.use_smooth = True
        o = pon(bpy.data.objects.new('globo', me), None); o.location = (x, y, 2.55); o.scale.z = .82; m = bpy.data.materials.new('papel'); m.use_nodes = True; q = m.node_tree.nodes['Principled BSDF']
        q.inputs['Base Color'].default_value = hexa('#f7ecd8'); q.inputs['Roughness'].default_value = .9; q.inputs['Emission Color'].default_value = hexa('#ffcf94'); q.inputs['Emission Strength'].default_value = 0; m.name = 'papel'; me.materials.append(m)
        cil('cable', (x, y, 2.55 + r * .8), (x, y, ZT), .003, 'hule', bisel=0)

def adornos():
    planta('potted_plant_01', 1.75, YF - .95, 2.0, .6)
    for v, x, y, a, g in (('a', -1.4, 6.4, 3.0, 1.1), ('b', -1.5, 2.6, 3.3, 2.0), ('c', -1.9, 4.6, 3.8, .4), ('d', -1.6, -1.0, 3.2, 1.0)): planta('pachira_aquatica_01', x, y, a, g, v)

# ── Luz ──────────────────────────────────────────────────────────────────────
def luces():
    l = bpy.data.lights.new('sol', 'SUN'); o = bpy.data.objects.new('sol', l); sc.collection.objects.link(o)
    w = bpy.data.worlds.new('cielo'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
    tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -.02; mr.inputs['From Max'].default_value = .42; mr.interpolation_type = 'SMOOTHSTEP'
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.name = 'mezcla'; nt.links.new(tc.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], mx.inputs['Factor']); nt.links.new(mx.outputs['Result'], bg.inputs[0])
    def lejos(n, perfil, x, k):
        me = bpy.data.meshes.new(n); v = [(x, a, b) for a, b in perfil]; v += [(x, perfil[-1][0], -60), (x, perfil[0][0], -60)]; me.from_pydata(v, [], [list(range(len(v)))])
        m = bpy.data.materials.new(n); m.use_nodes = True; q = m.node_tree; q.nodes.clear(); e = q.nodes.new('ShaderNodeEmission'); o = q.nodes.new('ShaderNodeOutputMaterial'); q.links.new(e.outputs[0], o.inputs[0]); MATS[n] = m; o = pon(bpy.data.objects.new(n, me), n); o.visible_diffuse = o.visible_shadow = False; m['k'] = k
    lejos('popo', [(-900, 4), (-520, 12), (-330, 30), (-200, 62), (-118, 100), (-62, 134), (-34, 149), (-20, 152), (-8, 148), (8, 151), (24, 145), (60, 118), (120, 78), (200, 52), (290, 44), (330, 52), (380, 74), (420, 92), (455, 104), (480, 97), (520, 99), (575, 116), (615, 121), (650, 110), (700, 88), (745, 84), (800, 62), (900, 38), (1200, 10)], -1500, .80)
    lejos('loma', [(-1200, 14), (-700, 22), (-300, 10), (0, 17), (260, 9), (600, 20), (1200, 12)], -900, .52)
    caja('jardin', (-460, 0, -.35), (918, 2600, .1), 'pasto', 0)
    m = MATS['pasto']; nt = m.node_tree; b = nt.nodes['Principled BSDF']; g = nt.nodes.new('ShaderNodeCameraData'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 4; mr.inputs['From Max'].default_value = 95; mr.interpolation_type = 'SMOOTHERSTEP'
    e = nt.nodes.new('ShaderNodeEmission'); e.name = 'bruma'; x = nt.nodes.new('ShaderNodeMixShader'); nt.links.new(g.outputs['View Distance'], mr.inputs[0]); nt.links.new(mr.outputs[0], x.inputs[0]); nt.links.new(b.outputs[0], x.inputs[1]); nt.links.new(e.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], nt.nodes['Material Output'].inputs[0])
    me = bpy.data.meshes.new('disco-sol'); b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=32, v_segments=16, radius=26); b.to_mesh(me); b.free(); m = bpy.data.materials.new('disco-sol'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0; me.materials.append(m); o = bpy.data.objects.new('disco-sol', me); sc.collection.objects.link(o); o.visible_diffuse = o.visible_glossy = o.visible_shadow = False
    a = bpy.data.lights.new('ventana', 'AREA'); a.shape = 'RECTANGLE'; a.size = 12; a.size_y = 3; q = bpy.data.objects.new('ventana', a); sc.collection.objects.link(q); q.location = (-.35, 2, 1.7); q.rotation_euler = (0, math.radians(-90), 0); q.visible_camera = False
    a = bpy.data.lights.new('rebote', 'AREA'); a.shape = 'RECTANGLE'; a.size = 8; a.size_y = 9; a.energy = 90; a.color = (1, .93, .84); q = bpy.data.objects.new('rebote', a); sc.collection.objects.link(q); q.location = (6, 2, ZT - .02); q.visible_camera = False; q.visible_glossy = False
def pon_luz(alto, giro, fuerza, color, cielo, fcielo, ventana, papel=0, ang=.9):
    """alto = grados sobre el horizonte; giro = hacia dónde corre la luz (0 = recto desde el ventanal)"""
    o = bpy.data.objects['sol']; o.rotation_euler = (0, 0, 0); d = Vector((math.cos(math.radians(giro)) * math.cos(math.radians(alto)), math.sin(math.radians(giro)) * math.cos(math.radians(alto)), -math.sin(math.radians(alto))))
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d.to_track_quat('-Z', 'Y'); o.data.energy = fuerza; o.data.color = color; o.data.angle = math.radians(ang)
    b = sc.world.node_tree.nodes['Background']; b.inputs[1].default_value = fcielo; mx = sc.world.node_tree.nodes['mezcla']; hor = tuple(.55 * c + .45 * k for c, k in zip(cielo, color)) if fuerza else cielo
    mx.inputs['A'].default_value = (*hor, 1); mx.inputs['B'].default_value = (*[c * .72 for c in cielo], 1)
    for n in ('popo', 'loma'): m = MATS[n]; e = m.node_tree.nodes['Emission']; e.inputs[0].default_value = (*[h * m['k'] * q for h, q in zip(hor, (.80, .86, 1))], 1); e.inputs[1].default_value = fcielo
    e = MATS['pasto'].node_tree.nodes['bruma']; e.inputs[0].default_value = (*[h * .60 * q for h, q in zip(hor, (.92, .98, .9))], 1); e.inputs[1].default_value = fcielo
    so = bpy.data.objects['disco-sol']; so.location = -d * 2400 + Vector((0, 0, 1.5)); q = bpy.data.materials['disco-sol'].node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = (*color, 1); q.inputs['Emission Strength'].default_value = min(9, 2 + fuerza * 2) if fuerza else 0
    MATS['halo'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = papel * 1.1
    v = bpy.data.objects['ventana']; v.data.energy = ventana; q = bpy.data.objects['rebote'].data; q.energy = ventana * .22 + papel * 9; q.color = (1, .93 - .016 * papel, .84 - .034 * papel); v.data.color = tuple(.35 * c + .65 * k for c, k in zip(cielo, (1, .93, .84)))
    for m in bpy.data.materials:
        if m.name.startswith('papel'): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = papel

def camara(pos, mira, mm, foco=None, f=4):
    c = sc.camera
    if not c: k = bpy.data.cameras.new('c'); c = bpy.data.objects.new('c', k); sc.collection.objects.link(c); sc.camera = c; c.rotation_mode = 'QUATERNION'
    c.location = pos; d = Vector(mira) - Vector(pos); c.rotation_quaternion = d.to_track_quat('-Z', 'Y'); c.data.lens = mm; c.data.dof.use_dof = f < 20; c.data.dof.focus_distance = foco or d.length; c.data.dof.aperture_fstop = f; c.data.clip_start = .02; c.data.clip_end = 4000

def motor(ancho, alto, muestras):
    sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, 'use', d.type == 'METAL') for d in pr.devices]
    c = sc.cycles; c.device = 'GPU'; c.samples = muestras; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.max_bounces = 7; c.diffuse_bounces = 4; c.glossy_bounces = 3; c.transmission_bounces = 3; c.transparent_max_bounces = 6; c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
    sc.render.resolution_x = ancho; sc.render.resolution_y = alto; sc.render.resolution_percentage = 100; sc.render.use_persistent_data = True
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = EXPO; sc.render.image_settings.file_format = 'PNG'

# ── Las dos películas ────────────────────────────────────────────────────────
def mez(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * k
def sua(k): return k * k * (3 - 2 * k)
EXPO = .85
HX, HY = 3.2, 0.0; DX = 5.55   # dónde está el reformer protagonista
# (carro, pos, mira, mm, foco a, f)
PARADAS = [
    (.00, (HX + 1.25, -4.3, .98), (HX + 1.25, 0, 1.00), 37, (HX + 1.2, -.3, .45), 4),
    (.86, (HX - .38, -.92, 1.02), (HX + .78, .10, .30), 40, (HX + .62, 0, .32), 3.2),
    (.12, (HX + 1.2, .0, 4.6 - 1.55), (HX + 1.2, .001, .3), 24, (HX + 1.2, 0, .4), 11),
    (.55, (HX - 2.2, -3.6, 2.3), (HX + 1.6, 3.4, .55), 26, (HX + 1.0, .4, .5), 8),
]
def resorte(t, R):
    for n, o in enumerate(OTROS): k = max(0, min(1, (t - 2 - .09 * n) / .62)); o.raiz.location.x = HX + 9.5 * (1 - (1 - (1 - k) ** 3)); [setattr(h, 'hide_render', t < 1.99) for h in [o.raiz, *o.raiz.children_recursive]]
    i = min(int(t), len(PARADAS) - 2); k = sua(t - i); a, b = PARADAS[i], PARADAS[i + 1]; R.corre(mez(a[0], b[0], k))
    p, m, fo = mez(a[1], b[1], k), mez(a[2], b[2], k), mez(a[4], b[4], k); camara(p, m, mez(a[3], b[3], k), (Vector(fo) - Vector(p)).length, mez(a[5], b[5], k))

# hora → (alto, giro, fuerza, color, cielo, fuerza cielo, ventana, papel)
HORAS = [
    (6.0, (3, 30, .5, (1, .52, .34), (.40, .45, .66), .34, 90, 6)), (7.5, (13, 24, 4.4, (1, .66, .42), (.88, .70, .60), .52, 170, 1.5)), (9.5, (27, 13, 6.5, (1, .85, .67), (.66, .80, .98), .62, 260, 0)),
    (12.5, (50, 0, 7, (1, .95, .86), (.58, .78, 1), .72, 340, 0)), (16.0, (33, -14, 6.5, (1, .84, .62), (.68, .80, .95), .62, 260, 0)), (18.0, (12, -26, 5.0, (1, .55, .27), (.98, .58, .36), .50, 150, 2)),
    (19.2, (2, -34, .7, (1, .32, .16), (.62, .34, .42), .32, 80, 7)), (20.5, (-6, -40, 0, (1, .3, .2), (.08, .11, .24), .30, 22, 13)),
]
def luz(h):
    for (a, A), (b, B) in zip(HORAS, HORAS[1:]):
        if h <= b: k = max(0, (h - a) / (b - a)); return pon_luz(*[mez(x, y, k) for x, y in zip(A, B)])

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; cual, sal, W, S, qs = a[0], a[1], int(a[2]), int(a[3]), a[4]; os.makedirs(sal, exist_ok=True)
    t0 = time.time(); limpia(); materiales(); cuarto(); adornos(); luces(); motor(W, round(W * 9 / 16), S)
    R = Reformer('A', HX, HY); otros = [Reformer(f'B{i}', HX, HY + 1.5 * (i + 1), False) for i in range(4)]
    for o in otros: o.corre(0)
    OTROS = otros
    if ':' in qs: n, paso = map(int, qs.split(':')); ts = [(j, j / (n - 1)) for j in range(0, n, paso) if not os.path.exists(f'{sal}/{j:04d}.png')]   # de grueso a fino: N:8, N:4, N:1
    else: ts = [(None, float(x)) for x in qs.split(',')]
    print('ARMADO', round(time.time() - t0, 1), 's')
    if cual == 'luz': camara((HX + 4.7, -3.3, 1.36), (HX - .5, 3.6, 1.12), 21, 5.2, 8); R.corre(0)
    else: pon_luz(25, 34, 8.5, (1, .80, .58), (.80, .88, 1), .8, 560, .4)
    for j, u in ts:
        t1 = time.time()
        if cual == 'luz': luz(6 + 14.5 * u if j is not None else u)
        else: resorte(u * (len(PARADAS) - 1) if j is not None else u, R)
        sc.render.filepath = f'{sal}/{j:04d}.png' if j is not None else f'{sal}/p{u:g}.png'; bpy.ops.render.render(write_still=True); print('CUADRO', j, round(u, 3), round(time.time() - t1, 1), 's', flush=True)
