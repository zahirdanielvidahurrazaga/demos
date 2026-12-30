"""Fotos para el sitio. python foto_sitio.py <postura> <salida.png> --yaw 40 --modo orto|escena ... (blender como módulo)
orto: persona sola, sin fondo y con el hueco de la barra, para montarla sobre la barra de la página.
La barra corre en x; yaw 0 = de espaldas (cámara en -y), 90 = de lado (cámara en +x)."""
import sys,argparse,time,os
ar=argparse.ArgumentParser(); ar.add_argument('k'); ar.add_argument('sal'); ar.add_argument('--yaw',type=float,default=35); ar.add_argument('--alto',type=float,default=2.6); ar.add_argument('--ancho',type=float,default=1.5); ar.add_argument('--cz',type=float,default=-.9); ar.add_argument('--cx',type=float,default=0.); ar.add_argument('--px',type=int,default=600); ar.add_argument('--m',type=int,default=32); ar.add_argument('--luz',default='negro'); ar.add_argument('--per',type=float,default=1.); ar.add_argument('--umbral',type=float,default=.02); ar.add_argument('--hilos',type=int,default=0); ar.add_argument('--exp',type=float,default=0.); ar.add_argument('--ex',default=''); ar.add_argument('--barra',action='store_true')
AR=ar.parse_args(); FO='/home/claude/persona/foto/'; SI='/home/claude/persona/sitio/'; sys.path.insert(0,FO)
rp=lambda q:(FO+f'an/{q}{AR.k}.npz') if AR.k.isdigit() else (SI+f'{q}-{AR.k}.npz')
src=open(FO+'foto_final.py').read().replace("d=np.load(FO+f'k{A.k}.npz')","d={**dict(np.load(FO+'an/fijo.npz')),**dict(np.load(RP_('p')))}").replace("dp=np.load(FO+f'k{A.k}.npz.pret.npz')['d']","dp=d['dist']").replace("p=np.load(FO+f'k{A.k}p.npz')","p=np.load(RP_('h'))")
i=src.index("SA=A.letras!='ELITE'"); src=src[:i]; RP_=rp; sys.argv=['x','35','x.png','--cam','cerca']; exec(compile(src,'ff','exec'))
an=open(FO+'anima.py').read(); i=an.index("def piel_rapida():"); j=an.index("piel_rapida()\n",i+20); exec(an[i:j]); piel_rapida()
C,S=math.cos(math.radians(AR.yaw)),math.sin(math.radians(AR.yaw)); atr=Vector((S,-C,0)); der=Vector((C,S,0)); arr=Vector((0,0,1))   # hacia la cámara, a la derecha y arriba
cen=der*AR.cx+arr*AR.cz
cb=cil(.021,-6,6,simple('rojo',(.42,.012,.014),.34,0,.35)); cb.is_holdout=not AR.barra; cb.visible_shadow=True
s.render.film_transparent=True
def luz(d_,m_,e,t,c=(1,1,1),t2=None):
    """d_: (derecha, atrás hacia cámara, arriba) en metros desde m_"""
    m=Vector((0,0,0))+der*m_[0]+atr*m_[1]+arr*m_[2]; p=m+der*d_[0]+atr*d_[1]+arr*d_[2]; l=bpy.data.lights.new('l','AREA'); l.energy=e*AR.per; l.size=t; l.color=c
    if t2: l.shape='RECTANGLE'; l.size_y=t2
    o=bpy.data.objects.new('l',l); o.location=p; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(m-p).to_track_quat('-Z','Y'); s.collection.objects.link(o); return o
z=AR.cz
if AR.luz=='negro':
    luz((-2.7,.25,1.5),(0,0,z+.25),230,.36,(1,.955,.91),1.4); luz((2.4,-1.2,.5),(0,0,z),190,.36,(1,.93,.87),2.4); luz((-.6,-1.9,1.9),(0,0,z+.3),60,.55,(1,1,1),1.2); luz((1.5,3.8,.3),(0,0,z),5,2.4,(1,.93,.87),2.4)
elif AR.luz=='azul':
    luz((-2.6,.9,1.7),(0,0,z+.25),170,.9,(.86,.93,1.),1.8); luz((2.4,-.9,.5),(0,0,z),190,.5,(.55,.74,1.),2.4); luz((-.6,-1.9,1.9),(0,0,z+.3),70,.55,(.8,.9,1.),1.2); luz((1.5,3.8,.3),(0,0,z),14,2.4,(.7,.82,1.),2.4)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.004,.004,.0045,1)
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=max(AR.alto,AR.ancho); co=bpy.data.objects.new('c',cam); s.collection.objects.link(co); co.location=cen+atr*14; co.rotation_mode='QUATERNION'; co.rotation_quaternion=(-atr).to_track_quat('-Z','Y'); s.camera=co
W_=round(AR.ancho*AR.px/2)*2; H_=round(AR.alto*AR.px/2)*2; r_=s.render; r_.resolution_x,r_.resolution_y=W_,H_; r_.filepath=AR.sal; r_.image_settings.file_format='PNG'; r_.image_settings.color_mode='RGBA'
s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=AR.exp
cy=s.cycles; r_.engine='CYCLES'; cy.samples=AR.m; cy.use_denoising=True; cy.use_adaptive_sampling=True; cy.adaptive_threshold=AR.umbral; cy.max_bounces=6; cy.transparent_max_bounces=16; cy.denoiser='OPENIMAGEDENOISE'; cy.denoising_prefilter='ACCURATE'; cy.denoising_input_passes='RGB_ALBEDO_NORMAL'
if AR.hilos: r_.threads_mode='FIXED'; r_.threads=AR.hilos
exec(AR.ex)
t=time.time(); bpy.ops.render.render(write_still=True); print('listo',AR.sal,W_,H_,round(time.time()-t,1),flush=True)
