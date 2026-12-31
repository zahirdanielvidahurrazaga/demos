"""El letrero de neón con su lema, sobre un muro de concreto. python neon.py <si|no> <salida.png> --w --h --m
Las letras son un solo tubo doblado, dibujado aquí. Dos fotos iguales, prendido y apagado: el sitio pasa de una a otra (sitio/Neon.jsx). Todo hecho en Blender, sin fotos."""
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
def redondea(p,r=.045):   # el vidrio no se dobla en pico
    s_=[p[0]]
    for a,b,c in zip(p,p[1:],p[2:]):
        A_,B_,C_=Vector((*a,0)),Vector((*b,0)),Vector((*c,0)); u,v=(A_-B_),(C_-B_)
        if u.length<.06 or v.length<.06 or u.angle(v)>math.radians(160): s_.append(b); continue
        k=min(r,u.length*.45,v.length*.45); P_,Q_=B_+u.normalized()*k,B_+v.normalized()*k
        for i in range(7): t=i/6; q=P_*(1-t)**2+B_*2*t*(1-t)+Q_*t*t; s_.append((q.x,q.y))
    return s_+[p[-1]]
ALTO,AIRE,PAL,Y=.46,.25,.62,-.085
encendido=QUE=='si'
vid=mat('vidrio',(.55,.50,.47),.16,0,.6); b=vid.node_tree.nodes['Principled BSDF']; b.inputs['Coat Weight'].default_value=.6
b.inputs['Emission Color'].default_value=(.8,.74,.70,1); b.inputs['Emission Strength'].default_value=.05
if encendido: b.inputs['Emission Color'].default_value=(1.,.19,.065,1); b.inputs['Emission Strength'].default_value=30.
tapa=mat('tapa',(.012,.012,.012),.5)
def linea(txt,z):
    an=sum(PAL if c==' ' else L[c][0]+AIRE for c in txt)-AIRE; x=-an*ALTO/2
    for c in txt:
        if c==' ': x+=(PAL-0)*ALTO; continue
        w_,tr=L[c]
        for p in tr:
            p=redondea(p); cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0125; cu.bevel_resolution=6; cu.use_fill_caps=True; sp=cu.splines.new('POLY'); cerr=(Vector((*p[0],0))-Vector((*p[-1],0))).length<1e-4
            if cerr: p=p[:-1]; sp.use_cyclic_u=True
            sp.points.add(len(p)-1)
            for q,(u,v) in zip(sp.points,p): q.co=(x+u*ALTO,Y,z+v*ALTO,1)
            o=bpy.data.objects.new('t',cu); s.collection.objects.link(o); cu.materials.append(vid)
            for i in (0,len(p)//2):   # los postes que lo sostienen
                u,v=p[i]; tubo((x+u*ALTO,Y+.008,z+v*ALTO),(x+u*ALTO,.0,z+v*ALTO),.0055,tapa,16)
        x+=(w_+AIRE)*ALTO
    return an*ALTO
print('ancho',linea('BUILD YOUR',1.66),linea('OWN TEMPLE',1.01))
# muro de concreto colado en paneles, con los huecos de la cimbra, y piso pulido
muro=piedra('muro',(.19,.185,.18),.62,.90,1.5,.006); piso=piedra('piso',(.016,.016,.017),.05,.20,1.6,.0008); hueco=mat('hueco',(.006,.006,.006),.9)
PW,PH=2.4,1.2
for q in muro.node_tree.nodes:   # concreto parejo, con nubes muy leves
    if q.type=='TEX_NOISE' and abs(q.inputs['Scale'].default_value-1.5)<1e-6: q.inputs['Distortion'].default_value=.12; q.inputs['Roughness'].default_value=.74
    if q.type=='MAP_RANGE' and abs(q.inputs[4].default_value-1.7)<1e-6: q.inputs[3].default_value=.76; q.inputs[4].default_value=1.22
for i in range(-4,5):
    for j in range(0,4):
        d=.0035*((i*5+j*3)%3); caja(i*PW-PW/2+.004,i*PW+PW/2-.004,d,.3,j*PH+.004,(j+1)*PH-.004,muro,.004)
        for a in (-.8,.8):
            for c_ in (.3,.9): bpy.ops.mesh.primitive_cylinder_add(radius=.019,depth=.004,location=(i*PW+a,d-.0005,j*PH+c_),rotation=(math.pi/2,0,0),vertices=40); bpy.context.object.data.materials.append(hueco)
caja(-12,12,.31,.4,-.2,6,tapa); bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.data.materials.append(piso)
# la barra con las anillas, a un lado
XR=2.92; tubo((1.95,-.75,2.62),(6.,-.75,2.62),.019,rojo); anilla(XR-.26,-.75,1.52,1.,.25,2.62); anilla(XR+.26,-.75,1.52,1.,-.3,2.62)
caja(-3.45,-2.85,-1.05,-.55,0,.50,mx,.006); caja(-3.34,-2.98,-1.0,-.62,.502,.74,mx,.006)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.0012,.0013,.0016,1)
a=luz((-4.4,-3.2,4.2),(-1.,0,1.2),46,1.6,(.72,.84,1.),2.4); a.visible_glossy=False; a=luz((3.6,-1.9,3.9),(3.2,-.2,.6),20,.6,(.80,.88,1.),1.2); a.visible_glossy=False
C=((0,-6.6,.94),(0,0,.86),26.5)
if A.camara: C=eval(A.camara)
i=src.index("cam=bpy.data.cameras.new"); exec(compile(src[i:],'fin','exec'))
