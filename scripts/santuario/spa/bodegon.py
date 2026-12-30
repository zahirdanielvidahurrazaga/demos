"""Equipo sin nadie, con la misma luz de la clase. python bodegon.py <abierto|kids|manos> <salida.png>"""
import sys; sys.argv_=sys.argv[:]; src=open('/home/claude/persona/spa/spa.py').read()
QUE=sys.argv[1]; cab=src[:src.index("AMB=(1.,")]; exec(compile(cab,'cab','exec'))
piso=piedra('piso',(.0042,.0042,.0046),.09,.32,1.3,.0008); acero=mat('acero',(.013,.013,.014),.36,.85); rojo=mat('rojo',(.42,.012,.014),.32,0,.5); rojo.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.35; mz=madera('z'); mx=madera('x')
def tubo(a,b,r,m,v=40):
    a,b=Vector(a),Vector(b); d=b-a; bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,location=(a+b)/2,vertices=v); o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); bpy.ops.object.shade_smooth(); k=o.modifiers.new('e','EDGE_SPLIT'); o.data.materials.append(m); return o
def anilla(x,y,z,esc=1.,giro=0.,zt=3.4):
    bpy.ops.mesh.primitive_torus_add(major_radius=.105*esc,minor_radius=.0145*esc,major_segments=96,minor_segments=24,location=(x,y,z),rotation=(math.pi/2,0,giro)); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(mx)
    cinta=mat('cinta',(.018,.018,.019),.8,0,.2); caja(x-.019,x+.019,y-.0015-.012,y+.0015-.012,z+.10*esc,zt,cinta); caja(x-.019,x+.019,y-.0015+.012,y+.0015+.012,z+.10*esc,zt,cinta); caja(x-.024,x+.024,y-.018,y+.018,z+.36*esc,z+.40*esc,acero,.004)
def paralela(x,y,giro,L=.46,h=.30,m=None):
    c,s_=math.cos(giro),math.sin(giro); q=lambda u,v,w:(x+u*c-v*s_,y+u*s_+v*c,w); tubo(q(-L/2,0,h),q(L/2,0,h),.019,m or mx)
    for u in (-L/2+.05,L/2-.05): tubo(q(u,0,.02),q(u,0,h-.012),.014,acero); tubo(q(u,-.15,.014),q(u,.15,.014),.014,acero)
def estante(x,y0,y1,H): 
    for y in (y0,y1): caja(x-.04,x+.04,y-.04,y+.04,0,H,acero,.004); caja(x-.12,x+.12,y-.10,y+.10,0,.012,acero,.003)
bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(piso)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.0011,.0011,.0013,1)
if QUE=='abierto':
    for x in (-1.9,1.9): estante(x,.0,1.6,2.75)
    for y in (0,1.6): tubo((-1.9,y,2.55),(1.9,y,2.55),.021,rojo)
    for x in (-1.9,1.9): caja(x-.03,x+.03,0,1.6,2.66,2.72,acero,.003)
    anilla(-.28,.0,1.52,giro=.35); anilla(.30,.0,1.52,giro=-.2); paralela(-1.05,-.75,.25); paralela(-.62,-.95,.25); 
    caja(.92,1.52,-.75,-.25,0,.50,mx,.006); caja(.98,1.46,-.752,-.74,.20,.30,acero)
    for i,(r,g) in enumerate(((.225,.055),(.225,.055),(.19,.05))): bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=g,location=(1.98-.02*i,-.32-.075*i,r),rotation=(math.pi/2-.16,0,0),vertices=80); o=bpy.context.object; bpy.ops.object.shade_smooth(); k=o.modifiers.new('b','BEVEL'); k.width=.012; k.segments=3; o.data.materials.append(mat('disco',(.014,.014,.015),.55,0,.4))
    luz((-1.2,-1.6,3.6),(0,.2,.9),260,.5,(1,.965,.925),1.6); luz((2.2,3.4,2.6),(0,0,1.),420,.5,(1,.94,.89),2.6); luz((-3.4,1.2,1.6),(0,0,1.1),120,.3,(1,.96,.92),1.8); luz((.4,-.4,3.8),(0,-.4,0),90,.35,(1,1,1)); C=((.55,-4.6,1.05),(.12,.2,1.18),30)
else:
    crema=mat('espuma',(.55,.47,.36),.85,0,.2); arena=mat('espuma2',(.30,.20,.12),.85,0,.2); azul=mat('espuma3',(.045,.085,.12),.85,0,.2); tn=None
    for x in (-1.1,1.1): estante(x,.0,.9,1.75)
    tubo((-1.1,0,1.55),(1.1,0,1.55),.017,rojo); tubo((-1.1,.9,1.20),(1.1,.9,1.20),.017,rojo)
    anilla(-.20,.0,.92,.82,.3,1.55); anilla(.22,.0,.92,.82,-.25,1.55); caja(-1.75,-1.15,-1.0,-.5,0,.34,crema,.03); caja(-1.62,-1.2,-.93,-.55,.342,.60,arena,.03); caja(.75,1.45,-1.0,-.45,0,.24,azul,.03); paralela(.02,-1.0,.12,.38,.17)
    o=caja(-.32,.32,-.30,.30,0,.10,crema,.02); o.location=(1.72,-.15,.05); o.rotation_euler=(0,0,.3)
    luz((-1.6,-2.,3.),(0,.1,.6),170,.7,(1,.93,.84),1.8); luz((2.2,2.6,2.),(0,0,.7),300,.6,(1,.90,.80),2.4); luz((-3.,1.,1.3),(0,0,.7),90,.4,(1,.92,.84),1.6); C=((.45,-3.9,.80),(.06,.1,.74),31)
for o_ in list(s.collection.objects):
    if o_.type=='LIGHT' and (o_.location.y<0 or o_.location.x<-2): o_.visible_glossy=False   # su reflejo manchaba el piso
if A.camara: C=eval(A.camara)
i=src.index("cam=bpy.data.cameras.new"); exec(compile(src[i:],'fin','exec'))
