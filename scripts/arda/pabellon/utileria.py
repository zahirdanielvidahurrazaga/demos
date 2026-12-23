"""utileria.py <carpeta> : baja de Poly Haven (CC0) los modelos que usan piezas.py y salas.py,
en glTF de 1k, a <carpeta>/<modelo>/<modelo>.gltf. Esa carpeta es ARDA_UTIL (ver hornear.sh)."""
import concurrent.futures as cf, json, os, sys, urllib.request

MODELOS = """antique_ceramic_vase_01 bar_chair_round_01 brass_candleholders brass_pot_01 brass_pot_02 brass_vase_03 ceramic_vase_02
dining_chair_02 fern_02 food_lime_01 jug_01 Lantern_01 lemon planter_pot_clay pot_enamel_01 potted_plant_01 potted_plant_02 potted_plant_04
round_wooden_table_02 shrub_04 side_table_tall_01 standing_chalkboard_01 wicker_basket_01 wine_bottles_01 wooden_bowl_01
wooden_cutting_board wooden_lantern_01 wooden_stool_01""".split()


def baja(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'asset-fetch/1.0'}), timeout=40).read()


def archivos(base, i):
    g = json.loads(baja(f'https://api.polyhaven.com/files/{i}'))['gltf']['1k']['gltf']
    r = [(g['url'], os.path.join(base, i, f'{i}.gltf'))]
    for p, v in g['include'].items():
        if '..' in p or p.startswith('/'):
            continue  # nada fuera de su carpeta
        r.append((v['url'], os.path.join(base, i, p)))
    return r


def guarda(t):
    u, p = t
    if not u.startswith('https://dl.polyhaven.org/') or os.path.exists(p):
        return 0
    os.makedirs(os.path.dirname(p), exist_ok=True)
    b = baja(u)
    with open(p, 'wb') as f:
        f.write(b)
    return len(b)


if __name__ == '__main__':
    base = os.path.abspath(sys.argv[1])
    with cf.ThreadPoolExecutor(12) as ex:
        lista = [t for r in ex.map(lambda i: archivos(base, i), MODELOS) for t in r]
        print(len(MODELOS), 'modelos,', round(sum(ex.map(guarda, lista)) / 1e6, 1), 'MB nuevos')
