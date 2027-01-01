"""Retrato de ejemplo de un coach. python retrato.py <nombre> <salida.png> --ella --fondo "(r,g,b)" --giro <grados> --tela "(r,g,b)" --tono "(r,g,b)" """
import sys,argparse,time
ar=argparse.ArgumentParser(); ar.add_argument('n'); ar.add_argument('sal'); ar.add_argument('--w',type=int,default=480); ar.add_argument('--h',type=int,default=600); ar.add_argument('--m',type=int,default=24); ar.add_argument('--ella',action='store_true'); ar.add_argument('--giro',type=float,default=150.); ar.add_argument('--fondo',default='(.030,.033,.040)'); ar.add_argument('--tela',default='(.012,.012,.014)'); ar.add_argument('--tono',default='(1,1,1)'); ar.add_argument('--alto',type=float,default=.62); ar.add_argument('--baja',type=float,default=.20); ar.add_argument('--lado',type=float,default=0.); ar.add_argument('--umbral',type=float,default=.02); ar.add_argument('--luz',default='dura'); ar.add_argument('--exp',type=float,default=0.); ar.add_argument('--mel',type=float,default=.93)
AR=ar.parse_args(); FO='/home/claude/persona/foto/'; RE='/home/claude/persona/retratos/'; sys.path.insert(0,FO); import numpy as np
D0={**dict(np.load(FO+'an/fijo.npz')),**dict(np.load(RE+f'p-{AR.n}.npz'))}
src=open(FO+'foto_final.py').read().replace("d=np.load(FO+f'k{A.k}.npz')","d=D0")
i=src.index("cu=malla('cuerpo'"); j=src.index("def cil("); sys.argv=['x','35','x.png','--cam','cerca']; exec(compile(src[:i],'ff1','exec'))
an=open(FO+'anima.py').read(); a_=an.index("def piel_rapida():"); b_=an.index("piel_rapida()\n",a_+20); exec(an[a_:b_])
pi_=piel(); piel_rapida(); cu=malla('cuerpo',d['V'],d['F'],pi_,d['UV'],d['rep'],1); cu.color=(*eval(AR.tono),1)
nt=pi_.node_tree; bs=nt.nodes['Principled BSDF']; de=bs.inputs['Base Color'].links[0].from_socket; oi=nt.nodes.new('ShaderNodeObjectInfo'); mu=nt.nodes.new('ShaderNodeMix'); mu.data_type='RGBA'; mu.blend_type='MULTIPLY'; mu.inputs[0].default_value=1.; nt.links.new(de,mu.inputs[6]); nt.links.new(oi.outputs['Color'],mu.inputs[7]); nt.links.new(mu.outputs[2],bs.inputs['Base Color'])
es=open('/home/claude/persona/sitio/escena.py').read(); a_=es.index('def tela_corta('); b_=es.index('def prendas('); exec(es[a_:b_])
def prenda(k,m,sub=1):
    f=d['F_'+k]; us=np.unique(f); o=malla('prenda',d['P_'+k],f,m); a=o.data.attributes.new('q','FLOAT','POINT'); a.data.foreach_set('value',d['Q_'+k][us].astype('f4')); return o
te=tela_corta(eval(AR.tela)); te.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.02; prenda('playera',te)
if 'P_gorro' in d: g_=tela_corta((.004,.0025,.002)); g_.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=1.; g_.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.05; prenda('gorro',g_)
bl=simple('blanco',(.30,.27,.25),.22,0,.6); ir=simple('iris',(.018,.009,.005),.12,0,1.)
for q_ in d['ojos']:
    for c_,ra,m_ in ((q_,.0118,bl),(q_+d['mira']*.0062,.0066,ir)): bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=ra,location=(-c_[0],c_[2],c_[1])); o_=bpy.context.object; o_.data.materials.append(m_); [setattr(p_,'use_smooth',True) for p_ in o_.data.polygons]
k0=src.index("    def pelo(n,P,R,mel,rojo,ru):"); k1=src.index("    pelo('pelo',p["); import textwrap; exec(textwrap.dedent(src[k0:k1]))
if AR.ella:
    h=np.load(RE+f'h-{AR.n}.npz'); pelo('pelo',h['pelo_p'],h['pelo_r'],AR.mel,.06,.32)
else:
    p0=np.load('/home/claude/persona/videos/pelo0.npz'); pelo('pelo',(p0['p']@d['Rcab'].T+d['Pcab']).astype('f4'),p0['r'],AR.mel,.06,.32); h=np.load(FO+'an/h0.npz')
gx=lambda v:Vector((-v[0],v[2],v[1])); cab=gx(d['cab']); yaw=math.radians(AR.giro); atr=Vector((math.sin(yaw),-math.cos(yaw),0)); der=Vector((math.cos(yaw),math.sin(yaw),0)); arr=Vector((0,0,1))
cen=cab+arr*(.09-AR.baja)+der*AR.lado; DI=2.9; cam=bpy.data.cameras.new('c'); cam.sensor_fit='VERTICAL'; cam.sensor_height=24; cam.lens=24*DI/AR.alto; co=bpy.data.objects.new('c',cam); s.collection.objects.link(co); co.location=cen+atr*DI+arr*.03; co.rotation_mode='QUATERNION'; co.rotation_quaternion=(cen-co.location).to_track_quat('-Z','Y'); s.camera=co
FO_=eval(AR.fondo); w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.004,.0045,.0055,1)
pw=simple('pared',tuple(min(1,x*6) for x in FO_),.9); bpy.ops.mesh.primitive_plane_add(size=14,location=cen-atr*1.7); PA=bpy.context.object; PA.rotation_mode='QUATERNION'; PA.rotation_quaternion=atr.to_track_quat('Z','Y'); PA.data.materials.append(pw)
cp=bpy.data.collections.new('cosas'); s.collection.children.link(cp); ce=bpy.data.collections.new('estudio'); s.collection.children.link(ce)
for o in list(s.objects):
    if o.type in('MESH','CURVES'): (ce if o is PA else cp).objects.link(o)
def luz(x,y,z,e,t,c=(1,1,1),t2=None,quien=cp,a=(0,0,0)):
    m=cab+der*a[0]+atr*a[1]+arr*a[2]; p_=m+der*x+atr*y+arr*z; l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=t; l.color=c
    if t2: l.shape='RECTANGLE'; l.size_y=t2
    o=bpy.data.objects.new('l',l); o.location=p_; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(m-p_).to_track_quat('-Z','Y'); s.collection.objects.link(o); o.light_linking.receiver_collection=quien; return o
if AR.luz=='dura': luz(-1.35,.55,.55,26,.7,(1,.965,.93),1.0); luz(1.1,-.75,.35,30,.3,(1,.96,.92),1.3); luz(-.9,-.95,.5,16,.3,(.92,.96,1.),1.3); luz(.5,1.6,-.1,2.2,1.4,(.9,.94,1.),1.4)
if AR.luz=='contra': luz(-1.25,-.85,.35,17,.22,(1,.93,.86),1.5); luz(1.2,-1.05,.45,12,.22,(1,.96,.93),1.5); luz(-.1,-.6,1.5,4,.5,(1,1,1),.4); luz(-1.6,.7,.1,1.5,1.2,(.9,.94,1.),1.4)
if AR.luz=='azul': luz(-1.25,-.85,.35,17,.22,(.70,.86,1.),1.5); luz(1.2,-1.05,.45,13,.22,(1,.92,.84),1.5); luz(-.1,-.6,1.5,4,.5,(.85,.93,1),.4); luz(-1.6,.7,.1,1.6,1.2,(.72,.86,1.),1.4)
if AR.luz=='sol': luz(-1.1,-.9,1.0,30,.3,(1,.92,.82),.9); luz(1.2,.9,.2,3.2,1.6,(.94,.97,1.),1.8); luz(1.2,-.8,.5,10,.3,(1,.97,.93),1.3)
luz(0,0,0,AR.luz=='sol' and 60 or 16,1.6,(1,1,1),1.6,quien=ce,a=(.15,-1.7,-.05)).location=cen-atr*.35+arr*1.3-der*.2
r=s.render; r.engine='CYCLES'; r.resolution_x,r.resolution_y=AR.w,AR.h; r.filepath=AR.sal; cy=s.cycles; cy.samples=AR.m; cy.use_adaptive_sampling=True; cy.adaptive_threshold=AR.umbral; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.denoising_prefilter='ACCURATE'; cy.denoising_input_passes='RGB_ALBEDO_NORMAL'; cy.max_bounces=6; cy.transparent_max_bounces=16
s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=AR.exp; r.image_settings.file_format='PNG'
t=time.time(); bpy.ops.render.render(write_still=True); print('listo',AR.sal,round(time.time()-t,1),flush=True)
