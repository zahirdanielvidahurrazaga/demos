# Une las piezas de cada letra en un solo contorno limpio (sin caras encimadas) y las guarda para la página.
import json; from shapely.geometry import Polygon; from shapely.ops import unary_union
d=json.load(open('trazos.json')); r={}
for l,o in d.items():
    u=unary_union([Polygon(p).buffer(0) for p in o['p']]).buffer(.004,join_style=2).buffer(-.004,join_style=2).simplify(.0012)
    g=[u] if u.geom_type=='Polygon' else list(u.geoms)
    f=lambda c:[[round(x,4),round(y,4)] for x,y in list(c.coords)[:-1]]
    r[l]=dict(w=o['w'],p=[dict(c=f(q.exterior),h=[f(i) for i in q.interiors]) for q in g]); print(l,len(g),[ (len(q['c']),len(q['h'])) for q in r[l]['p']])
json.dump(r,open('../../../src/demo/santuario/portadas/barra/letras.json','w'),separators=(',',':'))
