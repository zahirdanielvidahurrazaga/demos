"""El letrero de neón con su lema, sobre un muro de concreto. python neon.py <si|no> <salida.png> --w --h --m
Como el que tienen: letras de doble línea en amarillo cálido, sobre acrílico recortado, en un muro de concreto y con una banca de madera abajo. Dos fotos iguales, prendido y apagado: el sitio pasa de una a otra (sitio/Neon.jsx). Todo hecho en Blender, sin fotos."""
import sys; src=open('/home/claude/demos/scripts/santuario/spa/spa.py').read(); QUE=sys.argv[1]; exec(compile(src[:src.index("AMB=(1.,")],'cab','exec'))
bod=open('/home/claude/demos/scripts/santuario/spa/bodegon.py').read(); acero=mat('acero',(.013,.013,.014),.36,.85); rojo=mat('rojo',(.42,.012,.014),.32,0,.5); mx=madera('x'); exec(compile(bod[bod.index("def tubo("):bod.index("bpy.ops.mesh.primitive_plane_add")],'tubos','exec'))
def arco(cx,cy,rx,ry,a,b,n=28): return [(cx+rx*math.cos(math.radians(a+(b-a)*i/n)),cy+ry*math.sin(math.radians(a+(b-a)*i/n))) for i in range(n+1)]
# cada letra: ancho y trazos, con altura 1 (0 abajo, 1 arriba)
L={'B':(.56,[[(0,.5),(0,1)]+[(.30,1)]+arco(.30,.76,.24,.24,90,-90)+[(0,.52)],[(0,.52),(0,0),(.32,0)]+arco(.32,.26,.26,.26,-90,90)]),
 'U':(.62,[[(0,1),(0,.31)]+arco(.31,.31,.31,.31,180,360)+[(.62,1)]]),'I':(0,[[(0,1),(0,0)]]),'L':(.44,[[(0,1),(0,0),(.44,0)]]),
 'D':(.68,[[(0,0),(0,1),(.20,1)]+arco(.20,.5,.48,.5,90,-90)+[(0,0)]]),'Y':(.68,[[(0,1),(.34,.48),(.68,1)],[(.34,.48),(.34,0)]]),
 'O':(.88,[arco(.44,.5,.44,.5,90,450,60)]),'R':(.58,[[(0,0),(0,1),(.30,1)]+arco(.30,.74,.26,.26,90,-90)+[(0,.48)],[(.28,.48),(.58,0)]]),
 'W':(1.02,[[(0,1),(.26,0),(.51,.86),(.76,0),(1.02,1)]]),'N':(.66,[[(0,0),(0,1),(.66,0),(.66,1)]]),'T':(.60,[[(0,1),(.60,1)],[(.30,1),(.30,0)]]),
 'E':(.48,[[(.48,1),(0,1),(0,0),(.48,0)],[(0,.51),(.42,.51)]]),'M':(.84,[[(0,0),(0,1),(.42,.34),(.84,1),(.84,0)]]),'P':(.56,[[(0,0),(0,1),(.29,1)]+arco(.29,.73,.27,.27,90,-90)+[(0,.46)]])}
from shapely.geometry import LineString, Polygon; from shapely.ops import unary_union
# Como el de verdad: cada letra es la silueta de un trazo ancho, con un tubo por dentro y otro por fuera, sobre acrílico transparente recortado al contorno.
ALTO,AIRE,PAL,Y=.56,.235,.40,-.075; ANCHO,GR=.82,.047
encendido=QUE=='si'
def pasa(p): # nada de picos: el tubo se dobla
    q=p.buffer(-.012).buffer(.024).buffer(-.012); return q if q.geom_type=='Polygon' else p
vid=mat('vidrio',(.80,.66,.36),.22,0,.6); b=vid.node_tree.nodes['Principled BSDF']; b.inputs['Coat Weight'].default_value=.5
b.inputs['Emission Color'].default_value=(.9,.62,.26,1); b.inputs['Emission Strength'].default_value=.05
if encendido: b.inputs['Emission Color'].default_value=(1.,.40,.035,1); b.inputs['Emission Strength'].default_value=float(__import__('os').environ.get('FZ','17'))
tapa=mat('tapa',(.012,.012,.012),.5); pern=mat('perno',(.62,.63,.65),.25,1.)
acr=bpy.data.materials.new('acrilico'); acr.use_nodes=True; nt=acr.node_tree; ou=nt.nodes['Material Output']; tr=nt.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(.93,.95,.95,1); gl=nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.06; fr=nt.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.47; mx_=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(fr.outputs[0],mx_.inputs[0]); nt.links.new(tr.outputs[0],mx_.inputs[1]); nt.links.new(gl.outputs[0],mx_.inputs[2]); nt.links.new(mx_.outputs[0],ou.inputs[0])
canto=mat('canto',(.60,.66,.66),.16,0,.7)
if encendido: cb=canto.node_tree.nodes['Principled BSDF']; cb.inputs['Emission Color'].default_value=(1.,.55,.16,1); cb.inputs['Emission Strength'].default_value=.10
def anillo(pts,r,m,y,cerr=True):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=5; sp=cu.splines.new('POLY'); sp.use_cyclic_u=cerr; sp.points.add(len(pts)-1)
    for q,(u,v) in zip(sp.points,pts): q.co=(u,y,v,1)
    o=bpy.data.objects.new('t',cu); s.collection.objects.link(o); cu.materials.append(m); return o
def lamina(pol,y,g,m):
    cu=bpy.data.curves.new('l','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=g/2
    for an in [pol.exterior]+list(pol.interiors):
        p=list(an.coords)[:-1]; sp=cu.splines.new('POLY'); sp.use_cyclic_u=True; sp.points.add(len(p)-1)
        for q,(u,v) in zip(sp.points,p): q.co=(u,v,0,1)
    o=bpy.data.objects.new('l',cu); o.rotation_euler=(math.pi/2,0,0); o.location=(0,y,0); s.collection.objects.link(o); cu.materials.append(m); return o
def cada(an,paso):
    L_=an.length; n=max(8,int(L_/paso)); return [an.interpolate(i*L_/n).coords[0] for i in range(n)]
def linea(txt,z):
    an=sum(PAL if c==' ' else L[c][0]*ANCHO+AIRE for c in txt)-AIRE; x=-an*ALTO/2; fondo=[]
    for c in txt:
        if c==' ': x+=PAL*ALTO; continue
        w_,tr=L[c]; f=unary_union([LineString([(u*ANCHO,v) for u,v in p]).buffer(GR,cap_style='flat',join_style='mitre',mitre_limit=2.2,quad_segs=12) for p in tr])
        f=f.buffer(.004).buffer(-.004); f=max(f.geoms,key=lambda g:g.area) if f.geom_type!='Polygon' else f; f=pasa(f); F=Polygon([(x+u*ALTO,z+v*ALTO) for u,v in f.exterior.coords],[[(x+u*ALTO,z+v*ALTO) for u,v in h.coords] for h in f.interiors if Polygon(h).area>.004])
        for a_ in [F.exterior]+list(F.interiors): anillo(cada(a_,.006),.0068,vid,Y)
        fondo.append(F.buffer(.052)); x+=(w_*ANCHO+AIRE)*ALTO
    g=unary_union(fondo).buffer(.02).buffer(-.02); partes=list(g.geoms) if g.geom_type!='Polygon' else [g]
    for p in partes:
        p=Polygon(p.exterior,[h for h in p.interiors if Polygon(h).area>.02]); lamina(p,Y+.016,.006,acr)
        for a_ in [p.exterior]+list(p.interiors): anillo(cada(a_,.01),.0013,canto,Y+.016)
        x0,z0,x1,z1=p.bounds
        for px in (x0+.07,(x0+x1)/2,x1-.07):
            for pz in (z0+.055,z1-.055):
                if p.contains(Polygon([(px-.02,pz-.02),(px+.02,pz-.02),(px+.02,pz+.02),(px-.02,pz+.02)])): bpy.ops.mesh.primitive_cylinder_add(radius=.0085,depth=.07,location=(px,-.034,pz),rotation=(math.pi/2,0,0),vertices=24); bpy.context.object.data.materials.append(pern)
    return an*ALTO
print('ancho',linea('BUILD YOUR',1.77),linea('OWN TEMPLE',1.03))
# muro de concreto colado en paneles, con los huecos de la cimbra, y piso pulido
muro=piedra('muro',(.25,.262,.262),.62,.90,1.5,.006); piso=piedra('piso',(.016,.016,.017),.05,.20,1.6,.0008); hueco=mat('hueco',(.006,.006,.006),.9)
PW,PH=2.4,1.2
for q in muro.node_tree.nodes:   # concreto parejo, con nubes muy leves
    if q.type=='TEX_NOISE' and abs(q.inputs['Scale'].default_value-1.5)<1e-6: q.inputs['Distortion'].default_value=.12; q.inputs['Roughness'].default_value=.74
    if q.type=='MAP_RANGE' and abs(q.inputs[4].default_value-1.7)<1e-6: q.inputs[3].default_value=.76; q.inputs[4].default_value=1.22
for i in range(-4,5):
    for j in range(0,8):
        d=.0035*((i*5+j*3)%3); caja(i*PW-PW/2+.004,i*PW+PW/2-.004,d,.3,j*PH+.004,(j+1)*PH-.004,muro,.004)
        for a in (-.8,.8):
            for c_ in (.3,.9): bpy.ops.mesh.primitive_cylinder_add(radius=.019,depth=.004,location=(i*PW+a,d-.0005,j*PH+c_),rotation=(math.pi/2,0,0),vertices=40); bpy.context.object.data.materials.append(hueco)
caja(-12,12,.31,.4,-.2,10,tapa); bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.data.materials.append(piso)
# la barra con las anillas, a un lado
XR=2.92; tubo((1.95,-.75,2.62),(6.,-.75,2.62),.019,rojo); anilla(XR-.26,-.75,1.52,1.,.25,2.62); anilla(XR+.26,-.75,1.52,1.,-.3,2.62)
BZ=.47; BA,BB=-1.55,1.55
for k in range(3): caja(BA,BB,-.99+k*.155,-.99+k*.155+.147,BZ-.045,BZ,mx,.006)
for xx in (BA+.24,BB-.24):
    for y_ in (-.95,-.56): tubo((xx,y_,BZ-.05),(xx,y_,.0),.016,acero)
    tubo((xx,-.95,BZ-.055),(xx,-.56,BZ-.055),.016,acero); tubo((xx,-.95,.018),(xx,-.56,.018),.016,acero)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.0012,.0013,.0016,1)
a=luz((-4.4,-3.2,4.2),(-1.,0,1.2),120,1.8,(.74,.86,1.),2.6); a.visible_glossy=False; a=luz((3.6,-1.9,3.9),(3.2,-.2,.6),20,.6,(.80,.88,1.),1.2); a.visible_glossy=False
C=((0,-6.6,.94),(0,0,.86),26.5)
if A.camara: C=eval(A.camara)
i=src.index("cam=bpy.data.cameras.new"); exec(compile(src[i:],'fin','exec'))
