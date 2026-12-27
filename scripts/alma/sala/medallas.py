# Las cuatro insignias de Studio Alma, en latón y barro esmaltado (Blender · Cycles, fondo transparente).
#   python3 medallas.py <carpeta> <lado en px> <muestras> <cuadros por vuelta> [solo este cuadro]
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sala as S, bpy, bmesh
from estudio import pon, cil, tubo, caja, hexa, MATS
import estudio as E
sc = bpy.context.scene; TAU = math.tau
def forma(n, pts, m, alto=.05, z=0, papa=None, bisel=.018):
    """una silueta cerrada con volumen"""
    cu = bpy.data.curves.new(n, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = alto; cu.bevel_depth = bisel; cu.bevel_resolution = 4; s = cu.splines.new('NURBS'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 0, 1)
    s.use_cyclic_u = True; s.order_u = 4; s.resolution_u = 10; o = pon(bpy.data.objects.new(n, cu), m, papa); o.location.z = z; return o
def toro(n, c, R, r, m, papa, z=0, giro=None):
    o = tubo(n, [(c[0] + R * math.cos(TAU * i / 72), c[1] + R * math.sin(TAU * i / 72), z) for i in range(72)], r, m, papa, cierra=True, res=6); return o
def bola(c, r, m, papa):
    me = bpy.data.meshes.new('bola'); b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=40, v_segments=20, radius=r); b.to_mesh(me); b.free()
    for p in me.polygons: p.use_smooth = True
    o = pon(bpy.data.objects.new('bola', me), m, papa); o.location = c; return o
def hoja(x0, y0, ang, L, A):
    c, s = math.cos(ang), math.sin(ang); b = [(0, 0), (.25, .62), (.6, 1), (.92, .55), (1.06, 0), (.92, -.3), (.6, -.55), (.25, -.4)]; return [(x0 + (u * L) * c - (v * A) * s, y0 + (u * L) * s + (v * A) * c) for u, v in b]
def gota(k, dy=0): return [(x * k, y * k + dy) for x, y in [(0, .62), (.10, .36), (.34, .12), (.40, -.18), (.24, -.44), (0, -.52), (-.24, -.44), (-.40, -.16), (-.26, .10), (-.20, .30), (-.06, .34)]]
def medalla(q):
    r = bpy.data.objects.new('medalla', None); sc.collection.objects.link(r); m = ('e-musgo', 'e-barro', 'e-hueso', 'e-kombu')[q]
    cil('canto', (0, 0, -.085), (0, 0, .085), 1.0, 'laton', r, lados=200, bisel=.03); toro('orilla', (0, 0), .93, .05, 'laton', r, .085); toro('orilla2', (0, 0), .93, .05, 'laton', r, -.085)
    cil('esmalte', (0, 0, -.095), (0, 0, .095), .885, m, r, lados=160, bisel=.012)
    for lado in (1, -1):
        g = bpy.data.objects.new('cara', None); sc.collection.objects.link(g); g.parent = r; g.location.z = .11 * lado; g.rotation_euler = (0, 0 if lado > 0 else math.pi, 0)
        if q == 0:
            tubo('tallo', [(0, -.55, .02), (.01, -.30, .03), (-.015, -.05, .03), (0, .12, .03)], .034, 'laton', g, suave=True); forma('h1', hoja(0, .08, math.radians(38), .52, .20), 'laton', .02, .01, g); forma('h2', hoja(0, -.08, math.radians(150), .46, -.18), 'laton', .02, .01, g)
        if q == 1: forma('f1', gota(1.02), 'laton', .02, .0, g); forma('f2', gota(.52, -.17), m, .03, .03, g)
        if q == 2: [bola((.58 * math.cos(TAU * i / 10 + TAU / 4), .58 * math.sin(TAU * i / 10 + TAU / 4), .0), .105, 'laton', g) for i in range(10)]; toro('c', (0, 0), .27, .035, 'laton', g, .01)
        if q == 3: [toro('t', (.23 * math.cos(TAU * i / 3 + TAU / 4), .23 * math.sin(TAU * i / 3 + TAU / 4)), .33, .042, 'laton', g, .012 + .012 * i) for i in range(3)]
    return r
if __name__ == '__main__':
    sal, W, M, N = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); solo = int(sys.argv[5]) if len(sys.argv) > 5 else None; os.makedirs(sal, exist_ok=True)
    E.limpia(); S.materiales(); S.motor(W, W, M); sc.render.film_transparent = True; sc.view_settings.exposure = .1
    for n, a, b in (('e-musgo', '#7d8a4e', '#93a062'), ('e-barro', '#a8431f', '#c25a30'), ('e-hueso', '#d9c6a2', '#eadcc0'), ('e-kombu', '#2c3a1c', '#3c4d28')): S.material(n, a, b, .3, esc=(2.4, 2.4, 2.4), coat=.7, relieve=.08, dist=.01)
    S.material('laton', '#c98f4e', rug=.24, metal=1)
    def area(loc, a, b, e, c):
        l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y, l.energy, l.color = a, b, e, c; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = loc; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (-S.Vector(loc)).to_track_quat('-Z', 'Y')
    area((-3, -3.4, 3.4), 2.4, 2.4, 190, (1, .9, .76)); area((3.6, -1.5, .6), .8, 3.4, 130, (1, .62, .34)); area((0, -4, -2.6), 4, .6, 50, (1, .8, .6)); area((0, 3.4, 2.6), 3, 1, 160, (1, .7, .42))
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .42, .28, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35
    E.camara((0, -6.2, .5), (0, 0, 0), 85, None, 30); ms = [medalla(q) for q in range(4)]
    for q, r in enumerate(ms):
        for k, o in enumerate(ms): [setattr(h, 'hide_render', k != q) for h in o.children_recursive]
        for i in (range(N // 2) if solo is None else [solo]):   # media vuelta: las dos caras son iguales
            p = f'{sal}/{q}-{i:02d}.png'
            if os.path.exists(p): continue
            r.rotation_mode = 'XYZ'; r.rotation_euler = (math.pi / 2, 0, TAU * i / N); sc.render.filepath = p; bpy.ops.render.render(write_still=True); print('CUADRO', q, i, flush=True)
