# La misma nave, dos mundos. uso: python templo.py <santuario|elite> <h|v> <salida.png> [ancho] [muestras] [--fondo]
import bpy, sys, math, random
from mathutils import Vector
MUNDO,ENC,SAL=sys.argv[1:4]
ANCHO=int(sys.argv[4]) if len(sys.argv)>4 else 960
MUE=int(sys.argv[5]) if len(sys.argv)>5 else 48
FONDO='--fondo' in sys.argv
S=MUNDO=='santuario'
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
esc=bpy.context.scene; col=esc.collection
T='/home/claude/horno/tex/'

# ── materiales ──
def mat(n,color=(.02,.02,.02),rug=.5,met=0.,emi=None,fuerza=0.,barniz=0.):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rug; b.inputs['Metallic'].default_value=met
    b.inputs['Coat Weight'].default_value=barniz
    if emi: b.inputs['Emission Color'].default_value=(*emi,1); b.inputs['Emission Strength'].default_value=fuerza
    return m
def nodo(m,t,**k):
    n=m.node_tree.nodes.new(t)
    for a,v in k.items(): setattr(n,a,v)
    return n
def une(m,a,b): m.node_tree.links.new(a,b)
def bsdf(m): return m.node_tree.nodes['Principled BSDF']

def rugoso(m,esc_=6.,lo=.35,hi=.7,rel=.15,dist=.01):
    c=nodo(m,'ShaderNodeTexCoord'); n=nodo(m,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=esc_; n.inputs['Detail'].default_value=8
    une(m,c.outputs['Object'],n.inputs['Vector'])
    r=nodo(m,'ShaderNodeMapRange'); r.inputs['To Min'].default_value=lo; r.inputs['To Max'].default_value=hi
    une(m,n.outputs['Fac'],r.inputs['Value']); une(m,r.outputs['Result'],bsdf(m).inputs['Roughness'])
    bu=nodo(m,'ShaderNodeBump'); bu.inputs['Strength'].default_value=rel; bu.inputs['Distance'].default_value=dist
    une(m,n.outputs['Fac'],bu.inputs['Height']); une(m,bu.outputs['Normal'],bsdf(m).inputs['Normal'])
    return n,bu
acero=mat('acero',(.012,.012,.013),.38,.6); rugoso(acero,40,.28,.5,.05,.002)
barra=mat('barra',(.25,.25,.26),.28,1.)
madera=mat('madera',(.30,.165,.075),.45); n,_=rugoso(madera,14,.35,.6,.08,.003)
cinta=mat('cinta',(.02,.02,.02),.8)
roja=mat('roja',(.55,.03,.025),.6)

def caja(n,cx,cy,cz,sx,sy,sz,m,rot=(0,0,0),bis=.004):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(cx,cy,cz),rotation=rot); o=bpy.context.object; o.name=n; o.scale=(sx,sy,sz)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bis: b=o.modifiers.new('b','BEVEL'); b.width=bis; b.segments=2
    o.data.materials.append(m); return o
def tubo(n,a,b,r,m):
    a,b=Vector(a),Vector(b); d=b-a
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,location=(a+b)/2,vertices=24); o=bpy.context.object; o.name=n
    o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def luz(n,tipo,pos,color,w,tam=(1,1),mira=None):
    l=bpy.data.lights.new(n,tipo); l.color=color; l.energy=w
    if tipo=='AREA': l.shape='RECTANGLE'; l.size,l.size_y=tam
    o=bpy.data.objects.new(n,l); o.location=pos; col.objects.link(o)
    if mira is not None: o.rotation_mode='QUATERNION'; o.rotation_quaternion=(Vector(mira)-Vector(pos)).to_track_quat('-Z','Y')
    return o

LARGO,MW,ALERO,CUM=23.,5.2,3.7,5.9
Y0=-3.

# ── piso ──
if S:
    piso=mat('piso',(.022,.022,.024),.6)
    n,bu=rugoso(piso,9,.38,.75,.25,.01)
    c=nodo(piso,'ShaderNodeTexCoord'); br=nodo(piso,'ShaderNodeTexBrick'); br.offset=0.; br.inputs['Scale'].default_value=1.; br.inputs['Brick Width'].default_value=1.; br.inputs['Row Height'].default_value=1.; br.inputs['Mortar Size'].default_value=.006; br.inputs['Mortar Smooth'].default_value=.3
    une(piso,c.outputs['Object'],br.inputs['Vector'])
    b2=nodo(piso,'ShaderNodeBump'); b2.inputs['Strength'].default_value=1.; b2.inputs['Distance'].default_value=.012; b2.invert=True
    une(piso,br.outputs['Fac'],b2.inputs['Height']); une(piso,bu.outputs['Normal'],b2.inputs['Normal']); une(piso,b2.outputs['Normal'],bsdf(piso).inputs['Normal'])
    # magnesia
    mg=nodo(piso,'ShaderNodeTexNoise'); mg.inputs['Scale'].default_value=.9; mg.inputs['Detail'].default_value=12; mg.inputs['Roughness'].default_value=.72
    une(piso,c.outputs['Object'],mg.inputs['Vector'])
    cr=nodo(piso,'ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.55; cr.color_ramp.elements[0].color=(.016,.016,.018,1); cr.color_ramp.elements[1].position=.86; cr.color_ramp.elements[1].color=(.11,.105,.10,1)
    une(piso,mg.outputs['Fac'],cr.inputs['Fac']); une(piso,cr.outputs['Color'],bsdf(piso).inputs['Base Color'])
else:
    piso=mat('piso',(.030,.036,.043),.2,0.,barniz=.35); rugoso(piso,3.2,.12,.34,.05,.004)
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,Y0+LARGO/2+2,0)); p=bpy.context.object; p.scale=(MW*2,LARGO+8,1); bpy.ops.object.transform_apply(scale=True); p.data.materials.append(piso)

# ── muros ──
def muro_mural(img,lado):
    m=mat('mural'+str(lado),(.05,.05,.05),.7)
    uv=nodo(m,'ShaderNodeTexCoord'); im=nodo(m,'ShaderNodeTexImage'); im.image=bpy.data.images.load(T+img)
    une(m,uv.outputs['UV'],im.inputs['Vector'])
    mx=nodo(m,'ShaderNodeHueSaturation'); mx.inputs['Saturation'].default_value=.86; mx.inputs['Value'].default_value=.62
    une(m,im.outputs['Color'],mx.inputs['Color']); une(m,mx.outputs['Color'],bsdf(m).inputs['Base Color'])
    br=nodo(m,'ShaderNodeTexBrick'); br.inputs['Scale'].default_value=1.; br.inputs['Brick Width'].default_value=.40; br.inputs['Row Height'].default_value=.20; br.inputs['Mortar Size'].default_value=.008
    mp=nodo(m,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(LARGO+4,ALERO,1)
    une(m,uv.outputs['UV'],mp.inputs['Vector']); une(m,mp.outputs['Vector'],br.inputs['Vector'])
    bu=nodo(m,'ShaderNodeBump'); bu.invert=True; bu.inputs['Strength'].default_value=.8; bu.inputs['Distance'].default_value=.012
    une(m,br.outputs['Fac'],bu.inputs['Height']); une(m,bu.outputs['Normal'],bsdf(m).inputs['Normal'])
    return m
def muro(lado,m,alto=ALERO):
    x=lado*MW; y0,y1=Y0-2,Y0+LARGO+2
    me=bpy.data.meshes.new('muro'); me.from_pydata([(x,y0,0),(x,y1,0),(x,y1,alto),(x,y0,alto)],[],[(0,1,2,3)]); uvl=me.uv_layers.new()
    for i,u in enumerate([(0,0),(1,0),(1,1),(0,1)]): uvl.data[i].uv=u
    o=bpy.data.objects.new('muro',me); col.objects.link(o); me.materials.append(m); return o
def ladrillo(n,c1,c2,jun):
    m=mat(n,c1,.75); uv=nodo(m,'ShaderNodeTexCoord'); mp=nodo(m,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(LARGO+4,ALERO,1)
    br=nodo(m,'ShaderNodeTexBrick'); br.inputs['Scale'].default_value=1.; br.inputs['Brick Width'].default_value=.24; br.inputs['Row Height'].default_value=.075; br.inputs['Mortar Size'].default_value=.006
    br.inputs['Color1'].default_value=(*c1,1); br.inputs['Color2'].default_value=(*c2,1); br.inputs['Mortar'].default_value=(*jun,1)
    une(m,uv.outputs['UV'],mp.inputs['Vector']); une(m,mp.outputs['Vector'],br.inputs['Vector']); une(m,br.outputs['Color'],bsdf(m).inputs['Base Color'])
    bu=nodo(m,'ShaderNodeBump'); bu.invert=True; bu.inputs['Strength'].default_value=.7; bu.inputs['Distance'].default_value=.008
    une(m,br.outputs['Fac'],bu.inputs['Height']); une(m,bu.outputs['Normal'],bsdf(m).inputs['Normal']); return m
if S:
    muro(-1,muro_mural('mural-a.png',-1)); muro(1,muro_mural('mural-b.png',1))
else:
    liso=mat('liso',(.055,.068,.080),.62); rugoso(liso,2.2,.5,.75,.12,.006)
    muro(-1,ladrillo('lad',(.20,.062,.040),(.13,.040,.030),(.05,.045,.042))); muro(1,liso)
    for i in range(12): caja('mont',-MW+.05,Y0+i*2.,ALERO/2,.07,.07,ALERO,acero)

# ── techo a dos aguas: lámina y tragaluces ──
lam=mat('lamina',(.05,.045,.045) if S else (.030,.036,.042),.45,.7)
c=nodo(lam,'ShaderNodeTexCoord'); w=nodo(lam,'ShaderNodeTexWave'); w.bands_direction='Y'; w.inputs['Scale'].default_value=2.6
une(lam,c.outputs['Object'],w.inputs['Vector']); bu=nodo(lam,'ShaderNodeBump'); bu.inputs['Strength'].default_value=.9; bu.inputs['Distance'].default_value=.05; une(lam,w.outputs['Fac'],bu.inputs['Height']); une(lam,bu.outputs['Normal'],bsdf(lam).inputs['Normal'])
domo=mat('domo',(.1,.1,.1),.5,0,(.50,.66,1.) if S else (.56,.74,1.),1.15 if S else 2.3)
def agua(lado,y0,y1,m,z=0):
    me=bpy.data.meshes.new('agua'); x=lado*(MW+.3)
    me.from_pydata([(0,y0,CUM+z),(0,y1,CUM+z),(x,y1,ALERO-.12+z),(x,y0,ALERO-.12+z)],[],[(0,1,2,3)]); o=bpy.data.objects.new('agua',me); col.objects.link(o); me.materials.append(m)
paso=3.6
y=Y0-2
while y<Y0+LARGO+2:
    for l in (-1,1):
        an=.62 if S else 1.5
        agua(l,y,y+paso-an,lam); agua(l,y+paso-an,y+paso,domo)
    y+=paso
# armaduras
y=Y0+1.
while y<Y0+LARGO:
    for l in (-1,1): tubo('arm',(0,y,CUM-.08),(l*MW,y,ALERO-.1),.045,acero)
    tubo('tir',(-MW,y,ALERO-.1),(MW,y,ALERO-.1),.035,acero); tubo('pend',(0,y,CUM-.1),(0,y,ALERO-.1),.028,acero)
    for l in (-1,1): tubo('dia',(l*MW*.5,y,ALERO-.1),(0,y,CUM-.1),.024,acero)
    y+=paso

# ── el rig: las columnas del templo ──
X=2.05; H=2.95; PASO=1.75; N=10; YR=1.9
for i in range(N):
    y=YR+i*PASO
    for l in (-1,1):
        caja('poste',l*X,y,H/2,.10,.10,H,acero,bis=.008); caja('placa',l*X,y,.01,.24,.24,.02,acero)
        caja('poste2',l*(X+1.5),y,H/2,.10,.10,H,acero,bis=.008)
        tubo('dom',(l*X,y,H-.12 if i%2 else H-.42),(l*(X+1.5),y,H-.12 if i%2 else H-.42),.019,barra)
    if i>0: tubo('puente',(-X,y,H-.05),(X,y,H-.05),.03,acero)
    if 1<i<N-1:
        for k in range(1,4): tubo('peld',(-.42,y+k*PASO/4-PASO/2,H+.02),(.42,y+k*PASO/4-PASO/2,H+.02),.017,barra)
for l in (-1,1):
    caja('larg',l*X,YR+(N-1)*PASO/2,H,.10,(N-1)*PASO+.1,.10,acero); caja('larg2',l*(X+1.5),YR+(N-1)*PASO/2,H,.10,(N-1)*PASO+.1,.10,acero)
    caja('esc',l*.44,YR+PASO*(N)/2,H+.02,.05,(N-3)*PASO,.07,acero)
# paralelas bajas al centro izquierda
for xx in (-1.72,-1.18):
    tubo('par',(xx,5.3,1.02),(xx,7.2,1.02),.021,barra)
    for yy in (5.45,7.05): tubo('parp',(xx,yy,0),(xx,yy,1.02),.022,acero)
    caja('parb',xx,6.25,.02,.07,1.8,.03,acero)
# anillas
def anillas(cx,cy,z,sep=.52,giro=.35):
    for l in (-1,1):
        bpy.ops.mesh.primitive_torus_add(location=(cx+l*sep/2,cy,z),major_radius=.105,minor_radius=.0155,major_segments=72,minor_segments=20,rotation=(math.pi/2,0,l*giro)); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(madera)
        caja('corr',cx+l*sep/2,cy,(z+.105+H)/2,.030,.0025,H-z-.105,cinta if S else roja,rot=(0,0,l*giro),bis=0)
anillas(0.,YR+.72,1.66,.62,.22); anillas(-.2,YR+PASO*4,1.75); anillas(.3,YR+PASO*6,1.72)

# ── objetos ──
def disco(cx,cy,cz,r,g,m,eje='x'):
    a={'x':((cx-g/2,cy,cz),(cx+g/2,cy,cz)),'z':((cx,cy,cz),(cx,cy,cz+g))}[eje]; o=tubo('disco',*a,r,m); b=o.modifiers.new('b','BEVEL'); b.width=.012; b.segments=3; b.limit_method='ANGLE'; return o
hule=mat('hule',(.015,.015,.016),.55)
def cajon(cx,cy,g=0,h=.6):
    caja('cajon',cx,cy,h/2,.75,.5,h,madera,rot=(0,0,g),bis=.006)
def pesa(cx,cy):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.12,location=(cx,cy,.12),segments=40,ring_count=20); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(hule)
    bpy.ops.mesh.primitive_torus_add(location=(cx,cy,.27),major_radius=.075,minor_radius=.017,rotation=(math.pi/2,0,.3)); bpy.ops.object.shade_smooth(); bpy.context.object.data.materials.append(hule)
if S:
    cajon(-4.25,4.6,.25); cajon(-4.35,6.0,-.1,.75); cajon(4.4,8.6,.2)
    for k in range(5): disco(4.2,3.7,.02+k*.055,.225,.05,hule,'z')
    pesa(3.3,2.9); pesa(3.72,2.7); pesa(-3.0,3.0)
    # ligas rojas colgadas
    for k,xx in enumerate((2.25,2.4,3.1)):
        tubo('liga',(xx,YR+PASO*1 if k<2 else YR+PASO*2,H-.42),(xx+.02,YR+PASO*1 if k<2 else YR+PASO*2,H-1.4),.012,roja)
else:
    # sauna de madera con luz adentro, a la derecha
    tab=mat('tablon',(.30,.165,.08),.5); c=nodo(tab,'ShaderNodeTexCoord'); wv=nodo(tab,'ShaderNodeTexWave'); wv.bands_direction='Z'; wv.inputs['Scale'].default_value=3.4; une(tab,c.outputs['Object'],wv.inputs['Vector']); bu=nodo(tab,'ShaderNodeBump'); bu.inputs['Strength'].default_value=.5; bu.inputs['Distance'].default_value=.02; une(tab,wv.outputs['Fac'],bu.inputs['Height']); une(tab,bu.outputs['Normal'],bsdf(tab).inputs['Normal'])
    vid=mat('vid',(1,1,1),.02); bsdf(vid).inputs['Transmission Weight'].default_value=1.; bsdf(vid).inputs['IOR'].default_value=1.05
    SX,SY=4.55,8.4
    caja('sf',SX+.6,SY,1.15,.06,3.4,2.3,tab); caja('st',SX,SY,2.33,1.3,3.5,.08,tab); caja('sl1',SX,SY-1.7,1.15,1.3,.08,2.3,tab); caja('sl2',SX,SY+1.7,1.15,1.3,.08,2.3,tab)
    caja('sfr1',SX-.62,SY-1.35,1.15,.06,.7,2.3,tab); caja('sfr2',SX-.62,SY+1.25,1.15,.06,.9,2.3,tab); caja('sfr3',SX-.62,SY,2.15,.06,3.4,.3,tab)
    caja('banca',SX+.25,SY,.48,.6,3.2,.06,madera); caja('banca2',SX+.42,SY,.95,.4,3.2,.06,madera)
    caja('vidrio',SX-.62,SY-.1,1.05,.012,1.8,2.0,vid,bis=0)
    luz('sauna','AREA',(SX+.1,SY,2.2),(1.,.46,.15),330,(1.,3.),(SX+.1,SY,0)); luz('sauna2','AREA',(SX+.5,SY,.35),(1.,.42,.12),40,(.2,3.),(SX-1,SY,.4))
    # tina de agua fría
    ac=mat('inox',(.5,.52,.54),.22,1.); disco(3.95,5.2,.0,.52,.78,ac,'z'); agu=mat('agua',(.02,.05,.06),.03,0.,(.35,.75,1.),.35); disco(3.95,5.2,.70,.47,.085,agu,'z')
    # plantas
    hoja=mat('hoja',(.035,.085,.03),.45)
    def planta(cx,cy,h):
        disco(cx,cy,0,.2,.42,mat('mac',(.03,.03,.032),.5),'z')
        for k in range(34):
            a=random.uniform(0,6.28); inc=random.uniform(.25,1.15); L=random.uniform(.5,1.)*h; an=random.uniform(.03,.055)
            pts=[];n=7
            for j in range(n+1):
                t=j/n; r=L*math.sin(inc)*t; z=.42+L*math.cos(inc)*t-.35*L*t*t*inc; pts.append((cx+math.cos(a)*r,cy+math.sin(a)*r,z,an*math.sin(math.pi*min(1,.12+t*.88))))
            v=[];f=[]
            for (x_,y_,z_,w_) in pts: v+= [(x_-math.sin(a)*w_,y_+math.cos(a)*w_,z_),(x_+math.sin(a)*w_,y_-math.cos(a)*w_,z_)]
            for j in range(n): f.append((2*j,2*j+1,2*j+3,2*j+2))
            me=bpy.data.meshes.new('hoja'); me.from_pydata(v,[],f); o=bpy.data.objects.new('hoja',me); col.objects.link(o); me.materials.append(hoja)
    planta(-4.6,3.4,1.25); planta(-4.6,9.2,1.4); planta(4.6,11.3,1.3); planta(4.7,3.7,.9)
    # mancuernas en su rack
    for r_ in range(2):
        caja('rk',-4.7,6.3,.45+r_*.42,.42,2.6,.04,acero,rot=(0,.25,0))
        for k in range(9):
            yy=5.15+k*.29
            for d_ in (-.11,.11): disco(-4.68+d_,yy,.56+r_*.42,.075,.09,hule)
            tubo('mg',(-4.78,yy,.56+r_*.42),(-4.58,yy,.56+r_*.42),.014,barra)

# ── muro del fondo y portal de luz ──
YF=Y0+LARGO
fm=mat('fondo',(.030,.028,.030) if S else (.045,.055,.066),.7); rugoso(fm,3,.5,.8,.3,.01)
PX,PZ=1.15,2.75
for a,b in ((-MW-.3,-PX),(PX,MW+.3)): caja('f',(a+b)/2,YF,2.,b-a,.3,4.,fm,bis=0)
me=bpy.data.meshes.new('fr'); me.from_pydata([(-MW-.3,YF-.1,PZ),(MW+.3,YF-.1,PZ),(MW+.3,YF-.1,ALERO),(0,YF-.1,CUM+.1),(-MW-.3,YF-.1,ALERO)],[],[(0,1,2,3,4)]); o=bpy.data.objects.new('fr',me); col.objects.link(o); me.materials.append(fm)
porta=mat('porta',(0,0,0),1,0,(1.,.055,.012) if S else (.72,.86,1.),2.6 if S else 3.4)
caja('portal',0,YF+1.2,PZ/2,PX*2+3,.02,PZ+2,porta,bis=0)
luz('por','AREA',(0,YF-.3,1.5),(1.,.10,.025) if S else (.66,.82,1.),640 if S else 260,(2.2,2.6),(0,0,.6))
if S:
    f=bpy.data.fonts.load(T+'ancha.ttf')
    neon=mat('neon',(1,1,1),.4,0,(1.,.36,.10),26.)
    for k,tx in enumerate(('BUILD YOUR','OWN TEMPLE')):
        cu=bpy.data.curves.new('n','FONT'); cu.body=tx; cu.font=f; cu.size=.36; cu.align_x='CENTER'; cu.fill_mode='NONE'; cu.bevel_depth=.0085; cu.bevel_resolution=3; cu.space_character=1.04
        o=bpy.data.objects.new('neon',cu); o.location=(0,8.6,4.10-k*.37); o.rotation_euler=(math.pi/2,0,0); col.objects.link(o); cu.materials.append(neon)
    luz('neonl','AREA',(0,8.3,3.95),(1.,.36,.10),60,(3.,.6),(0,5,.5))
    # luces de trabajo: cálidas de lado para levantar los murales
    for y in (3.,8.5,14.):
        for l in (-1,1): luz('mur','AREA',(l*3.7,y,3.35),(1.,.66,.44),46,(.25,2.6),(l*MW,y+.2,1.2))
    luz('rell','AREA',(0,-2.2,3.2),(.55,.68,1.),26,(5,1.5),(0,5,.8))
else:
    # filo de luz roja a lo largo del rig y en el piso
    filo=mat('filo',(0,0,0),1,0,(1.,.03,.018),9.)
    for l in (-1,1): caja('filo',l*(X+.0),YR+(N-1)*PASO/2,H-.062,.022,(N-1)*PASO,.012,filo,bis=0)
    for l in (-1,1): caja('filop',l*(PX+.03),YF-.18,PZ/2,.03,.03,PZ,filo,bis=0)
    caja('filot',0,YF-.18,PZ,PX*2+.1,.03,.03,filo,bis=0)
    luz('cielo','AREA',(0,7,5.4),(.58,.76,1.),170,(3.,18.),(0,7,0))
    sol=bpy.data.lights.new('sol','SUN'); sol.energy=2.4; sol.angle=.01; sol.color=(1.,.86,.70); so=bpy.data.objects.new('sol',sol); so.rotation_euler=(-.35,.62,0); col.objects.link(so)
    for y in (4.,9.,14.): luz('lad','AREA',(-3.8,y,3.4),(1.,.70,.46),52,(.2,2.8),(-MW,y,1.2))
    luz('rell','AREA',(0,-2.2,3.2),(.60,.78,1.),34,(5,1.5),(0,5,.8))

mu=bpy.data.worlds.new('m'); mu.use_nodes=True; mu.node_tree.nodes['Background'].inputs[0].default_value=(.010,.012,.016,1) if S else (.020,.028,.036,1); mu.node_tree.nodes['Background'].inputs[1].default_value=1.; esc.world=mu
# aire con polvo
if not FONDO:
    aire=bpy.data.materials.new('aire'); aire.use_nodes=True; nt=aire.node_tree; nt.nodes.clear(); sa=nt.nodes.new('ShaderNodeOutputMaterial'); vs=nt.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value=.017 if S else .008; vs.inputs['Anisotropy'].default_value=.45; nt.links.new(vs.outputs[0],sa.inputs['Volume'])
    caja('aire',0,Y0+LARGO/2+1,2.9,MW*2-.02,LARGO+5.6,6.2,aire,bis=0)

# ── cámara ──
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); col.objects.link(co); esc.camera=co
co.location=(0.,-1.35,1.28); co.rotation_euler=(math.pi/2+.035,0,0); cam.sensor_width=36
if ENC=='h': W,HH=16,9; cam.lens=22
else: W,HH=9,16; cam.sensor_fit='HORIZONTAL'; cam.lens=30; co.location=(0.,-1.35,1.32); co.rotation_euler=(math.pi/2+.075,0,0)
esc.render.resolution_x=ANCHO; esc.render.resolution_y=int(ANCHO*HH/W); esc.render.filepath=SAL
esc.render.engine='CYCLES'; cy=esc.cycles; cy.device='CPU'; cy.samples=MUE; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.max_bounces=7; cy.volume_bounces=0; cy.sample_clamp_indirect=6; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.volume_step_rate=4 if hasattr(cy,'volume_step_rate') else None
esc.view_settings.view_transform='AgX'
try: esc.view_settings.look='AgX - Medium High Contrast'
except Exception as e: print(e)
esc.view_settings.exposure=.45 if S else .05
if FONDO:   # mapa de profundidad: cerca = blanco
    m=bpy.data.materials.new('z'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); sa=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission'); cd=nt.nodes.new('ShaderNodeCameraData'); mt=nt.nodes.new('ShaderNodeMath'); mt.operation='DIVIDE'; mt.inputs[0].default_value=2.2
    nt.links.new(cd.outputs['View Z Depth'],mt.inputs[1]); nt.links.new(mt.outputs[0],em.inputs['Color']); nt.links.new(em.outputs[0],sa.inputs['Surface'])
    esc.view_layers[0].material_override=m; cy.samples=8; cy.use_denoising=False; esc.view_settings.view_transform='Raw'; esc.view_settings.look='None'; esc.view_settings.exposure=0; esc.render.image_settings.color_mode='BW'
bpy.ops.render.render(write_still=True)
