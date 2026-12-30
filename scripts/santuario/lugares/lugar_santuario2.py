# Santuario, la clase: negro, una barra larga y una sola tira de luz arriba. Lo que no toca la luz se pierde: así se ve foto y no muñeco
bg.inputs[0].default_value=(.0012,.0012,.0014,1); BR=cil(.021,-9,globals().get('FINB',9),rojo)
pm=simple('piso',(.0030,.0030,.0033),.30); b_=pm.node_tree.nodes['Principled BSDF']; b_.inputs['Specular IOR Level'].default_value=.55; n_=nodo(pm.node_tree,'ShaderNodeTexNoise'); n_.inputs['Scale'].default_value=1.1; n_.inputs['Detail'].default_value=11; co_=nodo(pm.node_tree,'ShaderNodeNewGeometry'); pm.node_tree.links.new(co_.outputs['Position'],n_.inputs['Vector']); r__=nodo(pm.node_tree,'ShaderNodeMapRange'); r__.inputs[1].default_value=.3; r__.inputs[2].default_value=.7; r__.inputs[3].default_value=.07; r__.inputs[4].default_value=.30; pm.node_tree.links.new(n_.outputs[0],r__.inputs[0]); pm.node_tree.links.new(r__.outputs[0],b_.inputs['Roughness'])
PISO_O=plano(60,(0,0,-2.42),(0,0,0),pm)
P_=dict(clave=330,orilla=520,arriba=120,suave=5); P_.update(globals().get('LUZ',{}))
luz((-3.2,-1.55,1.75),(-3.2,.05,-.75),P_['clave'],9.4,(1,.965,.925),.22)      # la tira: casi arriba, un poco atrás de ellos; roza la espalda
luz((-3.2,2.5,.95),(-3.2,0,-.75),P_['orilla'],9.4,(1,.945,.90),.30)            # enfrente de ellos: dibuja la orilla
luz((-3.2,.35,2.6),(-3.2,0,-.4),P_['arriba'],9.4,(1,1,1),.20)
luz((3.2,-5.2,-.4),(-1.6,0,-.9),P_['suave'],3.4,(.86,.90,1.),2.4)
co_l=bpy.data.collections.new('toca'); s.collection.children.link(co_l)
for o in list(s.objects):
    if o.type in('MESH','CURVES') and o is not PISO_O: co_l.objects.link(o)
for o in list(s.objects):
    if o.type=='LIGHT': o.light_linking.receiver_collection=co_l
