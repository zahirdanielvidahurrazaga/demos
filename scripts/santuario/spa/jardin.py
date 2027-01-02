"""El jardín de recuperación de Elite: el sauna de barril, las dos tinas de agua fría y la regadera, al anochecer.
Modelado a partir de cómo es el lugar de verdad (barril de madera clara con puerta de vidrio oscuro, tinas blancas de lados inclinados con tapa gris, muro azul gris, muro verde y pasto con losetas). Todo hecho en Blender: no se usa ninguna foto.
Se arma una vez y se guarda: python jardin.py arma <jardin.blend>. Cada foto sale de ahí con jardin_foto.py."""
import sys,os; RAIZ='/home/claude/demos/scripts/santuario/spa/'; src=open(RAIZ+'spa.py').read(); exec(compile(src[:src.index("AMB=(1.,")],'cab','exec'))
import bmesh
from mathutils import Matrix, noise
Q=A.que; AMB=(1.,.56,.24)
def malla(n,v,f,m,suave=False):
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); me.update(); me.materials.append(m)
    if suave: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(n,me); s.collection.objects.link(o); return o
def prisma(p,y0,y1,m,bi=0.):
    """un polígono en el plano xz, con grueso en y"""
    k=len(p); v=[(x,y0,z) for x,z in p]+[(x,y1,z) for x,z in p]; f=[tuple(range(k)),tuple(range(2*k-1,k-1,-1))]+[(i,i+k,(i+1)%k+k,(i+1)%k) for i in range(k)]; o=malla('p',v,f,m)
    if bi: q=o.modifiers.new('b','BEVEL'); q.width=bi; q.segments=2; q.limit_method='ANGLE'
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def cedro(eje,a=(.30,.145,.058),c=(.66,.42,.215),rug=.46):
    m=madera(eje); r=[n for n in m.node_tree.nodes if n.type=='VALTORGB'][0].color_ramp.elements; r[0].color=(*a,1); r[1].color=(*c,1); r[0].position=.22; r[1].position=.80; m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=rug
    for n in m.node_tree.nodes:
        if n.type=='MAP_RANGE': n.inputs[3].default_value=.84; n.inputs[4].default_value=1.12
        if n.type=='TEX_NOISE': n.inputs['Distortion'].default_value=.55
    return m
def cil(p,q,r,m,n=16):
    p,q=Vector(p),Vector(q); d=q-p; bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,location=(p+q)/2,vertices=n); o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
negro=mat('negro',(.010,.010,.011),.38,.6); negrom=mat('negrom',(.012,.012,.013),.62); mx,my,mz=cedro('x'),cedro('y'),cedro('z'); tx=cedro('x',(.16,.060,.022),(.42,.185,.075),.40); led=luce('led',AMB,46.)

# ── el barril ──────────────────────────────────────────────────────────────
BX,BY=-.95,1.15; R=1.10; ZC=R+.17; LARGO=2.5; n=68
PW,ZB,ZA=.44,ZC-.90,ZC+.80                     # la puerta: medio ancho, abajo y arriba
for i in range(n):                             # duelas a lo largo
    a=2*math.pi*i/n; o=caja(-math.pi*R/n+.0016,math.pi*R/n-.0016,-.022,.022,0,LARGO,mz,.004); o.rotation_mode='QUATERNION'; rad=Vector((math.cos(a),0,math.sin(a))); M=Matrix((Vector((-math.sin(a),0,math.cos(a))),rad,Vector((0,1,0)))).transposed(); o.rotation_quaternion=M.to_quaternion(); o.location=Vector((BX,BY+LARGO/2,ZC))+rad*R
def tablas(y0,y1,m,puerta):                    # una tapa redonda de tablas acostadas
    r=R-.030; z=ZC-r+.004; al=.0735
    while z<ZC+r-.01:
        z1=min(z+al-.0022,ZC+r-.003); q0=math.sqrt(max(0,r*r-(z-ZC)**2)); q1=math.sqrt(max(0,r*r-(z1-ZC)**2)); cruza=puerta and z1>ZB-.05 and z<ZA+.05
        for l in ((-1,1) if cruza else (0,)):
            if l==0: p=[(BX-q0,z),(BX+q0,z),(BX+q1,z1),(BX-q1,z1)]
            else:
                w=PW+.02
                if max(q0,q1)<=w: continue
                p=[(BX+l*w,z),(BX+l*max(q0,w),z),(BX+l*max(q1,w),z1),(BX+l*w,z1)]
            prisma(p,y0,y1,m,.003)
        z+=al
tablas(BY+.075,BY+.115,mx,True); tablas(BY+LARGO-.12,BY+LARGO-.08,mx,False)
# aro del frente en tramos rectos, de un lado al otro por arriba
G=[math.radians(x) for x in (-4,26,56,90,124,154,184)]; Ri,Ro=R-.055,R+.085
for a,b in zip(G,G[1:]):
    d=.0016; prisma([(BX+math.cos(a+d)*Ri,ZC+math.sin(a+d)*Ri),(BX+math.cos(a+d)*Ro,ZC+math.sin(a+d)*Ro),(BX+math.cos(b-d)*Ro,ZC+math.sin(b-d)*Ro),(BX+math.cos(b-d)*Ri,ZC+math.sin(b-d)*Ri)],BY-.045,BY+.06,mx if math.sin((a+b)/2)>.72 else mz,.006)
for y in (BY+.55,BY+LARGO-.5):                 # cinchos de acero
    bpy.ops.mesh.primitive_torus_add(major_radius=R+.024,minor_radius=.006,location=(BX,y,ZC),rotation=(math.pi/2,0,0),major_segments=120); bpy.context.object.data.materials.append(negro)
# marco y puerta
caja(BX-PW-.045,BX-PW+.03,BY+.035,BY+.125,ZB-.045,ZA+.045,mz,.005); caja(BX+PW-.03,BX+PW+.045,BY+.035,BY+.125,ZB-.045,ZA+.045,mz,.005); caja(BX-PW+.031,BX+PW-.031,BY+.035,BY+.125,ZA-.03,ZA+.045,mx,.005); caja(BX-PW+.031,BX+PW-.031,BY+.035,BY+.125,ZB-.045,ZB+.03,mx,.005)
vi=bpy.data.materials.new('vidrio'); vi.use_nodes=True; nt=vi.node_tree; nt.nodes.clear(); ou=nt.nodes.new('ShaderNodeOutputMaterial'); tr=nt.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=(.52,.45,.38,1); gl=nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.003; fr=nt.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.5; mi=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(fr.outputs[0],mi.inputs[0]); nt.links.new(tr.outputs[0],mi.inputs[1]); nt.links.new(gl.outputs[0],mi.inputs[2]); nt.links.new(mi.outputs[0],ou.inputs[0])
if Q!='dentro': caja(BX-PW+.034,BX+PW-.034,BY+.066,BY+.074,ZB+.033,ZA-.033,vi)
caja(BX+PW-.155,BX+PW-.085,BY+.018,BY+.060,ZC-.11,ZC+.01,mz,.009); caja(BX+PW-.155,BX+PW-.085,BY+.080,BY+.122,ZC-.11,ZC+.01,mz,.009)
for z in (ZB+.12,ZA-.12): caja(BX-PW+.02,BX-PW+.085,BY+.054,BY+.084,z-.032,z+.032,mat('acero',(.55,.55,.56),.28,1.),.003)
# base y escalón
for y in (BY+.35,BY+LARGO-.35): prisma([(BX-.78,0),(BX+.78,0),(BX+.78,.42),(BX+.42,.21),(BX,.145),(BX-.42,.21),(BX-.78,.42)],y-.05,y+.05,negrom,.006)
for i in range(5): caja(BX-.52,BX+.52,BY-.47+i*.088,BY-.47+i*.088+.080,.125,.150,tx,.004)
for x in (-.44,.40): caja(BX+x,BX+x+.04,BY-.46,BY-.05,0,.125,tx,.003)
# adentro: bancas a los dos lados, respaldo, piso, estufa y luz escondida
for l in (-1,1):
    for i in range(6): a=.40+i*.088; x0,x1=sorted((BX+l*a,BX+l*(a+.080))); caja(x0,x1,BY+.16,BY+LARGO-.16,ZC-.36,ZC-.335,my,.005)
    x0,x1=sorted((BX+l*.405,BX+l*.425)); caja(x0,x1,BY+.16,BY+LARGO-.16,ZC-.47,ZC-.365,my,.004); x0,x1=sorted((BX+l*.445,BX+l*.457)); caja(x0,x1,BY+.2,BY+LARGO-.2,ZC-.385,ZC-.373,led)
    for z in (.02,.13,.24): x=math.sqrt((R-.04)**2-z*z); x0,x1=sorted((BX+l*(x-.055),BX+l*(x-.030))); caja(x0,x1,BY+.3,BY+LARGO-.3,ZC+z,ZC+z+.085,my,.005)
    x=math.sqrt((R-.04)**2-.36**2); x0,x1=sorted((BX+l*(x-.040),BX+l*(x-.028))); caja(x0,x1,BY+.3,BY+LARGO-.3,ZC+.345,ZC+.357,led)
for i in range(9): caja(BX-.42+i*.094,BX-.42+i*.094+.084,BY+.14,BY+LARGO-.14,ZC-.955,ZC-.935,my,.003)
ex,ey=BX,BY+LARGO-.46; bpy.ops.mesh.primitive_cylinder_add(radius=.165,depth=.50,location=(ex,ey,ZC-.66),vertices=48); bpy.context.object.data.materials.append(negro)
for i in range(24):
    a=i/24*2*math.pi; cil((ex+math.cos(a)*.19,ey+math.sin(a)*.19,ZC-.92),(ex+math.cos(a)*.19,ey+math.sin(a)*.19,ZC-.20),.0045,negro,8)
roca=piedra('roca',(.060,.056,.052),.55,.9,9.,.006); base=[]
for i in range(6):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=.055,location=(40+i,0,0)); o=bpy.context.object; t=bpy.data.textures.new(f't{i}','VORONOI'); t.noise_scale=.07+.012*i; k=o.modifiers.new('d','DISPLACE'); k.texture=t; k.strength=.040; k.texture_coords='GLOBAL'; bpy.ops.object.modifier_apply(modifier='d'); bpy.ops.object.shade_smooth(); o.data.materials.append(roca); base.append(o.data); bpy.data.objects.remove(o)
for c_ in range(5):
    for i in range(13 if c_<4 else 7):
        a=random.random()*6.28; r=(random.random()**.5)*(.145 if c_<4 else .09); o=bpy.data.objects.new('roca',random.choice(base)); s.collection.objects.link(o); o.location=(ex+math.cos(a)*r,ey+math.sin(a)*r,ZC-.42+c_*.055); o.rotation_euler=[random.random()*6 for _ in range(3)]; k=random.uniform(.75,1.1); o.scale=(k,k*random.uniform(.7,1.),k*random.uniform(.6,.9))
luz((ex,ey,ZC-.40),(ex,ey,3),5,.2,(1.,.28,.07))
lino=mat('lino',(.66,.62,.56),.95,0,.1)
for i in range(3): caja(BX-.90,BX-.58,BY+.62,BY+.98,ZC-.333+i*.030,ZC-.306+i*.030,lino,.011)
cbx,cby=BX+.66,BY+.72
for i in range(16):
    a=i/16*2*math.pi; o=caja(-.0105,.0105,-.0185,.0185,0,.19,mz,.003); o.rotation_euler=(0,0,a); o.location=(cbx+math.cos(a)*.098,cby+math.sin(a)*.098,ZC-.24)
o=caja(-.010,.010,-.20,.20,-.007,.007,my,.003); o.location=(cbx,cby,ZC-.12); o.rotation_euler=(.42,0,.5)
luz((BX,BY+LARGO/2,ZC+.86),(BX,BY+LARGO/2,0),(34 if Q=='dentro' else 105),.55,(1.,.60,.30),1.8).visible_glossy=False

# ── el muro, la regadera y las ventanas ───────────────────────────────────
YM=3.95 if Q!='agua' else 3.95
est=piedra('estuco',(.075,.108,.138),.72,.92,2.4,.016); caja(-8,8,YM,YM+.25,-.1,3.35,est); ven=mat('ven',(.006,.008,.011),.05,0,.6); caja(.55,4.6,YM-.02,YM+.01,2.62,3.08,ven)
for x in (.55,1.56,2.57,3.58,4.56): caja(x,x+.045,YM-.05,YM+.0,2.60,3.10,negro,.003)
for z in (2.58,3.08): caja(.53,4.63,YM-.05,YM+.0,z,z+.045,negro,.003)
RX=1.72; z=.10
while z<2.46: caja(RX-.62,RX+.62,YM-.075,YM-.040,z,z+.150,tx,.005); z+=.163
cil((RX,YM-.07,2.12),(RX,YM-.42,2.12),.011,negro); caja(RX-.13,RX+.13,YM-.55,YM-.29,2.085,2.100,negro,.004); cil((RX,YM-.42,2.10),(RX,YM-.42,2.13),.016,negro); caja(RX-.03,RX+.03,YM-.10,YM-.07,.96,1.16,negro,.004); cil((RX,YM-.13,1.06),(RX,YM-.08,1.06),.026,negro)
caja(RX-.60,RX+.60,YM-.95,YM-.10,.0,.035,piedra('plato',(.16,.16,.155),.6,.85,3.,.003),.008)

# ── las tinas ─────────────────────────────────────────────────────────────
def lazo(a,b,r,k=7):
    p=[]
    for cx,cy,g in ((a-r,b-r,0),(-a+r,b-r,90),(-a+r,-b+r,180),(a-r,-b+r,270)):
        for i in range(k+1): t=math.radians(g+90*i/k); p.append((cx+math.cos(t)*r,cy+math.sin(t)*r))
    return p
fibra=mat('fibra',(.70,.72,.69),.20,0,.5); fibra.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.35
vinil=piedra('vinil',(.105,.115,.125),.48,.66,7.,.0016)
def tina(x,y,g,abierta,luzf):
    P=bpy.data.objects.new('tina',None); s.collection.objects.link(P); P.location=(x,y,0); P.rotation_euler=(0,0,math.radians(g)); hijos=[]
    capas=[(.54,.36,.05,.02),(.56,.38,.06,.035),(.80,.515,.085,.74),(.835,.55,.10,.755),(.84,.555,.10,.785),(.825,.54,.095,.795),(.775,.49,.08,.792),(.765,.48,.075,.775),(.56,.35,.08,.14),(.50,.29,.06,.12)]
    v=[]; f=[]; K=32
    for a,b,r,z in capas: v+=[(p,q,z) for p,q in lazo(a,b,r)]
    for c_ in range(len(capas)-1):
        for i in range(K): j=(i+1)%K; f.append((c_*K+i,c_*K+j,(c_+1)*K+j,(c_+1)*K+i))
    f.append(tuple(range(K-1,-1,-1))); f.append(tuple((len(capas)-1)*K+i for i in range(K))); o=malla('tina',v,f,fibra,True); q=o.modifiers.new('e','EDGE_SPLIT'); q.split_angle=math.radians(38); hijos.append(o)
    for (px,pz) in ((-.30,.58),(.42,.50)):       # desagüe y válvula
        yy=-(.38+(pz-.035)/(.74-.035)*(.515-.38)); a=math.atan2(.135,.705); bpy.ops.mesh.primitive_cylinder_add(radius=.034,depth=.022,location=(px,yy-.004,pz),rotation=(math.pi/2+a,0,0),vertices=32); bpy.ops.object.shade_smooth(); k=bpy.context.object; q=k.modifiers.new('b','BEVEL'); q.width=.006; q.segments=3; k.data.materials.append(fibra if px<0 else negro); hijos.append(k)
    def cubierta(x0,x1,z,al=.085):
        k=caja(x0,x1,-.585,.585,z,z+al,vinil,.030); k.modifiers['b'].segments=5; bpy.ops.object.shade_smooth(); hijos.append(k); c=caja(x0+.006,x1-.006,-.592,.592,z+al*.44,z+al*.52,vinil,.003); hijos.append(c)
    if abierta:
        cubierta(-.872,-.03,.800); cubierta(-.868,-.036,.890); k=caja(-.06,.0,-.07,.07,.86,.90,vinil,.01); hijos.append(k)
        wz=.700; w=lazo(.752,.468,.07); ag=bpy.data.materials.new('agua'); ag.use_nodes=True; b=ag.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.80,.965,1.,1); b.inputs['Roughness'].default_value=.0; b.inputs['IOR'].default_value=1.33; b.inputs['Transmission Weight'].default_value=1.
        g_=N(ag,'ShaderNodeTexCoord'); n1=N(ag,'ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=5.5; n1.inputs['Detail'].default_value=3; n1.inputs['Distortion'].default_value=.6; une(ag,g_.outputs['Object'],n1.inputs['Vector']); bu=N(ag,'ShaderNodeBump'); bu.inputs['Distance'].default_value=.030; bu.inputs['Strength'].default_value=.5; une(ag,n1.outputs[0],bu.inputs['Height']); une(ag,bu.outputs[0],b.inputs['Normal'])
        o=malla('agua',[(p,q,wz) for p,q in w],[tuple(range(K))],ag); hijos.append(o)
        hi=bpy.data.materials.new('hielo'); hi.use_nodes=True; b=hi.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.92,.98,1,1); b.inputs['Roughness'].default_value=.06; b.inputs['IOR'].default_value=1.31; b.inputs['Transmission Weight'].default_value=.92
        random.seed(5)
        for i in range(34):
            px=random.uniform(.06,.66); py=random.uniform(-.38,.38); d=random.uniform(.026,.040); k=caja(-d,d,-d*.9,d*.9,-d*.8,d*.8,hi,d*.24); k.modifiers['b'].segments=3; k.location=(px,py,wz+d*.10); k.rotation_euler=[random.uniform(-.5,.5),random.uniform(-.5,.5),random.random()*6]; hijos.append(k)
        for px,py in ((.60,0),(-.25,.28)):
            l=bpy.data.lights.new('l','AREA'); l.energy=luzf; l.color=(.50,.86,1.); l.size=.10; k=bpy.data.objects.new('l',l); k.location=(px,py,.34); k.rotation_euler=(0,math.radians(70 if px>0 else -60),0); s.collection.objects.link(k); k.visible_camera=False; hijos.append(k)
    else: cubierta(-.872,-.006,.800); cubierta(.006,.872,.800); k=caja(-.05,.05,-.60,-.50,.84,.892,vinil,.01); hijos.append(k)
    for o in hijos: o.parent=P
    return P
TIN=((1.62,-.10,-16,True,9.),(2.62,1.55,-16,False,0))
for t in TIN: tina(*t)
losa=piedra('losa',(.22,.215,.205),.66,.9,2.6,.006)
for x,y,g,*_ in TIN: o=caja(-.98,.98,-.68,.68,-.05,.022,losa,.01); o.location=(x,y,-.014); o.rotation_euler=(0,0,math.radians(g))

# ── el jardín ─────────────────────────────────────────────────────────────
PASOS=[('c',-.72,.10,.34,.26,4),('r',-.30,-.62,.24),('c',.16,-1.42,.44,.32,-9),('r',-.42,-1.95,.25),('r',-.98,-1.30,.22),('c',-.10,-2.85,.42,.30,6),('r',.62,-2.35,.24),('r',.55,.30,.21)]
disco=piedra('disco',(.090,.062,.056),.7,.92,12.,.008)
for p in PASOS:
    if p[0]=='c': o=caja(-p[3],p[3],-p[4],p[4],-.05,.020,losa,.008); o.location=(p[1],p[2],-.014); o.rotation_euler=(0,0,math.radians(p[5]))
    else: bpy.ops.mesh.primitive_cylinder_add(radius=p[3],depth=.05,location=(p[1],p[2],-.008),vertices=64); o=bpy.context.object; k=o.modifiers.new('b','BEVEL'); k.width=.006; k.segments=2; o.data.materials.append(disco)
def libre(x,y):
    for p in PASOS:
        if p[0]=='c' and abs(x-p[1])<p[3]+.015 and abs(y-p[2])<p[4]+.015: return False
        if p[0]=='r' and math.hypot(x-p[1],y-p[2])<p[3]+.01: return False
    for a,b,g,*_ in TIN:
        c_,s_=math.cos(math.radians(-g)),math.sin(math.radians(-g)); u=(x-a)*c_-(y-b)*s_; v=(x-a)*s_+(y-b)*c_
        if abs(u)<.985 and abs(v)<.685: return False
    return not (abs(x-BX)<.54 and BY-.49<y<BY+LARGO) and not (abs(x-BX)<.8 and BY+.25<y<BY+LARGO) and not (abs(x-RX)<.60 and y>YM-.97)
def hoja(n,c,c2,tr=.30,rug=.42):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; ou=nt.nodes['Material Output']; oi=N(m,'ShaderNodeObjectInfo'); mx_=N(m,'ShaderNodeMix',data_type='RGBA'); mx_.inputs[6].default_value=(*c,1); mx_.inputs[7].default_value=(*c2,1); une(m,oi.outputs['Random'],mx_.inputs[0]); une(m,mx_.outputs[2],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rug; b.inputs['Specular IOR Level'].default_value=.45; tl=N(m,'ShaderNodeBsdfTranslucent'); une(m,mx_.outputs[2],tl.inputs[0]); k=N(m,'ShaderNodeMixShader'); k.inputs[0].default_value=tr; une(m,b.outputs[0],k.inputs[1]); une(m,tl.outputs[0],k.inputs[2]); une(m,k.outputs[0],ou.inputs[0]); return m
pasto=hoja('pasto',(.030,.088,.014),(.078,.165,.030),.35,.5); tierra=mat('tierra',(.022,.018,.012),.95); bpy.ops.mesh.primitive_plane_add(size=40,location=(0,0,-.012)); bpy.context.object.data.materials.append(tierra)
def mata(k,radio=.075,nb=120):
    rn=random.Random(k); v=[]; f=[]
    for _ in range(nb):
        a=rn.random()*6.28; r=radio*rn.random()**.5; x,y=math.cos(a)*r,math.sin(a)*r; g=rn.random()*6.28; h=rn.uniform(.030,.062); w=rn.uniform(.0016,.0028); ca_,sa_=math.cos(g),math.sin(g); d=rn.uniform(.006,.034); i=len(v)
        for t,an in ((0,1),(.55,.82)): v+= [(x-sa_*w*an+ca_*d*t*t,y+ca_*w*an+sa_*d*t*t,h*t),(x+sa_*w*an+ca_*d*t*t,y-ca_*w*an+sa_*d*t*t,h*t)]
        v.append((x+ca_*d,y+sa_*d,h)); f+=[(i,i+1,i+3,i+2),(i+2,i+3,i+4)]
    me=bpy.data.meshes.new('mata'); me.from_pydata(v,[],f); me.materials.append(pasto); return me
matas=[mata(i) for i in range(10)]; random.seed(3); paso=.088; y=-5.6
while y<YM:
    x=-5.2
    while x<5.6:
        u,v_=x+random.uniform(-.05,.05),y+random.uniform(-.05,.05)
        if libre(u,v_): o=bpy.data.objects.new('m',random.choice(matas)); s.collection.objects.link(o); o.location=(u,v_,-.006); o.rotation_euler=(0,0,random.random()*6.28); k=.82+.42*(noise.noise((u*.9,v_*.9,0))+.5)*random.uniform(.8,1.15); o.scale=(1,1,k)
        x+=paso
    y+=paso
# hojas grandes: filodendro (con picos) y oreja de elefante (corazón)
def lamina(pts,largo,m,cae=.35,ner=True):
    """contorno (t a lo largo, medio ancho) → hoja con nervio al centro y caída"""
    v=[]; f=[]
    for t,w in pts:
        z=-cae*largo*t*t; x=largo*t*(1-.12*cae*t)
        v+=[(x,-w*largo,z+.16*w*largo),(x,-w*largo*.5,z+.03*largo*w),(x,0,z-.02*largo),(x,w*largo*.5,z+.03*largo*w),(x,w*largo,z+.16*w*largo)]
    for i in range(len(pts)-1):
        for j in range(4): a=i*5+j; f.append((a,a+1,a+6,a+5))
    me=bpy.data.meshes.new('hoja'); me.from_pydata(v,[],f); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(m); return me
filo=hoja('filo',(.012,.060,.016),(.030,.105,.026),.22,.30); ele=hoja('ele',(.045,.130,.022),(.105,.215,.040),.34,.34); tallo=mat('tallo',(.05,.10,.03),.5)
def pf(k): 
    rn=random.Random(k); p=[(0,.10),(.03,.24),(.07,.30)]
    for i in range(7): t=.10+i*.115; a=.44*math.sin(math.pi*min(1,(t+.16)/1.05))**.8; p+=[(t,a*rn.uniform(.92,1.05)),(t+.045,a*.98),(t+.065,a*.40),(t+.085,a*.38)]
    return p+[(.93,.10),(1.,.005)]
HF=[lamina(pf(i),1,filo,.30+.05*i) for i in range(4)]; HE=[lamina([(-.16,.16),(-.10,.27),(0,.36),(.12,.41),(.28,.40),(.45,.34),(.62,.25),(.78,.15),(.90,.07),(1.,.004)],1,ele,.30+.07*i) for i in range(3)]
def planta(x,y,hojas,n,l0,l1,alto,abre,sem):
    rn=random.Random(sem)
    for i in range(n):
        a=rn.random()*6.28; h=alto*rn.uniform(.35,1.); r=abre*rn.uniform(.25,1.); p=Vector((x+math.cos(a)*r,y+math.sin(a)*r,h)); pts=[Vector((x,y,0)),Vector((x+math.cos(a)*r*.25,y+math.sin(a)*r*.25,h*.66)),p]
        cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.006; cu.bevel_resolution=2; sp=cu.splines.new('NURBS'); sp.points.add(2); sp.use_endpoint_u=True; sp.order_u=3
        for q,k in zip(sp.points,pts): q.co=(*k,1)
        cu.materials.append(tallo); o=bpy.data.objects.new('t',cu); s.collection.objects.link(o)
        o=bpy.data.objects.new('h',rn.choice(hojas)); s.collection.objects.link(o); o.location=p; l=rn.uniform(l0,l1); o.scale=(l,l,l); o.rotation_euler=(rn.uniform(-.35,.35),rn.uniform(-.25,.35),a+rn.uniform(-.5,.5))
planta(-2.62,1.35,HF,26,.34,.56,.95,.62,1); planta(-3.25,.40,HF,22,.34,.54,.80,.60,2); planta(.62,3.25,HF,20,.30,.46,.90,.46,3); planta(3.75,2.95,HE,16,.42,.70,1.25,.62,4); planta(4.15,1.55,HE,13,.40,.62,1.05,.55,5); planta(-2.35,2.9,HE,12,.40,.62,1.35,.5,6); planta(.34,2.55,HF,14,.26,.40,.60,.36,8)
# muro verde a la derecha y seto a la izquierda: hojitas repetidas
chica=hoja('chica',(.010,.045,.012),(.040,.115,.024),.25,.40)
def ramo(k,nb=46,lado=.085):
    rn=random.Random(k); v=[]; f=[]
    for _ in range(nb):
        c_=Vector((rn.uniform(-lado,lado),rn.uniform(-lado,lado),rn.uniform(0,.055))); d=Vector((rn.gauss(0,1),rn.gauss(0,1),rn.uniform(.3,1.6))).normalized(); l=d.cross(Vector((rn.gauss(0,1),rn.gauss(0,1),.1))).normalized(); a,b=rn.uniform(.014,.022),rn.uniform(.007,.010); i=len(v); v+=[c_-d*a,c_+l*b,c_+d*a,c_-l*b]; f.append((i,i+1,i+2,i+3))
    me=bpy.data.meshes.new('ramo'); me.from_pydata(v,[],f); me.materials.append(chica); return me
ramos=[ramo(i) for i in range(8)]; random.seed(9)
def verde(o0,eu,ev,nu,nv,eje):
    for i in range(nu):
        for j in range(nv): p=Vector(o0)+Vector(eu)*(i*.115+random.uniform(-.03,.03))+Vector(ev)*(j*.115+random.uniform(-.03,.03)); o=bpy.data.objects.new('r',random.choice(ramos)); s.collection.objects.link(o); o.location=p; o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector(eje).to_track_quat('Z','Y')@Matrix.Rotation(random.random()*6.28,3,'Z').to_quaternion(); k=random.uniform(.8,1.3); o.scale=(k,k,k)
negv=mat('negv',(.006,.014,.006),.9); caja(4.75,4.9,-6,YM,0,2.9,negv); verde((4.73,-3.2,.05),(0,1,0),(0,0,1),62,25,(-1,0,.1)); caja(-4.9,-4.75,-6,YM,0,2.6,negv); verde((-4.73,-3.2,.05),(0,1,0),(0,0,1),62,23,(1,0,.1))
# piedra de río, sillas tejidas y focos de piso
for x,y,k in ((.42,1.28,.30),(-2.18,.62,.19),(.66,1.02,.15)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=k,location=(x,y,k*.48)); o=bpy.context.object; t=bpy.data.textures.new('pr','CLOUDS'); t.noise_scale=.34; q=o.modifiers.new('d','DISPLACE'); q.texture=t; q.strength=k*.55; q.texture_coords='GLOBAL'; o.scale=(1.25,.95,.70); bpy.ops.object.shade_smooth(); o.data.materials.append(piedra('rio',(.10,.10,.098),.45,.8,6.,.003))
def silla(x,y,g):
    P=bpy.data.objects.new('silla',None); s.collection.objects.link(P); h=[]
    for l in (-.29,.29):
        for a,b in (((l,-.30,0),(l,-.30,.58)),((l,-.30,.58),(l,.30,.58)),((l,.30,0),(l,.34,.80)),((l,-.28,.38),(l,.30,.34))): h.append(cil(a,b,.0135,negrom,12))
    for i in range(20): t=i/19; h.append(cil((-.29,-.27+t*.56,.385-.04*t),(.29,-.27+t*.56,.385-.04*t),.0062,negrom,8))
    for i in range(15): t=i/14; h.append(cil((-.29,.305+t*.035,.42+t*.37),(.29,.305+t*.035,.42+t*.37),.0062,negrom,8))
    for o in h: o.parent=P
    P.location=(x,y,0); P.rotation_euler=(0,0,math.radians(g))
silla(-2.45,.02,-58)
bpy.ops.wm.save_as_mainfile(filepath=A.sal); print('guardado',A.sal)
