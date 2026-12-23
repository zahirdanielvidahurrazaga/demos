# ─────────────────────────────────────────────────────────────────────────────
# HORNO: calcula una vez la luz de una sala y la deja lista para la página.
#   blender -b -P hornea.py -- <sala> <carpeta> [malla,piso,gente] [muestras] [lado]
# Saca: malla.bin (posición + UV, solo caras que se alcanzan a ver), malla.npy y
# piso.npy (luz final en lineal, como la ve la cámara: con sombras y reflejos),
# gente.npy (carteles con transparencia, ya empacados) y datos.json.
# ─────────────────────────────────────────────────────────────────────────────
import sys, os, math, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix
import personas as P, reparto as R, piezas as Z, salas as A, escenario as E, revelado as V

sc = bpy.context.scene


def centro_toma(sala):
    """a media toma: es desde donde se hornean brillos y se retrata a la gente"""
    t = dict(A.TOMAS[sala]); x, y, z = t['pos']; t['pos'] = (x, y, z + {'entrada': -2, 'puerta': -.5}.get(sala, .6)); return t


def miradores(sala):
    """todas las posiciones por donde puede pasar la cámara (para tirar las caras que nunca se ven)"""
    x, y, z = A.TOMAS[sala]['pos']
    r = [(x + dx, h, z + dz) for dx in (-1.3, 0, 1.3) for h in (1.1, 2.4) for dz in (-1.2, 0, 2.2)] + [(3.6, 1.6, 6), (-3.6, 1.6, 6), (0, 1.8, 9.5), (14.2, 2, 16.2), (-14.2, 2, 16.2)]
    if sala == 'mirador':
        r += [(.3, 1.62, -5.6), (.3, 2.3, -5.6), (0, 2, 24), (0, 2, 16)]
    if sala == 'taller':
        r += [(-1.75, 1.62, -.2), (-1.5, 2.05, -.55), (-3, 2.2, 1.2)]
    if sala == 'privada':
        r += [(.62, 1.5, 1.6), (-1.6, 1.6, .5)]
    if sala == 'entrada':
        r = [(dx, h, z) for dx in (-.6, .6) for h in (1.6, 2.4) for z in (29, 25, 21, 17, 12, 8, 5)] + [(-3, 1.8, 8), (3, 1.8, 8)]
    if sala == 'puerta':
        r = [(dx, h, z) for dx in (-1, 0, 1) for h in (1.4, 2.6) for z in (37, 34, 31, 28.6)]
    return [Z.S(*q) for q in r]


CUENTA = {}


def junta():
    """todo lo fijo en una sola malla, con UV propio para la luz (solo de las caras visibles)"""
    ds = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new(); mats = []; idx = {}; pesos = []
    uvn = bm.loops.layers.uv.new('UVMap'); cap = bm.faces.layers.float.new('peso')
    for o in Z.COSAS:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(ds), preserve_all_data_layers=True, depsgraph=ds); me.transform(o.matrix_world); mp = []
        for m in (me.materials if len(me.materials) else [None]):
            k = m.name if m else ''
            if k not in idx:
                idx[k] = len(mats); mats.append(m)
            mp.append(idx[k])
        CUENTA[o.name.split('.')[0]] = CUENTA.get(o.name.split('.')[0], 0) + len(me.polygons); n0 = len(bm.faces); t = bmesh.new(); t.from_mesh(me); lu = t.loops.layers.uv.active; tmp = bpy.data.meshes.new('t')
        if lu and lu.name != 'UVMap':
            q = t.loops.layers.uv.get('UVMap') or t.loops.layers.uv.new('UVMap')
            lu = [l for l in t.loops.layers.uv if l.name != 'UVMap'][0]
            for f in t.faces:
                for l in f.loops:
                    l[q].uv = l[lu].uv
        t.to_mesh(tmp); t.free(); bm.from_mesh(tmp); bm.faces.ensure_lookup_table()
        for f in bm.faces[n0:]:
            f.material_index = mp[min(f.material_index, len(mp) - 1)]; f[cap] = float(o.get('peso', 1))
        bpy.data.meshes.remove(tmp); bpy.data.meshes.remove(me)
    me = bpy.data.meshes.new('sala'); bm.to_mesh(me); bm.free()
    for m in mats:
        me.materials.append(m)
    o = bpy.data.objects.new('sala', me); sc.collection.objects.link(o)
    for x in Z.COSAS:
        bpy.data.objects.remove(x)
    Z.COSAS.clear(); return o


def visibles(me, camaras, piso=True):
    n = len(me.polygons); c = np.empty(n * 3, np.float32); me.polygons.foreach_get('center', c); c = c.reshape(-1, 3); q = np.empty(n * 3, np.float32); me.polygons.foreach_get('normal', q); q = q.reshape(-1, 3); v = np.zeros(n, bool)
    for k in camaras:
        v |= ((np.array(k, np.float32) - c) * q).sum(1) > 0
    return v


def despliega(o, vis, margen=.0016):
    me = o.data; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    l = me.uv_layers.new(name='luz'); me.uv_layers.active = l; me.polygons.foreach_set('select', vis); me.edges.foreach_set('select', np.zeros(len(me.edges), bool)); me.vertices.foreach_set('select', np.zeros(len(me.vertices), bool))
    bpy.context.tool_settings.mesh_select_mode = (False, False, True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0, area_weight=0, correct_aspect=False, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    # tamaño real de cada isla × el peso de la pieza
    n = len(me.loops); uv = np.empty(n * 2, np.float32); l = me.uv_layers['luz']; l.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    tot = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_total', tot); pf = np.empty(len(me.polygons), np.float32); me.attributes['peso'].data.foreach_get('value', pf); uv *= np.repeat(pf, tot)[:, None]; uv[~np.repeat(vis, tot)] = 0
    l.data.foreach_set('uv', uv.ravel()); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin=margen, margin_method='FRACTION', shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
    uv = np.empty(n * 2, np.float32); l = me.uv_layers['luz']; l.data.foreach_get('uv', uv); return uv.reshape(-1, 2), tot


def quita_grano(a, albedo):
    """el limpiador de ruido de Blender solo trabaja en renders: se le enseña la textura en un plano
    que EMITE la luz con grano y tiene de color el color limpio (así no borra las pinturas)"""
    h, w = a.shape[:2]; s = bpy.data.scenes.new('grano'); s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'GPU'; c.samples = 1; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO'; c.denoising_prefilter = 'NONE'; c.pixel_filter_type = 'BOX'; c.filter_width = .01; c.max_bounces = 0
    s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100; s.view_settings.view_transform = 'Raw'; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '32'; s.render.image_settings.color_mode = 'RGBA'
    m = bpy.data.materials.new('grano'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); ims = []
    def im(x):
        i = bpy.data.images.new('g', w, h, alpha=True, float_buffer=True, is_data=True); f = np.ones((h, w, 4), np.float32); f[..., :3] = x[..., :3]; i.pixels.foreach_set(f[::-1].ravel()); i.update(); n = nt.nodes.new('ShaderNodeTexImage'); n.image = i; n.interpolation = 'Closest'; ims.append(i); return n.outputs[0]
    e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(im(a), e.inputs[0]); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); nt.links.new(im(np.clip(albedo, 0, 1)), d.inputs[0]); k = nt.nodes.new('ShaderNodeAddShader'); nt.links.new(e.outputs[0], k.inputs[0]); nt.links.new(d.outputs[0], k.inputs[1]); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(k.outputs[0], o.inputs[0])
    me = bpy.data.meshes.new('g'); me.from_pydata([(-.5, -.5 * h / w, 0), (.5, -.5 * h / w, 0), (.5, .5 * h / w, 0), (-.5, .5 * h / w, 0)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(name='u'); u.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); me.materials.append(m); q = bpy.data.objects.new('g', me); s.collection.objects.link(q)
    cd = bpy.data.cameras.new('g'); cd.type = 'ORTHO'; cd.ortho_scale = 1 if w >= h else h / w; co = bpy.data.objects.new('g', cd); co.location = (0, 0, 1); s.collection.objects.link(co); s.camera = co
    f = os.path.join(TMP, 'grano.exr'); s.render.filepath = f; bpy.ops.render.render(write_still=True, scene=s.name); r = V.leer(f).copy(); r[..., 3] = a[..., 3]
    bpy.data.scenes.remove(s); bpy.data.objects.remove(q); bpy.data.objects.remove(co); [bpy.data.images.remove(i) for i in ims]; bpy.data.materials.remove(m); return np.maximum(r, 0)


def hornea(o, lado, muestras, sal, capa):
    im = bpy.data.images.new('horno', lado, lado, alpha=True, float_buffer=True)
    for m in o.data.materials:
        nt = m.node_tree
        for n in nt.nodes:
            n.select = False
        t = nt.nodes.new('ShaderNodeTexImage'); t.name = 'horno'; t.image = im; t.select = True; nt.nodes.active = t
        if any(l.name == capa for l in o.data.uv_layers):
            u = nt.nodes.new('ShaderNodeUVMap'); u.uv_map = capa; nt.links.new(u.outputs[0], t.inputs[0])
    o.data.uv_layers.active = o.data.uv_layers[capa]; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    sc.cycles.samples = muestras; sc.cycles.use_adaptive_sampling = False; sc.cycles.use_denoising = False; sc.render.bake.view_from = 'ACTIVE_CAMERA'
    bpy.ops.object.bake(type='COMBINED', pass_filter={'EMIT', 'DIRECT', 'INDIRECT', 'DIFFUSE', 'GLOSSY', 'TRANSMISSION', 'COLOR'}, margin=6, margin_type='EXTEND', use_clear=True, target='IMAGE_TEXTURES')
    a = np.empty(lado * lado * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(lado, lado, 4)[::-1].copy()
    sc.cycles.samples = 4; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, margin=6, margin_type='EXTEND', use_clear=True, target='IMAGE_TEXTURES'); b = np.empty(lado * lado * 4, np.float32); im.pixels.foreach_get(b); b = b.reshape(lado, lado, 4)[::-1].copy(); bpy.data.images.remove(im)
    np.save(sal, quita_grano(a, b).astype(np.float16))
    for m in o.data.materials:
        for n in [n for n in m.node_tree.nodes if n.name.startswith('horno')]:
            m.node_tree.nodes.remove(n)


def exporta(o, uv, tot, vis, sal):
    """solo caras visibles, en triángulos; posición en int16 y UV en uint16"""
    me = o.data; me.calc_loop_triangles(); n = len(me.loop_triangles); tl = np.empty(n * 3, np.int32); me.loop_triangles.foreach_get('loops', tl); tp = np.empty(n, np.int32); me.loop_triangles.foreach_get('polygon_index', tp); tl = tl.reshape(-1, 3)[vis[tp]]
    lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); co = np.stack([co[:, 0], co[:, 2], -co[:, 1]], 1)
    p = co[lv[tl.ravel()]]; u = uv[tl.ravel()]; c0 = p.min(0); c1 = p.max(0); ctr = (c0 + c1) / 2; esc = float((c1 - c0).max() / 2)
    q = np.concatenate([np.round((p - ctr) / esc * 32767).astype(np.int32), np.round(np.clip(u, 0, 1) * 65535).astype(np.int32)], 1); un, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel()
    with open(sal, 'wb') as f:
        pos = np.zeros((len(un), 4), np.int16); pos[:, :3] = un[:, :3]; f.write(pos.tobytes()); f.write(un[:, 3:].astype(np.uint16).tobytes()); f.write(inv.astype(np.uint16 if len(un) < 65536 else np.uint32).tobytes())
    return dict(v=int(len(un)), i=int(len(inv)), c=[round(float(x), 5) for x in ctr], e=round(esc, 6))


def flamas(sala):
    """[x, y, z, tamaño, tipo]; la que va en un cartel (candelabros) trae además [a un lado, al frente, brillo] para girar con él"""
    cam = Z.S(*centro_toma(sala)['pos']); r = []
    for x, y, z, tam, tipo, *mas in Z.FLAMAS:
        if mas:
            g = Z.CARTELES[mas[0]]; d = Z.S(g['x'], 0, g['z']) - cam; d.z = 0; D = d.length; n = d.normalized(); q = Z.S(x, y, z) - cam; f = q.dot(n)
            r.append([g['x'], cam.z + q.z * D / f, g['z'], tam, tipo, q.dot(Vector((n.y, -n.x, 0))) * D / f, D - f, mas[1]])
        else:
            r.append([x, y, z, tam, tipo])
    return [[round(v, 4) for v in f] for f in r]


def esquinas_mio(o, uv, tot):
    """la cara de enfrente de TU lienzo: sus 4 esquinas en el sitio y en la textura de luz"""
    me = o.data; k = next((i for i, m in enumerate(me.materials) if m and m.name.startswith('lienzo_mio')), None)
    if k is None:
        return None
    ini = np.cumsum(tot) - tot; g = max((p for p in me.polygons if p.material_index == k), key=lambda p: p.area); r = []
    for l in g.loop_indices:
        c = me.vertices[me.loops[l].vertex_index].co; r.append([round(c.x, 5), round(c.z, 5), round(-c.y, 5), round(float(uv[l][0]), 6), round(float(uv[l][1]), 6)])
    n = g.normal; der = Vector((-n.y, n.x, 0)).normalized(); r.sort(key=lambda q: q[1]); aba, arr = r[:2], r[2:]; pr = lambda q: q[0] * der.x + -q[2] * der.y
    aba.sort(key=pr); arr.sort(key=pr); return [aba[0], aba[1], arr[1], arr[0]]     # abajo-izq, abajo-der, arriba-der, arriba-izq (vistas de frente)


NITIDO = {'t5': 1.8, 't2': 1.2, 'a2': 1.15, 'a3': 1.15, 'pi1': 1.25, 'pi2': 1.35, 'pd1': 1.25, 'pd2': 1.35, 'p0': 1.7, 'pi3': 1.3, 'pd3': 1.3, 'cand0': 1.3, 'cand1': 1.35}     # los que se ven de cerca en «Explorar»


def retrata(sala, muestras, ancho_atlas=2048, alto_atlas=2048, densidad=2855 * .82):
    """cada persona, planta o candelabro por separado, desde la cámara de la sala, con lo demás dándole sombra y luz"""
    t = centro_toma(sala); cam = Z.S(*t['pos']); co = sc.camera; c = co.data; ds = bpy.context.evaluated_depsgraph_get(); guarda = (co.matrix_world.copy(), c.angle_y); info = []
    for o in bpy.data.objects:
        if o.type == 'MESH':
            o['cam0'] = bool(o.visible_camera); o.visible_camera = False
    for ident, g in Z.CARTELES.items():
        base = Z.S(g['x'], 0, g['z']); d = base - cam; d.z = 0; D = d.length; n = d.normalized(); lat = Vector((n.y, -n.x, 0)); us = []; vs = []
        for o in g['objs']:
            ev = o.evaluated_get(ds); me = ev.to_mesh(); k = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', k); k = k.reshape(-1, 3) @ np.array(ev.matrix_world.to_3x3()).T + np.array(ev.matrix_world.translation); ev.to_mesh_clear()
            r = k - np.array(cam); f = r @ np.array(n); f = np.maximum(f, .05); us.append(r @ np.array(lat) * D / f); vs.append(cam.z + r[:, 2] * D / f)
        u = np.concatenate(us); v = np.concatenate(vs); m = .03; u0, u1, v0, v1 = u.min() - m, u.max() + m, v.min() - m, v.max() + m; info.append(dict(id=ident, f=NITIDO.get(ident, 1.0), D=D, n=n, u0=float(u0), u1=float(u1), v0=float(v0), v1=float(v1), g=g))
    # acomodo en repisas: la escala mayor con la que caben todos
    def acomoda(k):
        x = y = h = 0; r = {}
        for q in sorted(info, key=lambda q: -(q['v1'] - q['v0']) * densidad / q['D'] * q['f']):
            w = int(math.ceil((q['u1'] - q['u0']) * densidad / q['D'] * q['f'] * k)) + 4; a = int(math.ceil((q['v1'] - q['v0']) * densidad / q['D'] * q['f'] * k)) + 4
            if w > ancho_atlas:
                return None
            if x + w > ancho_atlas:
                x = 0; y += h; h = 0
            r[q['id']] = (x, y, w, a); x += w; h = max(h, a)
            if y + h > alto_atlas:
                return None
        return r, y + h
    k = 1.0
    while not acomoda(k):
        k *= .97
    lugar, usado = acomoda(k); atlas = np.zeros((alto_atlas, ancho_atlas, 4), np.float32); prof = np.zeros((alto_atlas, ancho_atlas, 2), np.float32); sal = []
    sc.cycles.samples = muestras; sc.cycles.use_denoising = True; sc.cycles.use_adaptive_sampling = True; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'; sc.render.image_settings.color_mode = 'RGBA'
    def encuadra(q):
        x, y, w, a = lugar[q['id']]; w -= 4; a -= 4; W = q['u1'] - q['u0']; H = q['v1'] - q['v0']
        for o in q['g']['objs']:
            o.visible_camera = True
        c.sensor_fit = 'VERTICAL'; co.location = cam; co.rotation_euler = (math.pi / 2, 0, math.atan2(-q['n'].x, q['n'].y)); c.angle_y = 2 * math.atan(H / 2 / q['D']); c.shift_y = ((q['v0'] + q['v1']) / 2 - cam.z) / H; c.shift_x = ((q['u0'] + q['u1']) / 2) / H
        sc.render.resolution_x = w; sc.render.resolution_y = a; sc.render.pixel_aspect_x = 1; f = os.path.join(TMP, 'cartel.exr'); sc.render.filepath = f; bpy.ops.render.render(write_still=True); r = V.leer(f)[:a, :w]
        for o in q['g']['objs']:
            o.visible_camera = False
        return x, y, w, a, r
    for q in info:
        x, y, w, a, r = encuadra(q); atlas[y + 2:y + 2 + a, x + 2:x + 2 + w] = r
        sal.append(dict(id=q['id'], p=[round(q['g']['x'], 3), round(q['g']['z'], 3)], u=[round(q['u0'], 4), round(q['u1'], 4)], v=[round(q['v0'], 4), round(q['v1'], 4)], r=[(x + 2) / ancho_atlas, (y + 2) / alto_atlas, (x + 2 + w) / ancho_atlas, (y + 2 + a) / alto_atlas], vivo=q['g'].get('vivo', 0), d=round(q['D'], 3)))
    # segunda vuelta: qué tan cerca está cada punto (para que una mano quede sobre la mesa y no detrás)
    m = bpy.data.materials.new('prof'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); cd = nt.nodes.new('ShaderNodeCameraData'); e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(cd.outputs['View Z Depth'], e.inputs[1]); so = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], so.inputs[0])
    vl = sc.view_layers[0]; vl.material_override = m; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False; fl = (sc.cycles.pixel_filter_type, sc.cycles.filter_width); sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = .01
    for q in info:
        x, y, w, a, r = encuadra(q); al = r[..., 3] > .5; prof[y + 2:y + 2 + a, x + 2:x + 2 + w, 0] = np.where(al, q['D'] - r[..., 0], 0); prof[y + 2:y + 2 + a, x + 2:x + 2 + w, 1] = al
    vl.material_override = None; sc.cycles.pixel_filter_type, sc.cycles.filter_width = fl
    for o in bpy.data.objects:
        if o.type == 'MESH':
            o.visible_camera = bool(o.get('cam0', True))
    co.matrix_world = guarda[0]; c.angle_y = guarda[1]; c.shift_x = c.shift_y = 0
    sal.sort(key=lambda q: -q['d']); return atlas, prof, sal, usado, k


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; sala, TMP = a[0], a[1]; partes = (a[2] if len(a) > 2 else 'malla,piso,gente').split(','); mu = int(a[3]) if len(a) > 3 else 64; lado = int(a[4]) if len(a) > 4 else 2048; lp = int(a[5]) if len(a) > 5 else lado
    os.makedirs(TMP, exist_ok=True); t0 = time.time(); T = lambda: round(time.time() - t0, 1); jf = os.path.join(TMP, 'datos.json'); datos = json.load(open(jf)) if os.path.exists(jf) else {}
    Z.limpia(); E.motor(mu); A.ARMAR[sala](); suelo = E.piso(sala); E.gente(sala); E.copas(); E.camara(sala, 960, 600, centro_toma(sala)); print('HORNO', sala, 'armado', T())
    datos.update(cuerdas=list(Z.CUERDAS), flamas=flamas(sala), toma=A.TOMAS[sala])
    b = suelo.matrix_world.translation; w, d = suelo.dimensions.x, suelo.dimensions.y; datos['piso'] = dict(x=round(b.x, 3), z=round(-b.y, 3), w=round(w, 3), d=round(d, 3))
    o = junta(); vis = visibles(o.data, miradores(sala)); uv, tot = despliega(o, vis); print('HORNO caras', sorted(CUENTA.items(), key=lambda q: -q[1])[:8]); print('HORNO', sala, 'malla', len(o.data.polygons), 'caras,', int(vis.sum()), 'visibles', T())
    if 'malla' in partes:
        datos['malla'] = exporta(o, uv, tot, vis, os.path.join(TMP, 'malla.bin')); datos['mio'] = esquinas_mio(o, uv, tot); hornea(o, lado, mu, os.path.join(TMP, 'malla.npy'), 'luz'); print('HORNO', sala, 'luz de la malla', datos['malla'], T())
    if 'piso' in partes:
        hornea(suelo, lp, mu, os.path.join(TMP, 'piso.npy'), 'UVMap'); print('HORNO', sala, 'piso', T())
    if 'tablas' in partes and Z.TABLAS:
        hornea(Z.TABLAS[0], 2048, mu, os.path.join(TMP, 'tablas.npy'), 'tabla'); print('HORNO', sala, 'tablas', T())
    if 'gente' in partes and Z.CARTELES:
        at, pf, car, usado, k = retrata(sala, mu, 2048, 2048); np.save(os.path.join(TMP, 'gente.npy'), at.astype(np.float16)); np.save(os.path.join(TMP, 'prof.npy'), pf.astype(np.float16)); datos['carteles'] = car; print('HORNO', sala, 'carteles', len(car), 'alto usado', usado, 'escala', round(k, 2), T())
    json.dump(datos, open(jf, 'w')); print('HORNO', sala, 'LISTO', T())
