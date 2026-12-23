# ─────────────────────────────────────────────────────────────────────────────
# PIEZAS del pabellón en Blender: materiales, muebles, utilería y luces.
# Todo se pide en coordenadas DEL SITIO (x derecha, y arriba, z hacia el
# visitante, metros) y aquí se pasa a las de Blender.
# ─────────────────────────────────────────────────────────────────────────────
import bpy, bmesh, math, os
from mathutils import Vector, Matrix
import personas as P

UTIL = os.environ.get('ARDA_UTIL', '')    # modelos de Poly Haven (CC0)
TEX = os.environ.get('ARDA_TEX', '')      # pinturas, corazones, tapete… sacados del sitio
MATS = {}
COSAS = []        # lo que se hornea en el atlas de la sala
CUERDAS = []      # series de focos (el sitio dibuja los focos y el cable)
FLAMAS = []       # velas y farolitos que titilan
COPAS = []        # copas de vidrio
CARTELES = {}     # lo que se retrata con transparencia: gente, plantas, candelabros, copas
TABLAS = []       # las tablillas de la puerta: se hornean aparte porque en el sitio se mueven
MIO = {}          # TU bastidor (Arte y Neón): dónde quedó, para que el sitio le ponga el lienzo que se pinta


def S(x, y, z):
    return Vector((x, -z, y))


def limpia():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    MATS.clear(); P._mats.clear()
    for l in (COSAS, CUERDAS, FLAMAS, COPAS, CARTELES, TABLAS, MIO):
        l.clear()


# ── materiales ──
def mat(n, color=(.5, .5, .5), rug=.6, metal=0.0, brillo=None, ruido=0.0, escala=3.0, veta=None, relieve=0.0, tex=None, tinte=None, rep=None):
    if n in MATS:
        return MATS[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    col = None
    if tex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, tex), check_existing=True); col = t.outputs['Color']
        uv = nt.nodes.new('ShaderNodeUVMap'); uv.uv_map = 'UVMap'; mp = nt.nodes.new('ShaderNodeMapping')
        if rep:
            mp.inputs['Scale'].default_value = (rep[0], rep[1], 1)
        nt.links.new(uv.outputs[0], mp.inputs[0]); nt.links.new(mp.outputs[0], t.inputs[0])
        if tinte:
            x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; nt.links.new(col, x.inputs[6]); x.inputs[7].default_value = (*tinte, 1); col = x.outputs[2]
        nt.links.new(col, b.inputs['Base Color'])
    if ruido or relieve:
        g = nt.nodes.new('ShaderNodeNewGeometry'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = veta or (1, 1, 1); nt.links.new(g.outputs['Position'], mp.inputs[0])
        nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = escala; nz.inputs['Detail'].default_value = 7; nz.inputs['Roughness'].default_value = .62; nt.links.new(mp.outputs[0], nz.inputs[0])
        if ruido:
            r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = 1 - ruido; r.inputs[4].default_value = 1 + ruido; nt.links.new(nz.outputs[0], r.inputs[0])
            x = nt.nodes.new('ShaderNodeVectorMath'); x.operation = 'SCALE'; nt.links.new(r.outputs[0], x.inputs['Scale'])
            if col is not None:
                nt.links.new(col, x.inputs[0])
            else:
                x.inputs[0].default_value = color
            nt.links.new(x.outputs[0], b.inputs['Base Color'])
        if relieve:
            bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = min(1, relieve); bp.inputs['Distance'].default_value = .02; nt.links.new(nz.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    if brillo:
        b.inputs['Emission Color'].default_value = (*brillo[0], 1); b.inputs['Emission Strength'].default_value = brillo[1]
        if tex and brillo[0] is None:
            nt.links.new(col, b.inputs['Emission Color'])
    MATS[n] = m
    return m


def mat_tex_brillo(n, tex, k, rug=.8, base=.6):
    """textura que además se prende (cuadros de neón)"""
    if n in MATS:
        return MATS[n]
    m = mat(n, tex=tex, rug=rug); nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = [x for x in nt.nodes if x.type == 'TEX_IMAGE'][0]
    nt.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = k
    return m


MADERA = lambda: mat('madera', (.24, .125, .06), .5, ruido=.35, escala=5, veta=(9, 9, 1.2), relieve=.15)
NOGAL = lambda: mat('nogal', (.085, .042, .024), .38, ruido=.4, escala=4, veta=(1.2, 12, 12), relieve=.1)
LATON = lambda: mat('laton', (.86, .55, .22), .34, .82)
HIERRO = lambda: mat('hierro', (.025, .022, .02), .5, .6)
BARRO = lambda: mat('barro', (.3, .1, .045), .5, ruido=.3, escala=14, relieve=.12)
CONCRETO = lambda: mat('concreto', (.15, .115, .095), .85, ruido=.25, escala=2.2, relieve=.35)
CERAMICA = lambda: mat('ceramica', (.62, .59, .53), .22)
LINO = lambda: mat('lino', (.5, .43, .34), .95, ruido=.12, escala=60, relieve=.3)
CERA = lambda: mat('cera', (.8, .62, .4), .5, brillo=((1, .42, .12), .55))
FLAMA = lambda: mat('flama', (1, .6, .2), 1, brillo=((1, .52, .16), 26))
ACERO = lambda: mat('acero', (.5, .52, .55), .3, 1.0, ruido=.12, escala=20, veta=(1, 14, 14))


def _obj(n, me, m, hornea=True, peso=1.0, liso=False):
    o = bpy.data.objects.new(n, me); bpy.context.scene.collection.objects.link(o)
    if m is not None:
        for x in (m if isinstance(m, (list, tuple)) else [m]):
            me.materials.append(x)
    if liso:
        for p in me.polygons:
            p.use_smooth = True
    o['peso'] = peso
    if hornea:
        COSAS.append(o)
    return o


def pose(o, x, y, z, ry=0, rx=0, rz=0, padre=None):
    M = Matrix.Translation(S(x, y, z)) @ Matrix.Rotation(ry, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(-rz, 4, 'Y')
    o.matrix_world = (padre @ M) if padre is not None else M
    return o


def marco(x, y, z, ry=0):
    """sistema de una pieza (para armarla en su propio origen)"""
    return Matrix.Translation(S(x, y, z)) @ Matrix.Rotation(ry, 4, 'Z')


def caja(n, x, y, z, w, h, d, m, b=.006, ry=0, rx=0, rz=0, padre=None, peso=1.0, hornea=True, uv=False):
    me = bpy.data.meshes.new(n); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * w, v.co.y * d, v.co.z * h))
    if uv:  # la cara que ve al visitante lleva la textura completa
        l = bm.loops.layers.uv.new('UVMap')
        for f in bm.faces:
            for lp in f.loops:
                c = lp.vert.co; lp[l].uv = (c.x / w + .5, c.z / h + .5) if abs(f.normal.y) > .5 else (.02, .02)
    elif b:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(b, .45 * min(w, h, d)), segments=2, profile=.5, affect='EDGES')
    bm.to_mesh(me); bm.free()
    return pose(_obj(n, me, m, hornea, peso), x, y, z, ry, rx, rz, padre)


def plano(n, x, y, z, w, d, m, ry=0, sub=0, padre=None, peso=1.0, hornea=True):
    """plano acostado; el UV va de izquierda a derecha y de atrás hacia adelante"""
    me = bpy.data.meshes.new(n); bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=max(1, sub), y_segments=max(1, int(sub * d / w)) if sub else 1, size=.5)
    l = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        for lp in f.loops:
            lp[l].uv = (lp.vert.co.x + .5, lp.vert.co.y + .5)
    for v in bm.verts:
        v.co = Vector((v.co.x * w, v.co.y * d, 0))
    bm.to_mesh(me); bm.free()
    return pose(_obj(n, me, m, hornea, peso), x, y, z, ry, padre=padre)


def cil(n, a, b, r0, r1, m, k=14, padre=None, hornea=True, peso=1.0):
    A = S(*a); B = S(*b)
    if padre is not None:
        A = padre @ A; B = padre @ B
    d = B - A; o = P.torno(n, [(0, 0), (r0, 0), (r1, d.length), (0, d.length)], m, k)
    o.matrix_world = Matrix.Translation(A) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); o['peso'] = peso
    for p in o.data.polygons:
        p.use_smooth = abs(p.normal.z) < .9
    if hornea:
        COSAS.append(o)
    return o


def torno(n, x, y, z, perfil, m, k=32, padre=None, hornea=True, peso=1.0, esc=1.0):
    o = P.torno(n, perfil, m, k); o['peso'] = peso; pose(o, x, y, z, padre=padre)
    if esc != 1.0:
        o.matrix_world = o.matrix_world @ Matrix.Scale(esc, 4)
    if hornea:
        COSAS.append(o)
    return o


def curva2d(n, contornos, fondo, m, bisel=.0, res=48, hornea=True, peso=1.0):
    """figura plana con huecos (x, y) extruida `fondo` hacia los dos lados"""
    cu = bpy.data.curves.new(n, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = fondo; cu.bevel_depth = bisel; cu.bevel_resolution = 2
    for pts in contornos:
        s = cu.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for q, (a, b) in zip(s.points, pts):
            q.co = (a, b, 0, 1)
    t = bpy.data.objects.new(n + '_c', cu); bpy.context.scene.collection.objects.link(t); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t)
    me.transform(Matrix.Rotation(math.pi / 2, 4, 'X')); me.materials.clear()
    return _obj(n, me, m, hornea, peso)


# ── luces ──
CALIDA = (1, .56, .25); AMBAR = (1, .42, .13); CREMA = (1, .72, .45)


def punto(x, y, z, color, w, r=.04, padre=None):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = w; l.color = color; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); bpy.context.scene.collection.objects.link(o)
    o.location = (padre @ S(x, y, z)) if padre is not None else S(x, y, z); return o


def spot(a, b, color, w, ang=50, pen=.6, r=.05, padre=None):
    l = bpy.data.lights.new('s', 'SPOT'); l.energy = w; l.color = color; l.spot_size = math.radians(ang); l.spot_blend = pen; l.shadow_soft_size = r
    o = bpy.data.objects.new('s', l); bpy.context.scene.collection.objects.link(o); A = S(*a); B = S(*b)
    if padre is not None:
        A = padre @ A; B = padre @ B
    o.location = A; o.rotation_euler = (B - A).to_track_quat('-Z', 'Y').to_euler(); return o


def area(a, b, color, w, lx, ly=None, abre=180):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = w; l.color = color; l.shape = 'RECTANGLE'; l.size = lx; l.size_y = ly or lx; l.spread = math.radians(abre)
    o = bpy.data.objects.new('a', l); bpy.context.scene.collection.objects.link(o); A = S(*a); o.location = A; o.rotation_euler = (S(*b) - A).to_track_quat('-Z', 'Y').to_euler(); return o


def cielo(tope, medio, horizonte, k=1.0, resplandor=.35):
    """el mismo degradado del domo del sitio (mundoPuebla.js), como luz de ambiente"""
    w = bpy.data.worlds.new('cielo'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; bg.inputs[1].default_value = k
    g = nt.nodes.new('ShaderNodeTexCoord'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Generated'], s.inputs[0])
    r = nt.nodes.new('ShaderNodeValToRGB'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.2; mr.inputs[2].default_value = 1; nt.links.new(s.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], r.inputs[0])
    e = r.color_ramp.elements; pos = lambda h: (h + .2) / 1.2
    e[0].position = 0; e[0].color = (*[c * .12 for c in horizonte], 1); e[1].position = 1; e[1].color = (*tope, 1)
    for h, c in ((-.03, [x * .2 for x in horizonte]), (.0, [x * (1 + resplandor) for x in horizonte]), (.16, medio), (.7, tope)):
        q = e.new(pos(h)); q.color = (*c, 1)
    nt.links.new(r.outputs[0], bg.inputs[0]); return w


def hexlin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]


# ── modelos de Poly Haven (CC0) ──
def modelo(ident, x, y, z, ry=0, esc=1.0, hornea=True, peso=1.0, dieta=None, tinte=None, cartel=None):
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(UTIL, ident, ident + '.gltf'))
    nuevos = [o for o in bpy.data.objects if o not in antes]; r = []
    bpy.context.view_layer.update(); M = marco(x, y, z, ry) @ Matrix.Scale(esc, 4)
    for o in [o for o in nuevos if o.type == 'MESH']:
        w = o.matrix_world.copy(); o.parent = None; o.matrix_world = M @ w; o['peso'] = peso
        if dieta and len(o.data.polygons) > dieta:
            d = o.modifiers.new('dieta', 'DECIMATE'); d.ratio = dieta / len(o.data.polygons)
        if tinte:
            for mt in o.data.materials:
                b = mt.node_tree.nodes.get('Principled BSDF'); l = b.inputs['Base Color'].links
                if l:
                    s = l[0].from_socket; q = mt.node_tree.nodes.new('ShaderNodeMix'); q.data_type = 'RGBA'; q.blend_type = 'MULTIPLY'; q.inputs[0].default_value = 1; mt.node_tree.links.new(s, q.inputs[6]); q.inputs[7].default_value = (*tinte, 1); mt.node_tree.links.new(q.outputs[2], b.inputs['Base Color'])
        r.append(o)
        if hornea and not cartel:
            COSAS.append(o)
    for o in nuevos:
        if o.type != 'MESH':
            bpy.data.objects.remove(o)
    if cartel:
        CARTELES[cartel] = dict(objs=r, x=x, z=z, vivo=0)
    return r



VELEROS = {}


def candelabro(brazos, x, y, z, ry, ident, esc=.8, luz=1.0):
    """candelabro de latón de 7, 3 o 1 vela (Poly Haven), cada uno su propio cartel. El modelo trae las flamas en
    tarjetas que salen con fondo negro: se quitan y en cada pabilo va una flama viva que gira con el cartel"""
    if not VELEROS:
        antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(UTIL, 'brass_candleholders', 'brass_candleholders.gltf'))
        for o in [o for o in bpy.data.objects if o not in antes]:
            if o.type == 'MESH':
                k = next(i for i, m in enumerate(o.data.materials) if 'flame' in m.name); b = bmesh.new(); b.from_mesh(o.data); fs = [f for f in b.faces if f.material_index == k]; puntas = []
                for f in fs:
                    c = f.calc_center_median(); p = next((p for p in puntas if (p[0].xy / p[1] - c.xy).length < .02), None)
                    if p is None:
                        p = [Vector((0, 0, 9)), 0]; puntas.append(p)
                    p[0].x += c.x; p[0].y += c.y; p[0].z = min(p[0].z, min(v.co.z for v in f.verts)); p[1] += 1
                bmesh.ops.delete(b, geom=fs, context='FACES'); b.to_mesh(o.data); b.free(); o.data.use_fake_user = True
                VELEROS[{'01': 1, '02': 3, '03': 7}[o.name.split('_')[2][:2]]] = (o.data, [Vector((p[0].x / p[1], p[0].y / p[1], p[0].z)) for p in puntas])
            bpy.data.objects.remove(o)
    me, puntas = VELEROS[brazos]; o = bpy.data.objects.new(ident, me); bpy.context.scene.collection.objects.link(o); M = marco(x, y, z, ry) @ Matrix.Scale(esc, 4); o.matrix_world = M
    CARTELES[ident] = dict(objs=[o], x=x, z=z, vivo=0); w = [M @ p for p in puntas]
    for p in w:
        FLAMAS.append((p.x, p.z + .015, -p.y, .055, 0, ident, .6))
    c = sum(w, Vector()) / len(w); punto(c.x, c.z + .05, -c.y, AMBAR, luz * (.7 + .28 * brazos), .05); return o


# ── muebles y utilería ──
def caballete(x, z, ry, tex, neon=0.0, lampara=True, ancho=.68, alto=.86, w=26):
    M = marco(x, 0, z, ry); md = MADERA(); yc = 1.27
    for s in (-1, 1):
        cil('pata', (s * .33, 0, .1), (s * .055, 1.93, -.03), .019, .015, md, 8, M)
    cil('pata', (0, 0, -.62), (0, 1.78, -.04), .017, .014, md, 8, M)
    caja('travesano', 0, .5, .065, .44, .03, .022, md, .004, padre=M)
    caja('repisa', 0, yc - alto / 2 - .02, .1, ancho + .06, .028, .085, md, .005, padre=M)
    caja('mastil', 0, 1.3, .015, .045, 1.25, .03, md, .004, padre=M)
    rx = -.09
    caja('bastidor', 0, yc, .072, ancho, alto, .032, mat('canto', (.42, .36, .28), .9), .003, rx=rx, padre=M)
    m = mat('lienzo_mio', (.58, .5, .4), .9) if tex is None else mat_tex_brillo(f'cuadro_{tex}', tex, neon) if neon else mat(f'cuadro_{tex}', tex=tex, rug=.55)
    if tex is None:
        MIO.update(x=round(x, 4), z=round(z, 4), ry=round(ry, 5), y=yc, rx=rx, dz=.0905, w=ancho, h=alto)
    caja('tela', 0, yc + .001, .0905, ancho - .006, alto - .006, .002, m, 0, rx=rx, padre=M, uv=True, peso=2.4)
    if lampara:
        lt = LATON(); a = (0, 1.76, .02); b = (0, 1.98, .16); c = (0, 1.93, .36)
        cil('brazo', a, b, .006, .006, lt, 8, M); cil('brazo', b, c, .006, .006, lt, 8, M)
        cil('pantalla', (0, 1.94, .34), (0, 1.85, .39), .018, .052, lt, 18, M)
        spot((0, 1.85, .392), (0, yc - .12, .09), CREMA, w, 118, .9, .03, M)
    return M


def banco(x, z, h=.62, ry=0):
    M = marco(x, 0, z, ry); md = NOGAL(); torno('asiento', 0, 0, 0, [(0, h - .035), (.165, h - .035), (.172, h - .018), (.165, h), (0, h)], md, 32, M)
    for a in (45, 135, 225, 315):
        r = math.radians(a); cil('pata', (math.cos(r) * .11, h - .03, math.sin(r) * .11), (math.cos(r) * .19, 0, math.sin(r) * .19), .015, .012, md, 8, M)
    torno('aro', 0, 0, 0, [(.155, .2), (.163, .205), (.163, .213), (.155, .218), (.15, .21), (.155, .2)], LATON(), 24, M)


def farolito(x, z, k=1.0, w=2.6, esc=1.0):
    h = .36 * esc; a = .22 * esc
    n = 'papel'
    if n not in MATS:
        m = mat(n, (.8, .55, .32), .9); nt = m.node_tree; b = nt.nodes['Principled BSDF']; g = nt.nodes.new('ShaderNodeNewGeometry'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Position'], s.inputs[0])
        r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .0; e[0].color = (1, .36, .08, 1); e[1].position = .4; e[1].color = (.5, .13, .025, 1); q = e.new(.13); q.color = (1, .5, .17, 1); nt.links.new(s.outputs[2], r.inputs[0])
        nt.links.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.15
    caja('papel', x, h / 2 + .012, z, a, h, a, MATS['papel'], .012)
    hi = HIERRO()
    for sx in (-1, 1):
        for sz in (-1, 1):
            caja('poste', x + sx * a * .5, h / 2 + .012, z + sz * a * .5, .014, h + .02, .014, hi, .003)
    caja('tapa', x, h + .024, z, a + .04, .02, a + .04, hi, .005); caja('base', x, .008, z, a + .03, .016, a + .03, hi, .004)
    punto(x, h * .55, z, AMBAR, w * k, a * .62); FLAMAS.append((x, h * .5, z, .5 * esc, 1))


def vela(x, y, z, alto=.12, r=.018, w=.55, base=True):
    if base:
        torno('palmatoria', x, y, z, [(0, 0), (.05, 0), (.052, .006), (.018, .012), (.014, .03), (.026, .036), (.026, .042), (0, .042)], LATON(), 20); y += .04
    torno('vela', x, y, z, [(0, 0), (r, 0), (r, alto - .004), (r * .8, alto), (0, alto - .006)], CERA(), 14)
    punto(x, y + alto + .035, z, AMBAR, w, .012); FLAMAS.append((x, y + alto + .03, z, .075, 0))


def copa_en(x, y, z, vino=1, esc=1.0):
    COPAS.append((round(x, 3), round(y, 3), round(z, 3), esc, vino))


def plato(x, y, z, r=.135):
    torno('plato', x, y, z, [(0, .004), (r * .55, .003), (r * .62, .006), (r * .95, .017), (r, .02), (r * .97, .022), (r * .62, .011), (0, .009)], CERAMICA(), 36)


def cuerda(a, b, n=16, comba=.45, w=.55, k=1.0):
    """serie de focos: aquí solo alumbra; el foco y el cable los dibuja el sitio"""
    CUERDAS.append([[round(c, 3) for c in a], [round(c, 3) for c in b], n, comba, k])
    h = HIERRO(); q = [S(*(a[j] + (b[j] - a[j]) * t - (math.sin(t * math.pi) * comba if j == 1 else 0) for j in range(3))) for t in [i / 24 for i in range(25)]]
    vs = []; fs = []
    for v in q:
        for r in range(4):
            f = math.pi / 2 * r + .785; d = (q[-1] - q[0]); n2 = Vector((-d.y, d.x, 0)).normalized(); vs.append(v + n2 * math.cos(f) * .007 + Vector((0, 0, math.sin(f) * .007)))
    for i in range(24):
        for r in range(4):
            fs.append((i * 4 + r, i * 4 + (r + 1) % 4, i * 4 + 4 + (r + 1) % 4, i * 4 + 4 + r))
    me = bpy.data.meshes.new('cable'); me.from_pydata(vs, [], fs); bmc = bmesh.new(); bmc.from_mesh(me); bmesh.ops.recalc_face_normals(bmc, faces=bmc.faces[:]); bmc.to_mesh(me); bmc.free(); _obj('cable', me, h, True, .03)
    for i in range(n):
        t = (i + .5) / n; x, y, z = (a[j] + (b[j] - a[j]) * t for j in range(3)); punto(x, y - math.sin(t * math.pi) * comba - .06, z, CALIDA, w, .03)


def focos_de_prueba():
    """solo para la vista previa: los focos y cables que en la página dibuja el sitio"""
    m = mat('foco_prueba', (1, .6, .3), 1, brillo=((1, .55, .24), 16))
    for a, b, n, c, k in CUERDAS:
        for i in range(n):
            t = (i + .5) / n; x, y, z = (a[j] + (b[j] - a[j]) * t for j in range(3)); me = bpy.data.meshes.new('foco'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.026); bm.to_mesh(me); bm.free(); o = _obj('foco', me, m, False); o.location = S(x, y - math.sin(t * math.pi) * c - .06, z)
            o.visible_diffuse = False; o.visible_shadow = False; o.visible_glossy = False


def poste(x, z, alto=3.2):
    cil('poste', (x, 0, z), (x, alto, z), .038, .032, NOGAL(), 12, peso=.3); caja('pie', x, .03, z, .2, .06, .2, HIERRO(), .01)


def pretil(ancho=22, w=90, tira=True):
    """el muro bajo de la azotea con pasamanos y su tira de luz"""
    n = 6; a = ancho / n     # en tramos: una pieza de 22 m obligaba a encoger toda la textura
    for i in range(n):
        x = (i + .5) * a - ancho / 2; caja('pretil', x, .52, -11.05, a - .004, 1.04, .3, CONCRETO(), .004, peso=.5); caja('pasamanos', x, 1.075, -11.02, a - .002, .06, .4, NOGAL(), .006, peso=.55)
    if tira:
        area((0, 1.035, -10.8), (0, .2, -10.93), AMBAR, w, ancho - 1.5, .03, 160)


def manta(n, x, z, w, d, ry=0, semilla=1, color=(.36, .31, .25)):
    """lona de pintor, arrugada y manchada"""
    import random
    r = random.Random(semilla); m = mat('lona', color, .98, ruido=.25, escala=7, relieve=.5)
    o = plano(n, x, .012, z, w, d, m, ry, 22); nz = [(r.uniform(2, 6), r.uniform(2, 6), r.uniform(0, 6), r.uniform(.002, .006)) for _ in range(6)]
    for v in o.data.vertices:
        a, b = v.co.x, v.co.y; e = sum(k * math.sin(p * a + q * b + f) for p, q, f, k in nz); v.co.z = max(.006, .012 + e)
        orilla = min(w / 2 - abs(a), d / 2 - abs(b)); v.co.x += .012 * math.sin(b * 5 + semilla) * (orilla < .1); v.co.y += .012 * math.sin(a * 4 + semilla) * (orilla < .1)
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def frasco_pinceles(x, y, z, esc=1.0, semilla=0):
    import random
    r = random.Random(semilla); torno('frasco', x, y, z, [(0, 0), (.036, 0), (.038, .01), (.038, .1), (.035, .1), (.035, .012), (0, .012)], mat('frasco', (.16, .22, .24), .1), 20, esc=esc)
    cols = [(.6, .08, .05), (.75, .5, .06), (.06, .16, .45), (.7, .68, .6), (.08, .3, .18), (.4, .1, .28)]
    for i in range(7):
        a = r.uniform(0, 6.28); q = r.uniform(.03, .06); h = r.uniform(.2, .28); b = (x + math.cos(a) * q, y + h * esc, z + math.sin(a) * q); c = (x + math.cos(a) * .015, y + .02, z + math.sin(a) * .015)
        cil('mango', c, b, .0035, .0045, MADERA(), 6); d = tuple(b[j] + (b[j] - c[j]) * .14 for j in range(3)); cil('cerda', b, d, .006, .001, mat(f'pint{i % 6}', cols[i % 6], .5), 7)


def tubo_oleo(x, y, z, ry, c):
    M = marco(x, y, z, ry); caja('tubo', 0, .011, 0, .03, .018, .1, mat('estano', (.6, .6, .62), .35, .8), .006, padre=M); caja('banda', 0, .0115, .005, .031, .019, .04, mat(f'pint{c}', (.6, .08, .05), .5), .006, padre=M)
