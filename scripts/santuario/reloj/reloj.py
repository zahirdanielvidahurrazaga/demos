"""Los relojes de la demo: caja, vidrio, corona y correa. Son genéricos, de ninguna marca. Salen con fondo transparente y la pantalla apagada: lo que se ve adentro lo dibuja la app encima.
python reloj.py <cuadrado|redondo|pulsera|anillo> <elite|santuario|cancun> <salida.png> --w --h --m [--vista frente|tres]
Una unidad son 100 puntos de la pantalla del reloj (app/reloj/reloj.css): la caja cuadrada mide 2.32 x 2.76 y la redonda 2.54."""
import bpy, math, argparse, time, sys
from mathutils import Vector
ap = argparse.ArgumentParser(); ap.add_argument('que'); ap.add_argument('de'); ap.add_argument('sal'); ap.add_argument('--w', type=int, default=584); ap.add_argument('--h', type=int, default=1032); ap.add_argument('--m', type=int, default=48); ap.add_argument('--vista', default='frente'); ap.add_argument('--fuente', default=''); ap.add_argument('--ex', default=''); A = ap.parse_args()
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; R = A.que == 'redondo'

def mat(n, color, rug, metal=0., capa=0., piel=0., esc=60., aniso=0.):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = capa; b.inputs['Coat Roughness'].default_value = .06; b.inputs['Anisotropic'].default_value = aniso
    if piel:
        tc = nt.nodes.new('ShaderNodeTexCoord'); no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = esc; no.inputs['Detail'].default_value = 8; bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = piel; bu.inputs['Distance'].default_value = .012; nt.links.new(tc.outputs['Object'], no.inputs['Vector']); nt.links.new(no.outputs['Fac'], bu.inputs['Height']); nt.links.new(bu.outputs['Normal'], b.inputs['Normal'])
    return m
def luce(n, color, f):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = (*color, 1); b.inputs['Emission Strength'].default_value = f; return m
def malla(n, v, c, m, suave=True):
    me = bpy.data.meshes.new(n); me.from_pydata(v, [], c); me.validate(); me.update(); o = bpy.data.objects.new(n, me); s.collection.objects.link(o); me.materials.append(m)
    if suave: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    return o
def contorno():
    N = 480
    if R: return [(1.27 * math.cos(t), 1.27 * math.sin(t)) for t in (2 * math.pi * i / N for i in range(N))]
    W, H, c, n = 1.16, 1.38, .84, 2.42; p = []; k = N // 4   # esquinas que entran y salen sin quiebre
    for sx, sy, v in ((1, 1, 0), (-1, 1, 1), (-1, -1, 0), (1, -1, 1)):
        e = []
        for i in range(k):
            t = (i / (k - 1)) * math.pi / 2; x = W - c + c * math.cos(t) ** (2 / n); y = H - c + c * math.sin(t) ** (2 / n); e.append((sx * x, sy * y))
        p += e[::-1] if v else e
    q = []   # parejo, para que la orilla se sombree lisa
    L = [0]
    for i in range(len(p)): a, b = p[i], p[(i + 1) % len(p)]; L.append(L[-1] + math.dist(a, b))
    j = 0
    for i in range(N):
        d = L[-1] * i / N
        while L[j + 1] < d: j += 1
        a, b = p[j % len(p)], p[(j + 1) % len(p)]; f = (d - L[j]) / max(1e-9, L[j + 1] - L[j]); q.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f))
    return q
BASE = contorno(); NOR = []
for i in range(len(BASE)):
    a, b = BASE[i - 2], BASE[(i + 2) % len(BASE)]; tx, ty = b[0] - a[0], b[1] - a[1]; l = math.hypot(tx, ty); NOR.append((ty / l, -tx / l))
def torno(n, perfil, m, tapa=False):
    v = []; c = []; N = len(BASE)
    for d, z in perfil: v += [(p[0] - q[0] * d, p[1] - q[1] * d, z) for p, q in zip(BASE, NOR)]
    for r in range(len(perfil) - 1):
        for i in range(N): j = (i + 1) % N; c.append((r * N + i, r * N + j, (r + 1) * N + j, (r + 1) * N + i))
    if tapa: c.append(tuple(range((len(perfil) - 1) * N, len(perfil) * N)))
    return malla(n, v, c, m)
def curva(pts, pasos=14):   # Catmull-Rom
    o = []; P = [pts[0]] + list(pts) + [pts[-1]]
    for i in range(1, len(P) - 2):
        for k in range(pasos):
            t = k / pasos; a, b, c, d = P[i - 1], P[i], P[i + 1], P[i + 2]; o.append(tuple(.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in range(len(b))))
    return o + [pts[-1]]
def correa(signo, pts, m, hilo=None, hoyos=0):
    """pts = [(y, z, ancho, grueso)]; se barre una sección de orillas redondas."""
    q = curva(pts); v = []; c = []; sec = []; K = 40
    for i in range(K): t = 2 * math.pi * i / K; sec.append((math.copysign(abs(math.cos(t)) ** .22, math.cos(t)), math.copysign(abs(math.sin(t)) ** .62, math.sin(t))))
    marcos = []
    for i, (y, z, w, g) in enumerate(q):
        a, b = q[max(0, i - 1)], q[min(len(q) - 1, i + 1)]; dy, dz = b[0] - a[0], b[1] - a[1]; l = math.hypot(dy, dz) or 1; ny, nz = -dz / l, dy / l; marcos.append((y, z, ny, nz, dy / l, dz / l, w, g))
        for u, h in sec: v.append((u * w / 2, signo * (y + ny * h * g / 2), z + nz * h * g / 2))
    for r in range(len(q) - 1):
        for i in range(K): j = (i + 1) % K; f = (r * K + i, r * K + j, (r + 1) * K + j, (r + 1) * K + i); c.append(f if signo < 0 else f[::-1])
    o = malla('correa', v, c, m); d = 0; sig = .10; lado = 0
    if hilo:   # costura: puntadas cortas, en la cara de afuera
        for i in range(1, len(marcos)):
            a, b = marcos[i - 1], marcos[i]; d += math.hypot(b[0] - a[0], b[1] - a[1])
            while d > sig:
                sig += .092; y, z, ny, nz, ty, tz, w, g = b
                for x in (-1, 1): bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1, location=(x * (w / 2 - .105), signo * (y + ny * (g / 2 + .001)), z + nz * (g / 2 + .001))); h = bpy.context.object; h.scale = (.0085, .030, .0085); h.rotation_euler = (math.atan2(tz, ty) * signo, 0, 0); h.data.materials.append(hilo); bpy.ops.object.shade_smooth()
    return o
def caja(n, x0, x1, y0, y1, z0, z1, m, r):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); o = bpy.context.object; o.scale = (x1 - x0, y1 - y0, z1 - z0); bpy.ops.object.transform_apply(scale=True); b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = 8; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

# titanio claro y piel azul noche en Elite; caja negra con costura roja en Santuario; acero y arena en Cancún
METAL = {'elite': ((.50, .485, .46), .27), 'santuario': ((.030, .030, .032), .30), 'cancun': ((.78, .75, .70), .16)}[A.de]
metal = mat('metal', METAL[0], METAL[1], 1., aniso=.4); canto = mat('canto', tuple(min(1, x * 1.35 + .02) for x in METAL[0]), .10, 1.); negro = mat('negro', (.0025, .0026, .003), .035, 0., 1.)
piel = {'elite': mat('piel', (.011, .022, .040), .60, piel=.34, esc=34), 'santuario': mat('piel', (.0075, .0075, .008), .50, piel=.20, esc=90), 'cancun': mat('piel', (.50, .40, .285), .60, piel=.26, esc=60)}[A.de]
hilo = mat('hilo', {'elite': (.10, .17, .26), 'santuario': (.60, .012, .016), 'cancun': (.80, .72, .60)}[A.de], .6); acento = mat('acento', {'elite': (.20, .46, .70), 'santuario': (.70, .012, .016), 'cancun': (.85, .30, .06)}[A.de], .3)

if A.que in ('cuadrado', 'redondo'):
    torno('cuerpo', [(.30, -.40), (.15, -.385), (.065, -.33), (.022, -.25), (.004, -.15), (0, -.05), (0, .02), (.007, .066), (.021, .098), (.038, .116), (.046, .120)], metal)
    torno('filo', [(.046, .120), (.050, .128), (.058, .131), (.064, .127), (.066, .10)], canto)
    torno('vidrio', [(.066, .09), (.068, .130), (.074, .150), (.087, .172), (.108, .190), (.145, .203), (.200, .211), (.30, .2155), (.50, .2175)], negro, True)
    X, Y = (1.27, 1.27) if R else (1.16, 1.38)
    def corona(ang, r, largo):
        ca, sa = math.cos(ang), math.sin(ang); N = 220; v = []; c = []; per = [(0., r * .86, 0), (.014, r * .97, 1), (largo * .80, r * .97, 1), (largo * .93, r * .90, 0), (largo, r * .74, 0), (largo + .004, r * .60, 0)]
        for d, q, dientes in per:
            for i in range(N): t = 2 * math.pi * i / N; k = q * (1 + (.030 * math.cos(t * 44) if dientes else 0)); u, w = k * math.cos(t), k * math.sin(t) - .035; x = X + d - .012; v.append((x * ca - u * sa, x * sa + u * ca, w))
        for g in range(len(per) - 1):
            for i in range(N): j = (i + 1) % N; c.append((g * N + i, g * N + j, (g + 1) * N + j, (g + 1) * N + i))
        c.append(tuple(range((len(per) - 1) * N, len(per) * N))); malla('corona', v, c, metal)
        bpy.ops.mesh.primitive_torus_add(major_radius=r * .87, minor_radius=.010, major_segments=90, location=((X + .004) * ca, (X + .004) * sa, -.035), rotation=(0, math.pi / 2, ang)); bpy.context.object.data.materials.append(acento)
    if R:
        corona(0, .165, .150)
        for g in (1, -1):
            o = caja('boton', -.03, .075, -.15, .15, -.10, .03, metal, .035); o.rotation_euler = (0, 0, g * math.radians(31)); o.location = (1.27 * math.cos(g * math.radians(31)), 1.27 * math.sin(g * math.radians(31)), -.035); o.data.transform(__import__('mathutils').Matrix.Translation((-.0125 + .012, 0, 0))) if False else None
    else:
        o = corona(0, .185, .140); [setattr(x, 'location', x.location + Vector((0, .46, 0))) for x in s.objects if x.name.startswith(('corona', 'Torus'))]
        caja('boton', X - .03, X + .050, -.63, -.13, -.105, .035, metal, .03)
    w = 1.30 if R else 1.62; y0 = Y - .16
    P = [(y0, -.13, w, .20), (Y + .03, -.125, w, .20), (Y + .30, -.165, w - .03, .165), (Y + .62, -.36, w - .09, .150), (Y + .86, -.78, w - .16, .145), (Y + .95, -1.35, w - .22, .145), (Y + .90, -2.0, w - .26, .145)]
    for g in (1, -1): correa(g, P, piel, hilo)
elif A.que == 'pulsera':
    def aro_(rx, ry, w, g, m, a0=0, a1=2 * math.pi, fuera=0., n=200, sec=48):
        v = []; c = []
        for i in range(n + 1):
            t = a0 + (a1 - a0) * i / n; cx, cz = math.sin(t), math.cos(t)
            for k in range(sec):
                e = 2 * math.pi * k / sec; u = math.copysign(abs(math.cos(e)) ** .25, math.cos(e)) * w / 2; h = math.copysign(abs(math.sin(e)) ** .6, math.sin(e)) * g / 2 + fuera; v.append(((rx + h) * cx, u, (ry + h) * cz))
        for i in range(n):
            for k in range(sec): l = (k + 1) % sec; c.append((i * sec + k, i * sec + l, (i + 1) * sec + l, (i + 1) * sec + k))
        return malla('aro', v, c, m)
    aro_(1.12, .96, .58, .10, piel); aro_(1.12, .96, .60, .15, metal, -.42, .42, .05); aro_(1.12, .96, .50, .05, negro, -.36, .36, .125)
else:
    v = []; c = []; n = 260; sec = 40
    for i in range(n):
        t = 2 * math.pi * i / n
        for k in range(sec): e = 2 * math.pi * k / sec; u = math.copysign(abs(math.cos(e)) ** .62, math.cos(e)) * .24; h = math.copysign(abs(math.sin(e)) ** .8, math.sin(e)) * .075; v.append(((.86 + h) * math.sin(t), u, (.86 + h) * math.cos(t)))
    for i in range(n):
        for k in range(sec): l = (k + 1) % sec; j = (i + 1) % n; c.append((i * sec + k, i * sec + l, j * sec + l, j * sec + k))
    malla('anillo', v, c, metal)
    for a in (-.35, 0, .35): bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=.07, location=(.795 * math.sin(math.pi + a), 0, .795 * math.cos(math.pi + a))); bpy.context.object.data.materials.append(negro)

if A.vista == 'tres' and A.que in ('cuadrado', 'redondo'):   # prendido, para la pantalla de conectar
    az = luce('hora', (.93, .96, 1.), 2.2); co_ = luce('ac', {'elite': (.18, .52, .95), 'santuario': (1., .03, .03), 'cancun': (1., .30, .05)}[A.de], 3.)
    def letra(t, y, tam, m):
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = t; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.size = tam; cu.extrude = .0005
        if A.fuente: cu.font = bpy.data.fonts.load(A.fuente)
        o = bpy.data.objects.new('t', cu); o.location = (0, y, .2205); s.collection.objects.link(o); cu.materials.append(m)
    letra('10:30', .03, .62, az); r0 = .86 if R else .80; n = 160; f = .72
    for a0, a1, m in ((0, f, co_), (f + .03, .97, luce('resto', (.25, .30, .36), .35))):
        v = []; c = []; q = 120
        for i in range(q + 1): t = math.pi / 2 - 2 * math.pi * (a0 + (a1 - a0) * i / q); v += [(r0 * math.cos(t), r0 * math.sin(t), .2205), ((r0 + .075) * math.cos(t), (r0 + .075) * math.sin(t), .2205)]
        for i in range(q): c.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
        malla('aro', v, c, m, False)

w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.020, .022, .026, 1)
def luz(pos, a, f, tx, ty, color=(1, 1, 1)):
    d = bpy.data.lights.new('l', 'AREA'); d.shape = 'RECTANGLE'; d.size = tx; d.size_y = ty; d.energy = f; d.color = color; o = bpy.data.objects.new('l', d); o.location = pos; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Vector(a) - Vector(pos)).to_track_quat('-Z', 'Y'); s.collection.objects.link(o); return o
luz((-5.2, 1.2, 3.0), (0, 0, 0), 420, 1.5, 6.5, (.93, .96, 1)); luz((5.4, -.4, 2.4), (0, 0, 0), 250, .9, 6., (1, .97, .93)); luz((0, 6.2, 3.4), (0, .6, -.4), 340, 5., 1.5); luz((.6, -6., 2.2), (0, -.6, -.4), 130, 4., 1.); luz((-1.5, 2.5, 9), (0, 0, 0), 230, 3., 3.).visible_glossy = False
C = ((0, 0, 17.2), (0, 0, 0)); cam = bpy.data.cameras.new('c'); cam.sensor_fit = 'HORIZONTAL'; ancho = 2.92 if not R else 3.14   # a la altura del vidrio, el cuadro mide 292 (o 314) puntos
if A.vista == 'tres': C = ({'pulsera': (3.2, 3.0, 8.4), 'anillo': (3.4, 3.9, 7.6)}.get(A.que, (-4.6, 1.9, 8.4)), (0, 0, -.16)); ancho = {'pulsera': 3.1, 'anillo': 2.7}.get(A.que, 3.7)
dist = (Vector(C[0]) - Vector(C[1])).length - (.13 if A.vista == 'frente' else 0); cam.sensor_width = 36; cam.lens = 36 * dist / ancho; cam.clip_end = 60
co = bpy.data.objects.new('c', cam); s.collection.objects.link(co); co.location = C[0]; co.rotation_mode = 'QUATERNION'; co.rotation_quaternion = (Vector(C[1]) - Vector(C[0])).to_track_quat('-Z', 'Y'); s.camera = co
if A.vista == 'tres' and A.que in ('cuadrado', 'redondo'):   # derecho: lo de arriba del reloj queda arriba
    z = (Vector(C[0]) - Vector(C[1])).normalized(); x = Vector((.10, 1, 0)).cross(z).normalized(); y = z.cross(x); co.rotation_quaternion = __import__('mathutils').Matrix((x, y, z)).transposed().to_quaternion()
r = s.render; r.engine = 'CYCLES'; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.resolution_x, r.resolution_y = A.w, A.h; r.filepath = A.sal; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .25
c = s.cycles; c.samples = A.m; c.use_adaptive_sampling = True; c.adaptive_threshold = .012; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.sample_clamp_indirect = 6.
exec(A.ex); t = time.time(); bpy.ops.render.render(write_still=True); print('listo', A.sal, round(time.time() - t, 1), flush=True)
