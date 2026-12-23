# ─────────────────────────────────────────────────────────────────────────────
# PERSONAS del pabellón (22-dic-2026): gente en 3D de verdad para las salas.
# Se arma con MPFB (generador de personas para Blender; todo lo que sale es CC0)
# y se posa diciendo HACIA DÓNDE apunta cada brazo y cada pierna.
# Convención: la persona mira hacia -Y, arriba es Z, su izquierda es +X.
# Lo usan hornear.py (sombras) y retratar.py (las fotos con transparencia).
# ─────────────────────────────────────────────────────────────────────────────
import bpy, math, os, random
from mathutils import Matrix, Vector

import importlib
_raiz = None
for _k in ('bl_ext.user_default.mpfb', 'bl_ext.blender_org.mpfb'):
    try:
        _raiz = importlib.import_module(_k); break
    except Exception:
        pass
HumanService = importlib.import_module(_raiz.__name__ + '.services.humanservice').HumanService
TargetService = importlib.import_module(_raiz.__name__ + '.services.targetservice').TargetService
LocationService = importlib.import_module(_raiz.__name__ + '.services.locationservice').LocationService

DATOS = LocationService.get_user_data()


def busca(carpeta, nombre, ext='.mhclo'):
    base = os.path.join(DATOS, carpeta, nombre)
    for f in sorted(os.listdir(base)):
        if f.endswith(ext):
            return os.path.join(base, f)
    raise IOError(f'no hay {ext} en {base}')


# ── pose ──
def V(*a):
    return Vector(a).normalized()


def _refresca():
    bpy.context.view_layer.update()


def apunta(rig, hueso, direccion, giro=0):
    """Gira el hueso (con todo lo que cuelga) hasta que apunte a `direccion`."""
    pb = rig.pose.bones[hueso]
    d0 = (pb.tail - pb.head).normalized()
    q = d0.rotation_difference(Vector(direccion).normalized())
    R = q.to_matrix().to_4x4()
    if giro:
        R = Matrix.Rotation(math.radians(giro), 4, Vector(direccion).normalized()) @ R
    T = Matrix.Translation(pb.head)
    pb.matrix = T @ R @ T.inverted() @ pb.matrix
    _refresca()


def gira(rig, hueso, eje, grados):
    pb = rig.pose.bones[hueso]
    T = Matrix.Translation(pb.head)
    pb.matrix = T @ Matrix.Rotation(math.radians(grados), 4, Vector(eje)) @ T.inverted() @ pb.matrix
    _refresca()


def dedos(rig, lado, cierre=35, pulgar=20):
    """Cierra la mano: cada dedo dobla sobre su propio eje."""
    for d in ('index', 'middle', 'ring', 'pinky'):
        for k in (1, 2, 3):
            n = f'{d}_0{k}_{lado}'
            if n not in rig.pose.bones:
                continue
            pb = rig.pose.bones[n]
            mano = rig.pose.bones[f'hand_{lado}']
            largo = (pb.tail - pb.head).normalized()
            # eje de doblez: atraviesa la palma (de índice a meñique)
            a = rig.pose.bones[f'index_01_{lado}'].head; b = rig.pose.bones[f'pinky_01_{lado}'].head
            eje = (b - a).normalized()
            s = 1 if lado == 'l' else -1
            T = Matrix.Translation(pb.head)
            pb.matrix = T @ Matrix.Rotation(math.radians(cierre * s * (0.7 + 0.25 * k)), 4, eje) @ T.inverted() @ pb.matrix
            _refresca()


# ── vestir ──
def tinta(obj, color, rugosidad=0.85, mezcla=1.0):
    """Repinta una prenda conservando su relieve: textura en gris × color."""
    for m in obj.data.materials:
        if not m or not m.use_nodes:
            continue
        nt = m.node_tree
        for n in nt.nodes:
            if n.type == 'BSDF_PRINCIPLED':
                ent = n.inputs['Base Color']
                n.inputs['Roughness'].default_value = rugosidad
                if ent.is_linked:
                    origen = ent.links[0].from_socket
                    bn = nt.nodes.new('ShaderNodeHueSaturation'); bn.inputs['Saturation'].default_value = 1 - mezcla
                    nt.links.new(origen, bn.inputs['Color'])
                    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0
                    nt.links.new(bn.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*color, 1)
                    nt.links.new(mx.outputs[2], ent)
                else:
                    ent.default_value = (*color, 1)


def persona(nombre, genero=0.0, edad=0.5, musculo=0.5, peso=0.45, alto=0.5, piel='young_caucasian_female',
            pelo=None, ropa=(), zapatos='shoes03', raza=None, colores=None, busto=0.5):
    macro = TargetService.get_default_macro_info_dict()
    macro['gender'] = genero; macro['age'] = edad; macro['muscle'] = musculo; macro['weight'] = peso
    macro['height'] = alto; macro['proportions'] = 0.65; macro['cupsize'] = busto; macro['firmness'] = 0.6
    if raza:
        macro['race'] = raza
    base = HumanService.create_human(macro_detail_dict=macro)
    base.name = nombre
    rig = HumanService.add_builtin_rig(base, 'game_engine')
    HumanService.set_character_skin(busca('skins', piel, '.mhmat'), base, skin_type='MAKESKIN')
    piezas = {}
    for r in ropa:
        o = HumanService.add_mhclo_asset(busca('clothes', r), base, asset_type='Clothes', subdiv_levels=0)
        piezas[r] = o
    if zapatos:
        piezas[zapatos] = HumanService.add_mhclo_asset(busca('clothes', zapatos), base, asset_type='Clothes', subdiv_levels=0)
    if pelo:
        piezas[pelo] = HumanService.add_mhclo_asset(busca('hair', pelo), base, asset_type='Hair', subdiv_levels=0)
    for k, c in (colores or {}).items():
        if k in piezas:
            tinta(piezas[k], c)
    return rig, base, piezas


def aplica_pose(rig, pose):
    """pose: lista de (hueso, dirección[, giro]) en orden de padre a hijo."""
    for paso in pose:
        if paso[0] == 'gira':
            gira(rig, *paso[1:])
        elif paso[0] == 'dedos':
            dedos(rig, *paso[1:])
        elif paso[0] == 'baja':
            pb = rig.pose.bones['pelvis' if 'pelvis' in rig.pose.bones else 'Root']
            pb.matrix = Matrix.Translation(Vector(paso[1])) @ pb.matrix; _refresca()
        else:
            apunta(rig, *paso)


# ── lo que traen en la mano y dónde se sientan ──
_mats = {}


def material(nombre, color, rugosidad=.6, metal=0.0, brillo=None):
    if nombre in _mats:
        try:
            _mats[nombre].name; return _mats[nombre]
        except ReferenceError:
            pass
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rugosidad; b.inputs['Metallic'].default_value = metal
    if brillo:
        b.inputs['Emission Color'].default_value = (*brillo[0], 1); b.inputs['Emission Strength'].default_value = brillo[1]
    _mats[nombre] = m
    return m


def vidrio(nombre='vidrio'):
    """vidrio delgado: casi transparente de frente y con brillo en las orillas"""
    if nombre in _mats:
        return _mats[nombre]
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); mix = nt.nodes.new('ShaderNodeMixShader'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); gl = nt.nodes.new('ShaderNodeBsdfAnisotropic') if False else nt.nodes.new('ShaderNodeBsdfGlossy')
    gl.inputs['Roughness'].default_value = .04; fr = nt.nodes.new('ShaderNodeLayerWeight'); fr.inputs['Blend'].default_value = .28
    tr.inputs[0].default_value = (.93, .95, .97, 1)
    nt.links.new(fr.outputs['Facing'], mix.inputs[0]); nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(gl.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs[0])
    _mats[nombre] = m
    return m


def torno(nombre, perfil, mat, n=40, capas=True):
    """sólido de revolución: perfil = [(radio, altura)…]"""
    vs = []; fs = []
    for r, h in perfil:
        for k in range(n):
            a = 2 * math.pi * k / n; vs.append((r * math.cos(a), r * math.sin(a), h))
    for i in range(len(perfil) - 1):
        for k in range(n):
            fs.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    me = bpy.data.meshes.new(nombre); me.from_pydata(vs, [], fs); me.update()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat)
    return o


def cilindro(nombre, a, b, r0, r1, mat, n=12):
    a = Vector(a); b = Vector(b); d = b - a
    o = torno(nombre, [(0, 0), (r0, 0), (r1, d.length), (0, d.length)], mat, n)
    o.matrix_world = Matrix.Translation(a) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    return o


def copa(pos, escala=1.0, vino=(.18, .01, .02)):
    v = torno('copa', [(0, 0), (.034, .001), (.033, .004), (.006, .01), (.0035, .03), (.0035, .085), (.012, .098), (.032, .115), (.041, .14), (.041, .165), (.034, .205), (.0335, .205), (.0402, .165), (.0402, .141), (.031, .116), (.0, .1)], vidrio())
    w = torno('vino', [(0, .101), (.03, .1165), (.0395, .1405), (.04, .15), (0, .15)], material('vino', vino, .08))
    for o in (v, w):
        o.matrix_world = Matrix.Translation(Vector(pos)) @ Matrix.Scale(escala, 4)
    return [v, w]


def palma(rig, lado):
    m = rig.pose.bones[f'hand_{lado}']; a = rig.pose.bones[f'middle_01_{lado}']
    return rig.matrix_world @ (m.head.lerp(a.head, .82))


def trae(rig, cosas):
    objs = []
    for tipo, dato in cosas:
        if tipo == 'copa':
            p = palma(rig, dato); f = rig.matrix_world.to_3x3() @ Vector((0, -.035, 0)); objs += copa(p + f + Vector((0, 0, -.075)), 1.12)
        elif tipo == 'pincel':
            p = palma(rig, dato); d = (rig.matrix_world.to_3x3() @ Vector((.12, -.9, .42))).normalized()
            objs.append(cilindro('mango', p - d * .1, p + d * .17, .0045, .0035, material('mango', (.45, .25, .1), .4)))
            objs.append(cilindro('virola', p + d * .17, p + d * .2, .0045, .0045, material('virola', (.8, .75, .6), .25, 1)))
            objs.append(cilindro('cerdas', p + d * .2, p + d * .235, .0055, .001, material('cerdas', (.5, .12, .08), .8)))
        elif tipo == 'paleta':
            p = palma(rig, dato); R = rig.matrix_world.to_3x3()
            o = torno('paleta', [(0, 0), (.155, 0), (.158, .004), (.155, .008), (0, .008)], material('paleta', (.5, .32, .17), .45), 40)
            o.matrix_world = Matrix.Translation(p + R @ Vector((-.05, -.09, .02))) @ Matrix.Rotation(math.radians(-14), 4, 'X') @ Matrix.Scale(.82, 4, (0, 1, 0)); objs.append(o)
            for k, c in enumerate([(.8, .1, .06), (.9, .6, .08), (.08, .2, .55), (.9, .88, .8), (.1, .4, .2), (.5, .12, .35)]):
                a = -1.1 + k * .52; g = torno('oleo', [(0, 0), (.016, 0), (.012, .007), (0, .01)], material(f'oleo{k}', c, .25), 12)
                g.matrix_world = o.matrix_world @ Matrix.Translation((math.cos(a) * .115, math.sin(a) * .115, .008)); objs.append(g)
        elif tipo in ('banco', 'silla'):
            h = dato; M = rig.matrix_world.copy(); mad = material('madera_silla', (.12, .062, .034), .45)
            c = Vector((0, .02, 0))
            if tipo == 'banco':
                s = torno('asiento', [(0, h - .035), (.165, h - .035), (.172, h - .018), (.165, h), (0, h)], mad); s.matrix_world = M @ Matrix.Translation(c); objs.append(s)
                for a in (45, 135, 225, 315):
                    r = math.radians(a); objs.append(cilindro('pata', M @ (c + Vector((math.cos(r) * .11, math.sin(r) * .11, h - .03))), M @ (c + Vector((math.cos(r) * .19, math.sin(r) * .19, 0))), .015, .012, mad))
                ar = torno('aro', [(.155, .2), (.163, .205), (.163, .213), (.155, .218), (.15, .21), (.155, .2)], material('laton', (.72, .5, .24), .3, 1)); ar.matrix_world = M @ Matrix.Translation(c); objs.append(ar)
            else:
                import bmesh
                me = bpy.data.meshes.new('asiento'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.to_mesh(me); bm.free(); me.materials.append(material('piel_silla', (.10, .05, .03), .5))
                s = bpy.data.objects.new('asiento', me); bpy.context.scene.collection.objects.link(s); s.matrix_world = M @ Matrix.Translation(c + Vector((0, .02, h - .025))) @ Matrix.Diagonal((.43, .43, .05, 1)); objs.append(s)
                for x in (-.19, .19):
                    objs.append(cilindro('pata', M @ (c + Vector((x, -.17, h - .03))), M @ (c + Vector((x * 1.05, -.19, 0))), .017, .012, mad))
                    objs.append(cilindro('pata', M @ (c + Vector((x, .21, h - .03))), M @ (c + Vector((x * 1.05, .26, 0))), .017, .012, mad))
                    objs.append(cilindro('respaldo', M @ (c + Vector((x, .21, h - .03))), M @ (c + Vector((x * .96, .29, .92))), .016, .013, mad))
                for z in (.64, .75, .87):
                    y = .21 + (z - h) * .18; objs.append(cilindro('duela', M @ (c + Vector((-.19, y, z))), M @ (c + Vector((.19, y, z))), .02, .02, mad))
        elif tipo == 'toque':
            hb = rig.pose.bones['head']; blanco = material('toque', (.5, .47, .43), .9)
            t = torno('toque', [(.083, 0), (.088, .0), (.09, .07), (.094, .078), (.11, .105), (.119, .135), (.114, .165), (.09, .186), (.05, .194), (0, .196)], blanco, 60)
            for v in t.data.vertices: # la copa esponjada, en gajos
                r = math.hypot(v.co.x, v.co.y); a = math.atan2(v.co.y, v.co.x)
                if v.co.z > .08 and r > .02:
                    k = 1 + .055 * math.sin(a * 9) + .03 * math.sin(a * 4 + 1); v.co.x *= k; v.co.y *= k
            up = (hb.tail - hb.head).normalized(); p = rig.matrix_world @ (hb.head + up * (hb.tail - hb.head).length * .76)
            t.matrix_world = Matrix.Translation(p + rig.matrix_world.to_3x3() @ Vector((0, .018, 0))) @ (rig.matrix_world.to_3x3() @ up).to_track_quat('Z', 'Y').to_matrix().to_4x4(); objs.append(t)
        elif tipo == 'mandil':
            # delantal: media campana al frente, de la cintura a la rodilla, y su peto
            n = 24; vs = []; fs = []
            filas = [(1.30, .5, .125, .10), (1.14, .62, .15, .13), (1.0, 1.25, .175, .14), (.8, 1.35, .2, .165), (.52, 1.4, .225, .18)]
            for h, ab, rx, ry in filas:
                for k in range(n + 1):
                    a = -math.pi / 2 + (k / n - .5) * 2 * ab; vs.append((math.cos(a) * rx, math.sin(a) * ry - .012 - .012 * math.sin(k * 1.9) * (1.1 - h) , h))
            for i in range(len(filas) - 1):
                for k in range(n):
                    b = i * (n + 1) + k; fs.append((b, b + 1, b + n + 2, b + n + 1))
            me = bpy.data.meshes.new('mandil'); me.from_pydata(vs, [], fs); me.materials.append(material('mandil', (.09, .085, .09), .9))
            for p in me.polygons: p.use_smooth = True
            o = bpy.data.objects.new('mandil', me); bpy.context.scene.collection.objects.link(o); o.matrix_world = rig.matrix_world.copy(); objs.append(o)
    return objs


def coloca(d):
    """Crea a la persona `d` del reparto, la posa y la pone en su lugar (z del sitio → -Y de Blender)."""
    c = dict(d['cuerpo']); rig, base, piezas = persona(d['id'], colores=d.get('colores'), **c)
    aplica_pose(rig, d['pose'])
    rig.location = (d['x'], -d['z'], rig.location.z); rig.rotation_mode = 'XYZ'; rig.rotation_euler = (0, 0, math.radians(d['mira'])); _refresca()
    extra = trae(rig, d.get('trae', []))
    objs = [base] + list(piezas.values()) + extra
    return rig, objs
