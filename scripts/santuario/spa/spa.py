"""El sauna y el agua fría de Elite. python spa.py <todo|sauna|agua> <salida.png> --w --h --m --camara "((x,y,z),(x,y,z),lente)"
Un cuarto de piedra negra: al frente la tina de agua fría, atrás el sauna de madera con vidrio completo. Todo hecho en Blender, sin fotos."""
import bpy,sys,math,random,argparse,time
from mathutils import Vector
ap=argparse.ArgumentParser(); ap.add_argument('que'); ap.add_argument('sal'); ap.add_argument('--w',type=int,default=960); ap.add_argument('--h',type=int,default=540); ap.add_argument('--m',type=int,default=48); ap.add_argument('--umbral',type=float,default=.03); ap.add_argument('--camara',default=''); ap.add_argument('--exp',type=float,default=0.); ap.add_argument('--ex',default=''); A=ap.parse_args(); random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
def mat(n,c,r=.5,met=0.,esp=.5):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=met; b.inputs['Specular IOR Level'].default_value=esp; return m
def N(m,t,**k):
    n=m.node_tree.nodes.new(t)
    for a,b in k.items(): setattr(n,a,b)
    return n
def une(m,a,b): m.node_tree.links.new(a,b)
def caja(x0,x1,y0,y1,z0,z1,m,bi=.0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)); o=bpy.context.object; o.scale=(x1-x0,y1-y0,z1-z0); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(m)
    if bi: k=o.modifiers.new('b','BEVEL'); k.width=bi; k.segments=2
    return o
def madera(eje):
    m=mat('madera'+eje,(.4,.2,.1),.52,0,.3); b=m.node_tree.nodes['Principled BSDF']; co=N(m,'ShaderNodeTexCoord'); oi=N(m,'ShaderNodeObjectInfo'); va=N(m,'ShaderNodeVectorMath',operation='ADD'); sc=N(m,'ShaderNodeVectorMath',operation='SCALE'); cx=N(m,'ShaderNodeCombineXYZ')
    for i in range(3): une(m,oi.outputs['Random'],cx.inputs[i])
    sc.inputs['Scale'].default_value=37.; une(m,cx.outputs[0],sc.inputs[0]); une(m,co.outputs['Object'],va.inputs[0]); une(m,sc.outputs[0],va.inputs[1]); mp=N(m,'ShaderNodeMapping'); mp.inputs['Scale'].default_value={'x':(1.1,16,16),'y':(16,1.1,16),'z':(16,16,1.1)}[eje]; une(m,va.outputs[0],mp.inputs[0])
    n=N(m,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.1; n.inputs['Detail'].default_value=9; n.inputs['Roughness'].default_value=.62; n.inputs['Distortion'].default_value=1.1; une(m,mp.outputs[0],n.inputs['Vector']); r=N(m,'ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.30; e[0].color=(.135,.052,.021,1); e[1].position=.72; e[1].color=(.46,.235,.105,1); une(m,n.outputs[0],r.inputs[0])
    hs=N(m,'ShaderNodeHueSaturation'); mr=N(m,'ShaderNodeMapRange'); mr.inputs[3].default_value=.72; mr.inputs[4].default_value=1.18; une(m,oi.outputs['Random'],mr.inputs[0]); une(m,mr.outputs[0],hs.inputs['Value']); une(m,r.outputs[0],hs.inputs['Color']); une(m,hs.outputs[0],b.inputs['Base Color'])
    bu=N(m,'ShaderNodeBump'); bu.inputs['Distance'].default_value=.0012; bu.inputs['Strength'].default_value=.6; une(m,n.outputs[0],bu.inputs['Height']); une(m,bu.outputs[0],b.inputs['Normal']); return m
def piedra(n,c,r0,r1,esc,rel):
    m=mat(n,c,.4); b=m.node_tree.nodes['Principled BSDF']; g=N(m,'ShaderNodeNewGeometry'); a=N(m,'ShaderNodeTexNoise'); a.inputs['Scale'].default_value=esc; a.inputs['Detail'].default_value=12; a.inputs['Roughness'].default_value=.66; a.inputs['Distortion'].default_value=.7; une(m,g.outputs['Position'],a.inputs['Vector'])
    q=N(m,'ShaderNodeMapRange'); q.inputs[1].default_value=.3; q.inputs[2].default_value=.7; q.inputs[3].default_value=r0; q.inputs[4].default_value=r1; une(m,a.outputs[0],q.inputs[0]); une(m,q.outputs[0],b.inputs['Roughness']); k=N(m,'ShaderNodeMapRange'); k.inputs[1].default_value=.3; k.inputs[2].default_value=.7; k.inputs[3].default_value=.45; k.inputs[4].default_value=1.7; une(m,a.outputs[0],k.inputs[0]); v=N(m,'ShaderNodeVectorMath',operation='SCALE'); v.inputs[0].default_value=c; une(m,k.outputs[0],v.inputs['Scale']); une(m,v.outputs[0],b.inputs['Base Color'])
    f=N(m,'ShaderNodeTexNoise'); f.inputs['Scale'].default_value=esc*14; f.inputs['Detail'].default_value=8; une(m,g.outputs['Position'],f.inputs['Vector']); bu=N(m,'ShaderNodeBump'); bu.inputs['Distance'].default_value=rel; bu.inputs['Strength'].default_value=.5; une(m,f.outputs[0],bu.inputs['Height']); une(m,bu.outputs[0],b.inputs['Normal']); return m
def luce(n,c,e):
    m=mat(n,(0,0,0)); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=e; return m
def luz(p,m_,e,t,c,t2=None):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=c; l.size=t
    if t2: l.shape='RECTANGLE'; l.size_y=t2
    o=bpy.data.objects.new('l',l); o.location=p; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(Vector(m_)-Vector(p)).to_track_quat('-Z','Y'); s.collection.objects.link(o); return o
AMB=(1.,.52,.20); FRIO=(.42,.72,1.)
piso=piedra('piso',(.016,.017,.019),.10,.34,2.2,.0012); muro=piedra('muro',(.024,.026,.029),.42,.78,1.1,.012); negro=mat('negro',(.006,.006,.007),.35,.6); mx,my,mz=madera('x'),madera('y'),madera('z'); led=luce('led',AMB,34.); ledf=luce('ledf',(.10,.42,1.),5.5)
X0,X1,Y0,Y1,ZT=-2.35,1.15,.75,2.95,2.32   # el sauna
# cuarto
caja(-7,7,-.28,6,-.3,0,piso); caja(-7,-3.45,-6,-.28,-.3,0,piso); caja(3.45,7,-6,-.28,-.3,0,piso); caja(-7,7,-8,-4.6,-.3,0,piso)
for i in range(-4,5):                      # losas grandes en el muro de atrás
    for j in range(3): caja(i*1.2-.597,i*1.2+.597,3.05+.004*((i*3+j)%3),3.3,j*1.05+.003,j*1.05+1.047,muro,.003)
caja(-7,7,3.3,3.5,-.3,4,negro); caja(-5.2,-5.0,-8,3.3,0,3.4,muro); caja(5.0,5.2,-8,3.3,0,3.4,muro); caja(-7,7,-8,4,3.15,3.3,mat('techo',(.008,.008,.009),.7))
# la tina: orilla de piedra y agua oscura
for a in ((-3.45,3.45,-.40,-.28),(-3.45,3.45,-4.72,-4.6),(-3.45,-3.33,-4.6,-.40),(3.33,3.45,-4.6,-.40)): caja(*a,-.05,.035,piso,.012)
ag=mat('agua',(.0015,.0055,.0085),.012,0,.5); b=ag.node_tree.nodes['Principled BSDF']; b.inputs['IOR'].default_value=1.33; g=N(ag,'ShaderNodeNewGeometry'); n1=N(ag,'ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=2.6; n1.inputs['Detail'].default_value=3; n1.inputs['Roughness'].default_value=.5; une(ag,g.outputs['Position'],n1.inputs['Vector'])
vm=N(ag,'ShaderNodeVectorMath',operation='DISTANCE'); GOTA=(.9,-1.75,-.075); vm.inputs[1].default_value=GOTA; une(ag,g.outputs['Position'],vm.inputs[0]); mu=N(ag,'ShaderNodeMath',operation='MULTIPLY'); mu.inputs[1].default_value=34.; une(ag,vm.outputs['Value'],mu.inputs[0]); si=N(ag,'ShaderNodeMath',operation='SINE'); une(ag,mu.outputs[0],si.inputs[0]); ca=N(ag,'ShaderNodeMapRange'); ca.interpolation_type='SMOOTHSTEP'; ca.inputs[1].default_value=.05; ca.inputs[2].default_value=1.5; ca.inputs[3].default_value=1.; ca.inputs[4].default_value=0.; une(ag,vm.outputs['Value'],ca.inputs[0]); m3=N(ag,'ShaderNodeMath',operation='MULTIPLY'); une(ag,si.outputs[0],m3.inputs[0]); une(ag,ca.outputs[0],m3.inputs[1])
bu=N(ag,'ShaderNodeBump'); bu.inputs['Distance'].default_value=.030; bu.inputs['Strength'].default_value=.33; une(ag,n1.outputs[0],bu.inputs['Height']); b2=N(ag,'ShaderNodeBump'); b2.inputs['Distance'].default_value=.0042; b2.inputs['Strength'].default_value=.6; une(ag,m3.outputs[0],b2.inputs['Height']); une(ag,bu.outputs[0],b2.inputs['Normal']); une(ag,b2.outputs[0],b.inputs['Normal'])
# luz bajo el agua, pegada a la orilla
sx=N(ag,'ShaderNodeSeparateXYZ'); une(ag,g.outputs['Position'],sx.inputs[0]); ab=N(ag,'ShaderNodeMath',operation='ABSOLUTE'); une(ag,sx.outputs[0],ab.inputs[0]); dx=N(ag,'ShaderNodeMath',operation='SUBTRACT'); dx.inputs[0].default_value=3.33; une(ag,ab.outputs[0],dx.inputs[1]); dy=N(ag,'ShaderNodeMath',operation='SUBTRACT'); dy.inputs[0].default_value=-.40; une(ag,sx.outputs[1],dy.inputs[1]); mn=N(ag,'ShaderNodeMath',operation='MINIMUM'); une(ag,dx.outputs[0],mn.inputs[0]); une(ag,dy.outputs[0],mn.inputs[1]); ex_=N(ag,'ShaderNodeMath',operation='POWER'); ex_.inputs[0].default_value=.16; une(ag,mn.outputs[0],ex_.inputs[1]); em=N(ag,'ShaderNodeMath',operation='MULTIPLY'); em.inputs[1].default_value=.075; une(ag,ex_.outputs[0],em.inputs[0]); une(ag,em.outputs[0],b.inputs['Emission Strength']); b.inputs['Emission Color'].default_value=(.05,.42,.85,1)
AGUA=caja(-3.33,3.33,-4.6,-.40,-.2,-.075,ag)
caja(-3.33,3.33,-.404,-.398,-.055,-.040,ledf); caja(-3.334,-3.326,-4.6,-.40,-.055,-.040,ledf); caja(3.326,3.334,-4.6,-.40,-.055,-.040,ledf)
# el sauna: piso, techo y muros de tiras de madera
def tiras_h(x0,x1,y,z0,z1,m,an=.092,hue=.007,g_=.018):
    z=z0
    while z<z1-.02: caja(x0,x1,y,y+g_,z,min(z+an,z1),m,.0025); z+=an+hue
def tiras_v(fijo,a0,a1,z0,z1,m,lado,an=.092,hue=.007):
    a=a0
    while a<a1-.02:
        if lado=='x': caja(fijo,fijo+.018,a,min(a+an,a1),z0,z1,m,.0025)
        else: caja(a,min(a+an,a1),fijo,fijo+.018,z0,z1,m,.0025)
        a+=an+hue
caja(X0-.09,X1+.09,Y0,Y1+.08,0,.07,negro); caja(X0-.09,X1+.09,Y0-.02,Y1+.08,ZT,ZT+.10,negro,.004); caja(X0-.09,X0-.02,Y0,Y1+.08,0,ZT,negro); caja(X1+.02,X1+.09,Y0,Y1+.08,0,ZT,negro); caja(X0,X1,Y1+.03,Y1+.08,0,ZT,negro)
tiras_h(X0,X1,Y1,.07,ZT,mx); tiras_v(X0-.018,Y0+.02,Y1,.07,ZT,mz,'x'); tiras_v(X1,Y0+.02,Y1,.07,ZT,mz,'x')
y=Y0+.02
while y<Y1-.02: caja(X0,X1,y,min(y+.092,Y1),ZT-.018,ZT,mx,.0025); y+=.099
y=Y0+.03
while y<Y1-.95: caja(X0,X1,y,y+.092,.07,.088,mx,.0025); y+=.104
def banca(y0,y1,z,x0=X0+.02,x1=X1-.02):
    y=y0
    while y<y1-.02: caja(x0,x1,y,min(y+.085,y1),z-.028,z,mx,.005); y+=.094
    caja(x0,x1,y0-.004,y0+.018,z-.12,z-.03,mx,.004)
banca(Y1-.62,Y1-.03,1.02); banca(Y1-1.16,Y1-.64,.56); tiras_h(X0+.02,X1-.02,Y1-.63,.60,.90,mx); tiras_h(X0+.02,X1-.02,Y1-1.13,.10,.44,mx)
caja(X0+.05,X1-.05,Y1-.585,Y1-.572,.975,.986,led); caja(X0+.05,X1-.05,Y1-1.12,Y1-1.107,.515,.526,led)          # luz escondida bajo cada banca
caja(X0+.12,X1-.12,Y1-.055,Y1-.030,1.42,1.60,mx,.006); caja(X0+.12,X1-.12,Y1-.055,Y1-.030,1.64,1.74,mx,.006); caja(X0+.16,X1-.16,Y1-.020,Y1-.010,1.60,1.612,led)   # respaldo con luz atrás
caja(X0+.012,X0+.022,Y0+.25,Y1-.7,ZT-.10,ZT-.088,led)
# estufa de piedras
ex,ey=X0+.46,Y0+.52; bpy.ops.mesh.primitive_cylinder_add(radius=.215,depth=.62,location=(ex,ey,.41),vertices=48); bpy.context.object.data.materials.append(mat('estufa',(.012,.012,.013),.42,.7))
for i in range(28):
    a=i/28*2*math.pi; caja(ex+math.cos(a)*.236-.005,ex+math.cos(a)*.236+.005,ey+math.sin(a)*.236-.005,ey+math.sin(a)*.236+.005,.09,.93,negro)
roca=piedra('roca',(.055,.052,.050),.55,.9,9.,.006); base=[]
for i in range(6):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=.062,location=(40+i,0,0)); o=bpy.context.object; t=bpy.data.textures.new(f't{i}','VORONOI'); t.noise_scale=.07+.012*i; k=o.modifiers.new('d','DISPLACE'); k.texture=t; k.strength=.045; k.texture_coords='GLOBAL'; bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.object.shade_smooth(); o.data.materials.append(roca); base.append(o.data); bpy.data.objects.remove(o)
for c in range(5):
    for i in range(16 if c<4 else 9):
        a=random.random()*6.28; r=(random.random()**.5)*(.185 if c<4 else .12); o=bpy.data.objects.new('roca',random.choice(base)); s.collection.objects.link(o); o.location=(ex+math.cos(a)*r,ey+math.sin(a)*r,.72+c*.062); o.rotation_euler=(random.random()*6,random.random()*6,random.random()*6); k=random.uniform(.75,1.15); o.scale=(k,k*random.uniform(.7,1.),k*random.uniform(.6,.9))
luz((ex,ey,.70),(ex,ey,2),7,.25,(1.,.26,.06))
# cubeta con cucharón, toalla doblada
cx_,cy_=X1-.62,Y1-.90; 
for i in range(18):
    a=i/18*2*math.pi; o=caja(-.012,.012,-.0185,.0185,0,.20,mz,.003); o.rotation_euler=(0,0,a); o.location=(cx_+math.cos(a)*.115,cy_+math.sin(a)*.115,.66)
bpy.ops.mesh.primitive_cylinder_add(radius=.105,depth=.01,location=(cx_,cy_,.72)); bpy.context.object.data.materials.append(mat('aguac',(.02,.012,.008),.03))
o=caja(-.012,.012,-.22,.22,-.008,.008,my,.004); o.location=(cx_+.03,cy_-.02,.80); o.rotation_euler=(.42,0,.7)
lino=mat('lino',(.62,.58,.52),.95,0,.1); b=lino.node_tree.nodes['Principled BSDF']; tn=N(lino,'ShaderNodeTexNoise'); tn.inputs['Scale'].default_value=260; gg=N(lino,'ShaderNodeNewGeometry'); une(lino,gg.outputs['Position'],tn.inputs['Vector']); bb=N(lino,'ShaderNodeBump'); bb.inputs['Distance'].default_value=.002; une(lino,tn.outputs[0],bb.inputs['Height']); une(lino,bb.outputs[0],b.inputs['Normal'])
for i in range(3): caja(-1.02-.004*i,-.62+.003*i,Y1-.52,Y1-.20,1.022+i*.034,1.052+i*.034,lino,.013)
# vidrio de piso a techo con marcos delgados
vi=bpy.data.materials.new('vidrio'); vi.use_nodes=True; nt=vi.node_tree; nt.nodes.clear(); ou=nt.nodes.new('ShaderNodeOutputMaterial'); tr=nt.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(.93,.95,.95,1); gl=nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.004; fr=nt.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.45; mi=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(fr.outputs[0],mi.inputs[0]); nt.links.new(tr.outputs[0],mi.inputs[1]); nt.links.new(gl.outputs[0],mi.inputs[2]); nt.links.new(mi.outputs[0],ou.inputs[0])
if A.que!='sauna':
    caja(X0-.02,X1+.02,Y0+.002,Y0+.012,.07,ZT,vi)
    for x in (X0-.03,-.62,.36,X1+.006): caja(x,x+.024,Y0-.010,Y0+.024,.07,ZT,negro,.003)
    caja(.30,.322,Y0-.06,Y0-.04,.78,1.42,mz,.006)
# a la derecha: banca de piedra con toallas y una luz baja
caja(1.75,4.6,2.35,2.95,.36,.44,piso,.006); caja(1.75,4.6,2.45,2.95,0,.36,negro); caja(1.80,4.55,2.40,2.41,.335,.345,led)
for (x,z) in ((2.15,.50),(2.29,.50),(2.22,.615)): bpy.ops.mesh.primitive_cylinder_add(radius=.066,depth=.42,location=(x,2.66,z+.005),rotation=(math.pi/2,0,0),vertices=40); o=bpy.context.object; bpy.ops.object.shade_smooth(); k=o.modifiers.new('b','BEVEL'); k.width=.018; k.segments=3; o.data.materials.append(lino)
x=3.2
while x<4.95: caja(x,x+.045,2.98,3.04,0,3.1,mz,.004); x+=.095
luz((4.05,2.2,3.05),(4.05,3.0,1.2),26,.12,(1.,.70,.42),1.5)
# luces: el sauna es la fuente; una raya fría en el techo sobre el agua
luz(((X0+X1)/2,(Y0+Y1)/2,ZT-.05),((X0+X1)/2,(Y0+Y1)/2,0),(62 if A.que=='sauna' else 135),1.7,(1.,.60,.31),1.1).visible_glossy=False; luz((.0,-3.1,3.1),(0,-2.3,0),24,5.5,(.55,.78,1.),.10); caja(-2.75,2.75,-3.115,-3.085,3.138,3.149,luce('raya',(.62,.82,1.),5.))
luz((-4.6,-1.4,2.6),(-4.9,2.6,.8),16,.3,(.55,.76,1.),1.6)
for x in (-4.3,-3.1): luz((x,2.72,3.1),(x,3.04,.4),17,.10,(1.,.80,.60),.10)
luz((1.62,2.72,3.1),(1.62,3.04,.4),12,.10,(1.,.80,.60),.10)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.0009,.0011,.0015,1)
C={'todo':((.35,-5.6,.86),(-.02,1.0,.74),28),'sauna':((.62,.25,1.30),(-.95,2.7,.92),24),'agua':((2.7,-3.9,.78),(.3,-1.2,-.05),36)}[A.que]
if A.camara: C=eval(A.camara)
cam=bpy.data.cameras.new('c'); cam.lens=C[2]; co=bpy.data.objects.new('c',cam); s.collection.objects.link(co); co.location=C[0]; co.rotation_mode='QUATERNION'; co.rotation_quaternion=(Vector(C[1])-Vector(C[0])).to_track_quat('-Z','Y'); s.camera=co
r=s.render; r.engine='CYCLES'; r.resolution_x,r.resolution_y=A.w,A.h; r.filepath=A.sal; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=A.exp; c=s.cycles; c.samples=A.m; c.use_adaptive_sampling=True; c.adaptive_threshold=A.umbral; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_prefilter='ACCURATE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.max_bounces=8; c.transparent_max_bounces=16; c.caustics_reflective=False; c.sample_clamp_indirect=6.
exec(A.ex); t=time.time(); bpy.ops.render.render(write_still=True); print('listo',A.sal,round(time.time()-t,1),flush=True)
