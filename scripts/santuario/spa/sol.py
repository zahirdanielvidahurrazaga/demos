"""Cancún sin nadie: pared encalada, sol y sombra de palma. python sol.py <hyrox|kids|fondo> <salida.png>"""
import sys; src=open('/home/claude/persona/spa/spa.py').read(); QUE=sys.argv[1]; exec(compile(src[:src.index("AMB=(1.,")],'cab','exec'))
bod=open('/home/claude/persona/spa/bodegon.py').read(); exec(compile(bod[bod.index("def tubo("):bod.index("bpy.ops.mesh.primitive_plane_add")].replace('m or mx','m or madx'),'tubos','exec'))
def cal(n,c,esc,rel): 
    m=piedra(n,c,.80,.95,esc,rel)
    for q in m.node_tree.nodes:
        if q.type=='MAP_RANGE' and abs(q.inputs[4].default_value-1.7)<1e-6: q.inputs[3].default_value=.90; q.inputs[4].default_value=1.08
    return m
muro=cal('muro',(.80,.77,.71),.8,.0035); suelo=cal('suelo',(.66,.63,.58),1.2,.002); acero=mat('acero',(.022,.022,.024),.42,.6); rojo=mat('rojo',(.50,.014,.014),.35,0,.5); mx=madera('x'); madx=mx; YP=.75
bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.data.materials.append(suelo); caja(-20,20,YP,YP+.2,0,12,muro)
sc_=open('/home/claude/persona/sitio/lugar_cancun.py').read(); import numpy as np; rg=np.random.default_rng(5); simple=lambda n,c,r: mat(n,c,r); i0=sc_.index("def palma("); exec(compile(sc_[i0:sc_.index("SOL=Vector")],'p','exec'))
SOL=Vector((-1.35,-1.75,1.95)).normalized()
for (hx,hz,an,la) in {'hyrox':[(-1.5,2.5,-.55,2.3),(1.6,2.7,3.7,2.2)],'kids':[(1.7,2.45,3.75,2.3),(.4,2.9,3.9,2.1)],'fondo':[(-2.6,3.9,-.55,2.9),(-1.2,4.2,-.85,2.7),(3.4,3.9,3.75,2.9)]}[QUE]: q=Vector((hx,YP,hz))+SOL*2.6; palma(q.x,q.y,q.z,an,la)
l=bpy.data.lights.new('sol','SUN'); l.energy=4.6; l.angle=math.radians(.5); l.color=(1,.93,.82); o=bpy.data.objects.new('sol',l); o.rotation_mode='QUATERNION'; o.rotation_quaternion=(-SOL).to_track_quat('-Z','Y'); s.collection.objects.link(o)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; g=w.node_tree.nodes['Background']; g.inputs[0].default_value=(.42,.56,.72,1); g.inputs[1].default_value=.55
def liso(m,b=0): 
    o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(m)
    if b: k=o.modifiers.new('b','BEVEL'); k.width=b; k.segments=3
    return o
if QUE=='hyrox':
    # el trineo, con dos discos
    for x in (-.86,-.30): caja(x-.035,x+.035,-.62,.38,.0,.055,acero,.012); 
    caja(-.86,-.30,-.40,-.30,.055,.085,acero,.004); caja(-.86,-.30,.05,.15,.055,.085,acero,.004)
    for x in (-.80,-.36): tubo((x,.10,.08),(x,.10,.98),.024,rojo)
    tubo((-.58,-.13,.08),(-.58,-.13,.55),.024,acero)
    for i in range(3): bpy.ops.mesh.primitive_cylinder_add(radius=.215,depth=.062,location=(-.58,-.13,.118+i*.066),vertices=96); liso(mat('disco',(.018,.018,.019),.55,0,.4),.010)
    # pelota medicinal y costal
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.178,location=(.12,-.28,.176),segments=96,ring_count=48); bl=liso(mat('pelota',(.02,.02,.021),.6,0,.35)); bpy.ops.mesh.primitive_torus_add(major_radius=.1782,minor_radius=.0035,location=(.12,-.28,.176),rotation=(.5,.4,0),major_segments=96); liso(rojo)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(.74,-.02,.142),segments=64,ring_count=32); c=liso(mat('costal',(.10,.085,.055),.9,0,.2)); c.scale=(.43,.165,.145); c.rotation_euler=(0,0,.28); t_=bpy.data.textures.new('t','CLOUDS'); t_.noise_scale=.28; k=c.modifiers.new('d','DISPLACE'); k.texture=t_; k.strength=.10; k.mid_level=.5
    for x in (-.22,.22): 
        bpy.ops.mesh.primitive_torus_add(major_radius=.062,minor_radius=.011,location=(.74+x*math.cos(.28),-.02+x*math.sin(.28)-.02,.290),rotation=(math.pi/2,0,.28)); liso(mat('asa',(.012,.012,.012),.7))
    C=((-.05,-3.55,.95),(.02,.1,.56),38)
elif QUE=='kids':
    crema=mat('espuma',(.62,.13,.09),.85,0,.2); azul=mat('espuma3',(.10,.22,.30),.85,0,.2); arena=mat('espuma2',(.62,.42,.20),.85,0,.2)
    tubo((-1.6,.28,1.50),(1.6,.28,1.50),.018,rojo); 
    for x in (-1.0,1.0): caja(x-.05,x+.05,.24,YP,1.46,1.54,rojo,.004)
    anilla(-.19,.28,.86,.82,.28,1.50); anilla(.21,.28,.86,.82,-.22,1.50); caja(-.98,-.42,-.42,.06,0,.30,azul,.03); caja(-.90,-.50,-.36,0,.302,.52,arena,.03); caja(.52,1.12,-.55,-.03,0,.18,crema,.03); paralela(.03,-.62,.12,.38,.17)
    C=((-.02,-3.6,.92),(.0,.1,.74),36)
else: C=((0,-5.6,2.1),(0,.5,2.1),30)
if A.camara: C=eval(A.camara)
i=src.index("cam=bpy.data.cameras.new"); exec(compile(src[i:],'fin','exec'))
