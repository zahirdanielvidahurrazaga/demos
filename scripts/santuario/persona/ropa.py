# El short: sale de la malla auxiliar, se le da vuelo y se simula la tela sobre el cuerpo en movimiento.
import bpy, sys, numpy as np
sys.path.insert(0,'.')
d=np.load('ropa_in.npz'); P=d['P']; RR=d['R']; F=d['F']; C=d['C']; pin=d['pin']; NF=len(P); VU=3
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.fps=25; s.frame_start=1; s.frame_end=NF*VU+30
g=lambda a:np.asarray(a,'f8')[:,[0,2,1]]*[1,-1,1]
def malla(n,cu,f):
    me=bpy.data.meshes.new(n); me.from_pydata(g(cu[0]),[],[tuple(int(i) for i in a) for a in f]); o=bpy.data.objects.new(n,me); s.collection.objects.link(o); o.shape_key_add(name='b')
    for k in range(NF):
        sk=o.shape_key_add(name=f'k{k}',from_mix=False); sk.data.foreach_set('co',g(cu[k]).ravel().astype('f4')); 
    ks=me.shape_keys.key_blocks
    for k in range(NF):
        kb=ks[f'k{k}']
        for r in range(-1,VU+1):
            b=30+r*NF+k+1
            for fr,va in ((b-1,0),(b,1),(b+1,0)): 
                if fr>=-1: kb.value=va; kb.keyframe_insert('value',frame=fr)
    return o
cu=malla('cuerpo',P,C); ro=malla('ropa',RR,F)
cu.modifiers.new('c','COLLISION'); cu.collision.thickness_outer=.004; cu.collision.cloth_friction=1.5
vg=ro.vertex_groups.new(name='pin')
for i,w in enumerate(pin):
    if w>0: vg.add([i],float(w),'REPLACE')
m=ro.modifiers.new('t','CLOTH'); k=m.settings; k.quality=8; k.mass=.22; k.tension_stiffness=18; k.compression_stiffness=14; k.shear_stiffness=6; k.bending_stiffness=.35; k.air_damping=3.; k.vertex_group_mass='pin'; k.pin_stiffness=1.
k.tension_damping=8;k.compression_damping=8;k.shear_damping=6;k.bending_damping=.6
m.collision_settings.distance_min=.004; m.collision_settings.collision_quality=4; m.collision_settings.use_self_collision=True; m.collision_settings.self_distance_min=.003
m.point_cache.frame_start=1; m.point_cache.frame_end=s.frame_end
out=[]
for f in range(1,s.frame_end+1):
    s.frame_set(f)
    if f>30+(VU-2)*NF:
        e=ro.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; a=np.empty(len(e.vertices)*3,'f4'); e.vertices.foreach_get('co',a); a=a.reshape(-1,3); out.append(np.stack([a[:,0],a[:,2],-a[:,1]],1))
out=np.array(out); print('cuadros',out.shape); np.savez('ropa_out.npz',V=out,F=F)
