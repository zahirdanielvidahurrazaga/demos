# ─────────────────────────────────────────────────────────────────────────────
# LAS CINCO SALAS + la entrada: qué hay en cada una y cómo se ilumina.
# Coordenadas del sitio. La cámara está en +z viendo hacia -z; el pretil en -11.05.
# TOMAS: posición, giro (° a la derecha), cabeceo (° arriba), lente (° vertical) y
# `mundo` = cuánto se gira la ciudad para que la Estrella quede en su lugar.
# ─────────────────────────────────────────────────────────────────────────────
import math, os
from piezas import *
import piezas as Z

CUADROS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/arda/cuadros/')   # las pinturas del calendario

TOMAS = {
    'mirador': dict(pos=(-.5, 1.6, 6.2), giro=-5.5, cab=4.6, fov=36, mundo=7.5, cielo='noche'),
    'arte': dict(pos=(-.3, 1.5, 4.2), giro=2, cab=3.6, fov=35, mundo=13.8, cielo='noche'),
    'neon': dict(pos=(-.3, 1.5, 4.2), giro=2, cab=3.6, fov=35, mundo=13.8, cielo='neon'),
    'taller': dict(pos=(-.5, 1.72, 3.3), giro=-3, cab=1.8, fov=35, mundo=15, cielo='tarde'),
    'privada': dict(pos=(.3, 1.42, 3.5), giro=-6.5, cab=3.4, fov=37, mundo=6.5, cielo='noche'),
    'puerta': dict(pos=(0, 2.0, 36.2), giro=0, cab=4.6, fov=36, mundo=4.2, cielo='noche'),
    'entrada': dict(pos=(.2, 2.0, 25.6), giro=0, cab=2, fov=38, mundo=7.5, cielo='noche'),
}
CIELOS = {'noche': ('#02030A', '#0C1030', '#3B2A4C'), 'neon': ('#010006', '#08031A', '#26093C'), 'tarde': ('#16224E', '#5A4478', '#F2955A'), 'ocaso': ('#070B22', '#251E48', '#8A4A52')}
FORRO = {'noche': 2.6, 'neon': 1.0, 'tarde': .8, 'ocaso': 1.05}


def ambiente(n):
    cielo(*[hexlin(c) for c in CIELOS[n]], k=FORRO[n])


def contraluz(z=-7.6, x=5.4, w=620, frio=110, meta=(0, 1.2, -2.6), color=CALIDA, color_izq=None):
    """dos luces cálidas por detrás (dibujan la orilla del pelo y los hombros) y un relleno frío y suave de frente"""
    for s in (-1, 1):
        q = area((s * x, 3.5, z), meta, color_izq if color_izq and s < 0 else color, w, 1.1); q.visible_glossy = False
    q = area((-3.5, 3.4, 5.5), meta, (.42, .5, 1), frio, 4); q.visible_glossy = False


def plantas(*l):
    for i, (x, z, m, e) in enumerate(l):
        modelo(m, x, 0, z, i * 1.9 + x, e, cartel=f'planta{i}')


def arco(R, alto, k=48):
    """contorno de un arco de medio punto (de abajo a la izquierda, por arriba, a abajo a la derecha)"""
    return [(-R, .0)] + [(-R * math.cos(math.pi * i / k), alto + R * math.sin(math.pi * i / k)) for i in range(k + 1)] + [(R, .0)]


def mirador():
    ambiente('noche')
    R, H = 2.9, 3.25
    aplanado = mat('aplanado', (.5, .26, .15), .9, ruido=.28, escala=.8, relieve=.5)
    muro = curva2d('muro', [[(-13, 0), (-13, 9), (13, 9), (13, 0)], arco(R, H)[::-1]], .32, aplanado, .012, peso=.6); muro.matrix_world = Matrix.Translation(S(0, 0, -6.32))
    cor = curva2d('cornisa', [[(-13.2, 0), (-13.2, .16), (13.2, .16), (13.2, 0)]], .42, mat('cornisa', (.32, .17, .1), .8, ruido=.2), .02, peso=.4); cor.matrix_world = Matrix.Translation(S(0, 9, -6.32))
    # marco de latón y filo interior con luz
    lt = LATON(); a = arco(R + .13, H); b = arco(R, H)
    m = curva2d('marco', [a + b[::-1]], .035, lt, .012, peso=1.4); m.matrix_world = Matrix.Translation(S(0, 0, -5.97))
    # zoclo
    for s in (-1, 1):
        caja('zoclo', s * (R + .13 + 3.63), .09, -5.97, 7.2, .18, .05, NOGAL(), .008, peso=.6)
    q = area((0, 8.8, -5.55), (0, 4.5, -5.99), CALIDA, 190, 22, .06); q.visible_glossy = False; q.visible_camera = False
    # apliques: luz hacia arriba y hacia abajo que peina el aplanado
    for s in (-1, 1):
        x = s * 4.25; caja('placa', x, 2.55, -5.975, .11, .34, .03, lt, .01); cil('tubo', (x, 2.38, -5.86), (x, 2.72, -5.86), .045, .045, lt, 20)
        spot((x, 2.74, -5.84), (x, 5.2, -5.98), CALIDA, 34, 74, .7, .035); spot((x, 2.36, -5.84), (x, .2, -5.98), CALIDA, 26, 74, .7, .035); FLAMAS.append((x, 2.75, -5.8, .22, 2)); FLAMAS.append((x, 2.35, -5.8, .2, 2))
        spot((s * 3.35, .06, -5.72), (s * 3.12, 3.2, -6), AMBAR, 26, 60, .9, .04)     # del piso hacia el marco
        spot((s * 7.6, .06, -5.6), (s * 7.4, 4, -6), AMBAR, 20, 80, .9, .05)
    # tapete y farolitos
    plano('tapete', 0, .008, -.4, 2.2, 11.6, mat('tapete', tex='tapete.png', rug=.95, tinte=(.75, .6, .5)), 0, peso=1.1)
    for s in (-1, 1):
        for i, z in enumerate((.9, -1.6, -4.1)):
            farolito(s * (1.62 + (i % 2) * .06), z + s * .08, 1, 3.0, 1.0 + (i % 2) * .16)
    # la terraza del otro lado
    caja('murito', 0, .475, -9.6, 11, .95, .3, [mat('murito', tex='corazones.png', rug=.85)], 0, uv=True, peso=1.5); caja('tapa', 0, .965, -9.6, 11.1, .05, .38, NOGAL(), .01)
    area((0, 1.9, -8.2), (0, .3, -9.6), CALIDA, 34, 8, .3)
    for s in (-1, 1):
        poste(s * 5.0, -9.2, 5.3); cuerda((s * 5.0, 5.25, -9.2), (-s * 4.4, 5.7, -7.2), 26, .62, 4.4); farolito(s * 2.75, -9.1, 1, 2.4)
    cuerda((-5.0, 5.25, -9.2), (5.0, 5.25, -9.2), 26, .42, 3)
    piz = modelo('standing_chalkboard_01', -2.2, 0, -7.0, math.radians(20), 1.0, cartel='standing_chalkboard_01')
    M = marco(-2.2, 0, -7.0, math.radians(20)); q = caja('letrero', 0, .72, .235, .56, .8, .002, mat('letrero', tex='pizarron.png', rug=.9), 0, rx=-.2, padre=M, uv=True, hornea=False); CARTELES['standing_chalkboard_01']['objs'].append(q)
    # periquera con velita y copas, junto al muro
    torno('periquera', .55, 0, -9.0, [(0, 0), (.2, 0), (.2, .02), (.03, .035), (.025, 1.03), (.06, 1.05), (0, 1.05)], HIERRO(), 28); torno('cubierta', .55, 1.05, -9.0, [(0, 0), (.3, 0), (.31, .015), (.3, .03), (0, .03)], NOGAL(), 40)
    vela(.45, 1.08, -8.95, .1); copa_en(.66, 1.08, -8.9); copa_en(.6, 1.08, -9.1)
    for s in (-1, 1):
        q = area((s * 4.6, 3.4, -11.5), (0, 1.3, -8.8), CALIDA, 420, 1.0); q.visible_glossy = False
    for i, (a, b, m, e) in enumerate(((-3.95, -5.25, 'potted_plant_01', 1.5), (3.95, -5.3, 'potted_plant_02', 1.5), (-7.2, -5.2, 'potted_plant_04', 1.6), (7.0, -5.2, 'potted_plant_01', 1.4))):
        modelo(m, a, 0, b, i * 1.7, e, cartel=f'planta{i}')
    q = area((0, 4.6, -4.4), (0, 1.0, -8.8), CREMA, 60, 2.4); q.visible_glossy = False
    q = area((-3, 4, 7), (0, 1.2, -5), (.42, .5, 1), 60, 4); q.visible_glossy = False
    area((0, 7.5, 4), (0, 3, -6), CALIDA, 60, 7, 2.5)      # lo que refleja el latón del marco


def _caballetes(neon=False):
    import reparto as R
    r = []
    for i, g in enumerate([g for g in R.GENTE if g['sala'] == ('neon' if neon else 'arte')]):
        m = math.radians(g['mira']); s, c = math.sin(m), math.cos(m)
        if g['id'] == 'n3':
            m = math.radians(178); s, c = math.sin(m), math.cos(m)
        d = .86; x = g['x'] + s * d - c * .2; z = g['z'] + c * d + s * .2
        if g['id'] == 'n3':
            x = .12; z = -3.3
        t = CUADROS + ['atardecer-en-cholula', 'girasol-en-azul', 'cempasuchil', 'luna-sobre-el-lago', 'medusas', 'galaxia', 'calavera-de-luz', 'ondas'][i + 4 * neon] + '.webp'
        r.append(caballete(x, z, m + math.pi, t, 1.5 if neon else 0, not neon)); g['lienzo'] = (x, z)
    # TU lugar: bastidor en blanco y banco vacío, de cara a la cámara
    x, z = 1.62, -.62; c = TOMAS['arte']['pos']; ry = math.atan2(c[0] - x, c[2] - z); caballete(x, z, ry, None, 0, not neon); banco(x + math.sin(ry) * .78 + .16, z + math.cos(ry) * .78, .6, .4)
    return r


def arte():
    ambiente('noche'); pretil()
    _caballetes()
    for i, (a, b, g) in enumerate(((-2.65, -2.2, .3), (-.95, -3.2, .1), (.95, -3.3, -.08), (2.85, -2.3, -.3))):
        manta('lona', a, b, 1.75, 1.5, g, 3 + i, (.2, .17, .14))
    # mesita de trabajo entre los dos de en medio
    caja('mesita', -.18, .74, -2.15, .8, .035, .52, MADERA(), .008)
    for sx in (-1, 1):
        for sz in (-1, 1):
            cil('pata', (-.18 + sx * .35, 0, -2.15 + sz * .21), (-.18 + sx * .34, .73, -2.15 + sz * .2), .016, .02, MADERA(), 8)
    frasco_pinceles(-.4, .758, -2.22, 1.0, 1); frasco_pinceles(-.28, .758, -2.05, .9, 4); vela(.05, .758, -2.2, .13, w=1.2); copa_en(-.06, .758, -2.0); [tubo_oleo(-.14 + i * .05, .757, -2.32 + (i % 2) * .03, .3 * i, i) for i in range(4)]
    for s in (-1, 1):
        poste(s * 8.4, -9.8, 5.7); poste(s * 6.4, -1.4, 5.2)
        cuerda((s * 8.4, 5.65, -9.8), (-s * 6.4, 5.15, -1.4), 32, .6, 8)
        cuerda((s * 8.4, 5.65, -9.8), (s * 6.4, 5.15, -1.4), 20, .5, 4)
    cuerda((-8.4, 5.65, -9.8), (8.4, 5.65, -9.8), 38, .35, 3)
    for x, z in ((-4.7, -5.6), (4.6, -5.2), (-1.2, -9.9), (2.6, -9.9)):
        farolito(x, z, 1, 3)
    plantas((-5.6, -9.9, 'potted_plant_01', 1.5), (5.4, -9.8, 'potted_plant_02', 1.6), (.9, -10.3, 'potted_plant_04', 1.5), (-1.9, -10.3, 'potted_plant_02', 1.3))
    contraluz()


def neon():
    ambiente('neon'); pretil(tira=False)
    # la tira de luz negra corre por todo el pretil: baña el muro y se refleja en el piso
    caja('tira', 0, 1.0, -10.885, 21.6, .022, .02, mat('tira_uv', (.3, .1, 1), 1, brillo=((.42, .16, 1), 9)), .003, peso=.12); area((0, .985, -10.8), (0, .2, -10.93), (.36, .1, 1), 170, 20.5, .03, 160)
    _caballetes(True)
    uv = (.2, .06, 1)
    area((-3.6, 4.6, -.2), (-1.4, .8, -3), uv, 90, 2.2, .12); area((3.6, 4.6, -.2), (1.4, .8, -3), uv, 90, 2.2, .12)
    for s in (-1, 1):
        q = area((s * 5.4, 3.4, -7.6), (0, 1.1, -2.6), (.45, .1, 1), 420, 1.1); q.visible_glossy = False     # contraluz violeta: dibuja a la gente
    q = area((-3.5, 3.4, 5.5), (0, 1, -2.6), (.16, .12, 1), 70, 4); q.visible_glossy = False
    for i, (x, z) in enumerate(((-3.6, -3.4), (-1.0, -3.9), (1.3, -3.9), (3.6, -3.2))):
        punto(x, 1.3, z + .5, [(.2, 1, .5), (1, .25, .6), (.25, .6, 1), (1, .7, .2)][i], 1.6, .25)


def taller():
    ambiente('tarde'); pretil(tira=False)
    n = NOGAL(); ac = ACERO()
    # la barra del fondo con barro y brasas
    caja('barra', .1, .93, -4.95, 5.6, .07, .85, n, .012); caja('frente', .1, .45, -4.6, 5.5, .88, .05, mat('duela', (.12, .06, .032), .6, ruido=.35, escala=6, veta=(14, 1, 1)), .006)
    for i in range(23):
        caja('liston', -2.6 + i * .245, .45, -4.565, .19, .84, .025, MADERA(), .006)
    for i, x in enumerate((-2.1, -.95, .5, 1.95)):
        torno('anafre', x, .965, -4.95, [(0, 0), (.19, 0), (.21, .03), (.17, .05), (.0, .05)], HIERRO(), 30)
        e = 1 + (i % 2) * .16; torno('cazuela', x, 1.02, -4.95, [(0, 0), (.1, 0), (.17, .045), (.2, .1), (.212, .115), (.2, .118), (.165, .06), (.09, .02), (0, .018)], BARRO(), 40, esc=e)
        torno('guiso', x, 1.02 + .085 * e, -4.95, [(0, .004), (.1, .003), (.185 * 1, 0)], mat(f'guiso{i}', [(.35, .05, .02), (.42, .24, .05), (.12, .2, .04), (.3, .1, .03)][i], .3, ruido=.3, escala=30), 30, esc=e)
        punto(x, 1.0, -4.95, (1, .25, .04), .5, .1); FLAMAS.append((x, 1.0, -4.72, .12, 3))
    # sobre la barra: jarra, limones, tabla, hierbas
    modelo('jug_01', -1.55, .965, -4.75, .6, 1.0, cartel='jug_01'); modelo('wooden_bowl_01', -.25, .965, -4.75, 0, 1.0, cartel='wooden_bowl_01'); modelo('wooden_cutting_board', 1.25, .965, -4.72, .3, 1.0, cartel='wooden_cutting_board')
    for i in range(6):
        CARTELES['wooden_bowl_01']['objs'] += modelo('food_lime_01', -.25 + .07 * math.cos(i * 1.3), 1.0 + (i % 2) * .035, -4.75 + .07 * math.sin(i * 1.3), i, 1.0, hornea=False)
    modelo('brass_pot_02', 2.55, .965, -4.95, 0, 1.0, cartel='brass_pot_02')
    # mesa del ronqueo
    x0 = -.2; z0 = -2.3
    caja('mesa', x0, .88, z0, 2.7, .045, 1.25, ac, .008, peso=1.3); caja('repisa', x0, .25, z0, 2.5, .03, 1.05, ac, .006, peso=.8); caja('faldon', x0, .83, z0 + .6, 2.6, .07, .02, ac, .004); caja('faldon', x0, .83, z0 - .6, 2.6, .07, .02, ac, .004)
    for sx in (-1, 1):
        for sz in (-1, 1):
            cil('pata', (x0 + sx * 1.28, 0, z0 + sz * .56), (x0 + sx * 1.28, .86, z0 + sz * .56), .02, .02, ac, 14)
    caja('tabla', x0, .93, z0 - .15, 2.2, .05, .62, mat('tabla', (.36, .24, .13), .7, ruido=.25, escala=5, veta=(1.2, 14, 14)), .012, peso=1.4)
    modelo('wicker_basket_01', -1.5, .27, -2.1, .3, .9, cartel='wicker_basket_01'); modelo('brass_pot_01', .55, .27, -2.2, 0, 1.0, cartel='brass_pot_01'); torno('barro2', -.35, .27, -2.15, [(0, 0), (.13, 0), (.2, .12), (.19, .24), (.15, .3), (.165, .33), (.15, .33), (.13, .3), (0, .3)], BARRO(), 36)
    # el atún (solo para su sombra y su reflejo: el de verdad lo dibuja el sitio)
    p = torno('atun_sombra', 0, 0, 0, [(0, 0), (.05, .1), (.13, .35), (.165, .7), (.14, 1.05), (.07, 1.45), (.02, 1.62), (0, 1.63)], mat('pez', (.25, .29, .36), .3), 24, hornea=False); p.matrix_world = Matrix.Translation(S(x0 - .82, 1.09, z0 - .15)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'); p.visible_camera = False
    spot((x0 + .3, 3.9, z0 + 1.0), (x0, .9, z0 - .1), CREMA, 620, 50, .85, .12); spot((x0 - 1.6, 3.6, z0 - 2.2), (x0, .9, z0), CALIDA, 220, 60, .8, .1)
    for s in (-1, 1):
        poste(s * 8.4, -9.6, 5.5); poste(s * 6.2, -1.4, 5.0); cuerda((s * 8.4, 5.45, -9.6), (-s * 6.2, 4.95, -1.4), 32, .55, 7)
    cuerda((-8.4, 5.45, -9.6), (8.4, 5.45, -9.6), 38, .35, 3)
    for x, z in ((-4.2, -6.4), (4.3, -6.2)):
        farolito(x, z, 1, 2.4)
    plantas((-5.2, -9.4, 'potted_plant_01', 1.6), (4.9, -9.4, 'potted_plant_02', 1.6), (-3.4, -10.3, 'potted_plant_04', 1.5))
    q = area((3, 2.4, -26), (0, 1.3, -3), (1, .4, .13), 5200, 34, 4); q.visible_glossy = False; q.visible_camera = False
    contraluz(-7.8, 5.2, 760, 260, (-.2, 1.2, -2.6), (1, .5, .2))


def olivo(ang, largo, r):
    """rama de olivo acostada: hojas encontradas, dobladas por la nervadura y con la cara hacia arriba"""
    vs, fs = [], []; n = int(largo / .015)
    for i in range(n):
        t = i / n; l = r.uniform(.042, .062) * (1 - .4 * t); a = (1 if i % 2 else -1) * r.uniform(.45, .95); d = (math.cos(a), math.sin(a)); b = (t * largo, .014 * math.sin(t * 3.4)); sube = r.uniform(.003, .016); k = len(vs)
        en = lambda q, w, h: (b[0] + d[0] * l * q - d[1] * w, b[1] + d[1] * l * q + d[0] * w, h)
        w = l * .11; vs += [en(0, 0, .003), en(.28, -w, .005 + sube), en(.66, -w * .86, .005 + sube), en(1, 0, .003 + sube * .5), en(.66, w * .86, .005 + sube), en(.28, w, .005 + sube)]; fs += [(k, k + 1, k + 2, k + 3), (k, k + 3, k + 4, k + 5)]
    me = P.bpy.data.meshes.new('olivo'); me.from_pydata(vs, [], fs); c, s = math.cos(ang), math.sin(ang)
    for v in me.vertices:
        px, py = v.co.x, v.co.y; v.co.x = c * px - s * py; v.co.y = s * px + c * py
    return me


def privada():
    import reparto as R
    ambiente('ocaso'); pretil()
    x = R.MESA_X; z0, z1 = 1.0, -6.1; L = z0 - z1; zc = (z0 + z1) / 2; n = NOGAL()
    caja('mesa', x, .745, zc, 1.02, .055, L, n, .014, peso=1.4)
    for z in (z0 - .35, zc, z1 + .35):
        caja('pata', x, .36, z, .62, .7, .09, n, .02, peso=.7); caja('pie', x, .03, z, .78, .06, .14, n, .015, peso=.7)
    o = plano('camino', x, .776, zc, .36, L - .05, LINO(), 0, 8, peso=1.3)
    for v in o.data.vertices:
        v.co.z = .0015 + .0025 * math.sin(v.co.y * 9 + v.co.x * 5) * math.sin(v.co.y * 23)
    import random
    r = random.Random(8)
    for i, z in enumerate(R._filas):
        for s in (-1, 1):
            plato(x + s * .35, .773, z + .02 * s, .13); caja('servilleta', x + s * .35, .795, z + .02 * s, .1, .012, .17, mat('servilleta', (.3, .07, .05), .95), .005, ry=.3 * s)
            for k, d in ((.17, .012), (-.17, .012), (-.195, .012)):
                caja('cubierto', x + s * .36, .776, z + k, .19, .005, d, LATON(), .002)
            if not ((s < 0 and i in (0, 3)) or (s > 0 and i in (0, 3))):
                copa_en(x + s * .2, .773, z - .2 + .02 * i, 1)
            copa_en(x + s * .17, .773, z - .11 + .01 * i, 0, .82)
    for i in range(9):
        z = z0 - .45 - i * .77; q = (-1) ** i * .07
        if i % 3 != 1:
            vela(x + q, .776, z, .1 + .07 * (i % 2), w=1.9)
    vela(x - .1, .776, .8, .065, w=1.5)     # la orilla de la mesa solo lleva velas bajitas: en «Explorar» quedan fuera del cuadro
    # candelabros sobre el camino, entre fila y fila de platos; los altos a la derecha: a la izquierda queda libre la del brindis
    for i, (n, dx, z) in enumerate(((3, -.08, .2), (7, .13, -.7), (1, .09, -2.08), (3, -.08, -2.32), (7, .12, -3.2), (1, -.1, -4.5), (3, .01, -4.76))):
        candelabro(n, x + dx, .777, z, .5 + i * 1.3, f'cand{i}')
    # ramas de olivo a lo largo del camino
    hojas = [mat('olivo', (.10, .15, .062), .5), mat('olivo2', (.17, .215, .12), .55)]
    for i in range(30):
        z = z0 - .22 - (L - .5) * (i + r.random() * .6) / 30; a = (-1) ** i * r.uniform(.02, .1)
        me = olivo(math.pi / 2 * (-1) ** (i // 2) + r.uniform(-.4, .4), r.uniform(.17, .27), r); h = Z._obj('olivo', me, hojas[i % 2], True, 1.2); h.matrix_world = Matrix.Translation(S(x + a, .779, z))
    for s in (-1, 1):     # postes fuera del título: dos junto a la cámara y dos al fondo
        poste(x + s * 5.4, .9, 4.9); poste(x + s * 5.3, -9.2, 5.0)
        cuerda((x + s * 5.4, 4.85, .9), (x - s * 5.3, 4.95, -9.2), 34, .75, 8); cuerda((x + s * 5.4, 4.85, .9), (x + s * 5.3, 4.95, -9.2), 26, .5, 1)
    cuerda((x - 5.3, 4.95, -9.2), (x + 5.3, 4.95, -9.2), 26, .4, 2)
    for a, b in ((-3.9, -5.2), (-4.4, -8.6), (4.6, -6.6), (-1.7, -9.6)):
        farolito(a, b, 1, 3)
    plantas((-4.6, -6.4, 'potted_plant_01', 1.7), (-5.6, -9.6, 'potted_plant_02', 1.6), (3.9, -9.8, 'potted_plant_01', 1.5), (-.7, -10.3, 'potted_plant_04', 1.5))
    contraluz(-8.5, 5.2, 620, 70, (x, 1.1, -2.6), color_izq=(1, .47, .4))     # del lado del ocaso, la orilla sale rosada
    for z in (-.2, -2.6, -5.0):
        q = area((x, 1.5, z), (x, 0, z), AMBAR, 8, .8, 1.6); q.visible_camera = False; q.visible_glossy = False
        punto(x, 1.25, z, AMBAR, 6.5, .25)


def entrada():
    ambiente('noche')
    for s in (-1, 1):
        for i, z in enumerate((23.6, 21.2, 18.8, 16.4, 14)):
            farolito(s * (2.1 + (i % 2) * .08), z + s * .1, 1, 7.5, 1.05 + (i % 2) * .16)
        for i, z in enumerate((22.6, 18.0, 13.4, 8.8)):
            poste(s * 4.7, z, 4.9)
            if i < 3:
                cuerda((s * 4.7, 4.85, z), (-s * 4.7, 4.85, z - 4.6), 24, .55, 5); cuerda((s * 4.7, 4.85, z), (s * 4.7, 4.85, z - 4.6), 12, .28, .8)
    cuerda((-4.7, 4.85, 22.6), (4.7, 4.85, 22.6), 22, .4, 2); cuerda((-4.7, 4.85, 8.8), (4.7, 4.85, 8.8), 22, .4, 2)
    plantas((-4.2, 24.4, 'potted_plant_01', 1.7), (4.2, 24.4, 'potted_plant_02', 1.7), (-3.4, 19.6, 'potted_plant_04', 1.6), (3.5, 17.4, 'potted_plant_01', 1.5))
    plano('tapete', 0, .008, 15.2, 2.2, 19.6, mat('tapete_largo', tex='tapete.png', rug=.95, tinte=(.75, .6, .5), rep=(1, 2)), 0, peso=1.1)   # se une con el del mirador (termina en z 5.4)
    for z in (21.4, 16.8, 12.2, 7.8):     # la luz de las series, sumada: pozos tibios sobre el mosaico
        q = area((0, 4.4, z), (0, 0, z), CALIDA, 190, 8.4, 2.2); q.visible_camera = False   # con brillo: el mosaico las refleja como recién lavado
    q = area((-3.5, 5, 26), (0, 0, 17), (.42, .5, 1), 34, 4); q.visible_glossy = False
    muro = curva2d('muro_puerta', [[(-9.4, 0), (-9.4, 9), (9.4, 9), (9.4, 0)], [(3.2, 0), (3.2, 6.4), (-3.2, 6.4), (-3.2, 0)]], .16, mat('aplanado', (.5, .26, .15), .9, ruido=.28, escala=.8, relieve=.5), .01, peso=.4); muro.matrix_world = Matrix.Translation(S(0, 0, 26.84))
    lt = LATON()
    for s in (-1, 1):
        x = s * 4.6; caja('placa', x, 2.55, 26.66, .11, .34, .03, lt, .01); cil('tubo', (x, 2.38, 26.55), (x, 2.72, 26.55), .045, .045, lt, 20)
        spot((x, 2.74, 26.52), (x, 5.2, 26.7), CALIDA, 34, 74, .7, .035); spot((x, 2.36, 26.52), (x, .2, 26.7), CALIDA, 26, 74, .7, .035); FLAMAS.append((x, 2.75, 26.5, .22, 2)); FLAMAS.append((x, 2.35, 26.5, .2, 2))


def puerta():
    """la fachada. Las tablillas (Z.TABLAS) se hornean aparte, en un solo cuadro de frente: en el sitio giran y suben"""
    ambiente('noche'); zp = 26.97; lt = LATON()
    aplanado = mat('aplanado', (.5, .26, .15), .9, ruido=.28, escala=.8, relieve=.5)
    muro = curva2d('muro_fachada', [[(-8, 0), (-8, 8), (8, 8), (8, 0)], [(3.2, 0), (3.2, 6.4), (-3.2, 6.4), (-3.2, 0)]], .05, aplanado, .01); muro.matrix_world = Matrix.Translation(S(0, 0, zp + .05))
    m = curva2d('marco_puerta', [[(-3.3, 0), (-3.3, 6.5), (3.3, 6.5), (3.3, 0)], [(2.93, 0), (2.93, 6.25), (-2.93, 6.25), (-2.93, 0)]], .05, lt, .014, peso=1.2); m.matrix_world = Matrix.Translation(S(0, 0, zp + .13))
    for s in (-1, 1):
        caja('zoclo', s * 5.68, .09, zp + .125, 4.7, .18, .05, NOGAL(), .008, peso=.6)
        x = s * 4.12; caja('placa', x, 2.75, zp + .115, .12, .4, .03, lt, .01); cil('tubo', (x, 2.55, zp + .24), (x, 2.95, zp + .24), .05, .05, lt, 24)
        spot((x, 2.97, zp + .27), (x, 5.6, zp + .1), CALIDA, 62, 72, .7, .035); spot((x, 2.53, zp + .27), (x, .2, zp + .1), CALIDA, 46, 72, .7, .035)
        FLAMAS.append((x, 2.97, zp + .28, .24, 2)); FLAMAS.append((x, 2.52, zp + .28, .22, 2))
        farolito(s * 3.78, zp + .5, 1, 3.2, 1.25)
    plantas((-4.75, zp + .75, 'potted_plant_01', 2.1), (4.8, zp + .7, 'potted_plant_02', 2.0))
    # las tablillas: madera de verdad, cada una con su veta
    ma = mat('duela', tex='madera.jpg', rug=.36, tinte=(.50, .275, .155), relieve=.12, escala=30); me = P.bpy.data.meshes.new('tablas'); bm = Z.bmesh.new(); import random; r = random.Random(4)
    for i in range(20):
        x0 = -2.85 + i * .3; t = Z.bmesh.new(); Z.bmesh.ops.create_cube(t, size=1)
        for v in t.verts:
            v.co = Vector((v.co.x * .285, v.co.y * .07, v.co.z * 6.27))
        Z.bmesh.ops.bevel(t, geom=t.edges[:], offset=.009, segments=3, profile=.5, affect='EDGES')
        Z.bmesh.ops.delete(t, geom=[f for f in t.faces if f.normal.y > -.03], context='FACES'); du, dv, cara = r.random(), r.random(), r.choice((-1, 1))
        l = t.loops.layers.uv.new('UVMap'); q = t.loops.layers.uv.new('tabla')
        for f in t.faces:
            for lp in f.loops:
                c = lp.vert.co; lp[l].uv = (du + cara * c.x / 1.15, dv + c.z / 2.5); lp[q].uv = ((x0 + c.x + 3) / 6, (c.z + 3.135) / 6.27)
        for v in t.verts:
            v.co += Vector((x0, -zp, 3.165))
        tmp = P.bpy.data.meshes.new('t'); t.to_mesh(tmp); t.free(); bm.from_mesh(tmp); P.bpy.data.meshes.remove(tmp)
    bm.to_mesh(me); bm.free(); Z.TABLAS.append(Z._obj('tablas', me, ma, False))
    # la noche de adentro se cuela por las rendijas y por debajo
    fuga = mat('fuga', (0, 0, 0), 1, brillo=((1, .5, .18), 16))
    for i in range(21):
        q = caja('fuga', -3 + i * .3, 1.35, zp - .03, .012, 2.6, .004, fuga, 0, hornea=False); q.visible_camera = False
    q = area((0, .05, zp - .3), (0, .0, zp + 1.6), (1, .5, .18), 30, 5.9, .08); q.visible_camera = False
    solo = P.bpy.data.collections.new('laton'); solo.objects.link(m)
    for s in (-1, 1):     # solo para que el latón del marco tenga qué reflejar (al piso no le llega)
        q = area((s * 6, 3.2, zp + 7), (s * 3.1, 3.2, zp), CREMA, 16, 1.6, 5); q.visible_diffuse = False; q.visible_camera = False; q.light_linking.receiver_collection = solo
    # bañador de luz arriba (peina la madera), y un relleno frío muy suave
    q = area((0, 6.28, zp + .62), (0, 2.6, zp + .02), CREMA, 210, 5.6, .06); q.visible_glossy = False
    q = area((-5, 5, zp + 9), (0, 2.6, zp), (.42, .5, 1), 120, 5); q.visible_glossy = False


ARMAR = dict(puerta=puerta, entrada=entrada, mirador=mirador, arte=arte, neon=neon, taller=taller, privada=privada)
