"""Cuadros de la portada animada, en un solo proceso por tanda.
python anima.py <h|v> <cerca|viaje|elite|suelto|fondo> <lista de cuadros: a,b,c o a-b[:paso]> [--w --m --umbral --sal]"""
import sys,argparse,json,time,os
ar=argparse.ArgumentParser(); ar.add_argument('o'); ar.add_argument('modo'); ar.add_argument('cua'); ar.add_argument('--w',type=int,default=0); ar.add_argument('--m',type=int,default=16); ar.add_argument('--umbral',type=float,default=.02); ar.add_argument('--sal',default=''); ar.add_argument('--ex',default=''); ar.add_argument('--hilos',type=int,default=0); ar.add_argument('--sss',default='RANDOM_WALK_SKIN'); ar.add_argument('--exr',type=int,default=1); ar.add_argument('--solocam',action='store_true'); ar.add_argument('--ruido',action='store_true')
AR=ar.parse_args(); HO=AR.o=='h'; FO='/home/claude/persona/foto/'; NI,NV,NE=36,60,36
sys.path.insert(0,FO)
src=open(FO+'foto_final.py').read()
src=src.replace("d=np.load(FO+f'k{A.k}.npz')","d={**dict(np.load(FO+'an/fijo.npz')),**dict(np.load(FO+f'an/p{A.k}.npz'))}").replace("dp=np.load(FO+f'k{A.k}.npz.pret.npz')['d']","dp=d['dist']").replace("p=np.load(FO+f'k{A.k}p.npz')","p=np.load(FO+f'an/h{A.k}.npz')")
i=src.index("if A.letras: JL,DY=letras(A.letras)"); src=src[:i]
j=src.index("def letras(pal):"); src=src[:j]
sys.argv=['x','35','x.png','--letras','SANTUARIO','--cam','cerca' if AR.modo in('cerca','viaje') else 'todo']
exec(compile(src,'foto_final','exec'))
from mathutils import Matrix
J2=json.load(open(FO+'letras2.json')); lerp=lambda a,b,t:a+(b-a)*t
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(min(max((x-a)/(b-a),0.),1.)); s5=lambda x:x*x*x*(x*(x*6-15)+10)
FS,FE=(.0014,.0014,.0016),(.0112,.0172,.0240); GAP=.30
FILAS={'SANTUARIO':(3,3,3),'ELITE':(3,2)}
def acomodo(pal):
    """lugar de cada letra: centro x, base z. La barra siempre queda en el origen"""
    J_=J2[pal]; dy=YB0-J_['yb']; L=J_['letras']; out=[]; it=next(i for i,l in enumerate(L) if l['l']=='T')
    if HO: return [dict(l=l,x=l['x'],z=dy,fila=0) for l in L],dy,(J_['x0'],J_['x1'],dy+J_['alto'])
    n=0; xL=L[it]['x']; ft=it//3
    for f,k in enumerate(FILAS[pal]):
        for l in L[n:n+k]: out.append(dict(l=l,x=xL+l['x']-L[n]['x'],z=dy+(ft-f)*(J_['alto']+GAP),fila=f-ft))
        n+=k
    piso=min(q['z'] for q in out); return out,piso,(xL,max(q['x']+q['l']['w'] for q in out),max(q['z'] for q in out)+J_['alto'])
def curva(l,m,extr=FON):
    cu_=bpy.data.curves.new(l['l'],'CURVE'); cu_.dimensions='2D'; cu_.fill_mode='BOTH'; cu_.extrude=extr/2; cu_.bevel_depth=.008; cu_.bevel_resolution=2; cu_.offset=-.008
    for p_ in l['p']:
        sp=cu_.splines.new('POLY'); sp.points.add(len(p_)-1)
        for q_,(x_,y_) in zip(sp.points,p_): q_.co=(x_-l['w']/2,y_,0,1)
        sp.use_cyclic_u=True
    cu_.materials.append(m); o=bpy.data.objects.new('L_'+l['l'],cu_); s.collection.objects.link(o); return o
AS,PS,CS=acomodo('SANTUARIO'); AE,PE,CE=acomodo('ELITE')
SA=True; mS=concreto('letraS',(.82,)*3,.62,1.); mE=concreto('letraE',(.78,.80,.82),.38,.35); mT=concreto('letraT',(.82,)*3,.62,1.)
for q in AS+AE:
    if q['l']['l']!='T': q['o']=curva(q['l'],mS if q in AS else mE)
rojo=simple('rojo',(.42,.012,.014),.34,0,.35); tor=simple('tor',(.1,.1,.1),.3,1.); BAR=[]; SOP=[]
TS=next(q['l'] for q in AS if q['l']['l']=='T'); TE=next(q['l'] for q in AE if q['l']['l']=='T'); GS=J2['SANTUARIO']['alto']-J2['SANTUARIO']['yb']; GE=J2['ELITE']['alto']-J2['ELITE']['yb']
bpy.ops.mesh.primitive_cube_add(size=1); viga=bpy.context.object; viga.name='viga'; viga.data.materials.append(mT); bv=viga.modifiers.new('b','BEVEL'); bv.width=.008; bv.segments=2
cb=cil(.021,-.5,.5,rojo); cb.name='tubo'
for sg in (-1,1):
    G_=[]
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,ZB/2+.004,0)); q_=bpy.context.object; q_.scale=(.012,ZB-.008,.05); q_.data.materials.append(rojo); G_.append((q_,0))
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,ZB-.005,0)); q_=bpy.context.object; q_.scale=(.052,.010,.105); q_.data.materials.append(rojo); G_.append((q_,0))
    for h_ in (-.036,.036): bpy.ops.mesh.primitive_cylinder_add(radius=.009,depth=.010,vertices=6,location=(0,ZB-.013,h_),rotation=(math.pi/2,0,0)); q_=bpy.context.object; q_.data.materials.append(tor); G_.append((q_,.016*sg))
    SOP.append((sg,G_))
def viga_pon(e):
    w_=lerp(TS['w'],TE['w'],e); g_=lerp(GS,GE,e); viga.dimensions; viga.scale=(w_,FON,g_); viga.location=(0,ZB+FON/2,YB0+g_/2); lb=lerp(TS['w']/2-.10,.95,e); cb.scale=(1,1,2*lb)
    for sg,G_ in SOP:
        for q_,dx in G_: q_.location.x=sg*(lb-.06)+dx
    b=mT.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=lerp(.62,.38,e)
# piso
def piso():
    pm=simple('piso',(.010,.010,.011),.30); nt=pm.node_tree; b=nt.nodes['Principled BSDF']; n_=nodo(nt,'ShaderNodeTexNoise'); n_.inputs['Scale'].default_value=1.1; n_.inputs['Detail'].default_value=9; c_=nodo(nt,'ShaderNodeNewGeometry'); nt.links.new(c_.outputs['Position'],n_.inputs['Vector']); r_=nodo(nt,'ShaderNodeMapRange'); r_.inputs[1].default_value=.35; r_.inputs[2].default_value=.65; r_.inputs[3].default_value=.30; r_.inputs[4].default_value=.38; b.inputs['Specular IOR Level'].default_value=.28; nt.links.new(n_.outputs[0],r_.inputs[0]); nt.links.new(r_.outputs[0],b.inputs['Roughness'])
    L_=nt.links.new; sp_=nodo(nt,'ShaderNodeSeparateXYZ'); L_(c_.outputs['Position'],sp_.inputs[0]); rf=nodo(nt,'ShaderNodeMapRange'); rf.interpolation_type='SMOOTHSTEP'; rf.inputs[1].default_value=.4; rf.inputs[2].default_value=9.; L_(sp_.outputs[1],rf.inputs[0]); em=nodo(nt,'ShaderNodeEmission'); mxs=nodo(nt,'ShaderNodeMixShader'); L_(rf.outputs[0],mxs.inputs[0]); L_(b.outputs[0],mxs.inputs[1]); L_(em.outputs[0],mxs.inputs[2]); L_(mxs.outputs[0],[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0].inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=160); o=bpy.context.object; o.name='piso'; o.data.materials.append(pm); return o,em,b
PI,emi,bp=piso(); w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']
# colecciones de luz
cper=bpy.data.collections.new('persona'); cmun=bpy.data.collections.new('mundo'); cbar=bpy.data.collections.new('barra')
for q in (cper,cmun,cbar): s.collection.children.link(q)
PER=[]
for o in list(s.objects):
    es=o.name.split('.')[0] in('cuerpo','ropa','pelo','vello','pelusa'); (cper if es else cmun).objects.link(o)
    if es: PER.append(o)
    elif o.data.materials and o.data.materials[0].name.startswith(('rojo','tor')): cbar.objects.link(o)
LUZ=[]
def luz(p,m,e,t,c,t2,quien,f):
    """f(q,e): cuánto de la energía queda en ese momento"""
    l=bpy.data.lights.new('l','AREA'); l.size=t; l.color=c
    if t2: l.shape='RECTANGLE'; l.size_y=t2
    o=bpy.data.objects.new('l',l); o.location=p; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(Vector(m)-Vector(p)).to_track_quat('-Z','Y'); s.collection.objects.link(o); o.light_linking.receiver_collection={'p':cper,'m':cmun,'b':cbar}[quien]
    if quien=='p': o.light_linking.blocker_collection=cper
    LUZ.append((o,l,e,f))
fr,ri=(1,.955,.91),(1,.93,.87)
per=lambda s_,e: lerp(1.35,1.6,sm(s_,.3,.9))
for p_,m_,e_,t_,c_,t2,k in (((2.5,-1.05,1.30),(0,-.12,-.38),118,.40,fr,1.1,1),((-2.35,.75,.25),(0,-.12,-.45),120,.40,ri,1.7,1),((.5,1.5,2.0),(0,-.1,-.2),62*.14,.55,(1,1,1),.55,1),((-1.6,-3.8,.1),(0,0,-.6),7,2.2,ri,2.2,1),((1.6,.9,-1.2),(0,-.05,-1.1),26,.4,ri,1.4,1),((.42,-1.35,1.45),(0,-.12,.10),9,.35,(1,1,1),.35,1)): luz(p_,m_,e_,t_,c_,t2,'p',per)
luz((2.5,-1.05,1.6),(0,0,0),20,.5,(1,1,1),.5,'b',lambda s_,e: per(s_,e)*(1-.6*lerp(.02,.40,sm(s_,.35,.95))))
RAS=.80 if HO else .95
luz((-(-1.75) if False else 1.75*-1*-1*-1,-.62,1.05),(-.45*-1*-1,.15,-.05),60*RAS,.10,(1,1,1),.10,'m',lambda s_,e: 1-sm(s_,.10,.62)); LRAS=LUZ[-1][0]
# baño de luz de las letras: se prende desde la T hacia afuera; de Santuario a Elite pasa una ola
def ola(x,x0,x1): return min(max((x-x0)/(x1-x0),0),1)
def bano(x,z,e_,pal,orden):
    a=.36+.40*orden; off=.08+.42*orden; on=.40+.42*orden
    if pal=='S': f=lambda s_,e: lerp(.02 if False else .0,.40,sm(s_,a,a+.20))*(1-sm(e,off,off+.22)); luz((x,-1.9,2.35+z),(x,.15,-1.3+z),e_,.30,(1,.985,.97),.30,'m',f)
    else: f=lambda s_,e: .50*sm(e,on,on+.24); luz((x,-2.9,2.9+z),(x,.15,-1.1+z),e_,1.1,(.95,.98,1),1.1,'m',f)
if HO:
    for x_,e_ in ((-4.6,170),(-2.0,300),(.6,430),(3.4,330),(6.2,230),(9.0,140)): bano(x_,0,e_,'S',min(abs(x_-.3)/8.7,1))
    for x_,e_ in ((-5.6,170),(-2.8,270),(0.,360),(2.4,240)): bano(x_,0,e_,'E',ola(x_,-6,3))
    luz((5,-12,1.5),(0,.2,-1),900,3,(1,1,1),3,'m',lambda s_,e: .40*sm(s_,.45,1.)*(1-sm(e,.15,.6))); luz((6,-12,2.),(0,.2,-1),1500,4,(.82,.91,1),4,'m',lambda s_,e: .50*sm(e,.35,.95))
else:
    hS=J2['SANTUARIO']['alto']+GAP; hE=J2['ELITE']['alto']+GAP
    for f_ in (-1,0,1):
        for x_,e_ in ((.1,300),(2.0,330),(3.6,210)): bano(x_,-f_*hS,e_*(1.15 if f_==0 else .95),'S',min((abs(x_)/3.6)*.45+(.45 if f_ else 0),1))
    for f_ in (-1,0):
        for x_,e_ in ((.0,330),(2.4,310),(4.2,200)): bano(x_,-f_*hE,e_,'E',ola(x_-f_*0+(f_+1)*2.,-1,7))
    luz((5,-12,1.5),(1.5,.2,-1),1100,3,(1,1,1),3,'m',lambda s_,e: .40*sm(s_,.45,1.)*(1-sm(e,.15,.6))); luz((7,-12,2.),(1.5,.2,-1),1600,4,(.82,.91,1),4,'m',lambda s_,e: .50*sm(e,.35,.95))
# cámara
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); s.collection.objects.link(co); co.rotation_mode='QUATERNION'; s.camera=co; cam.sensor_fit='HORIZONTAL' if HO else 'VERTICAL'; cam.sensor_height=36 if not HO else 24; cam.dof.use_dof=True
n3=lambda v:v/np.linalg.norm(v)
def cam_far(C,pal):
    x0,x1,zt=C; xm=(x0+x1)/2
    if HO: return ((xm,-20.5,-.35),(xm,0,-.86),51.) if pal=='S' else ((xm,-18.5,-.35),(xm,0,-.86),51.)
    zb=PS if pal=='S' else PE; zc=(zt+zb)/2; an=(x1-x0)/(.76 if pal=='S' else .80); al=an*16/9; D=24.; return ((xm,-D,zc+.9),(xm,0,zc-.12),36*D/al)
C0=((-.62,-1.55,-.62),(-.27,0,-.185),40.,1.6,3.5) if HO else ((-.55,-2.25,-.98),(-.02,0,-.42),38.,2.35,4.)
CSf=cam_far(CS,'S'); CEf=cam_far(CE,'E')
# en vertical el lente se mide contra el alto: 36 mm de sensor por lado largo
def camara(s_,e):
    if s_>=1:
        a,b=CSf,CEf; t=s5(min(max(e,0),1)); p=[lerp(x,y,t) for x,y in zip(a[0],b[0])]; m=[lerp(x,y,t) for x,y in zip(a[1],b[1])]; le=lerp(a[2],b[2],t); fo,fs=20.,22.
    else:
        p0,m0,l0,f0,st=C0; p1,m1,l1=CSf; t=s5(s_)*.55+s_*.45 if 0<s_<1 else s_; p0,m0,p1,m1=map(np.array,(p0,m0,p1,m1)); d0=np.linalg.norm(p0-m0); d1=np.linalg.norm(p1-m1)
        le=l0*(l1/l0)**t; k0,k1=d0/l0,d1/l1; K=k0*(k1/k0)**t; d_=K*le      # el tamaño aparente cambia parejo
        tm=sm(t,0,1)*.6+t*.4; r0=m0/k0; r1=m1/k1; m=(r0*(1-t)+r1*t)*K; di=n3((p0-m0)/d0*(1-tm)+(p1-m1)/d1*tm); p=m+di*d_; fo=f0*(18./f0)**t; fs=st*(22./st)**t
    co.location=p; co.rotation_quaternion=(Vector(m)-Vector(p)).to_track_quat('-Z','Y'); cam.lens=le; cam.dof.focus_distance=float(fo); cam.dof.aperture_fstop=float(fs)
def giro(o,q,g):
    o.rotation_euler=(math.pi/2,0,math.radians(g)); o.location=(q['x']+q['l']['w']/2,ZB+FON/2,q['z'])
QUI={'S':[], 'E':[]}
if not HO:   # de cerca, los renglones de arriba y abajo quedan a oscuras hasta que se prende su luz
    ccer=bpy.data.collections.new('cerca'); s.collection.children.link(ccer); lej={q['o'] for q in AS+AE if 'o' in q and q['fila']!=0}
    for o in cmun.objects:
        if o not in lej: ccer.objects.link(o)
    LRAS.light_linking.receiver_collection=ccer
    mF=mS.copy(); mF.name='letraF'; nt_=mF.node_tree; ou=[n for n in nt_.nodes if n.type=='OUTPUT_MATERIAL'][0]; NEG=nt_.nodes.new('ShaderNodeMixShader'); df=nt_.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs[0].default_value=(0,0,0,1); de=ou.inputs[0].links[0].from_socket; nt_.links.new(df.outputs[0],NEG.inputs[1]); nt_.links.new(de,NEG.inputs[2]); nt_.links.new(NEG.outputs[0],ou.inputs[0])
    for q in AS:
        if 'o' in q and q['fila']!=0: q['o'].data.materials[0]=mF
def estado(s_,e=0.):
    if not HO: NEG.inputs[0].default_value=sm(s_,.22,.55)
    camara(s_,e); viga_pon(s5(sm(e,.25,.75)))
    for o,l,en,f in LUZ: l.energy=en*max(f(s_,e),0); o.hide_render=l.energy<1e-4
    xs=[q['x'] for q in AS]; ang=lambda t:88*(1-s5(min(max(t,0),1)))
    for q in AS:
        if 'o' not in q: continue
        xc=q['x']+q['l']['w']/2; n_=q['l']['l']; veci=(q['fila']==0 and abs(xc)<2.0)
        od=min(abs(xc)/9.5,1) if HO else min(abs(xc)/3.6*.45+(.45 if q['fila'] else 0),1); a=.32+.38*od; t=1 if veci else (s_-a)/.26
        off=.04+.42*(ola(xc,-5,10) if HO else ola(xc+q['fila']*2.+2,0,8)); t2=(e-off)/.24; g=ang(t)*(1 if xc>0 or not HO else -1)+(88-ang(t2)); q['o'].hide_render=t2>=1; giro(q['o'],q,g)
    for q in AE:
        if 'o' not in q: continue
        xc=q['x']+q['l']['w']/2; on=.30+.42*(ola(xc,-8,4) if HO else ola(xc+(q['fila']+1)*2.,0,7)); t=(e-on)/.27; q['o'].hide_render=t<=0; giro(q['o'],q,-ang(t))
    c=sm(e,.2,.8); F_=[lerp(a,b,c) for a,b in zip(FS,FE)]; bg.inputs[0].default_value=(*F_,1); emi.inputs[0].default_value=(*F_,1); bp.inputs['Base Color'].default_value=(.010,lerp(.010,.015,c),lerp(.011,.021,c),1); PI.location.z=lerp(PS,PE,c)
# piel ya horneada: tres imágenes en lugar de todo el árbol de nodos
def piel_rapida():
    nt=bpy.data.materials['piel'].node_tree; b=nt.nodes['Principled BSDF']; L=nt.links.new; bu=next(n for n in nt.nodes if n.type=='BUMP'); uv=next(n for n in nt.nodes if n.type=='UVMAP')
    def im(n,col):
        a=np.load(FO+f'an/b_{n}.npy'); h,w_=a.shape[:2]; i_=bpy.data.images.new('q_'+n,w_,h,float_buffer=True,is_data=True); q=np.ones((h,w_,4),'f4'); q[...,:3]=a if a.ndim==3 else a[...,None]; i_.pixels.foreach_set(q[::-1].ravel()); i_.update(); x=nt.nodes.new('ShaderNodeTexImage'); x.image=i_; L(uv.outputs[0],x.inputs[0]); return x.outputs[0]
    L(im('color',1),b.inputs['Base Color']); L(im('brillo',0),b.inputs['Roughness']); L(im('relieve',0),bu.inputs['Height'])
piel_rapida()
bpy.data.materials['piel'].node_tree.nodes['Principled BSDF'].subsurface_method=AR.sss
# persona: cambiar de postura sin rehacer la escena
F_=d['F']; usC=np.unique(F_); usR=np.unique(d['RF'])
def persona(i):
    a=np.load(FO+f'an/p{i}.npz'); cu.data.vertices.foreach_set('co',G(a['V'][usC]).ravel()); cu.data.update(); ro.data.vertices.foreach_set('co',G(a['ropa'][usR]).ravel()); ro.data.update(); h=np.load(FO+f'an/h{i}.npz')
    for n in ('pelo','vello','pelusa'): x=bpy.data.objects[n].data; x.points.foreach_set('position',G(h[n+'_p']).reshape(-1)); x.update_tag()
W_=AR.w or (1600 if HO else 810); H_=round(W_*9/16) if HO else round(W_*16/9)
r=s.render; r.engine='CYCLES'; r.resolution_x=W_; r.resolution_y=H_; r.use_persistent_data=True; cy=s.cycles; cy.samples=AR.m; cy.use_adaptive_sampling=True; cy.adaptive_threshold=AR.umbral; cy.use_denoising=not AR.ruido; cy.denoiser='OPENIMAGEDENOISE'; cy.denoising_prefilter='FAST'; cy.denoising_input_passes='RGB_ALBEDO_NORMAL'; cy.max_bounces=6; cy.transparent_max_bounces=12; cy.seed=11
if AR.hilos: r.threads_mode='FIXED'; r.threads=AR.hilos
s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
# qué postura toca en cada cuadro del viaje: baja y vuelve a subir mientras se aleja
def fase(j): x=j/(NV-1); return round((NI-1)*(1-(1-abs(2*x-1))))
def lista(t):
    o=[]
    for p in t.split(','):
        if '-' in p: a,b=p.split('-'); b,*k=b.split(':'); o+=list(range(int(a),int(b)+1,int(k[0]) if k else 1))
        else: o.append(int(p))
    return o
DIR=AR.sal or FO+f'an/{AR.o}-{AR.modo}/'; os.makedirs(DIR,exist_ok=True)
if AR.modo in('elite','fondo'):
    for o in PER: o.hide_render=True
def recorte():
    from bpy_extras.object_utils import world_to_camera_view as wv
    bpy.context.view_layer.update(); a=wv(s,co,Vector((-1.25,0,-3.3 if HO else -2.75))); b=wv(s,co,Vector((1.25,0,.55))); x0,y0,x1,y1=[max(min(v,1),0) for v in (a.x,a.y,b.x,b.y)]; q=lambda v,n:round(v*n)
    x0,x1=q(x0,W_),q(x1,W_); y0,y1=q(y0,H_),q(y1,H_); r.use_border=r.use_crop_to_border=True; r.border_min_x=x0/W_; r.border_max_x=x1/W_; r.border_min_y=y0/H_; r.border_max_y=y1/H_; json.dump(dict(x=x0,y=H_-y1,w=x1-x0,h=y1-y0,W=W_,H=H_),open(DIR+'caja.json','w'))
if AR.modo=='lejos': estado(1.,0.); recorte()
if AR.modo=='suelto':
    estado(1.,0.); recorte(); r.film_transparent=True; r.image_settings.color_mode='RGBA'
    for o in s.objects:
        if o in PER or o.type=='LIGHT': continue
        if o is viga or o is PI or o.name.startswith('L_'): o.hide_render=True
        else: o.is_holdout=True
    estado(1.,0.); 
    for q in AS+AE:
        if 'o' in q: q['o'].hide_render=True
    PI.hide_render=viga.hide_render=True
for m_ in cu.modifiers: m_.render_levels=0; m_.levels=0
if AR.exr:
    vl=s.view_layers[0]; vl.use_pass_position=True; vl.cycles.denoising_store_passes=True; ims=r.image_settings
    try: ims.media_type='MULTI_LAYER_IMAGE'
    except Exception: pass
    ims.file_format='OPEN_EXR_MULTILAYER'; ims.color_depth='32'; ims.exr_codec='ZIPS'
EXT='.exr' if AR.exr else '.png'
exec(AR.ex)
if __name__=='__main__':
    for j in lista(AR.cua):
        sal=DIR+f'{j:03d}'+EXT
        if os.path.exists(sal) and not AR.solocam: continue
        t0=time.time()
        if AR.modo=='cerca': persona(j); estado(0.)
        elif AR.modo=='viaje': persona(fase(j)); estado(j/(NV-1))
        elif AR.modo=='elite': estado(1.,j/(NE-1))
        elif AR.modo=='fondo': estado(*[(0.,0.),(1.,0.),(1.,1.)][j])
        elif AR.modo in('suelto','lejos'): persona(j)
        if AR.exr: bpy.context.view_layer.update(); json.dump(dict(M=[list(x) for x in co.matrix_world],lente=cam.lens,fit=cam.sensor_fit,W=W_,H=H_,i=(j if AR.modo in('cerca','suelto','lejos') else fase(j) if AR.modo=='viaje' else -1)),open(DIR+f'{j:03d}.json','w'))
        if AR.solocam: continue
        cy.seed=11+j*7; cy.use_denoising=not(AR.ruido or AR.exr)
        t1=time.time(); r.filepath=DIR+'tmp_'+AR.cua.replace(',','_').replace(':','_')+EXT; bpy.ops.render.render(write_still=True); os.replace(r.filepath,sal); print(f'LISTO {AR.modo} {j} prep {t1-t0:.1f} s, render {time.time()-t1:.1f} s',flush=True)
