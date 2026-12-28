"""El mapa de muestra de K: unas cuadras de juguete, en papel, con el estudio en rosa y su letrero «alma».
   python3 scripts/alma/marca/mapa.py <salida.png> [ancho] [muestras]     (pide bpy). El fondo sale transparente: se pone sobre el papel del sitio."""
import json, math, os, random, sys
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(A, '..')); sys.path.insert(0, os.path.join(A, '../sala'))
import bpy
from mathutils import Vector
import estudio as E, sala as S
sal = os.path.abspath(sys.argv[1]); W = int((sys.argv + [''] * 3)[2] or 1600); M = int((sys.argv + [''] * 4)[3] or 60); sc = bpy.context.scene; E.limpia(); S.materiales(); random.seed(8)
for n, c, r in (('base', '#efe4d4', .9), ('acera', '#fff7ea', .85), ('calle', '#d9cbb8', .9), ('casa', '#fff3e2', .8), ('casa2', '#f3dfc6', .8), ('rosa', '#ff9fb8', .6), ('jito', '#e2401c', .45), ('azul', '#2a47d6', .55), ('vino', '#74122f', .6), ('sol', '#ffc928', .5), ('vidrio', '#5b1230', .2)): S.material(n, c, rug=r, coat=0)
def bloque(n, x, y, z, a, b, h, m, bis=.05):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + h / 2)); o = bpy.context.object; o.scale = (a, b, h); bpy.ops.object.transform_apply(location=False, scale=True); o.name = n
    q = o.modifiers.new('b', 'BEVEL'); q.width = bis; q.segments = 3; E.pon(o, m); return o
def arbol(x, y, m, r=.34):
    bpy.ops.mesh.primitive_cylinder_add(radius=.05, depth=.5, location=(x, y, .35)); E.pon(bpy.context.object, 'vino'); bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=32, ring_count=16, location=(x, y, .5 + r)); o = bpy.context.object; bpy.ops.object.shade_smooth(); E.pon(o, m)
bloque('suelo', 0, 0, -.4, 17, 13, .4, 'calle', .25)
# cuadras (banqueta) y casas; la del centro es la del estudio
CX, CY = (-5.6, 0, 5.6), (-4.2, 0, 4.2)
for i, x in enumerate(CX):
    for j, y in enumerate(CY):
        bloque('acera', x, y, 0, 4.3, 3.1, .12, 'acera', .1)
        if (i, j) == (1, 1): continue
        if (i, j) == (2, 0):   # parque
            for q in range(9): arbol(x - 1.6 + (q % 3) * 1.55 + random.uniform(-.2, .2), y - 1 + (q // 3) * 1 + random.uniform(-.12, .12), random.choice(['azul', 'azul', 'rosa', 'sol']), random.uniform(.3, .46))
            continue
        for u in (-1.45, 0, 1.45):
            for v in (-.76, .76): bloque('casa', x + u, y + v, .12, 1.3, 1.36, random.choice((.3, .4, .5) if y < 1 and x < 1 else (.7, .95, 1.2, 1.55, 1.9)), random.choice(('casa', 'casa', 'casa2')), .04)
# el estudio: planta baja con ventanal, letrero encima
bloque('estudio', 0, .25, .12, 3.5, 2.2, 1.75, 'rosa', .07); bloque('toldo', 0, -.98, 1.02, 3.1, .55, .1, 'jito', .04)
for k in range(4): bloque('vidrio', -1.17 + k * .78, -.86, .22, .62, .06, .72, 'vidrio', .02)
for x in (-1.75, 1.75): arbol(x, -1.3, 'azul', .27)
js = open(os.path.join(A, '../../../src/demo/alma/sitio/marcaLetras.js')).read(); LE = json.loads(js[js.index('LETRAS = ') + 9:js.rindex(';')]); src = open(os.path.join(A, 'cuarto.py')).read(); i = src.index('def contornos'); exec(src[i:src.index('def palabra')], globals())
e = 1.35 / 729; av = lambda l: (LE[l][3] + LE[l][4]) / 2; largo = sum(av(l) for l in 'alma') - 14 * 3; x = -largo * e / 2
for l in 'alma':
    cu = bpy.data.curves.new(l, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = .13; cu.bevel_depth = .012; o = bpy.data.objects.new(l, cu); E.pon(o, 'jito'); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (x, -.35, 1.87)
    for c in contornos(LE[l][0], [(a + b) / 2 for a, b in zip(LE[l][1], LE[l][2])]):
        if abs(c[0][0] - c[-1][0]) + abs(c[0][1] - c[-1][1]) < .01: c = c[:-1]
        sp = cu.splines.new('POLY'); sp.points.add(len(c) - 1); sp.use_cyclic_u = True
        for pt, (a, b) in zip(sp.points, c): pt.co = (a * e, b * e, 0, 1)
    x += (av(l) - 14) * e
# el globo que señala el estudio
bpy.ops.mesh.primitive_uv_sphere_add(radius=.62, segments=48, ring_count=24, location=(0, .45, 5.05)); o = bpy.context.object; bpy.ops.object.shade_smooth(); E.pon(o, 'azul'); bpy.ops.mesh.primitive_cone_add(radius1=.5, radius2=.02, depth=1.15, vertices=64, location=(0, .45, 4.17), rotation=(math.pi, 0, 0)); o = bpy.context.object; bpy.ops.object.shade_smooth(); E.pon(o, 'azul')
bpy.ops.mesh.primitive_uv_sphere_add(radius=.27, segments=32, ring_count=16, location=(-.33, -.06, 5.42)); o = bpy.context.object; bpy.ops.object.shade_smooth(); E.pon(o, 'acera')
# el camino: puntos amarillos que doblan la esquina y llegan a la puerta
for x, y in [(-2.8, -6 + q * .62) for q in range(7)] + [(-2.8 + q * .56, -2.1) for q in range(1, 6)]:
    bpy.ops.mesh.primitive_cylinder_add(radius=.19, depth=.09, location=(x, y, .06)); E.pon(bpy.context.object, 'sol')
l = bpy.data.lights.new('sol', 'SUN'); o = bpy.data.objects.new('sol', l); sc.collection.objects.link(o); o.rotation_euler = Vector((.62, .55, -.75)).to_track_quat('-Z', 'Y').to_euler(); l.energy = 3.3; l.angle = math.radians(2); l.color = (1, .94, .85)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, .97, .95, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62
S.motor(W, round(W * .8 / 2) * 2, M); sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.view_settings.exposure = -.2; sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
ca = bpy.data.cameras.new('c'); ca.type = 'ORTHO'; ca.ortho_scale = 20; ca.shift_x = .04; o = bpy.data.objects.new('c', ca); sc.collection.objects.link(o); d = Vector((-.62, -1, .92)); o.location = d * 20 + Vector((0, 0, .7)); o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o; sc.render.filepath = sal; bpy.ops.render.render(write_still=True)
