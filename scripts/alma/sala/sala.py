# STUDIO ALMA · «La sala del sol» (propuesta J). Todo hecho con código en Blender (Cycles), sin archivos de fuera.
# Un cuarto verde kombu, un sol enorme al fondo y el reformer de ../estudio.py.
#   python3 sala.py <entrada|arma|barra> <h|v> <carpeta> <ancho> <muestras> <N:paso | f1,f2,...> [N]
#   entrada = video que se repite · arma = película del scroll (se abre, se arma, se llena la sala) · barra = foto de Barre
#   h = compu (16:9) · v = celular (9:16)
# Necesita el paquete oficial de Blender: python3 -m pip install bpy
import sys, os, math, json, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import bpy, bmesh
from mathutils import Vector, Quaternion, Matrix
from bpy_extras.object_utils import world_to_camera_view
import estudio as E
from estudio import caja, cil, tubo, hexa, pon, MATS, Reformer
sc = bpy.context.scene; TAU = math.tau

def sua(k): k = max(0, min(1, k)); return k * k * k * (k * (6 * k - 15) + 10)
def mez(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b)) if isinstance(a, (tuple, list)) else a + (b - a) * k
def tramo(t, a, b): return sua((t - a) / (b - a))
def claves(t, K):
    """K = [(t, valor)]; entre dos claves va suave"""
    if t <= K[0][0]: return K[0][1]
    for (a, A), (b, B) in zip(K, K[1:]):
        if t <= b: return mez(A, B, sua((t - a) / (b - a)))
    return K[-1][1]

# ── Materiales (procedurales) ────────────────────────────────────────────────
def nodo(nt, tipo, **p):
    n = nt.nodes.new(tipo)
    for k, v in p.items(): n.inputs[k.replace('_', ' ')].default_value = v
    return n
def material(n, a, b=None, rug=.5, metal=0, esc=(4, 4, 4), det=6, dureza=.55, relieve=0, dist=.003, coat=0, sheen=0, rugvar=.1, esp=.5):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; q = nt.nodes['Principled BSDF']
    q.inputs['Roughness'].default_value = rug; q.inputs['Metallic'].default_value = metal; q.inputs['Coat Weight'].default_value = coat; q.inputs['Coat Roughness'].default_value = .2; q.inputs['Sheen Weight'].default_value = sheen; q.inputs['Specular IOR Level'].default_value = esp
    q.inputs['Base Color'].default_value = hexa(a)
    if b:
        co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = esc; nt.links.new(co.outputs['Object'], mp.inputs[0])
        no = nodo(nt, 'ShaderNodeTexNoise', Scale=1, Detail=det, Roughness=dureza, Distortion=.4); nt.links.new(mp.outputs[0], no.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .7; r.color_ramp.elements[0].color = hexa(a); r.color_ramp.elements[1].color = hexa(b); nt.links.new(no.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], q.inputs['Base Color'])
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = max(.02, rug - rugvar); mr.inputs['To Max'].default_value = min(1, rug + rugvar); nt.links.new(no.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], q.inputs['Roughness'])
        if relieve: bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = relieve; bp.inputs['Distance'].default_value = dist; nt.links.new(no.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], q.inputs['Normal'])
    MATS[n] = m; return m
def materiales():
    material('roble', '#8a5a30', '#c4935c', .4, esc=(1.6, 34, 34), det=5, relieve=.12, dist=.001, coat=.25)
    material('piel', '#d8c6a6', '#e6d8bf', .5, esc=(170, 170, 170), det=2, relieve=.25, dist=.0008, sheen=.15)
    material('vivo', '#8a6f45', rug=.5); material('bronce', '#33291b', rug=.3, metal=1); material('acero', '#d6d0c4', rug=.18, metal=1); material('laton', '#c0935a', rug=.25, metal=1); material('hule', '#191813', rug=.7)
    material('algodon', '#e2d4b8', '#f3e9d6', .9, esc=(300, 300, 300), sheen=.4)
    for n, c in (('r-suave', '#d9c49c'), ('r-medio', '#9aa56c'), ('r-fuerte', '#b4552f'), ('r-kombu', '#354024')): material(n, c, rug=.35, coat=.4)
    material('muro', '#474a30', '#6a6a48', .8, esc=(.55, .55, .55), det=9, dureza=.62, relieve=.5, dist=.02)
    material('piso', '#2c3120', '#454a30', .2, esc=(.8, .8, .8), det=8, dureza=.6, rugvar=.1, coat=.0)
    m = bpy.data.materials.new('lino'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); s = nt.nodes.new('ShaderNodeOutputMaterial'); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); t = nt.nodes.new('ShaderNodeBsdfTranslucent'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); a = nt.nodes.new('ShaderNodeMixShader'); b = nt.nodes.new('ShaderNodeMixShader')
    d.inputs[0].default_value = hexa('#e9d9bd'); t.inputs[0].default_value = hexa('#f0dcb8'); a.inputs[0].default_value = .6; b.inputs[0].default_value = .22
    nt.links.new(d.outputs[0], a.inputs[1]); nt.links.new(t.outputs[0], a.inputs[2]); nt.links.new(a.outputs[0], b.inputs[1]); nt.links.new(tr.outputs[0], b.inputs[2]); nt.links.new(b.outputs[0], s.inputs[0]); MATS['lino'] = m

# ── El cuarto ────────────────────────────────────────────────────────────────
CX, YF, RS = 1.2, 9.4, 2.95     # centro del cuarto, fondo y radio del sol
class Sala:
    def __init__(s):
        caja('piso', (CX, 0, -.05), (40, 40, .1), 'piso', 0); caja('fondo', (CX, YF + .1, 8), (40, .2, 16), 'muro', 0)
        for q in (-1, 1): caja('lado', (CX + q * 10.5, 0, 8), (.2, 40, 16), 'muro', 0)
        caja('techo', (CX, 0, 16), (40, 40, .2), 'muro', 0); caja('atras', (CX, -14, 8), (40, .2, 16), 'muro', 0)
        # el sol: un disco de luz con degradado (más rojo abajo), metido en su marco
        m = bpy.data.materials.new('sol'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); s.em = e
        co = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -RS; mr.inputs['From Max'].default_value = RS; r = nt.nodes.new('ShaderNodeValToRGB'); s.rampa = r.color_ramp
        r.color_ramp.elements.new(.5); nt.links.new(co.outputs['Object'], sx.inputs[0]); nt.links.new(sx.outputs[1], mr.inputs[0]); nt.links.new(mr.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], e.inputs[0]); lp = nt.nodes.new('ShaderNodeLightPath'); e2 = nt.nodes.new('ShaderNodeEmission'); s.em2 = e2; nt.links.new(r.outputs[0], e2.inputs[0]); mx = nt.nodes.new('ShaderNodeMixShader'); nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); nt.links.new(e.outputs[0], mx.inputs[1]); nt.links.new(e2.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0]); MATS['sol'] = m
        me = bpy.data.meshes.new('sol'); b = bmesh.new(); bmesh.ops.create_circle(b, cap_ends=True, segments=200, radius=RS); b.to_mesh(me); b.free(); s.sol = pon(bpy.data.objects.new('sol', me), 'sol'); s.sol.rotation_euler = (math.pi / 2, 0, 0); s.sol.location = (CX, YF - .12, 2.25)
        # lino que cuelga a los lados y se mueve con el aire
        s.telas = [s.tela(-5.9, -2.0, 4.6, 8), s.tela(4.7, 8.7, 5.4, 8), s.tela(-8.6, -5.2, 1.4, 7), s.tela(7.9, 11.4, 2.0, 7)]
        # luces
        def area(n, loc, mira, a, b, color):
            l = bpy.data.lights.new(n, 'AREA'); l.shape = 'RECTANGLE'; l.size = a; l.size_y = b; l.color = color; o = bpy.data.objects.new(n, l); sc.collection.objects.link(o); o.location = loc; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(mira) - Vector(loc)).to_track_quat('-Z', 'Y'); o.visible_camera = False; return o
        s.frente = area('frente', (-4.5, -6, 4.2), (CX, 0, .5), 3.2, 3.2, (1, .86, .68)); s.contra = area('contra', (6.2, 4.2, 3.4), (CX, 0, .5), 1.6, 3, (1, .72, .46)); s.cenital = area('cenital', (CX + .3, 0, 7.6), (CX + .3, 0, 0), 5, 5, (1, .88, .7)); s.cenital.visible_glossy = s.contra.visible_glossy = s.frente.visible_glossy = False
        s.muros = [area('m1', (CX - 4.6, 7.6, .3), (CX - 4.9, YF, 2.4), 3, .3, (1, .95, .74)), area('m2', (CX + 4.6, 7.6, .3), (CX + 4.9, YF, 2.4), 3, .3, (1, .95, .74))]
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .42, .3, 1); s.w = w.node_tree.nodes['Background']
    def tela(s, x0, x1, y, alto, n=170, nz=26):
        me = bpy.data.meshes.new('tela'); me.from_pydata([(0, 0, 0)] * ((n + 1) * (nz + 1)), [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(nz) for i in range(n)])
        for p in me.polygons: p.use_smooth = True
        pon(bpy.data.objects.new('tela', me), 'lino'); return me, x0, x1, y, alto, n, nz
    def aire(s, f):
        """f: fase 0..1; en 1 vuelve a empezar"""
        a = TAU * f
        for q, (me, x0, x1, y, alto, n, nz) in enumerate(s.telas):
            v = []; on = (x1 - x0) * 3.1
            for j in range(nz + 1):
                h = j / nz; cae = (1 - h) ** 1.6
                for i in range(n + 1):
                    u = i / n; pl = .10 * math.sin(u * on * TAU / 2 + .9 * math.sin(u * 7 + q)) * (1.1 - .3 * h)
                    v += [x0 + (x1 - x0) * u + .16 * cae * math.sin(a + q * 1.7 + u * 2), y + pl + cae * (.42 * math.sin(a + q * 1.3 + u * 3.4 - h * 2.2) + .12 * math.sin(2 * a + u * 8 + q)), .02 + h * alto]
            me.vertices.foreach_set('co', v); me.update()
    def hora(s, k):
        """k: 0 amanecer · 1 pleno sol · 2 atardecer (rojo) · 3 noche"""
        H = [((.86, .20, .05), (1, .40, .13), (1, .62, .30), 2.6, 300, 150, 0, .04), ((1, .46, .17), (1, .66, .34), (1, .82, .55), 3.2, 480, 200, 140, .06), ((.80, .13, .05), (1, .33, .12), (1, .56, .27), 2.4, 330, 190, 300, .05), ((.40, .06, .03), (.62, .14, .06), (.78, .28, .12), 1.0, 160, 60, 1500, .05)]
        i = min(int(k), 2); g = k - i; a, b = H[i], H[i + 1]
        for el, x, y in zip(s.rampa.elements, a[:3], b[:3]): el.color = (*mez(x, y, g), 1)
        s.em.inputs[1].default_value = mez(a[3], b[3], g); s.em2.inputs[1].default_value = mez(a[3], b[3], g) * .42; [setattr(l.data, 'energy', mez((150, 190, 120, 50)[i], (150, 190, 120, 50)[i + 1], g)) for l in s.muros]; s.frente.data.energy, s.contra.data.energy, s.cenital.data.energy = (mez(a[j], b[j], g) for j in (4, 5, 6)); s.w.inputs[1].default_value = mez(a[7], b[7], g)

# ── El reformer que se abre ──────────────────────────────────────────────────
# por pieza: a dónde se va cuando está abierto (dx, dy, dz) y cuánto gira
ABRE = {'pata': (0, 0, -.42), 'pie': (0, 0, -.62), 'riel': (0, 0, 0), 'via': (0, 0, .20), 'cabeza': (0, 0, 0), 'plataforma': (-.42, 0, .30), 'eje': (-.30, 0, .10), 'peine': (-.30, 0, .10), 'perno': (-.62, 0, .52), 'placa': (-.62, 0, .52), 'barra': (-.62, 0, .52), 'agarre': (-.62, 0, .78), 'aro': (-.62, 0, .78),
        'torre': (.42, 0, .30), 'polea': (.42, 0, .52), 'polea2': (.42, 0, .52), 'res': (0, 0, .42), 'manga': (0, 0, .42), 'ojal': (0, 0, .42), 'rueda': (0, 0, .62), 'base': (0, 0, .74), 'cama': (0, 0, .98), 'nucab': (.16, 0, .98), 'nuca': (.16, 0, 1.14), 'hombrob': (.05, 0, 1.22), 'hombro': (.05, 0, 1.40), 'gancho': (0, 0, .74), 'cu': (.1, 0, 1.62), 'asa': (.0, 0, 1.62)}
SEP = {'riel': .16, 'via': .16, 'pata': .16, 'pie': .16, 'torre': .16, 'polea': .16, 'polea2': .16, 'hombro': .10, 'hombrob': .10, 'rueda': .12, 'cu': .12, 'asa': .12, 'gancho': .12}
class Piezas:
    def __init__(s, R):
        s.R = R; s.ps = []
        orden = sorted(ABRE, key=len, reverse=True)
        for o in R.raiz.children_recursive:
            n = o.name[len(R.n):] if o.name.startswith(R.n) else ''
            if n.startswith('carro') or o.parent not in (R.raiz, R.carro): continue
            k = next((q for q in orden if n.startswith(q)), None)
            if not k: print('SIN PIEZA', o.name); continue
            y = o.location.y
            if k in ('res', 'cu', 'asa'): y = 0
            lado = (1 if y > .02 else -1 if y < -.02 else 0)
            if k in ('cu', 'asa'): lado = 1 if n.startswith(k + '1') else -1
            res = 0
            if k in ('res', 'manga', 'ojal'): i = int(n[3]) if k == 'res' else None; res = (E.RESORTES[i][0] if i is not None else y) * .9
            s.ps.append((o, o.location.copy(), Vector((ABRE[k][0], ABRE[k][1], ABRE[k][2] * (.8 if ABRE[k][2] > 0 else 1))) + Vector((0, lado * SEP.get(k, 0) + res, 0)), abs(ABRE[k][2]) * .12))
    def abre(s, e):
        """e: 0 armado · 1 abierto; cada pieza sale con un poquito de retraso"""
        for o, l, d, r in s.ps: k = sua((e * 1.25 - r) / 1) if e < 1 else 1; o.location = l + d * k
        s.R.raiz.location.z = .62 * sua(e)

def camara(pos, mira, mm, foco, f, arriba=None):
    E.camara(pos, mira, mm, max(.05, (Vector(foco) - Vector(pos)).length), f)
    if arriba is not None:
        d = (Vector(mira) - Vector(pos)).normalized(); r = d.cross(Vector(arriba)).normalized(); u = r.cross(d); sc.camera.rotation_quaternion = Matrix((r, u, -d)).transposed().to_quaternion()

def motor(w, h, S):
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = S; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transmission_bounces = 2; c.transparent_max_bounces = 8; c.sample_clamp_indirect = 3; c.caustics_reflective = c.caustics_refractive = False
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.use_persistent_data = True; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35; sc.render.image_settings.file_format = 'PNG'

# ── La película del scroll ───────────────────────────────────────────────────
# acimut (0 = de frente, desde -y), alto, distancia, a dónde mira, mm, f
CAM = {
    'h': [(0, (0, 5.5, 5.2, (1.2, 0, 1.32), 34, 3.2)), (.07, (0, 5.5, 5.2, (1.2, 0, 1.32), 34, 3.2)), (.27, (-32, 12, 5.7, (1.25, 0, 1.26), 34, 5)), (.50, (28, 9, 5.5, (1.2, 0, 1.26), 34, 5)), (.64, (34, 13, 4.2, (1.1, 0, .62), 34, 4)), (.735, (-24, 24, 1.35, (.62, 0, .36), 34, 2.2)), (.80, (-34, 28, 1.6, (.72, 0, .36), 34, 2.4)), (.90, (-50, 55, 6.5, (1.6, 0, .4), 32, 6))],
    'v': [(0, (0, 5.5, 7.6, (1.2, 0, 1.9), 34, 3.2)), (.07, (0, 5.5, 7.6, (1.2, 0, 1.9), 34, 3.2)), (.27, (-40, 12, 6.7, (.98, 0, 1.45), 34, 5)), (.50, (38, 9, 6.7, (1.02, 0, 1.45), 34, 5)), (.64, (42, 13, 5.2, (1.1, 0, .85), 34, 4)), (.735, (-58, 26, 1.75, (.62, 0, .34), 34, 2.2)), (.80, (-60, 30, 2.0, (.72, 0, .34), 34, 2.4)), (.90, (-60, 58, 8.0, (1.6, 0, .4), 32, 6))],
}
CENIT = {'h': ((2.62, -1.9, 12.8), (2.62, -1.9, 0), 37, (1, 0, 0)), 'v': ((2.62, -1.25, 13), (2.62, -1.25, 0), 38, (0, 1, 0))}
LUGARES = [(0, 0)] + [(x, y) for x in (0, 2.85) for y in (-3.1, -1.55, 0, 1.55, 3.1) if (x, y) != (0, 0)]
def orbita(c):
    az, al, d, m, mm, f = c; az, al = math.radians(az), math.radians(al); m = Vector(m); return m + Vector((math.sin(az) * math.cos(al), -math.cos(az) * math.cos(al), math.sin(al))) * d, m, mm, f
def arma(t, modo, S, R, P, otros):
    e = tramo(t, .07, .27) * (1 - tramo(t, .50, .64)); P.abre(e)
    R.corre(claves(t, [(.0, .22), (.07, .22), (.2, .0), (.64, .0), (.76, .8), (.88, .12), (.97, .0)]))
    if e > 0: P.abre(e)
    S.hora(claves(t, [(0, .55), (.27, 1), (.64, 1.35), (.80, 2), (.94, 2.86)])); S.aire(t * 5)
    c = claves(t, [(a, b[:3] + b[3] + b[4:]) for a, b in CAM[modo]]); c = (c[0], c[1], c[2], c[3:6], c[6], c[7]); p, m, mm, f = orbita(c); foco = m
    k = tramo(t, .82, .975)
    if t > .80:
        cp, cm, cmm, up = CENIT[modo]; q0 = (m - p).to_track_quat('-Z', 'Y'); d = (Vector(cm) - Vector(cp)).normalized(); r = d.cross(Vector(up)).normalized(); u = r.cross(d); q1 = Matrix((r, u, -d)).transposed().to_quaternion()
        if q0.dot(q1) < 0: q1.negate()
        pos = p.lerp(Vector(cp), k); E.camara(pos, pos + Vector((0, 0, -1)), mez(mm, cmm, k), mez((m - p).length, (Vector(cm) - Vector(cp)).length - .4, k), mez(f, 12, k)); sc.camera.rotation_quaternion = q0.slerp(q1, k)
    else: camara(p, m, mm, foco, f)
    for i, o in enumerate(otros):
        x, y = LUGARES[i + 1]; g = tramo(t, .78 + .010 * (abs(y) + (x > 0) * 1.5), .90 + .010 * (abs(y) + (x > 0) * 1.5)); o.raiz.location = (x + (1 - g) * (7 if x > 0 else -1.5), y + (1 - g) * (math.copysign(9, y) if y else 0), 0)
        for h in [o.raiz, *o.raiz.children_recursive]: h.hide_render = g < .002

# puntos que el sitio señala (se guardan por cuadro, 0..1 en la imagen)
def puntos(R):
    bpy.context.view_layer.update(); r = {}
    def en(n, o, dz=0, i=0):
        q = o.matrix_world @ (sum((Vector(v) for v in o.bound_box), Vector()) / 8) + Vector((0, 0, dz)); w = world_to_camera_view(sc, sc.camera, q); r[n] = [round(w.x, 4), round(1 - w.y, 4), round(w.z, 2)]
    D = bpy.data.objects; en('carro', D['Acama']); en('resortes', D['Ares2']); en('correas', D['Aasa-1']); en('barra', D['Aagarre'])
    for i, (x, y) in enumerate(LUGARES):
        w = world_to_camera_view(sc, sc.camera, Vector((x + 1.2, y, .4))); r[f'l{i}'] = [round(w.x, 4), round(1 - w.y, 4)]
    return r

if __name__ == '__main__':
    cual, modo, sal, W, S = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]); os.makedirs(sal, exist_ok=True); t0 = time.time()
    N = int(sys.argv[7]) if len(sys.argv) > 7 else 1; a = sys.argv[6]
    if ':' in a: N, paso = map(int, a.split(':')); fs = [i for i in range(0, N, paso) if not os.path.exists(f'{sal}/{i:04d}.png')]
    else: fs = [int(x) for x in a.split(',')]
    E.limpia(); materiales(); sala = Sala(); motor(W, round(W * (9 / 16 if modo == 'h' else 16 / 9) / 2) * 2, S)
    R = otros = P = None
    if cual != 'barra': R = Reformer('A', 0, 0); P = Piezas(R)
    if cual == 'arma': otros = [Reformer(f'B{i}', 0, 0, False) for i in range(9)]; [o.corre(0) for o in otros]
    print('ARMADO', round(time.time() - t0, 1), flush=True); pts = {}
    for i in fs:
        t1 = time.time()
        if cual == 'arma':
            t = i / (N - 1); arma(t, modo, sala, R, P, otros); pts[i] = puntos(R)
        elif cual == 'entrada':
            t = i / N; k = (1 - math.cos(TAU * t)) / 2; R.corre(.22 + .5 * k); sala.hora(.55 + .12 * k); sala.aire(t); c = CAM[modo][0][1]; p, m, mm, f = orbita((c[0] + 3.2 * math.sin(TAU * t), c[1], c[2] - .22 * k, *c[3:])); camara(p, m, mm, (1.2, 0, .5), f)
        elif cual == 'barra':
            for z in (1.02, .78): cil('barra', (-1.4, 0, z), (3.8, 0, z), .022, 'roble', bisel=.004)
            for x in (-1.0, 1.2, 3.4): cil('poste', (x, 0, .02), (x, 0, 1.08), .016, 'bronce'); cil('base', (x, 0, .0), (x, 0, .025), .15, 'bronce'); [cil('aro', (x - .03, 0, z), (x + .03, 0, z), .029, 'laton') for z in (1.02, .78)]
            sala.hora(.9); sala.aire(.2); p, m, mm, f = orbita((-34, 6, 4.6 if modo == 'h' else 5.6, (1.35, 0, 1.12), 34, 2.4)); camara(p, m, mm, (.2, 0, 1), f)
        sc.render.filepath = f'{sal}/{i:04d}.png'; bpy.ops.render.render(write_still=True); print('CUADRO', i, round(time.time() - t1, 1), 's', flush=True)
        if pts: json.dump(pts, open(f'{sal}/puntos-{fs[0]}.json', 'w'))
