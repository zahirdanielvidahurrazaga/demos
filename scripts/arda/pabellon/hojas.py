# Hojas fuera de foco para el PRIMER PLANO (lo que en cine se pone pegado al lente para dar profundidad):
#   blender -b -P hojas.py -- <salida.exr> [lado] [muestras] [modelo] [escala] [altura] [giro]
# Sale con transparencia; empaca.py la guarda como hojas.avif
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import piezas as Z, escenario as E
from piezas import S, AMBAR, CALIDA

a = sys.argv[sys.argv.index('--') + 1:]
sal = a[0]; lado = int(a[1]) if len(a) > 1 else 768; mues = int(a[2]) if len(a) > 2 else 128
ident = a[3] if len(a) > 3 else 'potted_plant_02'; esc = float(a[4]) if len(a) > 4 else 2.0; alto = float(a[5]) if len(a) > 5 else 1.42; giro = float(a[6]) if len(a) > 6 else 20
sc = bpy.context.scene; Z.limpia(); E.motor(mues)
Z.cielo((.01, .016, .05), (.05, .035, .11), (.16, .07, .12), .5)
objs = Z.modelo(ident, 0, 0, 0, giro, esc)
bpy.context.view_layer.update()
for o in list(bpy.data.objects):     # sin maceta ni tierra: solo el follaje
    if o.type == 'MESH' and o.name.endswith(('_dirt', '_pot')):
        bpy.data.objects.remove(o)
hoja = next(o for o in bpy.data.objects if o.type == 'MESH')
for dx, dz, r, e in ((-.62, -.25, 130, 1.12), (-.5, .22, 250, .86)):     # dos ramas más, para que llene la esquina
    q = hoja.copy(); bpy.context.collection.objects.link(q); q.matrix_world = Z.marco(dx, 0, dz, r) @ __import__('mathutils').Matrix.Scale(e, 4) @ hoja.matrix_world
# contraluz tibio por atrás y a un lado, relleno azul muy bajo: de cerca casi es silueta
q = Z.area((1.4, 2.2, -1.6), (-.3, alto - .2, 0), CALIDA, 230, .7); q.visible_camera = False
q = Z.area((-1.8, 1.2, -.9), (-.2, alto - .2, 0), AMBAR, 70, .7); q.visible_camera = False
c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('camara', c); sc.collection.objects.link(o); sc.camera = o; c.angle = math.radians(52); c.clip_start = .02
o.location = S(0, alto, 1.25); o.rotation_mode = 'XYZ'; o.rotation_euler = (math.pi / 2, 0, 0)
c.dof.use_dof = True; c.dof.focus_distance = 7; c.dof.aperture_fstop = .85
sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = lado; sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.color_depth = '16'; sc.render.filepath = sal
bpy.ops.render.render(write_still=True)
import numpy as np
im = bpy.data.images.load(sal, check_existing=False); w, h = im.size; p = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(p); np.save(sal.replace('.exr', '.npy'), p.reshape(h, w, 4)[::-1].astype(np.float16)); print('HOJAS LISTO')
