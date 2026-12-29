# Luz del piso y el muro (sin color): python luzpiso.py <SANTUARIO|ELITE> <h|v> ancho alto muestras
import bpy,sys,math,json,numpy as np
from mathutils import Vector
PAL,FO,W,Hh,MUE=sys.argv[1:6]; W=int(W);Hh=int(Hh);MUE=int(MUE); S=PAL=='SANTUARIO'
L=json.load(open('letras.json')); K=json.load(open('piso.json')); H=L['ALTO']; B=L['BARRA']; ATR=L['ATRAS']; FON=L['FONDO']
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
m=bpy.data.materials.new('p'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.42,.42,.42,1); b.inputs['Roughness'].default_value=1; b.inputs['Specular IOR Level'].default_value=0
im=bpy.data.images.new('luz',W,Hh,float_buffer=True); nt=m.node_tree.nodes.new('ShaderNodeTexImage'); nt.image=im; m.node_tree.nodes.active=nt
le=bpy.data.materials.new('l'); le.use_nodes=True; q=le.node_tree.nodes['Principled BSDF']; q.inputs['Base Color'].default_value=(.03,.03,.03,1) if S else (.08,.1,.13,1); q.inputs['Roughness'].default_value=.4
def placa(c,x,y,z,prof,y0):
    cu=bpy.data.curves.new('p','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=prof/2; sp=cu.splines.new('POLY'); sp.points.add(len(c)-1)
    for p,(a,b_) in zip(sp.points,c): p.co=(a,b_,0,1)
    sp.use_cyclic_u=True; o=bpy.data.objects.new('p',cu); s.collection.objects.link(o); o.rotation_euler=(math.pi/2,0,0); o.location=(x,y0,z); cu.materials.append(le)
for o in L[FO][PAL]:
    for c in o['p']: placa(c,o['x'],0,o['y'],FON,ATR)
# él, a media altura, y la barra
oc=np.load('oc_in.npz'); base=H-B/2+(H+.3 if FO=='v' else 0)
for V,F in ((oc['V'][1],oc['C']),(oc['Rp'][1],oc['RF'])):
    me=bpy.data.meshes.new('el'); me.from_pydata(np.stack([-V[:,0],V[:,2],V[:,1]+base],1),[],[tuple(int(i) for i in f) for f in F]); o=bpy.data.objects.new('el',me); s.collection.objects.link(o)
bpy.ops.mesh.primitive_cylinder_add(radius=B/2,depth=1.36,location=(0,0,base),rotation=(0,math.pi/2,0)); bpy.ops.object.select_all(action='DESELECT')
x0,x1=K['x0'],K['x1']; pts=K['perfil']; u=[p[2] for p in pts]
vs=[];uv=[]
for y,z,t in pts:
    for i in (0,1): vs.append(((x0,x1)[i],y,z)); uv.append((i,t))
me=bpy.data.meshes.new('c'); fs=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pts)-1)]; me.from_pydata(vs,[],fs); ul=me.uv_layers.new(name='u')
for lo in me.loops: ul.data[lo.index].uv=uv[lo.vertex_index]
o=bpy.data.objects.new('c',me); s.collection.objects.link(o); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(m)
def luz(p,mi,e,t,spot=None):
    l=bpy.data.lights.new('l','SPOT' if spot else 'AREA'); l.energy=e
    if spot: l.spot_size=math.radians(spot[0]); l.spot_blend=spot[1]; l.shadow_soft_size=t
    else: l.size=t
    q=bpy.data.objects.new('l',l); q.location=p; q.rotation_mode='QUATERNION'; q.rotation_quaternion=(Vector(mi)-Vector(p)).to_track_quat('-Z','Y'); s.collection.objects.link(q)
for x in K['luces'][FO][PAL]: luz(*x)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; a=K['ambiente'][PAL]; w.node_tree.nodes['Background'].inputs[0].default_value=(a,a,a,1)
s.render.engine='CYCLES'; s.cycles.samples=MUE; s.cycles.max_bounces=3; s.render.bake.margin=4
bpy.context.view_layer.objects.active=o; o.select_set(True); s.render.bake.use_pass_direct=True; s.render.bake.use_pass_indirect=True; s.render.bake.use_pass_color=False
bpy.ops.object.bake(type='DIFFUSE'); p=np.array(im.pixels[:],'f4').reshape(Hh,W,4)[::-1,:,:3].mean(2); np.save(f'piso-{PAL}-{FO}.npy',p); print('luz',p.min(),p.max(),np.percentile(p,[5,50,95]))
