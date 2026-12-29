"""Piel a tres texturas (color, brillo, relieve) para que cada cuadro cueste menos."""
import sys
sys.argv=['anima','h','cerca','35','--w','800','--m','1','--sal','/home/claude/persona/foto/an/m/']
g={'__name__':'x'}; exec(compile(open('/home/claude/persona/foto/anima.py').read(),'anima','exec'),g); globals().update({k:v for k,v in g.items() if not k.startswith('__')})
for o in s.objects: o.hide_render=o is not cu
cu.modifiers.clear() if False else None
for m_ in cu.modifiers: m_.render_levels=0; m_.levels=0
nt=bpy.data.materials['piel'].node_tree; b=nt.nodes['Principled BSDF']; out=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]; em=nt.nodes.new('ShaderNodeEmission'); nt.links.new(em.outputs[0],out.inputs[0])
bump=next(n for n in nt.nodes if n.type=='BUMP'); src_={'color':b.inputs['Base Color'].links[0].from_socket,'brillo':b.inputs['Roughness'].links[0].from_socket,'relieve':bump.inputs['Height'].links[0].from_socket}
bpy.context.view_layer.objects.active=cu
for o in s.objects: o.select_set(o is cu)
s.view_settings.view_transform='Standard'; s.view_settings.look='None'; cy.samples=1; cy.use_denoising=False; cy.use_adaptive_sampling=False
for n,so in src_.items():
    T=4096 if n!='brillo' else 1024; im=bpy.data.images.new('b_'+n,T,T,float_buffer=True,is_data=True); tn=nt.nodes.new('ShaderNodeTexImage'); tn.image=im; nt.nodes.active=tn; nt.links.new(so,em.inputs[0]); t=time.time(); bpy.ops.object.bake(type='EMIT',margin=12,use_clear=True); a=np.empty(T*T*4,'f4'); im.pixels.foreach_get(a); a=a.reshape(T,T,4)[::-1]; np.save(FO+f'an/b_{n}.npy',a[...,:3].astype('f4') if n=='color' else a[...,0].astype('f4')); print(n,round(time.time()-t,1),a[...,:3].mean((0,1)),flush=True)
