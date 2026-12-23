# ─────────────────────────────────────────────────────────────────────────────
# LA PAREJA DEL BALCÓN de la galería: de espaldas, abrazados, viendo la Estrella.
#   blender -b -P galeria_pareja.py -- <salida.npy> [alto en px] [muestras]
# Deja un .npy (alto, ancho, 6): luz · tono · hacia dónde ve (x, y) · profundidad · cuánto cubre.
# `galeria_empaca.py` lo entinta; la orilla la enciende la Estrella en vivo, en la página.
# ─────────────────────────────────────────────────────────────────────────────
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
import piezas as Z, escenario as E, revelado as V, personas as P, tintas as T

ALTO, ANCHO = 1.86, 1.42     # metros que abarca el retrato
ELLA = dict(id='g1', x=-.135, z=0, mira=176, cuerpo=dict(genero=0, peso=.4, alto=.5, piel='middleage_caucasian_female', pelo='rehmanpolanski_hair_bun_brown', ropa=['toigo_halter_dress_with_fluted_skirt'], zapatos='cortu_t-bar'),
            pose=[('thigh_l', (.06, -.02, -1)), ('calf_l', (.02, .04, -1)), ('thigh_r', (-.05, .02, -1)), ('calf_r', (-.02, .05, -1)),
                  ('upperarm_l', (.20, -.40, -.92)), ('lowerarm_l', (-.10, -.98, .02)), ('hand_l', (-.1, -.95, -.1)), ('dedos', 'l', 20),
                  ('upperarm_r', (-.10, -.42, -.92)), ('lowerarm_r', (.42, -.88, .12)), ('hand_r', (.4, -.9, .1)), ('dedos', 'r', 20),
                  ('gira', 'neck_01', (0, 1, 0), 15), ('gira', 'head', (0, 1, 0), 20), ('gira', 'head', (0, 0, 1), -4)])
EL = dict(id='g2', x=.215, z=-.03, mira=184, cuerpo=dict(genero=1, peso=.5, alto=.52, piel='middleage_caucasian_male', pelo='short02', ropa=['male_casualsuit05'], zapatos='shoes01'),
          pose=[('thigh_l', (.07, .0, -1)), ('calf_l', (.02, .04, -1)), ('thigh_r', (-.13, -.05, -1)), ('calf_r', (-.05, .10, -1)),
                ('clavicle_l', (.96, .10, .02)), ('upperarm_l', (.44, .30, -.86)), ('lowerarm_l', (.52, -.04, -.82)), ('hand_l', (.40, -.62, -.66)), ('dedos', 'l', 14),
                ('upperarm_r', (-.26, .14, -.95)), ('lowerarm_r', (.10, -.42, -.90)), ('hand_r', (.30, -.60, -.75)), ('dedos', 'r', 40),
                ('gira', 'neck_01', (0, 1, 0), -5), ('gira', 'head', (0, 1, 0), -9), ('gira', 'head', (0, 0, 1), 13)])

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; al = int(a[1]) if len(a) > 1 else 1024; mu = int(a[2]) if len(a) > 2 else 64; an = round(al * ANCHO / ALTO); tmp = a[0] + '.exr'
    Z.limpia(); E.motor(mu); sc = bpy.context.scene; cosas = []
    for d in (ELLA, EL):
        rig, objs = P.coloca(d)
        for o in objs:     # más suave: aquí se ven de cerca
            m = o.modifiers.new('suave', 'SUBSURF'); m.levels = 0; m.render_levels = 1
        cosas += [(d['id'], o, T.clase(o, d)) for o in objs]
    # la luz del pasillo les llega por la espalda, desde arriba y un poco de lado
    Z.area((-1.2, 3.3, 3.2), (0, 1.1, 0), (1, 1, 1), 60, 1.6, .5); Z.area((1.9, 2.6, 1.6), (.1, 1.2, 0), (1, 1, 1), 16, .6, .6)
    c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); sc.collection.objects.link(co); sc.camera = co; c.type = 'PERSP'; c.sensor_fit = 'VERTICAL'; D = 5.2; co.location = Z.S(-.06, 1.62, D); co.rotation_euler = (math.pi / 2, 0, 0); c.angle_y = 2 * math.atan(ALTO / 2 / D); c.shift_y = (ALTO / 2 - 1.62 - .012) / ALTO
    sc.render.resolution_x = an; sc.render.resolution_y = al; sc.render.resolution_percentage = 100; sc.render.film_transparent = True; f = sc.render.image_settings; f.file_format = 'OPEN_EXR'; f.color_depth = '16'; f.color_mode = 'RGBA'
    def forma(nt):
        """R, G = hacia dónde ve cada punto · B = qué tan lejos queda"""
        g = nt.nodes.new('ShaderNodeNewGeometry'); v = nt.nodes.new('ShaderNodeVectorTransform'); v.vector_type = 'NORMAL'; v.convert_from = 'WORLD'; v.convert_to = 'CAMERA'; nt.links.new(g.outputs['Normal'], v.inputs[0]); s = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(v.outputs[0], s.inputs[0])
        cd = nt.nodes.new('ShaderNodeCameraData'); k = nt.nodes.new('ShaderNodeCombineXYZ')
        for i, (o, mul, mas) in enumerate(((s.outputs[0], .5, .5), (s.outputs[1], .5, .5), (cd.outputs['View Z Depth'], .5, .5 - .5 * D))):
            m = nt.nodes.new('ShaderNodeMath'); m.operation = 'MULTIPLY_ADD'; nt.links.new(o, m.inputs[0]); m.inputs[1].default_value = mul; m.inputs[2].default_value = mas; nt.links.new(m.outputs[0], k.inputs[i])
        e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(k.outputs[0], e.inputs[0]); return e.outputs[0]
    orig = {o.name: [s.material for s in o.material_slots] for _, o, _ in cosas}; sale = {}
    for paso in ('luz', 'tono', 'forma'):
        for i, o, k in cosas:
            for j, s in enumerate(o.material_slots):
                m = orig[o.name][j]
                if m:
                    s.material = T.dobla(m, T.blanca if paso == 'luz' else forma if paso == 'forma' else T.plana((T.TONO[k], 1 if i == 'g1' else 0, 0)))
        x = sc.cycles; x.samples = mu if paso == 'luz' else 24; x.use_denoising = paso == 'luz'; x.use_adaptive_sampling = False; x.pixel_filter_type = 'BLACKMAN_HARRIS'; x.filter_width = 1.5
        sc.render.filepath = tmp; bpy.ops.render.render(write_still=True); sale[paso] = V.leer(tmp)[:al, :an]; print('HORNO pareja', paso, sale[paso].shape, float(sale[paso][..., 3].mean()))
    os.remove(tmp); A = sale['luz'][..., 3]; q = lambda p, k: sale[p][..., k] / np.maximum(sale[p][..., 3], 1e-3)
    np.save(a[0], np.stack([q('luz', 0), q('tono', 0), q('forma', 0), q('forma', 1), q('forma', 2), A], -1).astype(np.float16)); print('HORNO pareja lista', al, an)
