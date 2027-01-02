"""Una foto del jardín: python jardin_foto.py <jardin|alto|sauna|agua|agua-alto|dentro> <salida.png> --w --h --m [--camara ...] [--exp] [--ex "código"]
Abre jardin.blend (lo arma jardin.py) y le pone la luz de las siete de la tarde."""
import sys; RAIZ='/home/claude/demos/scripts/santuario/spa/'; src=open(RAIZ+'spa.py').read(); cab=src[:src.index("AMB=(1.,")].replace("bpy.ops.wm.read_factory_settings(use_empty=True)","bpy.ops.wm.open_mainfile(filepath='/home/claude/persona/jardin/jardin.blend')"); exec(compile(cab,'cab','exec'))
Q=A.que; AMB=(1.,.56,.24); negro=bpy.data.materials['negro']; BX,BY,ZC,LARGO,RX,YM=-.95,1.15,1.27,2.5,1.72,3.95; ledt=luce('ledt',AMB,20.)
def foco(p,m_,e,c=(1.,.70,.42),t=.06):
    bpy.ops.mesh.primitive_cylinder_add(radius=.034,depth=.09,location=(p[0],p[1],.05),vertices=24); bpy.context.object.data.materials.append(negro); luz((p[0],p[1],.115),m_,e,t,c)
foco((-3.05,.05),(-2.7,1.6,1.2),26); foco((.95,2.95),(.5,3.9,2.3),26); foco((RX,YM-1.15),(RX,YM,1.6),46); foco((3.55,2.2),(3.9,3.1,1.3),30); foco((3.9,.2),(4.7,1.2,1.5),42); foco((-4.1,-.8),(-4.7,.2,1.3),34); foco((2.8,YM-.75),(3.1,YM,2.0),26); foco((-3.3,3.1),(-3.0,YM,2.0),30)
foco((-1.95,-.25),(BX-.35,BY,1.5),20,t=.09); foco((.20,.15),(BX+.45,BY,1.3),16,t=.09)
caja(BX-.50,BX+.50,BY-.455,BY-.445,.105,.115,ledt); caja(RX-.60,RX+.60,YM-.045,YM-.036,2.475,2.487,ledt)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); ra=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sx.inputs[0]); nt.links.new(sx.outputs[2],ra.inputs[0]); e=ra.color_ramp.elements; e[0].position=.0; e[0].color=(.34,.235,.235,1); e[1].position=.60; e[1].color=(.016,.036,.095,1); k=e.new(.20); k.color=(.105,.125,.225,1); nt.links.new(ra.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.95
luz((-3.0,-6.5,5.2),(0,1.2,.5),330,4.5,(.50,.66,1.)).visible_glossy=False
luz((3.6,-4.2,3.8),(1.6,.2,.5),90,1.8,(.66,.79,1.)).visible_glossy=False
C={'jardin':((.62,-5.0,1.32),(.34,1.2,1.06),26),'alto':((-.30,-5.4,1.35),(-.28,1.2,.98),27),'sauna':((.25,-2.05,1.36),(-.86,1.6,1.24),27),'agua':((.20,-2.05,1.66),(1.74,.45,.66),32),'agua-alto':((.72,-2.4,1.75),(1.70,.5,.62),28),'dentro':((BX+.10,BY+.02,ZC+.10),(BX-.06,BY+LARGO,ZC-.20),17)}[Q]
if Q=='dentro':
    for o in list(s.objects):
        m=o.data.materials[0].name if o.data and getattr(o.data,'materials',None) and o.data.materials and o.data.materials[0] else ''
        if m in ('vidrio','filo','ele','tallo','chica','pasto'): o.hide_render=True
    for o in s.objects:
        if o.type=='LIGHT' and o.data.energy==105: o.data.energy=26
    for q in bpy.data.materials['led'].node_tree.nodes:
        if 'Emission Strength' in q.inputs: q.inputs['Emission Strength'].default_value=13
        elif q.type=='EMISSION': q.inputs['Strength'].default_value=13
if A.camara: C=eval(A.camara)
i=src.index("cam=bpy.data.cameras.new"); fin=src[i:].replace('c.max_bounces=8','c.max_bounces=10; c.transmission_bounces=10'); exec(compile(fin,'fin','exec'))
