# ─────────────────────────────────────────────────────────────────────────────
# REPARTO: quién está en cada sala, dónde, vestido cómo y haciendo qué.
# (x, z) en metros, en coordenadas de la sala del sitio: x a la derecha, z hacia
# el visitante. `mira` en grados: 0 = de frente al visitante, 180 = de espaldas,
# 90 = hacia la derecha, -90 = hacia la izquierda.
# Las direcciones de la pose van en el cuerpo de la persona:
# X = su izquierda, -Y = hacia el frente, Z = arriba.
# ─────────────────────────────────────────────────────────────────────────────

# desde dónde se retrata cada sala (la cámara del sitio a media toma)
CAMARAS = {
    'mirador': (-0.3, 1.55, 4.6),
    'arte': (-0.3, 1.5, 4.0),
    'neon': (-0.3, 1.5, 4.0),
    'taller': (-0.2, 1.55, 3.0),
    'privada': (-0.6, 1.62, 4.2),
}

PIE = [('thigh_l', (.10, -.05, -1)), ('calf_l', (.03, .09, -1)), ('thigh_r', (-.06, .0, -1)), ('calf_r', (-.03, .03, -1))]
PIE_B = [('thigh_l', (.05, .0, -1)), ('calf_l', (.02, .03, -1)), ('thigh_r', (-.14, -.10, -1)), ('calf_r', (-.05, .14, -1))]
BRAZO_L = [('upperarm_l', (.2, .06, -1)), ('lowerarm_l', (.05, -.2, -1)), ('hand_l', (-.02, -.2, -1)), ('dedos', 'l', 22)]
BRAZO_R = [('upperarm_r', (-.2, .06, -1)), ('lowerarm_r', (-.05, -.2, -1)), ('hand_r', (.02, -.2, -1)), ('dedos', 'r', 22)]
BOLSA_L = [('upperarm_l', (.36, .2, -.95)), ('lowerarm_l', (-.22, -.3, -.95)), ('hand_l', (-.15, -.15, -1)), ('dedos', 'l', 30)]
CADERA_L = [('upperarm_l', (.72, .3, -.62)), ('lowerarm_l', (-.8, -.35, -.42)), ('hand_l', (-.7, -.5, -.3)), ('dedos', 'l', 35)]
CADERA_R = [('upperarm_r', (-.72, .3, -.62)), ('lowerarm_r', (.8, -.35, -.42)), ('hand_r', (.7, -.5, -.3)), ('dedos', 'r', 35)]
COPA_R = [('upperarm_r', (-.26, -.12, -.95)), ('lowerarm_r', (.12, -.8, .62)), ('hand_r', (.35, -.8, .3)), ('dedos', 'r', 48)]
COPA_L = [('upperarm_l', (.26, -.12, -.95)), ('lowerarm_l', (-.12, -.8, .62)), ('hand_l', (-.35, -.8, .3)), ('dedos', 'l', 48)]
PALETA_L = [('upperarm_l', (.28, -.2, -.92)), ('lowerarm_l', (-.12, -.97, .08)), ('hand_l', (-.35, -.9, .05)), ('dedos', 'l', 18)]


def sentado(asiento, abre=.2, baja_pies=-1.0):
    return [('baja', (0, 0, -(0.93 - asiento - 0.09))),
            ('thigh_l', (abre, -.96, -.16)), ('calf_l', (.05, .10, -1)), ('foot_l', (.15, -1, -.35)),
            ('thigh_r', (-abre * .9, -.96, -.14)), ('calf_r', (-.06, -.12, -1)), ('foot_r', (-.15, -1, -.35))]


def pinta_r(alto=0.0, cruza=.12):
    """brazo derecho pintando; alto sube la mano"""
    return [('clavicle_r', (-.95, -.25, .12 + alto * .2)), ('upperarm_r', (-.34, -.8, -.42 + alto)), ('lowerarm_r', (cruza, -.86, .42 + alto * .5)), ('hand_r', (cruza, -.95, .12)), ('dedos', 'r', 58)]


LATINA = {'asian': 0.2, 'caucasian': 0.62, 'african': 0.18}

GENTE = [
    # ── 1 · EL MIRADOR: dos parejas en el murito viendo la Estrella, y ella llegando con su copa ──
    dict(id='m1', sala='mirador', x=-1.42, z=-8.75, mira=172, cuerpo=dict(genero=0, peso=.42, alto=.46, piel='young_caucasian_female', pelo='long01', ropa=['toigo_halter_dress_knee_length'], zapatos='cortu_t-bar'),
         colores={'toigo_halter_dress_knee_length': (.42, .06, .05)}, pose=PIE + COPA_R + [('upperarm_l', (.34, -.3, -.9)), ('lowerarm_l', (.05, -.75, -.5)), ('dedos', 'l', 15), ('gira', 'head', (0, 0, 1), 38)], trae=[('copa', 'r')]),
    dict(id='m2', sala='mirador', x=-.76, z=-8.8, mira=186, cuerpo=dict(genero=1, peso=.5, alto=.5, piel='middleage_caucasian_male', pelo='short02', ropa=['male_casualsuit05'], zapatos='shoes01'),
         colores={'male_casualsuit05': (.5, .42, .36)}, pose=PIE_B + BOLSA_L + COPA_R + [('gira', 'head', (0, 0, 1), -34)], trae=[('copa', 'r')]),
    dict(id='m3', sala='mirador', x=1.55, z=-8.8, mira=176, cuerpo=dict(genero=0, peso=.5, alto=.5, piel='young_asian_female', pelo='toigo_blunt_bob', ropa=['toigo_shift_dress'], zapatos='cortu_t-bar'),
         colores={'toigo_shift_dress': (.75, .62, .45)}, pose=PIE + BRAZO_L + [('clavicle_r', (-.9, -.35, .3)), ('upperarm_r', (-.3, -.92, .22)), ('lowerarm_r', (-.12, -.95, .3)), ('hand_r', (-.1, -.97, .22)), ('gira', 'head', (0, 0, 1), 12)]),
    dict(id='m4', sala='mirador', x=2.28, z=-8.7, mira=192, cuerpo=dict(genero=1, peso=.55, alto=.49, piel='young_caucasian_male', pelo='short04', ropa=['male_casualsuit01'], zapatos='shoes01'),
         colores={'male_casualsuit01': (.62, .6, .62)}, pose=PIE_B + CADERA_L + BRAZO_R + [('gira', 'head', (0, 0, 1), -16)]),
    dict(id='m5', sala='mirador', x=2.35, z=-6.9, mira=-128, cuerpo=dict(genero=0, peso=.4, alto=.52, piel='middleage_caucasian_female', pelo='rehmanpolanski_hair_bun_brown', ropa=['toigo_halter_dress_with_fluted_skirt'], zapatos='cortu_t-bar'),
         colores={'toigo_halter_dress_with_fluted_skirt': (.10, .14, .22)}, pose=PIE + COPA_R + CADERA_L + [('gira', 'head', (0, 0, 1), 18)], trae=[('copa', 'r')]),

    # ── 2 · NOCHE DE ARTE: cuatro pintando, vistos por encima del hombro ──
    dict(id='a1', sala='arte', x=-2.85, z=-1.75, mira=158, cuerpo=dict(genero=0, peso=.42, alto=.48, piel='young_caucasian_female', pelo='ponytail01', ropa=['female_casualsuit01'], zapatos='shoes05'),
         colores={'female_casualsuit01': (.85, .78, .7)}, pose=sentado(.62) + [('spine_02', (0, -.12, 1))] + pinta_r(.12) + PALETA_L, trae=[('pincel', 'r'), ('paleta', 'l'), ('banco', .62)]),
    dict(id='a2', sala='arte', x=-1.15, z=-2.75, mira=170, cuerpo=dict(genero=1, peso=.5, alto=.5, piel='young_caucasian_male', pelo='short02', ropa=['male_casualsuit03'], zapatos='shoes01'),
         colores={'male_casualsuit03': (.7, .5, .42)}, pose=PIE_B + CADERA_L + pinta_r(.38, .18), trae=[('pincel', 'r')]),
    dict(id='a3', sala='arte', x=.75, z=-2.85, mira=176, cuerpo=dict(genero=0, peso=.45, alto=.5, piel='young_african_female', pelo='rehmanpolanski_hair_bun_brown', ropa=['toigo_camisole_dress_with_full_skirt'], zapatos='cortu_t-bar'),
         colores={'toigo_camisole_dress_with_full_skirt': (.16, .34, .30)}, pose=PIE + [('spine_02', (0, -.16, 1))] + pinta_r(.16) + PALETA_L, trae=[('pincel', 'r'), ('paleta', 'l')]),
    dict(id='a4', sala='arte', x=-3.35, z=-4.7, mira=158, cuerpo=dict(genero=1, edad=.68, peso=.58, alto=.55, piel='middleage_caucasian_male', pelo='short01', ropa=['male_casualsuit02', 'fedora01'], zapatos='shoes04'),
         colores={'male_casualsuit02': (.5, .55, .6)}, pose=sentado(.62, .26) + [('spine_02', (0, -.18, 1))] + pinta_r(.05) + [('upperarm_l', (.3, -.45, -.85)), ('lowerarm_l', (-.25, -.8, -.5)), ('dedos', 'l', 25)], trae=[('pincel', 'r'), ('banco', .62)]),

    # ── 3 · NOCHE NEÓN: de blanco, que con luz negra brilla ──
    dict(id='n1', sala='neon', x=-2.75, z=-1.85, mira=160, cuerpo=dict(genero=0, peso=.42, alto=.5, piel='young_caucasian_female', pelo='ponytail01', ropa=['joepal_crude_t-shirt_female', 'toigo_wool_pants'], zapatos='shoes05'),
         colores={'toigo_wool_pants': (.12, .12, .16)}, pose=PIE + BRAZO_L + pinta_r(.34), trae=[('pincel', 'r')]),
    dict(id='n2', sala='neon', x=-1.05, z=-2.8, mira=172, cuerpo=dict(genero=1, peso=.5, alto=.5, piel='young_african_male', pelo='short04', ropa=['elvs_crude_t-shirt_male', 'cortu_cargo_pants'], zapatos='shoes05'),
         colores={}, pose=PIE_B + BOLSA_L + pinta_r(.22, .2), trae=[('pincel', 'r')]),
    dict(id='n3', sala='neon', x=.86, z=-2.75, mira=12, cuerpo=dict(genero=0, peso=.42, alto=.48, piel='young_asian_female', pelo='toigo_inverted_bob_with_bangs', ropa=['joepal_crude_t-shirt_female', 'toigo_wool_pants'], zapatos='shoes05'),
         colores={'toigo_wool_pants': (.12, .12, .16)}, pose=[('thigh_l', (.2, -.12, -1)), ('calf_l', (.05, .22, -1)), ('thigh_r', (-.12, .02, -1)), ('calf_r', (-.02, .05, -1)), ('spine_01', (.08, 0, 1)), ('spine_03', (-.12, .02, 1)),
              ('clavicle_l', (.8, 0, .6)), ('upperarm_l', (.42, -.1, .9)), ('lowerarm_l', (-.3, -.15, .95)), ('hand_l', (-.1, -.1, 1)), ('dedos', 'l', 20), ('clavicle_r', (-.8, 0, .6)), ('upperarm_r', (-.62, -.15, .75)), ('lowerarm_r', (.05, -.25, .95)), ('hand_r', (.1, -.1, 1)), ('dedos', 'r', 45), ('gira', 'head', (0, 0, 1), -20)], trae=[('pincel', 'r')]),
    dict(id='n4', sala='neon', x=-3.3, z=-4.6, mira=160, cuerpo=dict(genero=1, peso=.48, alto=.47, piel='young_caucasian_male', pelo='short02', ropa=['elvs_crude_t-shirt_male', 'cortu_cargo_pants'], zapatos='shoes05'),
         colores={}, pose=PIE + CADERA_L + pinta_r(.1), trae=[('pincel', 'r')]),

    # ── 4 · TALLERES: alrededor del atún ──
    dict(id='t1', sala='taller', x=-2.15, z=-1.75, mira=118, cuerpo=dict(genero=0, peso=.46, alto=.5, piel='young_caucasian_female', pelo='toigo_curled_under_bob', ropa=['toigo_camisole_dress_with_full_skirt'], zapatos='cortu_t-bar'),
         colores={'toigo_camisole_dress_with_full_skirt': (.55, .2, .12)}, pose=PIE + COPA_R + [('upperarm_l', (.2, -.3, -.92)), ('lowerarm_l', (-.75, -.6, .15)), ('hand_l', (-.8, -.5, .2)), ('dedos', 'l', 30), ('gira', 'head', (1, 0, 0), 10)], trae=[('copa', 'r')]),
    dict(id='t2', sala='taller', x=-1.95, z=-3.0, mira=80, cuerpo=dict(genero=1, peso=.5, alto=.53, piel='middleage_caucasian_male', pelo='short02', ropa=['male_casualsuit01'], zapatos='shoes01'),
         colores={'male_casualsuit01': (.55, .56, .6)}, pose=PIE_B + [('upperarm_l', (.3, -.25, -.9)), ('lowerarm_l', (-.85, -.5, .1)), ('hand_l', (-.9, -.3, .1)), ('dedos', 'l', 30), ('upperarm_r', (-.3, -.28, -.9)), ('lowerarm_r', (.85, -.52, .02)), ('hand_r', (.9, -.3, .1)), ('dedos', 'r', 30), ('gira', 'head', (1, 0, 0), 14)]),
    dict(id='t3', sala='taller', x=1.42, z=-1.72, mira=-122, cuerpo=dict(genero=0, peso=.42, alto=.5, piel='young_african_female', pelo='braid01', ropa=['female_elegantsuit01'], zapatos='cortu_t-bar'),
         colores={'female_elegantsuit01': (.75, .62, .5)}, pose=PIE_B + BRAZO_L + [('upperarm_r', (-.22, -.5, -.85)), ('lowerarm_r', (.1, -.95, .1)), ('hand_r', (.1, -.97, -.1)), ('dedos', 'r', 12), ('gira', 'head', (1, 0, 0), 12)]),
    dict(id='t4', sala='taller', x=1.72, z=-3.0, mira=-76, cuerpo=dict(genero=1, peso=.56, alto=.47, piel='young_caucasian_male', pelo='short04', ropa=['male_casualsuit05'], zapatos='shoes01'),
         colores={'male_casualsuit05': (.36, .34, .3)}, pose=PIE + COPA_L + BRAZO_R + [('gira', 'head', (1, 0, 0), 8)], trae=[('copa', 'l')]),
    dict(id='t5', sala='taller', x=-.3, z=-3.32, mira=0, cuerpo=dict(genero=1, edad=.58, peso=.56, alto=.5, piel='middleage_caucasian_male', pelo='short02', ropa=['toigo_fisherman_sweater', 'toigo_wool_pants'], zapatos='shoes03'),
         colores={'toigo_fisherman_sweater': (.34, .32, .31), 'toigo_wool_pants': (.2, .2, .22)}, pose=PIE + [('spine_02', (0, -.14, 1)), ('upperarm_l', (.42, -.42, -.8)), ('lowerarm_l', (-.12, -.85, -.42)), ('hand_l', (-.1, -.95, -.3)), ('dedos', 'l', 14), ('upperarm_r', (-.42, -.38, -.82)), ('lowerarm_r', (.1, -.88, -.32)), ('hand_r', (.1, -.95, -.25)), ('dedos', 'r', 40), ('gira', 'head', (1, 0, 0), 20)], trae=[('toque', None), ('mandil', None)]),
    dict(id='t6', sala='taller', x=1.35, z=-5.25, mira=-22, cuerpo=dict(genero=0, peso=.46, alto=.5, piel='young_asian_female', pelo='rehmanpolanski_hair_bun_brown', ropa=['toigo_fisherman_sweater', 'toigo_wool_pants'], zapatos='shoes03'),
         colores={'toigo_fisherman_sweater': (.5, .46, .42), 'toigo_wool_pants': (.2, .2, .22)}, pose=PIE + [('upperarm_l', (.25, -.3, -.9)), ('lowerarm_l', (-.1, -.95, -.15)), ('dedos', 'l', 25), ('upperarm_r', (-.35, -.45, -.8)), ('lowerarm_r', (.15, -.92, .1)), ('hand_r', (.1, -.9, -.2)), ('dedos', 'r', 50), ('gira', 'head', (1, 0, 0), 16)], trae=[('mandil', None)]),
]

# ── 5 · TERRAZA PRIVADA: una mesa larga hacia la Estrella; cinco por lado y quien brinda al fondo ──
MESA_X = .62
_por_lado = {
    'p1': dict(cuerpo=dict(genero=0, peso=.42, alto=.5, piel='young_caucasian_female', pelo='toigo_blunt_bob', ropa=['toigo_shift_dress'], zapatos='cortu_t-bar'), colores={'toigo_shift_dress': (.5, .1, .08)},
               pose=[('spine_02', (0, -.1, 1)), ('upperarm_{A}', ('s.24', -.55, -.8)), ('lowerarm_{A}', ('s-.1', -.62, .78)), ('hand_{A}', ('s-.2', -.7, .4)), ('dedos', '{A}', 48), ('upperarm_{B}', ('n.2', -.5, -.85)), ('lowerarm_{B}', ('n-.35', -.92, .05)), ('dedos', '{B}', 15), ('gira', 'head', (0, 0, 1), 0)], trae=[('copa', '{A}')]),
    'p2': dict(cuerpo=dict(genero=1, peso=.52, alto=.49, piel='middleage_caucasian_male', pelo='short02', ropa=['toigo_male_suit_3'], zapatos='shoes03'), colores={'toigo_male_suit_3': (.3, .32, .4)},
               pose=[('spine_02', (0, -.16, 1)), ('upperarm_{A}', ('s.25', -.6, -.75)), ('lowerarm_{A}', ('s-.2', -.9, .3)), ('hand_{A}', ('s.05', -.8, .55)), ('dedos', '{A}', 10), ('upperarm_{B}', ('n.25', -.55, -.8)), ('lowerarm_{B}', ('n-.4', -.9, .05)), ('dedos', '{B}', 20)], trae=[]),
    'p3': dict(cuerpo=dict(genero=0, peso=.5, alto=.5, piel='young_african_female', pelo='afro01', ropa=['toigo_halter_dress_knee_length'], zapatos='cortu_t-bar'), colores={'toigo_halter_dress_knee_length': (.75, .5, .16)},
               pose=[('spine_02', (0, .1, 1)), ('upperarm_{A}', ('s.3', -.35, -.88)), ('lowerarm_{A}', ('s-.4', -.75, .5)), ('hand_{A}', ('s-.3', -.7, .6)), ('dedos', '{A}', 30), ('upperarm_{B}', ('n.2', -.4, -.88)), ('lowerarm_{B}', ('n-.3', -.92, -.1)), ('dedos', '{B}', 15), ('gira', 'head', (1, 0, 0), -10)], trae=[]),
    'p4': dict(cuerpo=dict(genero=1, peso=.48, alto=.5, piel='young_caucasian_male', pelo='short02', ropa=['male_casualsuit01'], zapatos='shoes01'), colores={'male_casualsuit01': (.85, .84, .84)},
               pose=[('spine_02', (0, -.06, 1)), ('clavicle_{A}', ('s.9', -.3, .3)), ('upperarm_{A}', ('s.3', -.92, .05)), ('lowerarm_{A}', ('s-.05', -.72, .7)), ('hand_{A}', ('s-.1', -.8, .4)), ('dedos', '{A}', 48), ('upperarm_{B}', ('n.2', -.5, -.85)), ('lowerarm_{B}', ('n-.35', -.92, .05)), ('dedos', '{B}', 15)], trae=[('copa', '{A}')]),
    'p5': dict(cuerpo=dict(genero=0, edad=.62, peso=.52, alto=.48, piel='middleage_caucasian_female', pelo='rehmanpolanski_hair_bun_brown', ropa=['toigo_fisherman_sweater', 'toigo_wool_pants'], zapatos='shoes03'), colores={'toigo_fisherman_sweater': (.3, .45, .5), 'toigo_wool_pants': (.2, .2, .22)},
               pose=[('spine_02', (0, -.2, 1)), ('upperarm_{A}', ('s.2', -.62, -.75)), ('lowerarm_{A}', ('s-.3', -.35, .88)), ('hand_{A}', ('s-.2', .1, 1)), ('dedos', '{A}', 40), ('upperarm_{B}', ('n.2', -.55, -.8)), ('lowerarm_{B}', ('n-.5', -.85, .05)), ('dedos', '{B}', 15)], trae=[]),
}
_filas = [-.25, -1.45, -2.65, -3.85, -5.05]
_orden = {-1: ['p1', 'p2', 'p3', 'p4', 'p5'], 1: ['p3', 'p4', 'p1', 'p5', 'p2']}
_OTROS = {   # los de la derecha llevan otra cara, otro pelo y otra ropa
    'p3': (dict(genero=0, peso=.44, alto=.5, piel='middleage_caucasian_female', pelo='bob01', ropa=['toigo_halter_dress_knee_length'], zapatos='cortu_t-bar'), {'toigo_halter_dress_knee_length': (.12, .26, .3)}),
    'p4': (dict(genero=1, peso=.52, alto=.5, piel='young_african_male', pelo='short04', ropa=['male_casualsuit05'], zapatos='shoes01'), {'male_casualsuit05': (.5, .45, .4)}),
    'p1': (dict(genero=0, peso=.42, alto=.52, piel='young_asian_female', pelo='long01', ropa=['toigo_camisole_dress_with_full_skirt'], zapatos='cortu_t-bar'), {'toigo_camisole_dress_with_full_skirt': (.6, .2, .16)}),
    'p5': (dict(genero=0, peso=.5, alto=.5, piel='young_caucasian_female', pelo='ponytail01', ropa=['female_elegantsuit01'], zapatos='cortu_t-bar'), {'female_elegantsuit01': (.7, .62, .56)}),
    'p2': (dict(genero=1, edad=.66, peso=.58, alto=.5, piel='old_caucasian_male', pelo='short01', ropa=['toigo_male_suit_3'], zapatos='shoes03'), {'toigo_male_suit_3': (.42, .4, .42)}),
}


def _lado(v, cerca):
    """cerca = el brazo que queda del lado de la cámara ('r' o 'l')"""
    A, B = cerca, ('l' if cerca == 'r' else 'r')
    def num(x, s):
        if isinstance(x, str):
            signo = {'s': 1, 'n': -1}[x[0]] * (1 if A == 'l' else -1)
            return float(x[1:]) * signo
        return x
    r = []
    for paso in v:
        p = [q.replace('{A}', A).replace('{B}', B) if isinstance(q, str) else q for q in paso]
        r.append(tuple(tuple(num(c, 0) for c in q) if isinstance(q, tuple) else q for q in p))
    return r


for _s in (-1, 1):
    for _i, _z in enumerate(_filas):
        _b = _por_lado[_orden[_s][_i]]
        cerca = 'r' if _s < 0 else 'l'; _c, _col = _OTROS[_orden[_s][_i]] if _s > 0 else (_b['cuerpo'], _b['colores'])
        GENTE.append(dict(id=f"p{'i' if _s < 0 else 'd'}{_i + 1}", sala='privada', x=MESA_X + _s * .98, z=_z, mira=-90 * _s + (-1) ** _i * 7,
                          cuerpo=_c, colores=_col, pose=sentado(.46, .12) + _lado(_b['pose'], cerca),
                          trae=[(a, (b or '').replace('{A}', cerca) or None) for a, b in _b['trae']] + [('silla', .46)]))
# quien brinda va un poco a la izquierda: así no la tapan el candelabro alto ni la copa del vecino, y la suya queda contra la Estrella
GENTE.append(dict(id='p0', sala='privada', x=.42, z=-6.7, mira=4, cuerpo=dict(genero=0, peso=.44, alto=.54, piel='young_caucasian_female', pelo='long01', ropa=['toigo_halter_dress_midi'], zapatos='cortu_t-bar'),
                  colores={'toigo_halter_dress_midi': (.8, .72, .6)}, pose=PIE + BRAZO_L + [('clavicle_r', (-.85, -.2, .4)), ('upperarm_r', (-.45, -.55, .5)), ('lowerarm_r', (.1, -.4, .9)), ('hand_r', (.2, -.6, .7)), ('dedos', 'r', 48)], trae=[('copa', 'r')]))

GENTE += [
    dict(id='q1', sala='privada', x=-3.3, z=-7.4, mira=118, cuerpo=dict(genero=0, peso=.42, alto=.5, piel='young_african_female', pelo='rehmanpolanski_hair_bun_brown', ropa=['toigo_halter_dress_with_fluted_skirt'], zapatos='cortu_t-bar'),
         colores={'toigo_halter_dress_with_fluted_skirt': (.5, .36, .14)}, pose=PIE + COPA_R + BRAZO_L, trae=[('copa', 'r')]),
    dict(id='q2', sala='privada', x=-2.45, z=-7.7, mira=-112, cuerpo=dict(genero=1, peso=.5, alto=.5, piel='young_caucasian_male', pelo='short02', ropa=['toigo_male_double-breasted_suit'], zapatos='shoes03'),
         colores={}, pose=PIE_B + COPA_L + [('upperarm_r', (-.3, .1, -.95)), ('lowerarm_r', (.2, -.35, -.9)), ('dedos', 'r', 30)], trae=[('copa', 'l')]),
]
