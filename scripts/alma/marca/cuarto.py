"""La sala de K, pintada entera del color de cada ritmo. Reutiliza el reformer de ../estudio.py.
   python3 scripts/alma/marca/cuarto.py <soltar|fluir|activar> <h|v> <carpeta> [ancho] [muestras] [paso]     (pide bpy)
Son N cuadros que se repiten: los carros corren uno tras otro, como una ola que cruza la sala. Si se corta, sigue donde iba.
lugares.json: dónde queda cada reformer en la imagen (0..1). Se empaca con cuarto-video.py."""
import json, math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../sala'))
import bpy
from mathutils import Vector
import estudio as E, sala as S
from estudio import caja, cil, MATS, Reformer, hexa
cual, modo, sal = sys.argv[1:4]; a = sys.argv[4:] + ['', '', '']; W = int(a[0] or 1600); M = int(a[1] or 40); PASO = int(a[2] or 1); N = 48; sc = bpy.context.scene
# muro y piso, estructura, tapiz, detalle
C = {'soltar': ('#ff9fb8', '#ffc2d0', '#e2401c', '#ffd23f'), 'fluir': ('#2a47d6', '#5c74e8', '#ff9fb8', '#ffd23f'), 'activar': ('#74122f', '#9c3350', '#ff9fb8', '#ffd23f')}[cual]; C = tuple(os.environ['COLORES'].split(',')) if os.environ.get('COLORES') else C   # COLORES='#muro,#estructura,#tapiz,#detalle' para probar otros
E.limpia(); S.materiales()
for n, c, r in (('muro', C[0], .85), ('piso', C[0], .5), ('roble', C[1], .5), ('piel', C[2], .55), ('algodon', C[3], .9), ('bronce', C[1], .4), ('hule', C[2], .7), ('vivo', C[2], .5)): S.material(n, c, rug=r, coat=.1 if n == 'piso' else 0)
CX = 2.6; caja('piso', (CX, 0, -.05), (40, 40, .1), 'piso', 0)
# muro del fondo con curva, sin esquina
me = bpy.data.meshes.new('ciclorama'); v = []; f = []; R = 1.6; Y = 5.6; perfil = [(-24, 0), (0, 0)] + [(R * math.sin(a), R - R * math.cos(a)) for a in [math.pi / 2 * i / 24 for i in range(1, 25)]] + [(R, 12)]
for y, z in perfil: v += [(CX - 20, Y - R + y, z + .002), (CX + 20, Y - R + y, z + .002)]
for i in range(len(perfil) - 1): f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
me.from_pydata(v, [], f); [setattr(p, 'use_smooth', True) for p in me.polygons]; E.pon(bpy.data.objects.new('ciclorama', me), 'muro')
rs = [Reformer(f'R{i}', x, y, i == 0) for i, (x, y) in enumerate(S.LUGARES)]
def ola(k):
    for r, (x, y) in zip(rs, S.LUGARES): r.corre(.40 + .38 * math.sin(math.tau * (k / N - y * .085 - x * .05)))
# la palabra del ritmo, de bulto y de pie: respira igual que la marca (../../../src/demo/alma/sitio/marcaLetras.js)
js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../src/demo/alma/sitio/marcaLetras.js')).read(); LE = json.loads(js[js.index('LETRAS = ') + 9:js.rindex(';')]); h = modo == 'h'; ANCHO = 10.4 if h else 6.6
S.material('letra', C[2], rug=.5); obj = []
def contornos(ops, p):
    i = 0; r = []; c = []
    def xy():
        nonlocal i; i += 2; return p[i - 2], p[i - 1]
    for o in ops:
        if o == 'M': c = [xy()]
        elif o == 'L': c.append(xy())
        elif o in 'QC':
            a0 = c[-1]; q = [xy() for _ in range(2 if o == 'Q' else 3)]
            for k in range(1, 15):
                t = k / 14; u = 1 - t; c.append(tuple(u * u * a0[z] + 2 * u * t * q[0][z] + t * t * q[1][z] if o == 'Q' else u ** 3 * a0[z] + 3 * u * u * t * q[0][z] + 3 * u * t * t * q[1][z] + t ** 3 * q[2][z] for z in (0, 1)))
        else: r.append(c)
    return r
def palabra(k):
    t = math.tau * k / N; n = len(cual); AIRE = -14; pide = [.5 + .5 * math.sin(t + i * 2.1) for i in range(n)]; av = lambda l, q: LE[l][3] + (LE[l][4] - LE[l][3]) * q; medio = sum(av(l, .5) for l in cual) + AIRE * (n - 1); e = min(ANCHO / medio, (3.05 if h else 2.4) / 729)
    for _ in range(8):
        falta = medio - sum(av(l, q) for l, q in zip(cual, pide)) - AIRE * (n - 1); da = sum(LE[l][4] - LE[l][3] for l, q in zip(cual, pide) if (q < 1 if falta > 0 else q > 0))
        if not da or abs(falta) < .5: break
        pide = [min(1, max(0, q + falta / da)) for q in pide]
    x = CX + (-.5 if h else 1.24) - medio * e / 2   # parada: al centro de la PANTALLA (la sala va en diagonal; si va al centro de las camas se ve cargada a la izquierda)
    for i, (l, q) in enumerate(zip(cual, pide)):
        if i >= len(obj):
            cu = bpy.data.curves.new(f'l{i}', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = .19; cu.bevel_depth = .012; cu.bevel_resolution = 2; o = bpy.data.objects.new(f'l{i}', cu); E.pon(o, 'letra'); o.rotation_euler = (math.pi / 2, 0, 0); obj.append(o)
        cu = obj[i].data; cu.splines.clear()
        for c in contornos(LE[l][0], [a + (b - a) * q for a, b in zip(LE[l][1], LE[l][2])]):
            if (abs(c[0][0] - c[-1][0]) + abs(c[0][1] - c[-1][1])) < .01: c = c[:-1]
            sp = cu.splines.new('POLY'); sp.points.add(len(c) - 1); sp.use_cyclic_u = True
            for pt, (a, b) in zip(sp.points, c): pt.co = (a * e, b * e, 0, 1)
        obj[i].location = (x, 4.75, .0); x += (av(l, q) + AIRE) * e
# sol de lado, con la sombra de una ventana
az, el = math.radians(-38), math.radians(33); d = Vector((-math.cos(el) * math.cos(az), -math.cos(el) * math.sin(az), -math.sin(el))); l = bpy.data.lights.new('sol', 'SUN'); o = bpy.data.objects.new('sol', l); sc.collection.objects.link(o); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); l.energy = 4.6; l.angle = math.radians(1.1); l.color = (1, .93, .82)
n = Vector((math.cos(az), math.sin(az), 0)); t = Vector((-n.y, n.x, 0)); base = Vector((CX, 0, 0)) + n * 11
def liston(u, z, a, h):
    bpy.ops.mesh.primitive_cube_add(size=1, location=base + t * u + Vector((0, 0, z))); q = bpy.context.object; q.scale = (.08, a, h); q.rotation_euler[2] = math.atan2(n.y, n.x); q.visible_camera = False; q.visible_diffuse = False; q.visible_glossy = False
for u in (-7.2, -4.8, -2.4, 0, 2.4, 4.8, 7.2): liston(u, 7, .22, 9)
liston(0, 7.6, 18, .2); liston(0, 2.6, 18, 1.4)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, .97, .95, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62
# shift_x corre toda la imagen parada .05 a la izquierda, sin girarla: así las camas dejan el mismo aire de los dos lados
h = modo == 'h'; S.motor(W, round((W * 9 / 16 if h else W * 16 / 9) / 2) * 2, M); sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = -.25; sc.cycles.diffuse_bounces = 4
E.camara(*(((-1.6, -11.6, 6.9), (.55, .9, .72), 37, 13, 11) if h else ((1.1, -11.6, 10.2), (2.68, -.35, 0), 45, 14, 11))); sc.camera.data.shift_x = 0 if h else .028; os.makedirs(sal, exist_ok=True); bpy.context.view_layer.update()
json.dump([[round(q.x, 4), round(1 - q.y, 4)] for q in (S.world_to_camera_view(sc, sc.camera, Vector((x + .95, y, .43))) for x, y in S.LUGARES)], open(f'{sal}/lugares.json', 'w'))
for k in range(0, N, PASO):
    a = os.path.abspath(f'{sal}/{k:04d}.png')
    if os.path.exists(a): continue
    ola(k); palabra(k); sc.render.filepath = a; bpy.ops.render.render(write_still=True); print('CUADRO', cual, modo, k, flush=True)
