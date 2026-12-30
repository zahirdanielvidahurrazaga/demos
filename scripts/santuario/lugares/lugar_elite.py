# Elite: noche azul y agua quieta debajo
bg.inputs[0].default_value=(.0100,.0160,.0230,1); cil(.021,-9,9,rojo); NA=globals().get("AGUA",-1.02)
ag=simple('agua',(.004,.009,.014),.02); b=ag.node_tree.nodes['Principled BSDF']; b.inputs['Specular IOR Level'].default_value=.5; b.inputs['IOR'].default_value=1.33
nt=ag.node_tree; g_=nodo(nt,'ShaderNodeNewGeometry'); n1=nodo(nt,'ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=1.7; n1.inputs['Detail'].default_value=2.; n1.inputs['Roughness'].default_value=.45; nt.links.new(g_.outputs['Position'],n1.inputs['Vector']); bu=nodo(nt,'ShaderNodeBump'); bu.inputs['Distance'].default_value=.045; bu.inputs['Strength'].default_value=.35; nt.links.new(n1.outputs[0],bu.inputs['Height'])
# anillos: una gota que acaba de caer
vm=nodo(nt,'ShaderNodeVectorMath'); vm.operation='DISTANCE'; vm.inputs[1].default_value=(.0,.35,NA); nt.links.new(g_.outputs['Position'],vm.inputs[0]); ma=nodo(nt,'ShaderNodeMath'); ma.operation='MULTIPLY'; ma.inputs[1].default_value=30.; nt.links.new(vm.outputs['Value'],ma.inputs[0]); si=nodo(nt,'ShaderNodeMath'); si.operation='SINE'; nt.links.new(ma.outputs[0],si.inputs[0]); ca=nodo(nt,'ShaderNodeMapRange'); ca.interpolation_type='SMOOTHSTEP'; ca.inputs[1].default_value=.05; ca.inputs[2].default_value=1.5; ca.inputs[3].default_value=1.; ca.inputs[4].default_value=0.; nt.links.new(vm.outputs['Value'],ca.inputs[0]); m3=nodo(nt,'ShaderNodeMath'); m3.operation='MULTIPLY'; nt.links.new(si.outputs[0],m3.inputs[0]); nt.links.new(ca.outputs[0],m3.inputs[1]); b2=nodo(nt,'ShaderNodeBump'); b2.inputs['Distance'].default_value=.006; b2.inputs['Strength'].default_value=.6; nt.links.new(m3.outputs[0],b2.inputs['Height']); nt.links.new(bu.outputs[0],b2.inputs['Normal']); nt.links.new(b2.outputs[0],b.inputs['Normal'])
AGUA_O=plano(80,(0,0,NA),(0,0,0),ag)
# una franja de luz fría muy lejos, que el agua recoge
fm=simple('franja',(0,0,0),1.); e_=fm.node_tree.nodes['Principled BSDF']; e_.inputs['Emission Color'].default_value=(.30,.55,.80,1); e_.inputs['Emission Strength'].default_value=.10
luz((-2.6,-1.2,1.6),(0,.4,-.45),150,1.2,(.86,.94,1.),1.8); luz((2.8,2.6,.7),(0,.5,-.5),210,.6,(.52,.74,1.),2.2); luz((-1.2,3.2,1.5),(0,.4,-.5),90,.6,(.75,.88,1.),1.4)
# neblina clara al fondo para que se lea el horizonte y el agua tenga qué reflejar
fo=bpy.data.materials.new('fondo'); fo.use_nodes=True; nt=fo.node_tree; nt.nodes.clear(); o__=nodo(nt,'ShaderNodeOutputMaterial'); em=nodo(nt,'ShaderNodeEmission'); nt.links.new(em.outputs[0],o__.inputs[0]); ge=nodo(nt,'ShaderNodeNewGeometry'); sx=nodo(nt,'ShaderNodeSeparateXYZ'); nt.links.new(ge.outputs['Position'],sx.inputs[0]); mr=nodo(nt,'ShaderNodeMapRange'); mr.interpolation_type='SMOOTHERSTEP'; mr.inputs[1].default_value=NA-.5; mr.inputs[2].default_value=NA+9.; mr.inputs[3].default_value=1.; mr.inputs[4].default_value=0.; nt.links.new(sx.outputs[2],mr.inputs[0]); mz=nodo(nt,'ShaderNodeMix'); mz.data_type='RGBA'; nt.links.new(mr.outputs[0],mz.inputs[0]); mz.inputs[6].default_value=(.0095,.0150,.0215,1); mz.inputs[7].default_value=(.046,.085,.125,1); nt.links.new(mz.outputs[2],em.inputs[0])
bpy.ops.mesh.primitive_cylinder_add(radius=30,depth=60,vertices=128,location=(0,0,0),end_fill_type='NOTHING'); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(fo)
luz((3.5,-3.,.6),(0,.5,-.4),26,2.5,(.8,.9,1.),2.5)

# las lámparas no se reflejan en el agua: solo tocan a la persona y a la barra
co_l=bpy.data.collections.new('toca'); s.collection.children.link(co_l)
for o in list(s.objects):
    if o.type in('MESH','CURVES') and o is not AGUA_O: co_l.objects.link(o)
for o in s.objects:
    if o.type=='LIGHT': o.light_linking.receiver_collection=co_l
