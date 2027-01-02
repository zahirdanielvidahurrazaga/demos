"""Los productos de la tienda, hechos en 3D. python pro.py <cual> <salida.png> [--px 720 --m 64]"""
import bpy,sys,math,numpy as np,argparse
from mathutils import Vector,Euler
ar=argparse.ArgumentParser(); ar.add_argument('k'); ar.add_argument('o'); ar.add_argument('--px',type=int,default=720); ar.add_argument('--m',type=int,default=64); ar.add_argument('--hilos',type=int,default=2); A=ar.parse_args(); D='/home/claude/persona/productos/'
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=A.m; c.use_denoising=True; c.adaptive_threshold=.03; s.render.threads_mode='FIXED'; s.render.threads=A.hilos; s.render.resolution_x=s.render.resolution_y=A.px; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; rnd=np.random.default_rng(4)
def mat(n,col,ru=.5,me=0.,bump=None,pelusa=0.,img=None,coat=0.):
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; K=m.node_tree.links.new; b=N['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ru; b.inputs['Metallic'].default_value=me; b.inputs['Sheen Weight'].default_value=pelusa; b.inputs['Sheen Roughness'].default_value=.4; b.inputs['Coat Weight'].default_value=coat
    if bump:
        tipo,esc,f=bump; tc=N.new('ShaderNodeTexCoord'); t=N.new('ShaderNodeTexNoise' if tipo!='trama' else 'ShaderNodeTexWave'); t.inputs['Scale'].default_value=esc
        if tipo=='trama':
            t2=N.new('ShaderNodeTexWave'); t2.inputs['Scale'].default_value=esc; t2.bands_direction='Z'; K(tc.outputs['Object'],t2.inputs[0]); mx=N.new('ShaderNodeMath'); mx.operation='MULTIPLY'; K(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[1],mx.inputs[0]); K(t2.outputs['Fac'] if 'Fac' in t2.outputs else t2.outputs[1],mx.inputs[1]); sal=mx.outputs[0]
        else: t.inputs['Detail'].default_value=8; sal=t.outputs[0]
        K(tc.outputs['Object'],t.inputs[0]); bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=f; bu.inputs['Distance'].default_value=.002; K(sal,bu.inputs['Height']); K(bu.outputs[0],b.inputs['Normal'])
    if tipo_madera(n):
        tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(3,38,38) if n=='madera' else (14,14,14); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=1.6; no.inputs['Detail'].default_value=9; no.inputs['Distortion'].default_value=1.2; r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[0].color=(.42,.20,.078,1); r.color_ramp.elements[1].position=.72; r.color_ramp.elements[1].color=(.74,.45,.215,1); K(tc.outputs['Object'],mp.inputs[0]); K(mp.outputs[0],no.inputs[0]); K(no.outputs[0],r.inputs[0]); K(r.outputs[0],b.inputs['Base Color'])
    if img:   # calcomanía de frente: (archivo, centro x, centro z, alto)
        f,cx,cz,al=img; im=bpy.data.images.load(D+f); an=al*im.size[0]/im.size[1]; tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); K(tc.outputs['Object'],sx.inputs[0]); cm=N.new('ShaderNodeCombineXYZ')
        for eje,ce,ta in(('X',cx,an),('Z',cz,al)):
            q=N.new('ShaderNodeMapRange'); q.clamp=False; q.inputs['From Min'].default_value=ce-ta/2; q.inputs['From Max'].default_value=ce+ta/2; K(sx.outputs[eje],q.inputs['Value']); K(q.outputs[0],cm.inputs['X' if eje=='X' else 'Y'])
        ti=N.new('ShaderNodeTexImage'); ti.image=im; ti.extension='CLIP'; K(cm.outputs[0],ti.inputs[0]); mz=N.new('ShaderNodeMix'); mz.data_type='RGBA'; g=N.new('ShaderNodeNewGeometry'); sg=N.new('ShaderNodeSeparateXYZ'); K(g.outputs['Normal'],sg.inputs[0]); fr=N.new('ShaderNodeMath'); fr.operation='LESS_THAN'; fr.inputs[1].default_value=0; K(sg.outputs['Y'],fr.inputs[0]); mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; K(ti.outputs['Alpha'],mu.inputs[0]); K(fr.outputs[0],mu.inputs[1]); K(mu.outputs[0],mz.inputs[0]); mz.inputs[6].default_value=(*col,1); K(ti.outputs['Color'],mz.inputs[7]); K(mz.outputs[2],b.inputs['Base Color'])
    return m
tipo_madera=lambda n:n.startswith('madera')
def malla(n,V,F,m,liso=True,sub=0,sol=0,bis=0):
    me=bpy.data.meshes.new(n); me.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(map(int,f)) for f in F]); me.update(); o=bpy.data.objects.new(n,me); s.collection.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth=liso
    if sol: q=o.modifiers.new('s','SOLIDIFY'); q.thickness=sol; q.offset=0
    if bis: q=o.modifiers.new('b','BEVEL'); q.width=bis; q.segments=3; q.limit_method='ANGLE'
    if sub: q=o.modifiers.new('u','SUBSURF'); q.levels=q.render_levels=sub
    return o
def torno(n,perfil,m,seg=96,sub=1):   # gira un perfil (r,z) en Z
    P=np.array(perfil,float); k=len(P); V=[(r*math.cos(a),r*math.sin(a),z) for r,z in P for a in np.linspace(0,2*math.pi,seg,endpoint=False)]; F=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(k-1) for j in range(seg)]; return malla(n,V,F,m,sub=sub)
def cinta(n,C,ancho,grueso,m,eje=(0,0,1),cerrada=False,sub=1,redondo=.25):   # una tira a lo largo de C (N,3), de `ancho` en `eje`
    C=np.array(C,float); e=np.array(eje,float); N=len(C); T=np.roll(C,-1,0)-np.roll(C,1,0) if cerrada else np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; B=np.cross(T,e); B/=np.linalg.norm(B,axis=1)[:,None]; g,a=grueso/2,ancho/2; r=grueso*redondo
    sec=[(-g,-a+r),(-g+r,-a),(g-r,-a),(g,-a+r),(g,a-r),(g-r,a),(-g+r,a),(-g,a-r)]; q=len(sec); V=[C[i]+B[i]*u+e*v for i in range(N) for u,v in sec]; F=[(i*q+j,((i+1)%N)*q+j,((i+1)%N)*q+(j+1)%q,i*q+(j+1)%q) for i in range(N if cerrada else N-1) for j in range(q)]
    if not cerrada: F+=[tuple(range(q)),tuple((N-1)*q+j for j in reversed(range(q)))]
    return malla(n,V,F,m,sub=sub)
def dona(R,r,m,loc,rot=(0,0,0),seg=128):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=seg,minor_segments=28,location=loc,rotation=rot); o=bpy.context.object; o.data.materials.append(m); [setattr(p,'use_smooth',True) for p in o.data.polygons]; return o
def tubo(a,b,r,m,bis=.003):
    a,b=Vector(a),Vector(b); bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=(b-a).length,vertices=64,location=(a+b)/2); o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(b-a).to_track_quat('Z','Y'); o.data.materials.append(m); q=o.modifiers.new('b','BEVEL'); q.width=bis; q.segments=4; q.limit_method='ANGLE'; [setattr(p,'use_smooth',True) for p in o.data.polygons]; return o
def caja(c_,t,m,rot=(0,0,0),bis=.004):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c_,rotation=rot); o=bpy.context.object; o.scale=t; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); q=o.modifiers.new('b','BEVEL'); q.width=bis; q.segments=4; o.data.materials.append(m); return o
def luz(loc,mira,tam,w,col=(1,1,1)):
    l=bpy.data.lights.new('l','AREA'); l.shape='RECTANGLE'; l.size,l.size_y=tam; l.energy=w; l.color=col; o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=(Vector(mira)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(o)
def camara(loc,mira,mm=70):
    k=bpy.data.cameras.new('c'); k.lens=mm; k.dof.use_dof=True; k.dof.focus_distance=(Vector(mira)-Vector(loc)).length; k.dof.aperture_fstop=9; o=bpy.data.objects.new('c',k); o.location=loc; o.rotation_euler=(Vector(mira)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(o); s.camera=o
rojo=(.36,.018,.016); negro=(.012,.012,.013); hueso=(.80,.78,.73)
suelo=True; esc=1.; fu=1.
if A.k=='anillas':
    suelo=False; ma=mat('madera2',(1,1,1),.42,coat=.25); tela=mat('tela',negro,.75,bump=('trama',220,.5),pelusa=.4); ac=mat('acero',(.5,.5,.52),.26,1.); ro=mat('rojo',rojo,.7,bump=('trama',220,.5))
    for x,y,g in((-.135,.04,.16),(.135,-.05,-.22)):
        o=dona(.112,.0155,ma,(x,y,0),(math.pi/2,0,g)); z=np.linspace(.092,.62,40); a=np.array([(x+math.cos(g)*0,y+.0175,q) for q in z]); d=(math.cos(g),math.sin(g),0); n=np.array([-math.sin(g),math.cos(g),0]); arr=[(x,y,0)+n*.0178*math.cos(t)*1+np.array([0,0,.112+.0185*math.sin(t)]) for t in np.linspace(math.pi,0,24)]
        L=[np.array([x,y,q])-n*.0178 for q in np.linspace(.62,.115,40)]+[np.array([x,y,.112])+np.array([0,0,-.0185*math.sin(t)])-n*.0178*math.cos(t) for t in np.linspace(.15,math.pi-.15,20)]+[np.array([x,y,q])+n*.0178 for q in np.linspace(.115,.62,40)]
        cinta('c',L,.030,.0022,tela,eje=d); caja((x,y,.265),(.046,.044,.030),ac,(0,0,g),.004); caja(tuple(np.array([x,y,.265])-n*.0245),(.030,.004,.020),ro,(0,0,g),.0015)
    camara((.10,-1.42,.02),(0,0,.072),92)
if A.k=='paralelas':
    ma=mat('madera',(1,1,1),.45,coat=.2); ac=mat('acero',negro,.36,.6); go=mat('goma',(.01,.01,.011),.8); ro=mat('rojo',rojo,.35,.2)
    for dy,g in((-.10,.10),(.13,-.06)):
        R=Euler((0,0,g)).to_matrix(); P=lambda x,y,z:tuple(R@Vector((x,y,z))+Vector((0,dy,0)))
        o=tubo(P(-.225,0,.128),P(.225,0,.128),.0195,ma,.004); [tubo(P(sg*.222,0,.128),P(sg*.232,0,.128),.0212,ro,.002) for sg in(-1,1)]
        for sg in(-1,1): tubo(P(sg*.165,0,.012),P(sg*.165,0,.118),.0125,ac); tubo(P(sg*.165,-.088,.0145),P(sg*.165,.088,.0145),.0125,ac); [tubo(P(sg*.165,q*.090,.0145),P(sg*.165,q*.104,.0145),.0148,go) for q in(-1,1)]
    camara((.62,-1.18,.52),(0,.01,.058),82)
if A.k=='ligas':
    cs=[((.34,.02,.018),.046,.0062,.150),((.055,.16,.27),.032,.0055,.122),((.015,.015,.016),.020,.005,.097)]
    for i,(col,an,gr,L_) in enumerate(cs):
        m=mat(f'l{i}',col,.52,bump=('ruido',900,.06)); t=np.linspace(0,2*math.pi,200,endpoint=False); ex=.72+.05*i; X=np.sign(np.cos(t))*abs(np.cos(t))**ex*L_*1.28; Y=np.sign(np.sin(t))*abs(np.sin(t))**.95*L_*.62*(1+.05*np.sin(2*t)); g=.30-.05*i; C=np.c_[X*math.cos(g)-Y*math.sin(g)+[0,.004,-.003][i],X*math.sin(g)+Y*math.cos(g)+[0,-.004,.004][i],np.full(200,an/2+.0005)]; cinta('l',C,an,gr,m,cerrada=True)
    camara((.18,-.86,.50),(0,-.004,.014),86)
if A.k=='magnesia':
    pl=mat('plastico',(.74,.73,.70),.34,coat=.2,img=('simbolo-oscuro.png',0,.092,.062)); ta=mat('tapa',negro,.34); ro=mat('rojo',rojo,.36)
    torno('b',[(0,.0),(.036,0),(.0385,.002),(.0395,.006),(.0395,.03),(.0395,.09),(.0395,.140),(.038,.150),(.031,.160),(.021,.166),(.0185,.169),(.0185,.176)],pl); torno('t',[(.0215,.1665),(.0222,.168),(.0222,.196),(.0212,.1985),(.010,.200),(0,.200)],ta); torno('r',[(.0398,.018),(.0400,.0185),(.0400,.0265),(.0398,.027)],ro,sub=0)
    po=mat('polvo',(.86,.86,.84),.95,bump=('ruido',140,.9)); bpy.ops.mesh.primitive_cube_add(size=1); bpy.data.objects.remove(bpy.context.object)
    for (x,y,g,t) in((.088,-.020,.42,(.056,.056,.030)),(.094,-.012,1.0,(.052,.052,.028))):
        z=t[2]/2 if g<.9 else .030+t[2]/2; o=caja((x,y,z),t,po,(0,0,g),.005); q=o.modifiers.new('u','SUBSURF'); q.levels=q.render_levels=3; q.subdivision_type='SIMPLE'; tx=bpy.data.textures.new('n','CLOUDS'); tx.noise_scale=.012; w=o.modifiers.new('d','DISPLACE'); w.texture=tx; w.strength=.0035; w.mid_level=.5
    for k in range(70): a=rnd.uniform(0,6.28); r=rnd.gamma(2,.017)+.02; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=float(rnd.uniform(.0006,.0026)),location=(.09+r*math.cos(a)*1.2,-.018+r*math.sin(a)*.9,.001)); bpy.context.object.data.materials.append(po)
    camara((.12,-.80,.26),(.036,0,.092),100)
if A.k=='munequeras':
    for j,(x,y,g,col) in enumerate(((-.062,.018,.25,negro),(.056,-.022,-.55,negro))):
        m=mat(f'n{j}',col,.82,bump=('trama',420,.7),pelusa=.5); ro=mat(f'r{j}',rojo,.8,bump=('trama',420,.7)); n=620; t=np.linspace(0,1,n); an=t*2*math.pi*7.2; r=.0075+.0042*an/(2*math.pi)+.0005*np.sin(an*3+j); C=np.c_[x+r*np.cos(an+g),y+r*np.sin(an+g),np.full(n,.0385)]
        cinta('v',C,.076,.0030,m,sub=0); [cinta('f',np.c_[C[:,0]+np.cos(an+g)*.0001,C[:,1]+np.sin(an+g)*.0001,np.full(n,.0385+q)],.0065,.0036,ro,sub=0) for q in(-.0175,.0175)]
        f=C[-1]; d=np.array([-math.sin(an[-1]+g),math.cos(an[-1]+g),0]); u=np.array([math.cos(an[-1]+g),math.sin(an[-1]+g),0]); cinta('b',[f+u*.002+d*q*.046+u*(-.0) - u*(q**2)*.030 for q in np.linspace(-.5,1,24)],.050,.0026,mat(f'b{j}',(.02,.02,.021),.9,pelusa=.8))
    camara((.05,-.62,.46),(0,-.004,.036),94)
if A.k=='termo':
    cu=mat('cuerpo',(.012,.030,.050),.36,.55,bump=('ruido',1400,.10),img=('simbolo-claro.png',0,.125,.082)); ta=mat('tapa',negro,.42); ac=mat('acero',(.62,.62,.64),.22,1.)
    torno('c',[(0,0),(.034,0),(.0362,.002),(.0372,.006),(.0372,.05),(.0372,.12),(.0372,.196),(.0366,.206),(.0335,.215),(.0290,.2205)],cu); torno('a',[(.0285,.2205),(.0292,.221),(.0292,.2255),(.0285,.226)],ac,sub=0); torno('p',[(.0285,.226),(.0306,.2265),(.0312,.229),(.0312,.252),(.0300,.2560),(.020,.2572),(0,.2572)],ta)
    t=np.linspace(0,math.pi,40); cinta('g',np.c_[.0245*np.cos(t),np.zeros(40),.2545+.0275*np.sin(t)],.0125,.0052,ta,eje=(0,1,0))
    camara((.10,-1.02,.26),(0,0,.140),100)
if A.k=='toalla':
    n=900; t=np.linspace(0,1,n); an=t*2*math.pi*6.1; r=.006+.0098*an/(2*math.pi)+.0012*np.sin(an*2.3); L=.30; m=mat('felpa',(.72,.70,.65),.95,bump=('ruido',650,1.),pelusa=1.); ro=mat('rojo',rojo,.9,bump=('trama',500,.6),pelusa=.5); R0=r.max()
    C=np.c_[np.zeros(n),r*np.cos(an),R0+r*np.sin(an)]; o=cinta('t',C,L,.0078,m,eje=(1,0,0),sub=1,redondo=.42); [cinta('f',np.c_[np.full(n,q),(r+.0012)*np.cos(an),R0+(r+.0012)*np.sin(an)],.010,.0070,ro,eje=(1,0,0),sub=0,redondo=.3) for q in(-.105,-.085)]
    q=o.modifiers.new('m','SUBSURF'); q.levels=q.render_levels=2; q.subdivision_type='SIMPLE'; tx=bpy.data.textures.new('n','CLOUDS'); tx.noise_scale=.0045; w=o.modifiers.new('d','DISPLACE'); w.texture=tx; w.strength=.0034; w.texture_coords='GLOBAL'; bpy.context.view_layer.objects.active=o; o.rotation_euler=(0,0,-.5); [setattr(x,'rotation_euler',(0,0,-.5)) for x in s.objects if x.name.startswith('f')]
    camara((.18,-1.10,.52),(0,0,.056),94)
if A.k=='playera':
    suelo=False; d=np.load(D+'playera.npz'); m=mat('algodon',hueso,.88,bump=('trama',620,.22),pelusa=.35,img=('simbolo-oscuro.png',0,.105,.115)); V=d['V']; V=V+rnd.normal(0,.0003,V.shape); o=malla('p',V,d['F'],m); co=o.modifiers.new('c','CLOTH'); q=co.settings; q.quality=6; q.mass=.18; q.tension_stiffness=q.compression_stiffness=22; q.shear_stiffness=9; q.bending_stiffness=.45; q.use_pressure=True; q.uniform_pressure_force=1.3; q.air_damping=4; q.effector_weights.gravity=.55; co.collision_settings.use_collision=False
    vg=o.vertex_groups.new(name='fijo'); fi=[i for i,v in enumerate(d['V']) if v[2]>.335 and abs(v[0])>.07]; vg.add(fi,1.,'REPLACE'); q.vertex_group_mass='fijo'; q.shrink_min=-.035
    co.point_cache.frame_end=70
    for f in range(1,46): s.frame_set(f)
    bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='c'); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.0022; q.offset=0; q=o.modifiers.new('u','SUBSURF'); q.levels=q.render_levels=1
    q=o.modifiers.new('l','SMOOTH'); q.factor=.5; q.iterations=8
    # la costura: se empareja sola para que no quede ondulada
    vv=d['V']; me_=o.data; nb=[[] for _ in me_.vertices]; [(nb[e.vertices[0]].append(e.vertices[1]),nb[e.vertices[1]].append(e.vertices[0])) for e in me_.edges]; co_=np.array([v.co for v in me_.vertices]); se=[i for i in range(len(vv)) if abs(vv[i][1])<1e-6]; ss=set(se); v1={i:[j for j in nb[i] if j in ss] for i in se}
    for _ in range(40):
        n_=co_.copy()
        for i in se:
            if len(v1[i])==2: n_[i]=co_[i]*.5+(co_[v1[i][0]]+co_[v1[i][1]])*.25
        co_=n_
    me_.vertices.foreach_set('co',co_.ravel().astype('f4')); me_.update()
    # el cuello y los dobladillos: una tira por cada orilla abierta
    W=np.array([v.co for v in o.data.vertices]); E=[tuple(e.vertices) for e in o.data.edges]; cu_={}
    for p in o.data.polygons:
        for e in p.edge_keys: cu_[e]=cu_.get(e,0)+1
    ve={}; [(ve.setdefault(a_,[]).append(b_),ve.setdefault(b_,[]).append(a_)) for (a_,b_),n_ in cu_.items() if n_==1]; vis=set(); todo=[o]
    for i0 in list(ve):
        if i0 in vis: continue
        L=[i0]; vis.add(i0)
        while True:
            sg=[x for x in ve[L[-1]] if x not in vis]
            if not sg: break
            L.append(sg[0]); vis.add(sg[0])
        P=W[L]; N=len(P)
        if N<20: continue
        for _ in range(5): P=(np.roll(P,1,0)+2*P+np.roll(P,-1,0))/4
        cu0=P.mean(0); cuello_=cu0[2]>.25 and abs(cu0[0])<.05; k=bpy.data.curves.new('o','CURVE'); k.dimensions='3D'; k.twist_mode='Z_UP'; k.extrude=.0075 if cuello_ else 0; k.bevel_depth=.0024 if cuello_ else .0021; k.bevel_resolution=3; sp=k.splines.new('POLY'); sp.points.add(N-1); sp.points.foreach_set('co',np.c_[P+([0,0,.004] if cuello_ else [0,0,0]),np.ones(N)].ravel().astype('f4')); sp.use_cyclic_u=True; ob=bpy.data.objects.new('o',k); s.collection.objects.link(ob); k.materials.append(mat('punto',(.70,.68,.63),.9,bump=('trama',900,.5),pelusa=.35)); todo.append(ob); print('orilla',N,cu0.round(2),cuello_)
    for x in todo: x.rotation_euler=(0,0,.10)
    camara((.0,-2.45,.05),(0,0,-.006),92)
if A.k=='agua':
    vi=mat('pet',(.97,.985,1),.03); vi.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=1; vi.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.33; et=mat('etiqueta',(.78,.77,.74),.5,img=('simbolo-oscuro.png',0,.098,.046)); ta=mat('tapa',negro,.42); ro=mat('rojo',rojo,.5)
    P=[(0,.004),(.018,.002),(.026,0),(.0305,.003),(.0322,.010),(.0322,.048),(.0316,.054),(.0316,.144),(.0322,.150),(.0320,.158),(.0295,.172),(.0235,.186),(.0160,.196),(.0128,.201),(.0126,.212),(0,.212)]; torno('b',P,vi,sub=2)
    torno('e',[(.03245,.066),(.0327,.0664),(.0327,.1306),(.03245,.131)],et,sub=0); torno('r',[(.03285,.070),(.0330,.0703),(.0330,.0737),(.03285,.074)],ro,sub=0); torno('t',[(.0140,.204),(.0152,.2045),(.0154,.206),(.0154,.219),(.0146,.2212),(.006,.2218),(0,.2218)],ta); torno('a',[(.0165,.2005),(.0168,.2012),(.0168,.2028),(.0165,.2034),(.012,.2034)],ta,sub=0)
    for k in range(26): a=rnd.uniform(-math.pi*.95,-.05); z=rnd.uniform(.012,.060) if k%2 else rnd.uniform(.136,.168); r=.0322 if z<.15 else .0300; bpy.ops.mesh.primitive_uv_sphere_add(radius=float(rnd.uniform(.0005,.0012)),segments=16,ring_count=10,location=(r*math.cos(a),r*math.sin(a),z)); bpy.context.object.data.materials.append(vi)
    camara((.09,-.92,.20),(0,0,.108),100)
if A.k=='electrolitos':
    cu=mat('lata',(.030,.085,.125),.30,.72,bump=('ruido',1700,.06),img=('simbolo-claro.png',0,.082,.050)); ac=mat('acero',(.66,.67,.69),.20,1.); ro=mat('rojo',rojo,.34,.4)
    torno('l',[(.0210,.0015),(.0225,.0),(.0240,.0012),(.0262,.0072),(.0276,.0125),(.0280,.018),(.0280,.140),(.0274,.1455),(.0246,.1520)],cu,sub=2); torno('f',[(.02815,.022),(.0283,.0223),(.0283,.0277),(.02815,.028)],ro,sub=0)
    torno('a',[(.0246,.1520),(.0252,.1524),(.0256,.1535),(.0254,.1548),(.0246,.1552),(.0236,.1546),(.0230,.1520),(.0200,.1512),(0,.1512)],ac,sub=1); an=dona(.0062,.0013,ac,(0,.006,.1535),(0,0,0),64); an.scale=(1,1.35,.5); caja((0,-.006,.1532),(.011,.013,.0012),ac,(0,0,0),.0006)
    camara((.10,-.78,.24),(0,0,.080),100)
if A.k=='barra':
    N,M_=150,46; L_,W_=.165,.050; V=[]; F=[]
    for lado in(1,-1):
        for i in range(N):
            x=(i/(N-1)-.5)*L_; u=abs(x)/(L_/2); pu=max(0,1-max(0,(u-.72)/.20)**2) if u<.92 else 0; pu=max(0.,pu); riz=(.0009*math.sin(x*2*math.pi/.0021) if u>.925 else 0)
            for j in range(M_):
                y=(j/(M_-1)-.5)*W_*(1-.05*pu); v=abs(y)/(W_/2); h=.0125*pu**.55*max(0,1-v**3.4)**.5; ar=.0006*math.sin(x*190+y*120)*pu*(1 if .55<u<.92 else .18)+.0005*math.sin(y*420)*max(0,(u-.6))*2*pu; V.append((x,y*(1-.02*(1-pu)),lado*(h+(ar if h>.001 else 0))+riz+.0005*lado))
    for c_ in(0,1):
        o0=c_*N*M_
        for i in range(N-1):
            for j in range(M_-1): a=o0+i*M_+j; q=(a,a+M_,a+M_+1,a+1); F.append(q if c_ else q[::-1])
    for i in range(N-1):
        for j in(0,M_-1): a=i*M_+j; F.append((a,a+M_,a+M_+N*M_,a+N*M_))
    for i in(0,N-1):
        for j in range(M_-1): a=i*M_+j; F.append((a,a+1,a+1+N*M_,a+N*M_))
    m=mat('envoltura',(.014,.015,.017),.30,.55,coat=.3); N2=m.node_tree.nodes; K=m.node_tree.links.new; b=N2['Principled BSDF']; tc=N2.new('ShaderNodeTexCoord'); sx=N2.new('ShaderNodeSeparateXYZ'); K(tc.outputs['Object'],sx.inputs[0]); im=bpy.data.images.load(D+'simbolo-claro.png'); cm=N2.new('ShaderNodeCombineXYZ'); al=.030; an=al*im.size[0]/im.size[1]
    for eje,ce,t_ in(('X',-.022,an),('Y',0,al)): q=N2.new('ShaderNodeMapRange'); q.clamp=False; q.inputs['From Min'].default_value=ce-t_/2; q.inputs['From Max'].default_value=ce+t_/2; K(sx.outputs[eje],q.inputs['Value']); K(q.outputs[0],cm.inputs[eje])
    ti=N2.new('ShaderNodeTexImage'); ti.image=im; ti.extension='CLIP'; K(cm.outputs[0],ti.inputs[0]); f1=N2.new('ShaderNodeMath'); f1.operation='COMPARE'; f1.inputs[1].default_value=.046; f1.inputs[2].default_value=.0055; K(sx.outputs['X'],f1.inputs[0]); m1=N2.new('ShaderNodeMix'); m1.data_type='RGBA'; K(f1.outputs[0],m1.inputs[0]); m1.inputs[6].default_value=(.014,.015,.017,1); m1.inputs[7].default_value=(*rojo,1); m2=N2.new('ShaderNodeMix'); m2.data_type='RGBA'; K(ti.outputs['Alpha'],m2.inputs[0]); K(m1.outputs[2],m2.inputs[6]); K(ti.outputs['Color'],m2.inputs[7]); K(m2.outputs[2],b.inputs['Base Color'])
    for x,y,z,g,r in((-.012,.030,.0140,.34,0),(.016,-.030,.0140,.10,0)): o=malla('b',V,F,m); o.location=(x,y,z); o.rotation_euler=(r,0,g); q=o.modifiers.new('w','WELD'); q.merge_threshold=.0001
    camara((.10,-.52,.44),(.004,-.002,.010),92)
# estudio: fondo casi negro, una luz grande arriba a la izquierda, orilla a la derecha
if suelo:
    b=mat('piso',(.010,.012,.015),.52); L=np.linspace(0,1,40); V=[]; F=[]
    for i,q in enumerate(L):
        y,z=(-3+q*2*4.2,0) if q<.5 else (1.2+math.sin((q-.5)*math.pi)*.9,.9-.9*math.cos((q-.5)*math.pi)) ; V+=[(-6,y,z-.0),(6,y,z)]
    F=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(39)]; malla('piso',V,F,b)
cam=s.camera; dist=(cam.location).length; e=dist; mi=Vector((0,0,.08 if A.k!='playera' else 0))
luz((-.75*e,-.55*e,1.0*e),mi,(.8*e,.8*e),34*e*e,(1,.985,.96)); luz((.95*e,.35*e,.42*e),mi,(.16*e,.9*e),34*e*e,(.80,.90,1)); luz((-.85*e,.75*e,.45*e),mi,(.2*e,.8*e),12.2*e*e,(1,1,1)); luz((.2*e,-1.1*e,.15*e),mi,(.9*e,.3*e),2.2*e*e)
wo=bpy.data.worlds.new('w'); s.world=wo; wo.use_nodes=True; wo.node_tree.nodes['Background'].inputs[0].default_value=(.010,.012,.015,1); wo.node_tree.nodes['Background'].inputs[1].default_value=1
s.render.filepath=A.o; s.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True); print('LISTO',A.k,flush=True)
