# Santuario: negro, una sola barra larga y luz blanca dura desde arriba
bg.inputs[0].default_value=(.0014,.0014,.0016,1); cil(.021,-9,9,rojo)
pm=simple('piso',(.0035,.0035,.0038),.34); pm.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.22; n_=nodo(pm.node_tree,'ShaderNodeTexNoise'); n_.inputs['Scale'].default_value=1.4; n_.inputs['Detail'].default_value=9; co_=nodo(pm.node_tree,'ShaderNodeNewGeometry'); pm.node_tree.links.new(co_.outputs['Position'],n_.inputs['Vector']); r__=nodo(pm.node_tree,'ShaderNodeMapRange'); r__.inputs[1].default_value=.3; r__.inputs[2].default_value=.7; r__.inputs[3].default_value=.22; r__.inputs[4].default_value=.46; pm.node_tree.links.new(n_.outputs[0],r__.inputs[0]); pm.node_tree.links.new(r__.outputs[0],pm.node_tree.nodes['Principled BSDF'].inputs['Roughness'])
PISO_O=plano(60,(0,0,-2.42),(0,0,0),pm)
for KK,x_,o_ in GENTE:
    luz((x_-1.5,-1.1,1.9),(x_,-.1,-.55),150*o_.get('luz',1),.30,(1,.965,.93),.8); luz((x_+1.6,1.3,.9),(x_,0,-.6),105*o_.get('luz',1),.30,(1,.94,.88),1.4)

co_l=bpy.data.collections.new('toca'); s.collection.children.link(co_l); co_p=bpy.data.collections.new('suelo'); s.collection.children.link(co_p); co_p.objects.link(PISO_O)
for o in list(s.objects):
    if o.type in('MESH','CURVES') and o is not PISO_O: co_l.objects.link(o)
for o in list(s.objects):
    if o.type=='LIGHT': o.light_linking.receiver_collection=co_l
for x_ in (0,-2.7,-5.4): l_=luz((x_,.6,2.6),(x_,.5,-2.4),260,.9,(1,.97,.94)); l_.light_linking.receiver_collection=co_p
