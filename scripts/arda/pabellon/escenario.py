# Arma una sala y saca su vista previa montada sobre la ciudad del sitio:
#   blender -b -P escenario.py -- previa <sala> <salida.png> [ancho] [muestras] [singente]
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import personas as P, reparto as R, piezas as Z, salas as A, revelado as V

sc = bpy.context.scene


def motor(muestras=48, limpio=True, rebotes=5):
    sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); [setattr(d, 'use', d.type == 'METAL') for d in pr.devices]
    c = sc.cycles; c.device = 'GPU'; c.samples = muestras; c.use_denoising = limpio; c.max_bounces = rebotes; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 3; c.transparent_max_bounces = 8; c.sample_clamp_indirect = 3; c.caustics_reflective = False; c.caustics_refractive = False; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    sc.render.film_transparent = True; sc.view_settings.view_transform = 'Raw'; sc.render.use_persistent_data = True


def camara(sala, ancho=1200, alto=750, toma=None):
    t = toma or A.TOMAS[sala]; c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('camara', c); sc.collection.objects.link(o); sc.camera = o; c.sensor_fit = 'VERTICAL'; c.angle_y = math.radians(t['fov']); c.clip_start = .02
    o.location = Z.S(*t['pos']); o.rotation_mode = 'XYZ'; o.rotation_euler = (math.pi / 2 + math.radians(t['cab']), 0, -math.radians(t['giro'])); sc.render.resolution_x = ancho; sc.render.resolution_y = alto; sc.render.resolution_percentage = 100; return o


def piso(sala, w=15, d=14.5, zc=-3.9, material=None):
    if sala == 'entrada':
        zc, d = 14.3, 25
    if sala == 'puerta':
        zc, d = 36.06, 18     # llega hasta detrás de la cámara (en celular la toma es más abierta)
    m = material or Z.mat('piso', (.085, .06, .048), .34, tex='mosaico.png', rep=(w / 1.6, d / 1.6), tinte=(.34, .26, .22), relieve=.05, escala=9)
    return Z.plano('piso', 0, 0, zc, w, d, m, hornea=False)


def gente(sala, ids=None):
    for d in R.GENTE:
        if d['sala'] == sala and (ids is None or d['id'] in ids):
            rig, objs = P.coloca(d); Z.CARTELES[d['id']] = dict(objs=objs, x=d['x'], z=d['z'], vivo=1)
            for o in objs:
                if 't-shirt' in o.name:     # la playera va por fuera del pantalón
                    m = o.modifiers.new('fuera', 'DISPLACE'); m.strength = .014; m.mid_level = 0


def copas():
    for i, (x, y, z, e, v) in enumerate(Z.COPAS):
        r = P.copa(Z.S(x, y, z), e)
        if not v:
            bpy.data.objects.remove(r[1]); r = r[:1]
        k = f'copas{round(z / .45)}'     # las que están a la misma distancia van en un solo cartel
        if k in Z.CARTELES:
            c = Z.CARTELES[k]; c['objs'] += r; n = c['n']; c.update(x=(c['x'] * n + x) / (n + 1), z=(c['z'] * n + z) / (n + 1), n=n + 1)
        else:
            Z.CARTELES[k] = dict(objs=list(r), x=x, z=z, vivo=0, n=1)


def previa(sala, sal, ancho=1200, muestras=40, congente=True):
    t0 = time.time(); Z.limpia(); motor(muestras); A.ARMAR[sala](); t1 = time.time(); piso(sala)
    if congente:
        gente(sala)
    copas(); Z.focos_de_prueba(); camara(sala, ancho, int(ancho * .625)); t2 = time.time()
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'; exr = sal.replace('.png', '.exr'); sc.render.filepath = exr; bpy.ops.render.render(write_still=True); t3 = time.time()
    t = A.TOMAS[sala]; f = V.placa(os.path.join(os.environ['ARDA_PLACAS'], t['cielo'] + '.png'), ancho, int(ancho * .625), t['giro'] - t['mundo'], t['cab'], t['fov']); V.revela(exr, sal, f)
    lz = sum(o.type == 'LIGHT' for o in bpy.data.objects); print('PREVIA', sala, 'luces', lz, 'armar', round(t1 - t0, 1), 'gente', round(t2 - t1, 1), 'render', round(t3 - t2, 1), 'objetos', len(bpy.data.objects))


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]
    if a[0] == 'previa':
        previa(a[1], a[2], int(a[3]) if len(a) > 3 else 1200, int(a[4]) if len(a) > 4 else 40, 'singente' not in a)
