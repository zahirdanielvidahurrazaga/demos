# ─────────────────────────────────────────────────────────────────────────────
# LA GALERÍA (El muro de la familia): un pasillo de arcos con bóveda de ladrillo.
# Se arma y se hornea UN tramo (un arco, un cuadro con su lámpara y una ventana);
# el sitio lo repite las veces que haga falta y lo voltea para que los cuadros
# alternen de lado. Cada luz se hornea POR SEPARADO y en blanco, así en el sitio
# se prenden, se apagan y cambian de color (cálida, o violeta en los de neón).
#   blender -b -P galeria.py -- previa <salida.png> [ancho] [alto] [muestras] [x y z cab giro fov]
#   blender -b -P galeria.py -- hornea <carpeta> [muestras] [lado] [capas]
# ─────────────────────────────────────────────────────────────────────────────
import sys, os, math, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix
import piezas as Z, escenario as E, revelado as V, hornea as H

sc = bpy.context.scene
P = 3.2                       # largo de un tramo
A, Y0 = 2.2, 2.75             # medio ancho y altura donde arranca la bóveda
RC, FC = 2.0, .2              # radio de adentro del arco (sale 20 cm del muro) y medio fondo
YC, AW, AH = 1.66, 1.0, 1.25  # centro del cuadro y tamaño de la pintura (4:5)
MW, MH = 1.22, 1.47           # hasta donde llega el paspartú
VW, VS, VA = .52, .62, 1.92   # ventana: medio ancho, repisa y arranque de su arco
FV = .34                      # grosor del muro en la ventana
S = Z.S


def malla(n, v, caras, m, uv=None, peso=1.0, liso=False, hornea=True):
    """malla a mano en coordenadas del sitio"""
    me = bpy.data.meshes.new(n); me.from_pydata([S(*q) for q in v], [], caras)
    if uv:
        l = me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', [c for f in caras for i in f for c in uv[i]])
    return Z._obj(n, me, m, hornea, peso, liso)


def tubo(n, pts, r, m, k=6, padre=None, peso=1.0, cerrado=False):
    cu = bpy.data.curves.new(n, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = k // 2; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = cerrado
    for q, p in zip(s.points, pts):
        q.co = (*((padre @ S(*p)) if padre is not None else S(*p)), 1)
    t = bpy.data.objects.new(n + '_c', cu); sc.collection.objects.link(t); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); me.materials.clear(); return Z._obj(n, me, m, True, peso, True)


def mat_foto(n, tex, alt, esc, rug, relieve, mundo=False, giro=0.0, metal=0.0):
    """textura que se repite + su relieve; `esc` en metros por repetición"""
    if n in Z.MATS:
        return Z.MATS[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if mundo:
        g = nt.nodes.new('ShaderNodeNewGeometry'); src = g.outputs['Position']
    else:
        u = nt.nodes.new('ShaderNodeUVMap'); u.uv_map = 'UVMap'; src = u.outputs[0]
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / esc[0], 1 / esc[1], 1); mp.inputs['Rotation'].default_value = (0, 0, giro); nt.links.new(src, mp.inputs[0]); im = []
    for f in (tex, alt):
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(Z.TEX, f), check_existing=True); nt.links.new(mp.outputs[0], t.inputs[0]); im.append(t)
    im[1].image.colorspace_settings.name = 'Non-Color'; nt.links.new(im[0].outputs[0], b.inputs['Base Color']); bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 1; bp.inputs['Distance'].default_value = relieve; nt.links.new(im[1].outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal']); Z.MATS[n] = m; return m


# color plano de cada material: con él se hornea (así sale NADA MÁS la luz) y la página le pone encima la textura fina
PLANO = {'aplanado': ((.45, .225, .125), .9, 0), 'canto': ((.36, .185, .11), .86, 0), 'ladrillo': ((.27, .118, .066), .88, 0), 'nogal': ((.085, .042, .024), .4, 0), 'marco': ((.12, .06, .034), .4, 0), 'laton': ((.86, .55, .22), .34, .82), 'marfil': ((.66, .60, .50), .9, 0), 'hierro': ((.03, .027, .025), .5, 0),
         'barro': ((.3, .1, .045), .6, 0), 'maguey': ((.085, .15, .105), .6, 0), 'talavera': ((.34, .32, .31), .3, 0), 'foco': ((.8, .8, .8), .9, 0), 'espiga': ((.062, .034, .019), .5, 0), 'lienzo': ((.3, .3, .3), .95, 0)}
IDS = list(PLANO)     # el número de material que viaja en cada vértice
LISO = [False]        # True = hornear con los planos


def mt(n, hecho):
    if not LISO[0]:
        return hecho()
    if n in Z.MATS:
        return Z.MATS[n]
    c, r, me = PLANO[n]; m = Z.mat(n, c, r, me); m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .5 if n in ('laton', 'talavera') else 0; return m


APLANADO = lambda: mt('aplanado', lambda: Z.mat('aplanado', (.45, .225, .125), .9, ruido=.26, escala=.9, relieve=.55))
CANTO = lambda: mt('canto', lambda: Z.mat('canto', (.36, .185, .11), .86, ruido=.22, escala=1.4, relieve=.4))
LADRILLO = lambda: mt('ladrillo', lambda: mat_foto('ladrillo', 'ladrillo.png', 'ladrillo_h.png', (1.15, .52), .86, .011))
ESPIGA = lambda: mt('espiga', lambda: mat_foto('espiga', 'espiga.png', 'espiga_h.png', (1.08, 1.08), .27, .0012, mundo=True, giro=math.pi / 4))
MARFIL = lambda: mt('marfil', lambda: Z.mat('marfil', (.66, .60, .50), .9))
LIENZO = lambda: mt('lienzo', lambda: Z.mat('lienzo', (.3, .3, .3), .95))
NOGAL = lambda: mt('nogal', Z.NOGAL)
MARCO = lambda: mt('marco', lambda: Z.mat('marco', (.12, .06, .034), .38, ruido=.4, escala=4, veta=(1.2, 12, 12), relieve=.1))
LATON = lambda: mt('laton', Z.LATON)
HIERRO = lambda: mt('hierro', Z.HIERRO)
BARRO = lambda: mt('barro', Z.BARRO)
MAGUEY = lambda: mt('maguey', lambda: Z.mat('maguey', (.085, .15, .105), .55, ruido=.25, escala=9))
TALAVERA = lambda: mt('talavera', lambda: mat_foto('talavera', 'talavera.png', 'talavera.png', (.3048, .3048), .22, .0003))
FOCO = lambda: mt('foco', lambda: Z.mat('foco', (.8, .8, .8), .9, brillo=((1, .62, .33), 9)))


def perfil(r, y0, k=44, y=0.0):
    return [(r, y)] + [(r * math.cos(t), y0 + r * math.sin(t)) for t in (math.pi * i / k for i in range(k + 1))] + [(-r, y)]


def tramo():
    """el tramo 0: cuadro a la izquierda (x −), ventana a la derecha; el arco va en su orilla de enfrente (z = P/2)"""
    p = P / 2; apl = APLANADO()
    # muro del cuadro
    malla('muro', [(-A, 0, p), (-A, 0, -p), (-A, Y0, -p), (-A, Y0, p)], [(0, 1, 2, 3)], apl, peso=1.25)
    # muro de la ventana, con su grosor
    hueco = [(-VW, VS), (VW, VS)] + [(VW * math.cos(t), VA + VW * math.sin(t)) for t in (math.pi * i / 20 for i in range(21))]
    o = Z.curva2d('muro_v', [[(-p, 0), (p, 0), (p, Y0 + .06), (-p, Y0 + .06)], hueco], FV / 2, apl, .0, peso=.8); o.matrix_world = Matrix.Translation(S(A + FV / 2, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'Z')
    h = HIERRO(); [Z.cil('reja', (A + .16, VS, x), (A + .16, VA + math.sqrt(max(0, VW * VW - x * x)), x), .0095, .0095, h, 8, peso=.7) for x in (-.26, 0, .26)]; [Z.cil('reja', (A + .16, y, -VW), (A + .16, y, VW), .0085, .0085, h, 8, peso=.7) for y in (1.05, 1.5, VA)]
    Z.caja('repisa', A + .15, VS + .012, 0, FV + .07, .035, VW * 2 + .14, CANTO(), .008, peso=.8)
    # bóveda de ladrillo: hiladas a lo largo
    k = 48; v = []; uv = []; caras = []; largo = 106 * .065
    for i in range(k + 1):
        t = math.pi * i / k; c, s = A * math.cos(t), Y0 + A * math.sin(t)
        for z in (p, -p):
            v.append((c, s, z)); uv.append((z, largo * i / k))
        if i:
            a = 2 * i; caras.append((a - 2, a, a + 1, a - 1))
    malla('boveda', v, caras, LADRILLO(), uv, .82, True)
    # el arco: pilastras y medio punto, con filo de latón
    o = Z.curva2d('arco', [perfil(A + .05, Y0) + perfil(RC, Y0)[::-1]], FC, CANTO(), .014, peso=.9); o.matrix_world = Matrix.Translation(S(0, 0, p))
    tubo('filo', [(x, y, p + FC + .008) for x, y in perfil(RC - .010, Y0, 44, .172)], .011, LATON(), 6, peso=.6)
    for x in (-1, 1):      # moldura donde arranca la bóveda
        Z.caja('imposta', x * (RC + .1 - .012), Y0 - .03, p, .27, .06, FC * 2 + .085, CANTO(), .012, peso=.8); Z.caja('imposta', x * (A - .018), Y0 - .018, 0, .05, .036, P - 2 * FC - .02, CANTO(), .008, peso=.8)
    # zoclo de talavera con remate de nogal
    n = NOGAL(); alto = .1524; L = P - 2 * FC; q = lambda ax, bx, az, bz, dentro: ([(ax, 0, az), (bx, 0, bz), (bx, alto, bz), (ax, alto, az)], [(0, 1, 2, 3)] if dentro else [(3, 2, 1, 0)])
    tal = TALAVERA(); u = lambda v: [(p_[0] + p_[2], p_[1]) for p_ in v]
    def azulejo(*a_):
        v, c = q(*a_); malla('talavera', v, c, tal, u(v), .9)
    for x in (-1, 1):
        X = x * (A - .014); azulejo(X, X, p - FC, -p + FC, x < 0); Z.caja('remate', x * (A - .012), alto + .009, 0, .03, .018, L, n, .003, peso=.7)
        X = x * (RC - .027); azulejo(X, X, p + FC + .027, p - FC - .027, x < 0)
        for s in (-1, 1):
            zz = p + s * (FC + .027); azulejo(x * (RC - .027), x * (A + .02), zz, zz, (x * s) < 0)
        Z.caja('remate', x * (RC + .1 - .012), alto + .009, p, .25, .018, FC * 2 + .07, n, .003, peso=.7)
    # el cuadro
    M = Z.marco(-A, YC, 0, math.pi / 2); a, b, g = MW / 2, MH / 2, .046
    Z.caja('marco', 0, b + g / 2 - .006, .026, MW + 2 * g - .012, g, .052, MARCO(), .006, padre=M, peso=1.3); Z.caja('marco', 0, -b - g / 2 + .006, .026, MW + 2 * g - .012, g, .052, MARCO(), .006, padre=M, peso=1.3)
    for s in (-1, 1):
        Z.caja('marco', s * (a + g / 2 - .006), 0, .026, g, MH + 2 * g - .012, .052, MARCO(), .006, padre=M, peso=1.3); Z.caja('filete', s * (a - .010), 0, .021, .007, MH - .012, .012, LATON(), .001, padre=M, peso=.8); Z.caja('filete', 0, s * (b - .010), .021, MW - .012, .007, .012, LATON(), .001, padre=M, peso=.8)
    q = lambda w, h, z: [tuple(c) for c in [(-A + z, YC - h / 2, w / 2), (-A + z, YC - h / 2, -w / 2), (-A + z, YC + h / 2, -w / 2), (-A + z, YC + h / 2, w / 2)]]
    malla('paspartu', q(MW, MH, .010), [(0, 1, 2, 3)], MARFIL(), peso=1.1); malla('pintura', q(AW, AH, .013), [(0, 1, 2, 3)], LIENZO(), peso=.8)
    # la lámpara de latón
    y = b + .19; l = LATON(); Z.cil('lampara', (-.29, y, .215), (.29, y, .215), .021, .021, l, 14, M, peso=.8); [Z.cil('lampara', (s * .29, y, .215), (s * .305, y, .215), .024, .017, l, 14, M, peso=.8) for s in (-1, 1)]
    tubo('brazo', [(0, b + .062, .02), (0, b + .15, .035), (0, b + .235, .085), (0, b + .255, .15), (0, b + .225, .2), (0, y + .01, .215)], .0068, l, 6, M, .7); Z.cil('brazo', (0, b + .07, .0), (0, b + .07, .03), .03, .026, l, 16, M, peso=.7)
    Z.caja('foco', 0, y - .0205, .213, .52, .004, .02, FOCO(), .0, padre=M, peso=.5)
    maguey(A - .42, 0, 1.0, 3)


def maguey(x, z, esc=1.0, semilla=1):
    """un maguey en maceta de barro (los que tienen pintados en el muro de su terraza)"""
    r = np.random.default_rng(semilla); m = MAGUEY(); h = .36 * esc
    Z.torno('maceta', x, 0, z, [(.0, 0), (.125, 0), (.135, .012), (.178, .27), (.2, .285), (.204, .345), (.192, .36), (.172, .352), (.165, .31), (0, .305)], BARRO(), 26, peso=.75, esc=esc)
    n = 21; v = []; c = []
    for i in range(n):
        k = i / (n - 1); a = i * 2.39996 + r.uniform(-.15, .15); L = (.5 - .12 * k) * esc * r.uniform(.9, 1.08); sube = .32 + 1.08 * k + r.uniform(-.06, .06); an = .052 * esc * (1.05 - .25 * k); b0 = len(v); s = 6
        for j in range(s + 1):
            t = j / s; e = sube - .55 * t * t * (1 - k) + .12 * t; d = L * t; rr = .035 * esc * (1 - k) + d * math.cos(e); y = h - .03 + d * math.sin(e); w = an * (1 - t ** 2.6) * (.72 + .9 * t * (1 - t)) if j < s else .001; q = .32 * w
            cx, cz = x + rr * math.cos(a), z + rr * math.sin(a); px, pz = -math.sin(a) * w, math.cos(a) * w; nx, ny = -math.sin(e), math.cos(e); up = (nx * math.cos(a) * q, ny * q, nx * math.sin(a) * q)
            v += [(cx + px + up[0], y + up[1], cz + pz + up[2]), (cx, y, cz), (cx - px + up[0], y + up[1], cz - pz + up[2])]
            if j:
                o = b0 + 3 * j; c += [(o - 3, o - 2, o + 1, o), (o - 2, o - 1, o + 2, o + 1)]
    malla('maguey', v, c, m, peso=.75, liso=True)


def luces(j, lado, op):
    """las luces del tramo j: (lámpara, arco, noche). lado = −1 si su cuadro está a la izquierda"""
    z = -j * P; r = dict(lampara=[], arco=[], noche=[]); w = lambda x, y, d: (lado * (A - d), YC + y, z - x)
    b = MH / 2; o = Z.area(w(0, b + .165, .215), w(0, -.45, .0), op.get('cl', (1, 1, 1)), op.get('l', 4), .5, .03, 140); r['lampara'].append(o)
    r['lampara'].append(Z.spot((-lado * .75, 4.05, z + .1), (lado * A, 1.5, z), op.get('cl', (1, 1, 1)), op.get('s', 800), 37, 1.0, .07))
    # la luz escondida detrás del arco: baña el ladrillo del tramo que sigue
    v = []; c = []; k = 40
    for i in range(k + 1):
        t = math.pi * i / k
        for q in (2.03, 2.11):
            v.append((q * math.cos(t), Y0 + q * math.sin(t), z + P / 2 - FC - .016))
        if i:
            a = 2 * i; c.append((a - 2, a - 1, a + 1, a))
    m = Z.mat(f'tira{op.get("n", "")}', (0, 0, 0), 1, brillo=(op.get('ca', (1, 1, 1)), op.get('a', 26))); r['arco'].append(malla('tira', v, c, m, hornea=False))
    # la noche: entra por la ventana
    r['noche'].append(Z.area((-lado * (A + FV + .5), 2.7, z), (0, .2, z), op.get('cn', (1, 1, 1)), op.get('n1', 45), 1.3, 1.5, 180)); return r


def lunas(op):
    r = []
    for s in (-1, 1):
        l = bpy.data.lights.new('luna', 'SUN'); l.energy = op.get('sol', 2); l.color = op.get('cn', (1, 1, 1)); l.angle = math.radians(2.2); o = bpy.data.objects.new('luna', l); sc.collection.objects.link(o); o.rotation_euler = (S(0, 0, -.45) - S(s * 2.6, 2.03, 0)).to_track_quat('-Z', 'Y').to_euler(); r.append(o)
    return r


def copias(rango, voltea=True):
    """los tramos vecinos: la misma malla, volteada en los nones"""
    r = []
    for j in rango:
        if j:
            M = Matrix.Translation(S(0, 0, -j * P)) @ (Matrix.Scale(-1, 4, (1, 0, 0)) if j % 2 and voltea else Matrix.Identity(4))
            for o in Z.COSAS:
                c = bpy.data.objects.new(o.name, o.data); sc.collection.objects.link(c); c.matrix_world = M @ o.matrix_world; r.append(c)
    return r


def previa(sal, w=1200, h=650, mu=48, cam=None, n=10):
    t0 = time.time(); Z.limpia(); E.motor(mu); tramo(); copias(range(-2, n)); suelo = Z.plano('piso', 0, 0, -(n / 2 - 1.5) * P, 2 * A, (n + 3) * P, ESPIGA(), hornea=False)
    cal = (1, .62, .33); vio = (.42, .16, 1.0)
    for j in range(-2, n):
        neon = j in (2, 5); luces(j, 1 if j % 2 else -1, dict(n=j, cl=vio if neon else cal, ca=(1, .47, .17), cn=(.3, .42, 1.0), **({} if j >= 0 else dict(l=1.5, s=180))))
    lunas(dict(cn=(.36, .48, 1.0)))
    obras = [os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../public/arda/obras', x) for x in ('obra-estrella-atardecer', 'obra-girasol-azul', 'obra-neon', 'obra-volcanes', 'obra-terraza-noche')]
    for j in range(-2, n):     # las pinturas, para juzgar
        i = j % 5; m = bpy.data.materials.new('obra'); m.use_nodes = True; nt = m.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.abspath(os.path.join(Z.TEX, obras[i] + '.webp')), check_existing=True); bs = nt.nodes['Principled BSDF']; nt.links.new(t.outputs[0], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = .5
        s = 1 if j % 2 else -1; z = -j * P; x = s * (A - .016); a, b = AW / 2, AH / 2; malla('obra', [(x, YC - b, z - s * -a * -1), (x, YC - b, z + s * -a * -1), (x, YC + b, z + s * -a * -1), (x, YC + b, z - s * -a * -1)], [(0, 1, 2, 3)], m, [(0, 0), (1, 0), (1, 1), (0, 1)], hornea=False)
    noc = Z.mat('noche', (0, 0, 0), 1, brillo=((.05, .07, .22), 1))
    for j in range(-2, n):
        s = -1 if j % 2 else 1; x = s * (A + FV + .3); malla('noche', [(x, 0, -j * P - 1.4), (x, 0, -j * P + 1.4), (x, 3, -j * P + 1.4), (x, 3, -j * P - 1.4)], [(0, 1, 2, 3)], noc, hornea=False).visible_shadow = False
    # la Estrella al fondo (de prueba)
    ze = -(n - .5) * P - .3; m = bpy.data.materials.new('fin'); m.use_nodes = True; nt = m.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(os.environ['ARDA_PLACAS'], 'noche.png')); e = nt.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = 1.5; nt.links.new(t.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], nt.nodes['Material Output'].inputs[0])
    cu, cv, k = 887 / 1920, 1 - 614 / 1200, 128 / 1.9; f = lambda x, y: (cu + x * k / 1920, cv + (y - 2.75) * k / 1200); q = [(-2.3, 0), (2.3, 0), (2.3, 5), (-2.3, 5)]; malla('fin', [(x, y, ze) for x, y in q], [(0, 1, 2, 3)], m, [f(*c) for c in q], hornea=False)
    c = cam or (0, 1.62, 6.6, 2.5, 0, 50); E.camara('', w, h, dict(pos=c[:3], cab=c[3], giro=c[4], fov=c[5])); t1 = time.time(); sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'; exr = sal.replace('.png', '.exr'); sc.render.filepath = exr; bpy.ops.render.render(write_still=True); V.revela(exr, sal); print('PREVIA galería', 'armar', round(t1 - t0, 1), 'render', round(time.time() - t1, 1), 'caras', sum(len(o.data.polygons) for o in Z.COSAS))


TODOS = (-4, -3, -2, -1, 0, 1, 2)
CAPAS = {     # cada luz por separado. A = cuadros alternados (compu); F = todos del mismo lado (celular en vertical)
    'arco': ('A', [(0, 'arco')]), 'arcos_vecinos': ('A', [(j, 'arco') for j in TODOS if j]), 'lampara': ('A', [(0, 'lampara')]),
    'antes_A': ('A', [(-1, 'lampara'), (-2, 'lampara')]), 'despues_A': ('A', [(1, 'lampara'), (2, 'lampara')]), 'noche_A': ('A', [(j, 'noche') for j in TODOS if j > -3] + [(9, 'luna')]),
    'antes_F': ('F', [(-1, 'lampara'), (-2, 'lampara')]), 'despues_F': ('F', [(1, 'lampara'), (2, 'lampara')]), 'noche_F': ('F', [(j, 'noche') for j in TODOS if j > -3] + [(9, 'luna')])}


def imagen(o, lado, muestras, tipo, **op):
    im = bpy.data.images.new('horno', lado, lado, alpha=True, float_buffer=True)
    for m in o.data.materials:
        nt = m.node_tree
        for n in [n for n in nt.nodes if n.name.startswith('horno')]:
            nt.nodes.remove(n)
        for n in nt.nodes:
            n.select = False
        t = nt.nodes.new('ShaderNodeTexImage'); t.name = 'horno'; t.image = im; t.select = True; nt.nodes.active = t; u = nt.nodes.new('ShaderNodeUVMap'); u.name = 'horno_uv'; u.uv_map = 'luz'; nt.links.new(u.outputs[0], t.inputs[0])
    o.data.uv_layers.active = o.data.uv_layers['luz']; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    sc.cycles.samples = muestras; sc.cycles.use_adaptive_sampling = False; sc.cycles.use_denoising = False; sc.render.bake.view_from = 'ACTIVE_CAMERA'; bpy.ops.object.bake(type=tipo, margin=8, margin_type='EXTEND', use_clear=True, target='IMAGE_TEXTURES', **op)
    a = np.empty(lado * lado * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(lado, lado, 4)[::-1].copy()


def hornea(sal, mu=48, lado=2048, capas=None):
    """deja en `sal`: malla.bin + datos.json, color.npy (color plano) y un .npy por luz"""
    t0 = time.time(); T = lambda: round(time.time() - t0, 1); os.makedirs(sal, exist_ok=True); H.TMP = sal; LISO[0] = True; Z.limpia(); E.motor(mu); tramo(); Z.plano('piso', 0, 0, 0, 2 * A, P, ESPIGA(), peso=.62)
    juegos = {'A': copias(TODOS), 'F': copias(TODOS, False)}; L = {k: {j: luces(j, (1 if j % 2 else -1) if k == 'A' else -1, dict(n=j)) for j in TODOS} for k in 'AF'}; m = lunas({}); L['A'][9] = dict(luna=m); L['F'][9] = dict(luna=m[1:])
    E.camara('', 960, 600, dict(pos=(0, 1.62, 3.6), cab=0, giro=0, fov=60)); o = H.junta(); o.name = 'tramo'; jf = os.path.join(sal, 'datos.json'); uf = os.path.join(sal, 'uv.npy')
    vis = H.visibles(o.data, [S(x, y, z) for x in (-1.6, 0, 1.6) for y in (1.3, 1.9, -1.6) for z in (-1.3, 0, 1.3, 4, 12)])
    if capas and os.path.exists(uf):      # mismas UV que la primera pasada: así se pueden rehacer capas sueltas
        uv = np.load(uf); l = o.data.uv_layers.new(name='luz'); l.data.foreach_set('uv', uv.ravel())
    else:
        uv, tot = H.despliega(o, vis); np.save(uf, uv); d = dict(P=P, A=A, Y0=Y0, RC=RC, FC=FC, YC=YC, AW=AW, AH=AH, MW=MW, MH=MH, ventana=[VW, VS, VA, FV], ids=IDS, plano={k: v[0] for k, v in PLANO.items()}); d['pintura'] = esquinas(o, uv, tot, 'lienzo'); d['piso'] = esquinas(o, uv, tot, 'espiga'); d['malla'] = exporta(o, uv, vis, os.path.join(sal, 'malla.bin')); json.dump(d, open(jf, 'w')); print('HORNO galería malla', d['malla'], T(), flush=True)
    cf = os.path.join(sal, 'color.npy')
    if not (capas and os.path.exists(cf)):
        guarda = {}
        for x in o.data.materials:
            b = x.node_tree.nodes['Principled BSDF']; guarda[x.name] = 1; b.inputs['Emission Color'].default_value = b.inputs['Base Color'].default_value[:]; b.inputs['Emission Strength'].default_value = 1
        np.save(cf, imagen(o, lado, 4, 'EMIT')[..., :3].astype(np.float16))
        for x in o.data.materials:
            x.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
    col = np.load(cf).astype(np.float32)
    for k in capas or CAPAS:
        ju, cuales = CAPAS[k]; cuales = set(cuales)
        for q in 'AF':
            for c in juegos[q]:
                c.hide_render = q != ju
            for j, g in L[q].items():
                for n, os_ in g.items():
                    for x in os_:
                        x.hide_render = True
        for j, n in cuales:
            for x in L[ju][j][n]:
                x.hide_render = False
        a = imagen(o, lado, mu, 'COMBINED', pass_filter={'EMIT', 'DIRECT', 'INDIRECT', 'DIFFUSE', 'GLOSSY', 'TRANSMISSION', 'COLOR'}); np.save(os.path.join(sal, k + '.npy'), H.quita_grano(a, col)[..., :3].astype(np.float16)); print('HORNO galería', k, T(), flush=True)


def exporta(o, uv, vis, sal):
    """solo caras visibles, en triángulos y ordenadas por material. Vértice: posición (int16 × 3) + número de material (int16) + UV (uint16 × 2)"""
    me = o.data; me.calc_loop_triangles(); n = len(me.loop_triangles); tl = np.empty(n * 3, np.int32); me.loop_triangles.foreach_get('loops', tl); tl = tl.reshape(-1, 3); tp = np.empty(n, np.int32); me.loop_triangles.foreach_get('polygon_index', tp); mi = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('material_index', mi)
    ident = np.array([IDS.index(m.name) for m in me.materials])[mi[tp]]; ok = vis[tp] & (ident != IDS.index('lienzo')); tl = tl[ok]; ident = ident[ok]
    clase = {'aplanado': 0, 'canto': 0, 'ladrillo': 1, 'talavera': 2, 'espiga': 4}; cl = np.array([clase.get(IDS[i], 3) for i in range(len(IDS))])[ident]; orden = np.argsort(cl, kind='stable'); tl = tl[orden]; ident = ident[orden]; cl = cl[orden]
    lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); co = np.stack([co[:, 0], co[:, 2], -co[:, 1]], 1); p = co[lv[tl.ravel()]]; u = uv[tl.ravel()]; esc = float(np.abs(p).max())
    q = np.concatenate([np.round(p / esc * 32767).astype(np.int32), np.repeat(ident, 3)[:, None], np.round(np.clip(u, 0, 1) * 65535).astype(np.int32)], 1); un, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel()
    with open(sal, 'wb') as f:
        f.write(un[:, :4].astype(np.int16).tobytes()); f.write(un[:, 4:].astype(np.uint16).tobytes()); f.write(inv.astype(np.uint16).tobytes())
    assert len(un) < 65536; return dict(v=int(len(un)), i=int(len(inv)), e=round(esc, 6), grupos=[int((cl == k).sum() * 3) for k in range(5)])


def esquinas(o, uv, tot, material):
    """dónde quedó la pintura en la textura de luz: abajo-izq, abajo-der, arriba-der, arriba-izq (vista de frente)"""
    me = o.data; k = next(i for i, m in enumerate(me.materials) if m and m.name == material); ini = np.cumsum(tot) - tot; g = max((p for p in me.polygons if p.material_index == k), key=lambda p: p.area); r = []
    for l in g.loop_indices:
        c = me.vertices[me.loops[l].vertex_index].co; r.append([round(c.x, 5), round(c.z, 5), round(-c.y, 5), round(float(uv[l][0]), 6), round(float(uv[l][1]), 6)])
    r.sort(key=lambda q: q[1]); aba, arr = sorted(r[:2], key=lambda q: -q[2]), sorted(r[2:], key=lambda q: -q[2]); return [aba[0], aba[1], arr[1], arr[0]]


if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]
    if a[0] == 'previa':
        previa(a[1], *(int(x) for x in a[2:5]), cam=[float(x) for x in a[5:11]] if len(a) > 10 else None)
    if a[0] == 'hornea':
        hornea(a[1], int(a[2]) if len(a) > 2 else 48, int(a[3]) if len(a) > 3 else 2048, a[4].split(',') if len(a) > 4 else None)
