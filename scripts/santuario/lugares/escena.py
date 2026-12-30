"""Las entradas de cada sucursal: el mismo atleta en tres lugares. python escena.py <santuario|elite|cancun> <salida.png> --w --h --camara "((x,y,z),(x,y,z),lente)" """
import sys,argparse,time,os
ar=argparse.ArgumentParser(); ar.add_argument('lugar'); ar.add_argument('sal'); ar.add_argument('--w',type=int,default=960); ar.add_argument('--h',type=int,default=600); ar.add_argument('--m',type=int,default=16); ar.add_argument('--camara',required=True); ar.add_argument('--foco',type=float,default=0.); ar.add_argument('--f',type=float,default=4.); ar.add_argument('--umbral',type=float,default=.02); ar.add_argument('--hilos',type=int,default=0); ar.add_argument('--exp',type=float,default=0.); ar.add_argument('--gente',default="[('31',0,{})]"); ar.add_argument('--ex',default=''); ar.add_argument('--pre',default=''); ar.add_argument('--roll',type=float,default=0.)
AR=ar.parse_args(); FO='/home/claude/persona/foto/'; SI='/home/claude/persona/sitio/'; sys.path.insert(0,FO)
RP_=lambda q:(FO+f'an/{q}{KK}.npz') if KK.isdigit() else (SI+f'{q}-{KK}.npz')
src=open(FO+'foto_final.py').read().replace("d=np.load(FO+f'k{A.k}.npz')","d={**dict(np.load(FO+'an/fijo.npz')),**dict(np.load(RP_('p')))}").replace("dp=np.load(FO+f'k{A.k}.npz.pret.npz')['d']","dp=d['dist']").replace("p=np.load(FO+f'k{A.k}p.npz')","p=np.load(RP_('h'))")
i=src.index("cu=malla('cuerpo'"); j=src.index("def cil("); fin=src.index("SA=A.letras!='ELITE'"); GENTE=eval(AR.gente); KK=GENTE[0][0]
sys.argv=['x','35','x.png','--cam','cerca']; exec(compile(src[:i],'ff1','exec')); uno=compile(src[i:j].replace("dp=d['dist']","dp=d.get('dist')").replace("ro=malla('ropa'","if 'ropa' in d: ro=malla('ropa'"),'ff2','exec'); exec(compile(src[j:fin],'ff3','exec'))
an=open(FO+'anima.py').read(); a_=an.index("def piel_rapida():"); b_=an.index("piel_rapida()\n",a_+20); exec(an[a_:b_])
_piel=piel(); piel_rapida(); piel=lambda:_piel
# tono de cada quien: el color del objeto multiplica al de la piel
nt=_piel.node_tree; bs=nt.nodes['Principled BSDF']; de=bs.inputs['Base Color'].links[0].from_socket; oi=nt.nodes.new('ShaderNodeObjectInfo'); mu=nt.nodes.new('ShaderNodeMix'); mu.data_type='RGBA'; mu.blend_type='MULTIPLY'; mu.inputs[0].default_value=1.; nt.links.new(de,mu.inputs[6]); nt.links.new(oi.outputs['Color'],mu.inputs[7]); nt.links.new(mu.outputs[2],bs.inputs['Base Color'])
PERS=[]
def tela_corta(col):
    m=simple('prenda',col,.74); nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Sheen Weight'].default_value=.12; b.inputs['Sheen Roughness'].default_value=.4; c=nodo(nt,'ShaderNodeTexCoord'); n=nodo(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=800; nt.links.new(c.outputs['Object'],n.inputs['Vector']); a=nodo(nt,'ShaderNodeAttribute'); a.attribute_name='q'; r=nodo(nt,'ShaderNodeMapRange'); r.inputs[1].default_value=.0; r.inputs[2].default_value=.0012; nt.links.new(a.outputs['Fac'],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Alpha'])
    r2=nodo(nt,'ShaderNodeMapRange'); r2.interpolation_type='SMOOTHSTEP'; r2.inputs[1].default_value=.007; r2.inputs[2].default_value=.0085; r2.inputs[3].default_value=.0009; r2.inputs[4].default_value=0.; nt.links.new(a.outputs['Fac'],r2.inputs[0]); ad=nodo(nt,'ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.0003; nt.links.new(n.outputs[0],ad.inputs[0]); nt.links.new(r2.outputs[0],ad.inputs[2]); bu=nodo(nt,'ShaderNodeBump'); bu.inputs['Distance'].default_value=1.; bu.inputs['Strength'].default_value=.7; nt.links.new(ad.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal']); return m
def prendas(d,o_):
    for k in ('tanque','top','mallas','gorro'):
        if 'P_'+k in d:
            f=d['F_'+k]; us=np.unique(f); o=malla('prenda',d['P_'+k],f,tela_corta(o_.get(k,(.012,.012,.013) if k!='gorro' else (.007,.0045,.003)))); a=o.data.attributes.new('q','FLOAT','POINT'); a.data.foreach_set('value',d['Q_'+k][us].astype('f4'))
for KK,x_,o_ in GENTE:
    antes=set(s.objects); d={**dict(np.load(FO+'an/fijo.npz')),**dict(np.load(RP_('p')))}; exec(uno); prendas(d,o_); 
    for o in list(s.objects):
        if o not in antes and o_.get('lejos'):
            if o.name.startswith(('vello','pelusa')): bpy.data.objects.remove(o)
            else:
                for q_ in o.modifiers:
                    if q_.type=='SUBSURF': q_.render_levels=min(q_.render_levels,1 if o.name.startswith('ropa') else 0)
    nu=[o for o in s.objects if o not in antes]; k_=o_.get('esc',1.); PERS.append(nu)
    for o in nu:
        o.location.x+=x_; o.scale=(k_*(-1 if o_.get('espejo') else 1),k_,k_)
        if o.name.startswith('cuerpo'): o.color=(*o_.get('tono',(1,1,1)),1)
        if o.name.startswith('ropa') and 'short' in o_: o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*o_['short'],1)
def luz(p,m,e,t,c=(1,1,1),t2=None,tipo='AREA'):
    l=bpy.data.lights.new('l',tipo); l.energy=e; l.color=c
    if tipo=='AREA': l.size=t; 
    if tipo=='SUN': l.angle=t
    if t2: l.shape='RECTANGLE'; l.size_y=t2
    o=bpy.data.objects.new('l',l); o.location=p; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(Vector(m)-Vector(p)).to_track_quat('-Z','Y'); s.collection.objects.link(o); return o
rojo=simple('rojo',(.42,.012,.014),.34,0,.35); w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']
def plano(tam,loc,rot_,m): bpy.ops.mesh.primitive_plane_add(size=tam,location=loc,rotation=rot_); o=bpy.context.object; o.data.materials.append(m); return o
def soporte(x_,y0=.25):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x_,y0/2,0)); q=bpy.context.object; q.scale=(.012,y0,.05); q.data.materials.append(rojo); bpy.ops.mesh.primitive_cube_add(size=1,location=(x_,y0-.006,0)); q=bpy.context.object; q.scale=(.06,.012,.12); q.data.materials.append(rojo)
    for h_ in (-.042,.042): bpy.ops.mesh.primitive_cylinder_add(radius=.009,depth=.012,vertices=6,location=(x_,y0-.016,h_),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(simple('tor',(.1,.1,.1),.3,1.))
exec(AR.pre); exec(open(SI+f'lugar_{AR.lugar}.py').read())
CA=eval(AR.camara); cam=bpy.data.cameras.new('c'); cam.lens=CA[2]; co=bpy.data.objects.new('c',cam); s.collection.objects.link(co); co.location=CA[0]; co.rotation_mode='QUATERNION'; co.rotation_quaternion=(Vector(CA[1])-Vector(CA[0])).to_track_quat('-Z','Y'); s.camera=co
if AR.foco: cam.dof.use_dof=True; cam.dof.focus_distance=AR.foco; cam.dof.aperture_fstop=AR.f
r_=s.render; r_.resolution_x,r_.resolution_y=AR.w,AR.h; r_.filepath=AR.sal; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=AR.exp
globals().pop('d',None); globals().pop('p',None); import gc; gc.collect(); bpy.data.orphans_purge(do_recursive=True)
cy=s.cycles; r_.engine='CYCLES'; cy.samples=AR.m; cy.use_denoising=True; cy.use_adaptive_sampling=True; cy.adaptive_threshold=AR.umbral; cy.max_bounces=8; cy.transparent_max_bounces=24; cy.denoiser='OPENIMAGEDENOISE'; cy.denoising_prefilter='ACCURATE'; cy.denoising_input_passes='RGB_ALBEDO_NORMAL'
if AR.hilos: r_.threads_mode='FIXED'; r_.threads=AR.hilos
exec(AR.ex)
t=time.time(); bpy.ops.render.render(write_still=True); print('listo',AR.sal,round(time.time()-t,1),flush=True)
