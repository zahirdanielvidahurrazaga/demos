"""Foto en Cycles. blender: x=-x, y=z, z=y (él mira a +y, la cámara está atrás en -y; barra en el origen)"""
import bpy,sys,math,json,numpy as np,argparse
from mathutils import Vector
ap=argparse.ArgumentParser(); ap.add_argument('k'); ap.add_argument('sal'); ap.add_argument('--cam',default='cerca'); ap.add_argument('--w',type=int,default=960); ap.add_argument('--h',type=int,default=540); ap.add_argument('--m',type=int,default=48); ap.add_argument('--luz',default='santuario'); ap.add_argument('--sinpelo',action='store_true'); ap.add_argument('--gris',action='store_true'); ap.add_argument('--letras',default=''); ap.add_argument('--solo',default=''); ap.add_argument('--exp',type=float,default=0.); ap.add_argument('--mundo',type=float,default=1.); ap.add_argument('--foco',type=float,default=0.); ap.add_argument('--f',type=float,default=2.8); ap.add_argument('--umbral',type=float,default=.02); ap.add_argument("--p3",type=float,default=.5); ap.add_argument("--p1",type=float,default=1.); ap.add_argument("--ph",type=float,default=1.); ap.add_argument('--raspa',type=float,default=0.); ap.add_argument('--per',type=float,default=1.); ap.add_argument('--ex',default=''); ap.add_argument('--crop',default=''); ap.add_argument('--lado',type=float,default=-1.); ap.add_argument('--camara',default='')
A=ap.parse_args(); FO='/home/claude/persona/foto/'
d=np.load(FO+f'k{A.k}.npz'); G=lambda v:np.stack([-v[...,0],v[...,2],v[...,1]],-1).astype('f4')
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
def nodo(nt,t,x=0,y=0,**k):
    n=nt.nodes.new(t); n.location=(x,y)
    for a,b in k.items():
        if hasattr(n,a) and not isinstance(b,tuple): setattr(n,a,b)
    return n
def img(ruta,color=False):
    if ruta.endswith('.npy'):
        a=np.load(ruta).astype('f4'); h,w=a.shape; im=bpy.data.images.new(ruta.split('/')[-1],w,h,float_buffer=True,is_data=True); q=np.ones((h,w,4),'f4'); q[...,:3]=a[::-1,:,None]; im.pixels.foreach_set(q.ravel()); im.update(); return im
    im=bpy.data.images.load(ruta); im.colorspace_settings.name='sRGB' if color else 'Non-Color'; return im
def malla(n,v,f,m,uv=None,vec=None,sub=0):
    us=np.unique(f); q=-np.ones(len(v),np.int64); q[us]=np.arange(len(us)); f=q[f]; me=bpy.data.meshes.new(n); vv=G(v[us])
    me.vertices.add(len(vv)); me.vertices.foreach_set('co',vv.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel().astype('i4')); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,f.shape[1],dtype='i4')); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',np.ones(len(f),bool))
    if uv is not None: l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',uv.reshape(-1,2).astype('f4').ravel())
    if vec is not None: a=me.attributes.new('rep','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',vec[us].astype('f4').ravel())
    if n=='cuerpo': r_=vec[us]; ore=((np.abs(r_[:,0])>.066)&(r_[:,1]>.80)); a=me.attributes.new('sss','FLOAT','POINT'); a.data.foreach_set('value',np.where(ore,.12,1.).astype('f4')); a=me.attributes.new('mano','FLOAT','POINT'); a.data.foreach_set('value',d['mano'][us].astype('f4'))
    me.validate(); o=bpy.data.objects.new(n,me); s.collection.objects.link(o); me.materials.append(m)
    if sub: k=o.modifiers.new('s','SUBSURF'); k.levels=k.render_levels=sub
    return o
def piel():
    m=bpy.data.materials.new('piel'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; L=nt.links.new
    if A.gris: b.inputs['Base Color'].default_value=(.35,.35,.35,1); b.inputs['Roughness'].default_value=.45; 
    uv=nodo(nt,'ShaderNodeUVMap'); re=nodo(nt,'ShaderNodeAttribute'); re.attribute_name='rep'
    if not A.gris:
        t=nodo(nt,'ShaderNodeTexImage'); t.image=img(FO+'color.png',True); L(uv.outputs[0],t.inputs[0])
        n=nodo(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=14; n.inputs['Detail'].default_value=6; L(re.outputs['Vector'],n.inputs['Vector'])
        r=nodo(nt,'ShaderNodeMapRange'); r.inputs[1].default_value=.35; r.inputs[2].default_value=.65; r.inputs[3].default_value=.60; r.inputs[4].default_value=.84; L(n.outputs[0],r.inputs[0]); hs=nodo(nt,'ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=1.14; L(t.outputs[0],hs.inputs['Color'])
        mu=nodo(nt,'ShaderNodeVectorMath'); mu.operation='SCALE'; L(hs.outputs[0],mu.inputs[0]); L(r.outputs[0],mu.inputs['Scale']); vo=nodo(nt,'ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=17; vo.inputs['Randomness'].default_value=1.; L(re.outputs['Vector'],vo.inputs['Vector']); rm=nodo(nt,'ShaderNodeMapRange'); rm.interpolation_type='SMOOTHSTEP'; rm.inputs[1].default_value=.022; rm.inputs[2].default_value=.040; rm.inputs[3].default_value=1.; rm.inputs[4].default_value=0.; L(vo.outputs['Distance'],rm.inputs[0])
        wn=nodo(nt,'ShaderNodeSeparateColor'); L(vo.outputs['Color'],wn.inputs[0]); gt=nodo(nt,'ShaderNodeMath'); gt.operation='GREATER_THAN'; gt.inputs[1].default_value=.86; L(wn.outputs[0],gt.inputs[0]); mm_=nodo(nt,'ShaderNodeMath'); mm_.operation='MULTIPLY'; L(rm.outputs[0],mm_.inputs[0]); L(gt.outputs[0],mm_.inputs[1]); mx_=nodo(nt,'ShaderNodeMix'); mx_.data_type='RGBA'; ml=nodo(nt,'ShaderNodeMath'); ml.operation='MULTIPLY'; ml.inputs[1].default_value=.72; L(mm_.outputs[0],ml.inputs[0]); L(ml.outputs[0],mx_.inputs[0]); L(mu.outputs[0],mx_.inputs[6]); mx_.inputs[7].default_value=(.055,.022,.012,1); L(mx_.outputs[2],b.inputs['Base Color']); ed=nodo(nt,'ShaderNodeAttribute'); ed.attribute_name='sss'; L(ed.outputs['Fac'],b.inputs['Subsurface Weight']); am=nodo(nt,'ShaderNodeAttribute'); am.attribute_name='mano'; rq=nodo(nt,'ShaderNodeMapRange'); rq.inputs[3].default_value=1.; rq.inputs[4].default_value=.70; L(am.outputs['Fac'],rq.inputs[0]); mk_=nodo(nt,'ShaderNodeMath'); mk_.operation='MULTIPLY'; L(r.outputs[0],mk_.inputs[0]); L(rq.outputs[0],mk_.inputs[1]); L(mk_.outputs[0],mu.inputs['Scale'])
        b.inputs['Subsurface Weight'].default_value=1.; b.inputs['Subsurface Radius'].default_value=(1.,.32,.16); b.inputs['Subsurface Scale'].default_value=.0036; b.subsurface_method='RANDOM_WALK_SKIN'
        b.inputs['Specular IOR Level'].default_value=.5
        # brillo: sudor en manchas suaves
        n2=nodo(nt,'ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=9; n2.inputs['Detail'].default_value=8; n2.inputs['Roughness'].default_value=.65; L(re.outputs['Vector'],n2.inputs['Vector'])
        r2=nodo(nt,'ShaderNodeMapRange'); r2.inputs[1].default_value=.35; r2.inputs[2].default_value=.68; r2.inputs[3].default_value=.35; r2.inputs[4].default_value=.55; L(n2.outputs[0],r2.inputs[0]); L(r2.outputs[0],b.inputs['Roughness'])
        b.inputs['Coat Weight'].default_value=.20; b.inputs['Coat Roughness'].default_value=.26; b.inputs['Coat IOR'].default_value=1.38
    # relieve: poros (en reposo), foto y detalle esculpido
    v=nodo(nt,'ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE' ; v.inputs['Scale'].default_value=900; L(re.outputs['Vector'],v.inputs['Vector'])
    v2=nodo(nt,'ShaderNodeTexNoise'); v2.inputs['Scale'].default_value=420; v2.inputs['Detail'].default_value=3; L(re.outputs['Vector'],v2.inputs['Vector'])
    r3=nodo(nt,'ShaderNodeMapRange'); r3.inputs[1].default_value=0; r3.inputs[2].default_value=.12; r3.inputs[4].default_value=.00012; L(v.outputs['Distance'],r3.inputs[0])
    m1=nodo(nt,'ShaderNodeMath'); m1.operation='MULTIPLY_ADD'; m1.inputs[1].default_value=.00034; L(v2.outputs[0],m1.inputs[0]); L(r3.outputs[0],m1.inputs[2])
    f=nodo(nt,'ShaderNodeTexImage'); f.image=img(FO+'rel_foto.npy'); L(uv.outputs[0],f.inputs[0]); m2=nodo(nt,'ShaderNodeMath'); m2.operation='MULTIPLY_ADD'; m2.inputs[1].default_value=.0011; L(f.outputs[0],m2.inputs[0]); L(m1.outputs[0],m2.inputs[2]); ult=m2
    import os
    if os.path.exists(FO+'fino_uv.npy'):
        g=nodo(nt,'ShaderNodeTexImage'); g.image=img(FO+'fino_uv.npy'); g.interpolation='Cubic'; L(uv.outputs[0],g.inputs[0]); m3=nodo(nt,'ShaderNodeMath'); m3.operation='ADD'; L(g.outputs[0],m3.inputs[0]); L(m2.outputs[0],m3.inputs[1]); ult=m3
    bu=nodo(nt,'ShaderNodeBump'); bu.inputs['Distance'].default_value=1.; bu.inputs['Strength'].default_value=1.; L(ult.outputs[0],bu.inputs['Height']); L(bu.outputs[0],b.inputs['Normal'])
    try: L(bu.outputs[0],b.inputs['Coat Normal'])
    except Exception: pass
    return m
def simple(n,c,r=.5,met=0.,coat=0.):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=met; b.inputs['Coat Weight'].default_value=coat; return m
def tela():
    m=simple('tela',(.0065,.0065,.0075),.78); nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Sheen Weight'].default_value=.10; b.inputs['Sheen Roughness'].default_value=.4
    c=nodo(nt,'ShaderNodeTexCoord'); n=nodo(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=700; nt.links.new(c.outputs['Object'],n.inputs['Vector']); bu=nodo(nt,'ShaderNodeBump'); bu.inputs['Distance'].default_value=.0004; bu.inputs['Strength'].default_value=.6; nt.links.new(n.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal']); return m
cu=malla('cuerpo',d['V'],d['F'],piel(),d['UV'],d['rep'],1 if A.cam!='todo' else 0)
dp=np.load(FO+f'k{A.k}.npz.pret.npz')['d']
def short():
    m=tela(); nt=m.node_tree; b=nt.nodes['Principled BSDF']; L=nt.links.new; a=nodo(nt,'ShaderNodeAttribute'); a.attribute_name='pret'
    r=nodo(nt,'ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; r.inputs[1].default_value=.0325; r.inputs[2].default_value=.0340; r.inputs[3].default_value=1.; r.inputs[4].default_value=0.; L(a.outputs['Fac'],r.inputs[0])
    # pretina: canutillo a lo largo y un escalón donde acaba
    s_=nodo(nt,'ShaderNodeMath'); s_.operation='MULTIPLY'; s_.inputs[1].default_value=2*math.pi/.0028; L(a.outputs['Fac'],s_.inputs[0]); se=nodo(nt,'ShaderNodeMath'); se.operation='SINE'; L(s_.outputs[0],se.inputs[0]); k=nodo(nt,'ShaderNodeMath'); k.operation='MULTIPLY_ADD'; k.inputs[1].default_value=.00022; k.inputs[2].default_value=.0016; L(se.outputs[0],k.inputs[0]); h=nodo(nt,'ShaderNodeMath'); h.operation='MULTIPLY'; L(k.outputs[0],h.inputs[0]); L(r.outputs[0],h.inputs[1])
    bu=nodo(nt,'ShaderNodeBump'); bu.inputs['Distance'].default_value=1.; bu.inputs['Strength'].default_value=.9; L(h.outputs[0],bu.inputs['Height']); vj=[n for n in nt.nodes if n.type=='BUMP' and n!=bu][0]; L(vj.outputs[0],bu.inputs['Normal']); L(bu.outputs[0],b.inputs['Normal'])
    mx_=nodo(nt,'ShaderNodeMix'); mx_.inputs[2].default_value=.80; mx_.inputs[3].default_value=.55; L(r.outputs[0],mx_.inputs[0]); L(mx_.outputs[0],b.inputs['Roughness']); return m
ro=malla('ropa',d['ropa'],d['RF'],short(),sub=2); us_=np.unique(d['RF']); a_=ro.data.attributes.new('pret','FLOAT','POINT'); a_.data.foreach_set('value',dp[us_].astype('f4')); q=ro.modifiers.new('g','SOLIDIFY'); q.thickness=.0034; q.offset=1
if not A.sinpelo and not A.gris:
    p=np.load(FO+f'k{A.k}p.npz')
    def pelo(n,P,R,mel,rojo,ru):
        N,K,_=P.shape; h=bpy.data.hair_curves.new(n); h.add_curves([K]*N); h.points.foreach_set('position',G(P).reshape(-1)); 
        a=h.attributes.get('radius') or h.attributes.new('radius','FLOAT','POINT'); a.data.foreach_set('value',R.astype('f4').ravel())
        m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nodo(nt,'ShaderNodeOutputMaterial'); b=nodo(nt,'ShaderNodeBsdfHairPrincipled'); b.parametrization='MELANIN'; b.inputs['Melanin'].default_value=mel; b.inputs['Melanin Redness'].default_value=rojo; b.inputs['Roughness'].default_value=ru; b.inputs['Radial Roughness'].default_value=.45; b.inputs['Random Roughness'].default_value=.2; b.inputs['Random Color'].default_value=.25
        nt.links.new(b.outputs[0],o.inputs[0]); h.materials.append(m); ob=bpy.data.objects.new(n,h); s.collection.objects.link(ob)
    pelo('pelo',p['pelo_p'],p['pelo_r'],.93,.35,.32); pelo('vello',p['vello_p'],p['vello_r'],.80,.5,.35); pelo('pelusa',p['pelusa_p'],p['pelusa_r'],.25,.5,.4)
def cil(r,x0,x1,m):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=x1-x0,location=((x0+x1)/2,0,0),rotation=(0,math.pi/2,0),vertices=128); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def concreto(n,c,r,rel=1.):
    m=simple(n,c,r); nt=m.node_tree; b=nt.nodes['Principled BSDF']; co_=nodo(nt,'ShaderNodeTexCoord'); L=nt.links.new
    a=nodo(nt,'ShaderNodeTexNoise'); a.inputs['Scale'].default_value=1.3; a.inputs['Detail'].default_value=9; a.inputs['Roughness'].default_value=.62; L(co_.outputs['Object'],a.inputs['Vector']); r1=nodo(nt,'ShaderNodeMapRange'); r1.inputs[1].default_value=.3; r1.inputs[2].default_value=.7; r1.inputs[3].default_value=1-.16*rel; r1.inputs[4].default_value=1+.05*rel; L(a.outputs[0],r1.inputs[0])
    mu=nodo(nt,'ShaderNodeVectorMath'); mu.operation='SCALE'; mu.inputs[0].default_value=c; L(r1.outputs[0],mu.inputs['Scale']); L(mu.outputs[0],b.inputs['Base Color'])
    n2=nodo(nt,'ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=38; n2.inputs['Detail'].default_value=8; L(co_.outputs['Object'],n2.inputs['Vector']); bu=nodo(nt,'ShaderNodeBump'); bu.inputs['Distance'].default_value=.004*rel; bu.inputs['Strength'].default_value=.35; L(n2.outputs[0],bu.inputs['Height']); L(bu.outputs[0],b.inputs['Normal']); return m
SA=A.letras!='ELITE'; FONDO=(.0014,.0014,.0016) if SA else (.0112,.0172,.0240); ZB=.15; YB0=-.17; FON=.42
def letras(pal):
    J_=json.load(open(FO+'letras2.json'))[pal]; dy=YB0-J_['yb']; m=concreto('letra',(.82,.82,.82) if SA else (.78,.80,.82),.62 if SA else .38,1. if SA else .35)
    for l in J_['letras']:
        cu_=bpy.data.curves.new(l['l'],'CURVE'); cu_.dimensions='2D'; cu_.fill_mode='BOTH'; cu_.extrude=FON/2; cu_.bevel_depth=.008; cu_.bevel_resolution=2; cu_.offset=-.008
        for p_ in l['p']:
            sp=cu_.splines.new('POLY'); sp.points.add(len(p_)-1); 
            for q_,(x_,y_) in zip(sp.points,p_): q_.co=(x_,y_,0,1)
            sp.use_cyclic_u=True
        o=bpy.data.objects.new(l['l'],cu_); s.collection.objects.link(o); o.rotation_euler=(math.pi/2,0,0); o.location=(l['x'],ZB+FON/2,dy); cu_.materials.append(m)
        if l['l']=='T': TW=l['w']
    # la barra y sus dos soportes
    rojo=simple('rojo',(.42,.012,.014),.34,0,.35); LB_=TW/2-.10 if TW<2 else .95
    cil(.021,-LB_,LB_,rojo)
    for x_ in (-LB_+.06,LB_-.06):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x_,ZB/2+.004,-.0)); q_=bpy.context.object; q_.scale=(.012,ZB-.008,.05); q_.data.materials.append(rojo)
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x_,ZB-.005,0)); q_=bpy.context.object; q_.scale=(.052,.010,.105); q_.data.materials.append(rojo)
        for h_ in (-.036,.036): bpy.ops.mesh.primitive_cylinder_add(radius=.009,depth=.010,vertices=6,location=(x_+(.016 if x_>0 else -.016),ZB-.013,h_),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(simple('tor',(.1,.1,.1),.3,1.))
    # piso
    pm=simple('piso',(.010,.010,.011) if SA else (.010,.015,.021),.30 if SA else .22); nt=pm.node_tree; n_=nodo(nt,'ShaderNodeTexNoise'); n_.inputs['Scale'].default_value=1.1; n_.inputs['Detail'].default_value=9; c_=nodo(nt,'ShaderNodeTexCoord'); nt.links.new(c_.outputs['Object'],n_.inputs['Vector']); r_=nodo(nt,'ShaderNodeMapRange'); r_.inputs[1].default_value=.35; r_.inputs[2].default_value=.65; r_.inputs[3].default_value=.30; r_.inputs[4].default_value=.38; nt.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.28; nt.links.new(n_.outputs[0],r_.inputs[0]); nt.links.new(r_.outputs[0],nt.nodes['Principled BSDF'].inputs['Roughness'])
    L_=nt.links.new; sp_=nodo(nt,'ShaderNodeSeparateXYZ'); ge=nodo(nt,'ShaderNodeNewGeometry'); L_(ge.outputs['Position'],sp_.inputs[0]); rf=nodo(nt,'ShaderNodeMapRange'); rf.interpolation_type='SMOOTHSTEP'; rf.inputs[1].default_value=.4; rf.inputs[2].default_value=9.; L_(sp_.outputs[1],rf.inputs[0]); em=nodo(nt,'ShaderNodeEmission'); em.inputs[0].default_value=(*FONDO,1); mxs=nodo(nt,'ShaderNodeMixShader'); L_(rf.outputs[0],mxs.inputs[0]); L_(nt.nodes['Principled BSDF'].outputs[0],mxs.inputs[1]); L_(em.outputs[0],mxs.inputs[2]); L_(mxs.outputs[0],[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0].inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=120,location=(0,0,dy)); bpy.context.object.data.materials.append(pm)
    return J_,dy
if A.letras: JL,DY=letras(A.letras)
if not A.letras: cil(.045,-3,3,simple('barra',(.02,.02,.022),.32,.9))
def luz(p,m,e,t,c=(1,1,1),t2=None):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=t; l.color=c
    if t2: l.shape='RECTANGLE'; l.size_y=t2
    o=bpy.data.objects.new('l',l); o.location=p; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(Vector(m)-Vector(p)).to_track_quat('-Z','Y'); s.collection.objects.link(o); return o
LU={'santuario':[((-2.5,-1.15,1.25),(0,-.1,-.35),120,.45,(1,.95,.9),1.2),((2.3,1.5,.5),(0,0,-.3),120,.35,(1,.93,.88),1.5),((.3,1.4,2.2),(0,-.1,-.2),60,.6,(1,1,1),.6),((1.8,-3.5,.2),(0,0,-.4),7,2.,(1,.9,.85),2.)],
    'letras':[((-3.4,-2.6,2.1),(0,-.1,-.45),330,.45,(1,.95,.9),.9),((2.6,.10,-.9),(0,-.1,-.6),60,.4,(1,.93,.88),1.4),((-9,-7,6.5),(-.5,0,-.9),2600,1.0,(1,.96,.92),1.0)],
    'elite':[((-3.2,-2.8,1.9),(0,-.1,-.45),260,.9,(.93,.97,1),1.2),((2.6,.10,-.9),(0,-.1,-.6),60,.5,(.80,.90,1),1.4),((-5,-9,8.),(0,0,-.9),1700,3.0,(.90,.95,1),3.0)],
    'prueba':[((-3,-3,2.),(0,0,-.4),180,.8,(1,1,1),.8),((3,1.,1.),(0,0,-.4),90,1,(1,1,1),1),((0,-5,0),(0,0,-.4),40,3,(1,1,1),3)]}[A.luz]
if A.letras:
    cper=bpy.data.collections.new('persona'); s.collection.children.link(cper); cmun=bpy.data.collections.new('mundo'); s.collection.children.link(cmun); cbar=bpy.data.collections.new('barra'); s.collection.children.link(cbar)
    for o in list(s.objects):
        if o.type in('MESH','CURVES','CURVE'):
            es=o.name.split('.')[0] in('cuerpo','ropa','pretina','pelo','vello','pelusa'); (cper if es else cmun).objects.link(o)
            if o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith(('rojo','tor')): cbar.objects.link(o)
    def pl(p_,m_,*a,quien='p',tapa=True):
        l=luz((p_[0]*A.lado,p_[1],p_[2]),(m_[0]*A.lado,m_[1],m_[2]),*a); l.light_linking.receiver_collection={'p':cper,'m':cmun,'b':cbar}[quien]
        if quien=='p': l.light_linking.blocker_collection=cper
        return l
    fr=(1,.955,.91) if SA else (.93,.97,1.); ri=(1,.93,.87) if SA else (.78,.88,1.)
    e=A.per
    pl((-2.5,-1.05,1.30),(0,-.12,-.38),118*A.p1*e,.40,fr,1.1); pl((2.35,.75,.25),(0,-.12,-.45),120*e,.40,ri,1.7); pl((-.5,1.5,2.0),(0,-.1,-.2),62*A.p3*e,.55,(1,1,1),.55); pl((1.6,-3.8,.1),(0,0,-.6),7*e,2.2,ri,2.2); pl((-1.6,.9,-1.2),(0,-.05,-1.1),26*e,.4,ri,1.4)
    pl((-2.5,-1.05,1.6),(0,0,0),20*e*(1-.6*A.mundo),.5,(1,1,1),.5,quien='b')
    pl((-.42,-1.35,1.45),(0,-.12,.10),9*A.ph*e,.35,(1,1,1),.35)
    if A.raspa: pl((-2.3 if A.lado>0 else 2.6,-.55,1.5) if False else (A.lado*-1.75,-.62,1.05),(A.lado*.45,.15,-.05),60*A.raspa,.10,(1,1,1),.10,quien='m')
    # las letras se bañan desde arriba, rasantes; más fuerte en la T
    if SA:
        for x_,e_ in ((-4.6,170),(-2.0,300),(.6,430),(3.4,330),(6.2,230),(9.0,140)): pl((-x_*(-A.lado),-1.9,2.35),(-x_*(-A.lado),.15,-1.3),e_*A.mundo,.30,(1,.985,.97),.30,quien='m')
        pl((-5,-12,1.5),(0,.2,-1),900*A.mundo,3,(1,1,1),3,quien='m')
    else:
        for x_,e_ in ((-5.6,170),(-2.8,270),(0.,360),(2.4,240)): pl((x_*A.lado*-1,-2.9,2.9),(x_*A.lado*-1,.15,-1.1),e_*A.mundo,1.1,(.95,.98,1),1.1,quien='m')
        pl((-6,-12,2.),(0,.2,-1),1500*A.mundo,4,(.82,.91,1),4,quien='m')
else:
    for a in LU: luz(*a)

w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*FONDO,1)
CA={'cerca':((.62,-1.75,-.42),(.02,-.08,-.30),50),'espalda':((.0,-2.6,-.45),(0,0,-.38),50),'cabeza':((.55,-1.2,-.05),(.05,-.12,-.03),70),'mano':((-.55,-.95,.12),(-.30,0,-.02),70),'cuerpo':((0,-6,-.7),(0,0,-.8),60),'todo':((0,-20.5,-.55),(0,0,-.72),50),'medio':((.9,-5.2,-.75),(.1,0,-.70),50),'inicio':((.80,-2.05,-.30),(.10,-.02,-.17),42),'lado':((2.2,-1.2,-.4),(0,-.1,-.35),50)}[A.cam]
if A.cam=='todo': xm=(JL['x0']+JL['x1'])/2; CA=((xm,CA[0][1],CA[0][2]),(xm,0,CA[1][2]),CA[2])
if A.camara: xm=(JL['x0']+JL['x1'])/2 if A.letras else 0; CA=eval(A.camara)
cam=bpy.data.cameras.new('c'); cam.lens=CA[2]; co=bpy.data.objects.new('c',cam); s.collection.objects.link(co); co.location=CA[0]; co.rotation_mode='QUATERNION'; co.rotation_quaternion=(Vector(CA[1])-Vector(CA[0])).to_track_quat('-Z','Y'); s.camera=co
if A.foco: cam.dof.use_dof=True; cam.dof.focus_distance=A.foco; cam.dof.aperture_fstop=A.f
s.render.engine='CYCLES'; s.cycles.samples=A.m; s.cycles.use_denoising=True; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=A.umbral; s.render.resolution_x=A.w; s.render.resolution_y=A.h; s.render.filepath=A.sal; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=A.exp
exec(A.ex)
if A.crop: q=[float(x) for x in A.crop.split(',')]; r_=s.render; r_.use_border=r_.use_crop_to_border=True; r_.border_min_x,r_.border_max_x,r_.border_min_y,r_.border_max_y=q[0],q[2],1-q[3],1-q[1]
s.cycles.max_bounces=8; s.cycles.transparent_max_bounces=16
vl=s.view_layers[0]; vl.cycles.denoising_store_passes=False
s.cycles.denoiser='OPENIMAGEDENOISE'; s.cycles.denoising_prefilter='ACCURATE'; s.cycles.denoising_input_passes='RGB_ALBEDO_NORMAL'
bpy.ops.render.render(write_still=True)
