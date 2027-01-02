"""Los cuadros de un ejercicio en un solo proceso. python graba.py <ejercicio> <lista a,b,c o todos> [--px --m]"""
import sys,argparse,time,os,json
ar=argparse.ArgumentParser(); ar.add_argument('k'); ar.add_argument('cua',nargs='?',default='todos'); ar.add_argument('--px',type=int,default=640); ar.add_argument('--m',type=int,default=24); ar.add_argument('--umbral',type=float,default=.03); ar.add_argument('--hilos',type=int,default=0); ar.add_argument('--sal',default=''); ar.add_argument('--ex',default=''); ar.add_argument('--car',default='f2')
AR=ar.parse_args(); FO='/home/claude/persona/foto/'; VI='/home/claude/persona/videos/'; sys.path.insert(0,FO); sys.path.insert(0,VI); DC=VI+f'c/{AR.k}/'
from poses import P as EJ; E=EJ[AR.k]; import glob,numpy as np
CU=sorted(glob.glob(DC+'p*.npz')); NC=len(CU)
src=open(FO+'foto_final.py').read().replace("d=np.load(FO+f'k{A.k}.npz')","d={**dict(np.load(FO+'an/fijo.npz')),**dict(np.load(CU[0]))}").replace("dp=np.load(FO+f'k{A.k}.npz.pret.npz')['d']","dp=d['dist']").replace("p=np.load(FO+f'k{A.k}p.npz')","p=np.load(FO+'an/h0.npz')")
i=src.index("SA=A.letras!='ELITE'"); src=src[:i]; sys.argv=['x','35','x.png','--cam','cerca']; exec(compile(src,'ff','exec'))
an=open(FO+'anima.py').read(); i=an.index("def piel_rapida():"); j=an.index("piel_rapida()\n",i+20); exec(an[i:j]); piel_rapida()
for o in list(s.objects):
    if o.name.startswith(('vello','pelusa')): bpy.data.objects.remove(o)
for m_ in cu.modifiers: m_.render_levels=0; m_.levels=0
for m_ in ro.modifiers:
    if m_.type=='SUBSURF': m_.render_levels=1
p0=np.load(VI+'pelo0.npz')['p']; F_=d['F']; usC=np.unique(F_); usR=np.unique(d['RF']); pel=bpy.data.objects['pelo'].data
def persona(n):
    a=np.load(CU[n]); cu.data.vertices.foreach_set('co',G(a['V'][usC]).ravel()); cu.data.update(); ro.data.vertices.foreach_set('co',G(a['ropa'][usR]).ravel()); ro.data.update(); pel.points.foreach_set('position',G(p0@a['Rcab'].T+a['Pcab']).reshape(-1).astype('f4')); pel.update_tag(); return a
# medidas de toda la serie
Q=[np.load(f) for f in CU]; lo=np.min([q['caja'][0] for q in Q],0); hi=np.max([q['caja'][1] for q in Q],0); AP=E['aparato']
piso_y=dict(barra=-2.46,anillas=lo[1],paralelas=-1.18,paralelitas=-.34).get(AP,lo[1]); piso_y=min(piso_y,lo[1]-.06) if AP in('barra','paralelas') else piso_y
rojo=simple('rojo',(.42,.012,.014),.34,0,.35); negro=simple('negro',(.018,.018,.020),.42); hierro=simple('hierro',(.03,.03,.033),.38,.6); madera=simple('madera',(.34,.17,.075),.42); caucho=simple('caucho',(.012,.012,.013),.72)
gx=lambda v:Vector((-v[0],v[2],v[1]))
def tubo(a,b,r,m,n=28):
    a,b=gx(a),gx(b); bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=(b-a).length,vertices=n,location=(a+b)/2); o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(b-a).to_track_quat('Z','Y'); o.data.materials.append(m)
    for p_ in o.data.polygons: p_.use_smooth=len(p_.vertices)==4
    return o
def caja(c_,t_,m,bis=.012):
    bpy.ops.mesh.primitive_cube_add(size=1,location=gx(c_)); o=bpy.context.object; o.scale=(t_[0],t_[2],t_[1]); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); b=o.modifiers.new('b','BEVEL'); b.width=bis; b.segments=3; o.data.materials.append(m); return o
def dona(c_,R_,r_,m,eje=(0,0,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R_,minor_radius=r_,major_segments=64,minor_segments=18,location=gx(c_)); o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=gx(eje).to_track_quat('Z','Y'); o.data.materials.append(m); [setattr(p_,'use_smooth',True) for p_ in o.data.polygons]; return o
MOV=[]   # lo que se mueve con él: (objeto, función del cuadro)
if AP=='barra':
    UP=E.get('un_poste'); tubo((-.62 if UP else -1.9,0,0),(1.9,0,0),.021,rojo)
    for sg in((1,) if UP else (-1,1)): caja((sg*1.55,(piso_y+.12)/2,0),(.075,-piso_y+.12+.0,.075),negro)
if AP=='paralelas':
    for sg in(-1,1):
        tubo((sg*.27,0,-.62),(sg*.27,0,.62),.021,rojo)
        for z_ in(-.56,.56): tubo((sg*.27,0,z_),(sg*.27,piso_y,z_),.024,negro)
        tubo((sg*.27,piso_y+.025,-.75),(sg*.27,piso_y+.025,.75),.026,negro)
if AP=='paralelitas':
    for sg in(-1,1):
        tubo((sg*.24,0,-.24),(sg*.24,0,.24),.021,rojo)
        for z_ in(-.2,.2): tubo((sg*.24,0,z_),(sg*.24,piso_y,z_),.018,negro); tubo((sg*.24-.10,piso_y+.018,z_),(sg*.24+.10,piso_y+.018,z_),.018,negro)
if AP=='anillas':
    H=Q[0]['H']
    for sg in(-1,1):
        x_=sg*H[0]; dona((x_,H[1]+.10,H[2]),.10,.0155,madera,(0,0,1)); caja((x_,H[1]+1.62,H[2]-.002),(.032,2.8,.004),negro,.001)
if AP=='caja': y_=.38-.075; caja((0,(piso_y+y_)/2,-1.02),(.62,y_-piso_y,.50),negro,.02); caja((0,y_-.004,-1.02),(.60,.012,.48),rojo,.004)
if AP=='tapete': caja((0,piso_y-.02,.05),(.72,.04,2.45),caucho,.015); piso_y-=.04
if AP=='nordico': caja((0,piso_y-.025,.10),(.62,.05,1.5),caucho,.02); tubo((-.30,.215,-.44),(.30,.215,-.44),.055,negro); [tubo((sg*.33,.215,-.44),(sg*.33,piso_y-.05,-.44),.022,rojo) for sg in(-1,1)]; piso_y-=.05
if E.get('lastre'):
    pl=[dona((0,0,0),.150,.018,hierro,(1,0,0)),dona((0,0,0),.055,.016,hierro,(1,0,0))]; bpy.ops.mesh.primitive_cylinder_add(radius=.150,depth=.022,vertices=64); di=bpy.context.object; di.rotation_mode='QUATERNION'; di.data.materials.append(hierro); pl.append(di)
    esl=[dona((0,0,0),.0135,.0034,hierro,(1,0,0) if k%2 else (0,0,1)) for k in range(24)]
    def lastre(a):
        Rc,Pc=a['Rcin'],a['Pcin']; w0=Pc+Rc@np.array([0,.085,.115]); fo=w0+np.array([0,-.60,.085]);
        for o in pl: o.location=gx(fo)
        di.rotation_quaternion=gx((1,0,0)).to_track_quat('Z','Y')
        for k,o in enumerate(esl): t=k/23; o.location=gx(w0+(fo+np.array([0,.15,0])-w0)*t)
    MOV.append(lastre)
    cint=dona((0,0,0),1.,.022,simple('cinto',(.02,.02,.022),.5),(0,1,0))
    def cinto(a):
        V=a['V']; Rc,Pc=a['Rcin'],a['Pcin']; L_=(V-Pc)@Rc; m=(abs(L_[:,1]-.105)<.02)&(abs(L_[:,0])<.23); q=L_[m]; rx=(q[:,0].max()-q[:,0].min())/2+.006; rz=(q[:,2].max()-q[:,2].min())/2+.006; ce=np.array([0,.105,(q[:,2].max()+q[:,2].min())/2])
        from mathutils import Matrix
        e1,e2,e3=[gx(Rc@v_) for v_ in np.eye(3)]; T=Matrix((e1*rx,e3*rz,e2*1.)).transposed().to_4x4(); T.translation=gx(Pc+Rc@ce); cint.matrix_world=T
    MOV.append(cinto)
if E.get('mancuernas'):
    MA=[]
    for sg in(-1,1):
        g_=[]; e_=bpy.data.objects.new('mn',None); s.collection.objects.link(e_)
        for z_,r_,l_,m_ in((0,.015,.17,hierro),(.105,.062,.075,negro),(-.105,.062,.075,negro)): bpy.ops.mesh.primitive_cylinder_add(radius=r_,depth=l_,vertices=8 if r_>.03 else 24,location=(0,0,z_)); o=bpy.context.object; o.data.materials.append(m_); b=o.modifiers.new('b','BEVEL'); b.width=.008; b.segments=2; o.parent=e_
        MA.append((sg,e_))
    def manc(a):
        for sg,e_ in MA:
            L='L' if sg>0 else 'R'; w,n_u=a['mu'+L],a['nu'+L]; dd=n_u-w; dd/=np.linalg.norm(dd); pa=np.array([-sg,0,0.]); c_=n_u+dd*.028+pa*.030; e_.location=gx(c_); e_.rotation_mode='QUATERNION'; e_.rotation_quaternion=gx((0,0,1)).to_track_quat('Z','Y')
    MOV.append(manc)
# el estudio: piso negro con brillo y una pared que se pierde
pm=simple('piso',(.012,.0125,.0135),.34); b_=pm.node_tree.nodes['Principled BSDF']; b_.inputs['Specular IOR Level'].default_value=.45; n_=nodo(pm.node_tree,'ShaderNodeTexNoise'); n_.inputs['Scale'].default_value=1.3; n_.inputs['Detail'].default_value=10; co_=nodo(pm.node_tree,'ShaderNodeNewGeometry'); pm.node_tree.links.new(co_.outputs['Position'],n_.inputs['Vector']); r__=nodo(pm.node_tree,'ShaderNodeMapRange'); r__.inputs[1].default_value=.3; r__.inputs[2].default_value=.7; r__.inputs[3].default_value=.22; r__.inputs[4].default_value=.42; pm.node_tree.links.new(n_.outputs[0],r__.inputs[0]); pm.node_tree.links.new(r__.outputs[0],b_.inputs['Roughness'])
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,piso_y)); PISO=bpy.context.object; PISO.data.materials.append(pm)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.0065,.0072,.0085,1)
yaw,_,_=E['cam']; C,S=math.cos(math.radians(yaw)),math.sin(math.radians(yaw)); atr=Vector((S,-C,0)); der=Vector((C,S,0)); arr=Vector((0,0,1))
pw=simple('pared',(.030,.032,.036),.85); bpy.ops.mesh.primitive_plane_add(size=60); PA=bpy.context.object; PA.location=-atr*3.6; PA.rotation_mode='QUATERNION'; PA.rotation_quaternion=atr.to_track_quat('Z','Y'); PA.data.materials.append(pw)
# encuadre cuadrado que abarca todo el movimiento
esq=[gx((x_,y_,z_)) for q in Q for x_ in q['caja'][:,0] for y_ in q['caja'][:,1] for z_ in q['caja'][:,2]]; X=[v.dot(der) for v in esq]; Y=[v.z for v in esq]; x0,x1,y0,y1=min(X),max(X),min(Y),max(Y)
if AP=='barra': y1=max(y1,.10)
if AP=='caja': x0=min(x0,gx((0,0,-1.25)).dot(der))
y0=min(y0,piso_y+.0) if AP not in('barra',) else y0; lado=max(x1-x0,y1-y0)*1.13; cx,cy=(x0+x1)/2,(y0+y1)/2
if AP not in('barra',) and (y1-y0)<lado*.75: cy=piso_y+lado*.40
cen=der*cx+arr*cy; cam=bpy.data.cameras.new('c'); DI=6.5; cam.lens=36*DI/lado; co=bpy.data.objects.new('c',cam); s.collection.objects.link(co); co.location=cen+atr*DI+arr*.55; co.rotation_mode='QUATERNION'; co.rotation_quaternion=(cen-co.location).to_track_quat('-Z','Y'); s.camera=co
def luz(d_,e,t,c=(1,1,1),t2=None,m_=(0,0,0),quien=None):
    m=cen+der*m_[0]+atr*m_[1]+arr*m_[2]; p_=m+(der*d_[0]+atr*d_[1]+arr*d_[2])*(lado/2.6); l=bpy.data.lights.new('l','AREA'); l.energy=e*(lado/2.6)**2; l.size=t; l.color=c
    if t2: l.shape='RECTANGLE'; l.size_y=t2
    o=bpy.data.objects.new('l',l); o.location=p_; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(m-p_).to_track_quat('-Z','Y'); s.collection.objects.link(o)
    if quien: o.light_linking.receiver_collection=quien
    return o
cp=bpy.data.collections.new('cosas'); s.collection.children.link(cp); ce=bpy.data.collections.new('estudio'); s.collection.children.link(ce)
for o in list(s.objects):
    if o.type in('MESH','CURVES'): (ce if o in(PISO,PA) else cp).objects.link(o)
luz((-2.3,1.9,1.7),150,1.1,(1,.965,.93),1.5,quien=cp)            # principal: de frente a la izquierda
luz((2.5,-1.3,.9),260,.5,(1,.95,.90),2.2,quien=cp)               # orilla
luz((-2.0,-1.9,1.4),190,.5,(.93,.96,1.),2.0,quien=cp)            # otra orilla
luz((.2,-.2,2.6),70,1.4,(1,1,1),.8,quien=cp)                     # de arriba
luz((1.6,3.2,.2),26,2.4,(.90,.94,1.),2.4,quien=cp)               # relleno
luz((0,-1.2,2.2),60,1.2,(.86,.92,1.),1.2,m_=(0,-2.6,-.2),quien=ce); luz((0,.6,2.6),22,1.6,(1,1,1),1.6,m_=(0,0,-1.0),quien=ce)
r=s.render; r.engine='CYCLES'; r.resolution_x=r.resolution_y=AR.px; r.use_persistent_data=True; cy=s.cycles; cy.samples=AR.m; cy.use_adaptive_sampling=True; cy.adaptive_threshold=AR.umbral; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.denoising_prefilter='FAST'; cy.denoising_input_passes='RGB_ALBEDO_NORMAL'; cy.max_bounces=5; cy.transparent_max_bounces=12
if AR.hilos: r.threads_mode='FIXED'; r.threads=AR.hilos
s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; r.image_settings.file_format='PNG'
# como en la portada: un halo atrás de él, el piso espejea y otra orilla de luz
l_=bpy.data.lights.new('halo','POINT'); l_.energy=125*(lado/2.6)**2; l_.shadow_soft_size=.9; l_.color=(.86,.92,1.); o_=bpy.data.objects.new('halo',l_); o_.location=cen-atr*2.35+arr*lado*.10; s.collection.objects.link(o_); o_.light_linking.receiver_collection=ce; o_.visible_glossy=False; o_.visible_camera=False
for o__ in list(s.objects):
    if o__.type=='LIGHT' and o__.light_linking.receiver_collection==ce: o__.visible_glossy=False
for n_ in pm.node_tree.nodes:
    if n_.type=='MAP_RANGE': n_.inputs[3].default_value=.12; n_.inputs[4].default_value=.27
b_.inputs['Specular IOR Level'].default_value=.9
luz((2.2,-2.2,2.0),150,.35,(.86,.93,1.),2.6,quien=cp)
exec(AR.ex)
if AR.cua=='fondo':   # el estudio solo, sin él ni el aparato: con esto arma.py apaga las orillas del cuadro
    for o in cp.objects: o.hide_render=True
    os.makedirs(VI+f'{AR.car}/{AR.k}',exist_ok=True); r.filepath=VI+f'{AR.car}/{AR.k}/fondo.png'; bpy.ops.render.render(write_still=True); print('FONDO',AR.k,flush=True); sys.exit()
L=range(NC) if AR.cua=='todos' else [int(x) for x in AR.cua.split(',')]; os.makedirs(VI+f'{AR.car}/{AR.k}',exist_ok=True)
for n in L:
    sal=AR.sal or VI+f'{AR.car}/{AR.k}/{n:02d}.png'
    if not AR.sal and os.path.exists(sal): continue
    t0=time.time(); a=persona(n); [f(a) for f in MOV]; r.filepath=sal+'.tmp.png'; bpy.ops.render.render(write_still=True); os.replace(r.filepath,sal); print('LISTO',AR.k,n,round(time.time()-t0,1),flush=True)
