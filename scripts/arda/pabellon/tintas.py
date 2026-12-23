# ─────────────────────────────────────────────────────────────────────────────
# TINTAS: la gente de UN SOLO COLOR (22-dic-2026, idea de Zahir: como los sueños
# de Tiana en «La princesa y el sapo»). Vuelve a retratar SOLO a las personas de
# una sala ya horneada, en el mismo lugar de la hoja, en tres pasadas que luego
# pinta `entinta.py`:
#   blender -b -P tintas.py -- <sala> <carpeta ya horneada> [muestras] [luz,tono,forma]
#   luz.npy   la luz que de verdad le cae a cada quien (cuerpo blanco mate)
#   tono.npy  R = qué tan claro va (pelo < zapato < ropa < piel) · G = 1 si es persona · B = variación de esa persona
#   forma.npy hacia dónde ve cada punto (x, y de la cámara) y qué tan de canto está
# Lo que crean, beben o comen (copa, vino, pincel, pintura) NO se entinta: ahí vive el color.
# ─────────────────────────────────────────────────────────────────────────────
import sys, os, math, time, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
from mathutils import Vector
import hornea as H, piezas as Z, salas as A, escenario as E, revelado as V, reparto as R

sc = bpy.context.scene
COLOR = ('copa', 'vino', 'mango', 'virola', 'cerdas', 'oleo')      # lo que se queda con su color
TONO = {'pelo': .16, 'zapatos': .14, 'suit': .34, 'pants': .3, 'ropa': .4, 'sweater': .44, 'dress': .54, 'piel': .8, 't-shirt': 1.0, 'toque': 1.0, 'mandil': .27, 'mueble': .2, 'paleta': .5}     # trajes oscuros, vestidos más claros, piel arriba


def clase(o, d):
    """qué es este objeto de la persona `d` (su ropa y su pelo se llaman «<persona>.<prenda>»)"""
    n = o.name; k = n.split('.')[0]; c = d['cuerpo']
    if k in COLOR or k.startswith('oleo'):
        return None
    if k in ('toque', 'mandil', 'paleta'):
        return k
    if k in ('asiento', 'pata', 'aro', 'respaldo', 'duela'):
        return 'mueble'
    if c.get('pelo') and c['pelo'] in n:
        return 'pelo'
    if any(r in n for r in c['ropa']):
        return next(p for p in ('t-shirt', 'dress', 'sweater', 'pants', 'suit', 'ropa') if p in n or p == 'ropa')
    if c.get('zapatos') and c['zapatos'] in n:
        return 'zapatos'
    return 'piel'


def dobla(m, salida):
    """copia del material que conserva su transparencia (el pelo son hojitas con recorte) y pinta `salida`"""
    q = m.copy(); nt = q.node_tree; out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output); b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    alfa = b.inputs['Alpha'].links[0].from_socket if b and b.inputs['Alpha'].is_linked else None
    s = salida(nt)
    if alfa is not None:
        tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader'); nt.links.new(alfa, mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(s, mx.inputs[2]); s = mx.outputs[0]
    nt.links.new(s, out.inputs[0]); return q


def plana(rgb):
    def f(nt):
        e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*rgb, 1); return e.outputs[0]
    return f


def blanca(nt):
    d = nt.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (.62, .62, .62, 1); return d.outputs[0]


def relieve(nt):
    g = nt.nodes.new('ShaderNodeNewGeometry'); v = nt.nodes.new('ShaderNodeVectorTransform'); v.vector_type = 'NORMAL'; v.convert_from = 'WORLD'; v.convert_to = 'CAMERA'; nt.links.new(g.outputs['Normal'], v.inputs[0])
    m = nt.nodes.new('ShaderNodeVectorMath'); m.operation = 'MULTIPLY_ADD'; nt.links.new(v.outputs[0], m.inputs[0]); m.inputs[1].default_value = (.5, .5, .5); m.inputs[2].default_value = (.5, .5, .5)
    e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(m.outputs[0], e.inputs[0]); return e.outputs[0]


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; sala, TMP = a[0], a[1]; mu = int(a[2]) if len(a) > 2 else 32; partes = (a[3] if len(a) > 3 else 'luz,tono,forma').split(','); t0 = time.time(); T = lambda: round(time.time() - t0, 1)
    datos = json.load(open(os.path.join(TMP, 'datos.json'))); car = {c['id']: c for c in datos['carteles']}
    Z.limpia(); E.motor(mu); A.ARMAR[sala](); E.piso(sala); E.gente(sala); E.copas(); E.camara(sala, 960, 600, H.centro_toma(sala)); print('HORNO', sala, 'armado', T())
    t = H.centro_toma(sala); cam = Z.S(*t['pos']); co = sc.camera; c = co.data; quienes = {d['id']: d for d in R.GENTE if d['sala'] == sala}
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.film_transparent = True
    for o in bpy.data.objects:
        if o.type == 'MESH':
            o.visible_camera = False
    LA = 2048; hojas = {k: np.zeros((LA, LA, 4), np.float32) for k in ('luz', 'tono', 'forma')}
    def ajusta(p):
        x = sc.cycles
        if p == 'luz':
            x.samples = mu; x.use_denoising = True; x.use_adaptive_sampling = True; x.pixel_filter_type = 'BLACKMAN_HARRIS'; x.filter_width = 1.5
        else:
            x.samples = 24; x.use_denoising = False; x.use_adaptive_sampling = False; x.pixel_filter_type = 'BLACKMAN_HARRIS'; x.filter_width = 1.5
    # se cambian los materiales UNA vez por pasada (rearmar la escena es lo tardado) y se retrata a todos
    print('HORNO', sorted({clase(o, quienes[i]) or 'color' for i in quienes for o in Z.CARTELES[i]['objs']}))
    cosas = [(i, o, clase(o, quienes[i])) for i in quienes for o in Z.CARTELES[i]['objs']]; orig = {o.name: [s.material for s in o.material_slots] for _, o, _ in cosas}
    az = {i: random.Random(i).random() for i in quienes}; memo = {}
    def viste(p):
        for i, o, k in cosas:
            for j, s in enumerate(o.material_slots):
                m = orig[o.name][j]
                if m is None:
                    continue
                if p == 'luz':
                    if k is None:
                        s.material = m; continue
                    q = (m.name, 'luz')
                    if q not in memo:
                        memo[q] = dobla(m, blanca)
                elif p == 'forma':
                    q = (m.name, 'forma')
                    if q not in memo:
                        memo[q] = dobla(m, relieve)
                else:
                    if k is None and o.name.startswith('copa'):
                        q = ('vidrio', 'nada')
                        if q not in memo:
                            memo[q] = dobla(m, lambda nt: nt.nodes.new('ShaderNodeBsdfTransparent').outputs[0])
                    else:
                        v = 0 if k is None else TONO[k] + (.09 * (az[i] - .5) if k in ('suit', 'dress', 'sweater', 'ropa') else 0); q = (m.name, k, i)
                        if q not in memo:
                            memo[q] = dobla(m, plana((v, 0 if k is None else 1, az[i])))
                s.material = memo[q]
    for p in partes:
        viste(p); ajusta(p)
        for i in quienes:
            q = car[i]; g = Z.CARTELES[i]; base = Z.S(g['x'], 0, g['z']); d = base - cam; d.z = 0; D = d.length; n = d.normalized()
            x0, y0, x1, y1 = [round(v * LA) for v in q['r']]; w, al = x1 - x0, y1 - y0; W = q['u'][1] - q['u'][0]; h = q['v'][1] - q['v'][0]
            for o in g['objs']:
                o.visible_camera = True
            c.sensor_fit = 'VERTICAL'; co.location = cam; co.rotation_euler = (math.pi / 2, 0, math.atan2(-n.x, n.y)); c.angle_y = 2 * math.atan(h / 2 / D); c.shift_y = ((q['v'][0] + q['v'][1]) / 2 - cam.z) / h; c.shift_x = ((q['u'][0] + q['u'][1]) / 2) / h
            sc.render.resolution_x = w; sc.render.resolution_y = al; sc.render.resolution_percentage = 100; f = os.path.join(TMP, 'tinta.exr'); sc.render.filepath = f; bpy.ops.render.render(write_still=True); hojas[p][y0:y1, x0:x1] = V.leer(f)[:al, :w]
            for o in g['objs']:
                o.visible_camera = False
        np.save(os.path.join(TMP, p + '.npy'), hojas[p].astype(np.float16)); print('HORNO', sala, p, len(quienes), 'personas', T())
