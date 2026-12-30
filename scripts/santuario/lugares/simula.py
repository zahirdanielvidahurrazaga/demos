"""Playera sin mangas con tela de verdad: python simula.py 9 [holgura] → p-t9.npz con P_tanque simulada (la vieja queda en P_vieja)"""
import bpy,sys,numpy as np,time
SI='/home/claude/persona/sitio/'; k=sys.argv[1]; hol=float(sys.argv[2]) if len(sys.argv)>2 else .16; CU=int(sys.argv[3]) if len(sys.argv)>3 else 70
d=dict(np.load(SI+f'p-t{k}.npz')); fi=np.load('/home/claude/persona/foto/an/fijo.npz'); V=d['V'].astype('f8'); F=fi['F']; rep=fi['rep']; P=d.get('P_vieja',d['P_tanque']).astype('f8'); Q=d['Q_tanque']; Ft=d['F_tanque']
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.fps=25
g=lambda a:np.asarray(a,'f8')[:,[0,2,1]]*[1,-1,1]
def malla(n,v,f):
    us=np.unique(f); q=-np.ones(len(v),np.int64); q[us]=np.arange(len(us)); me=bpy.data.meshes.new(n); me.from_pydata(g(v[us]),[],[tuple(int(i) for i in a) for a in q[f]]); o=bpy.data.objects.new(n,me); s.collection.objects.link(o); return o,us
# cuerpo cerca de la tela, más ligero
b=(V[np.unique(Ft)].min(0)-.07,V[np.unique(Ft)].max(0)+.07); ce=V[F].mean(1); fb=F[((ce>b[0])&(ce<b[1])).all(1)]; cu,_=malla('cuerpo',V,fb)
m=cu.modifiers.new('d','DECIMATE'); m.ratio=.22; bpy.context.view_layer.objects.active=cu; bpy.ops.object.modifier_apply(modifier='d'); print('cuerpo',len(cu.data.polygons))
cu.modifiers.new('c','COLLISION'); cu.collision.thickness_outer=.003; cu.collision.cloth_friction=6.
# la tela arranca despegada del cuerpo
nn=np.zeros_like(P); a_=P[Ft]; n_=np.cross(a_[:,2]-a_[:,0],a_[:,3]-a_[:,1]); 
for i in range(4): np.add.at(nn,Ft[:,i],n_)
nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-12)
to,us=malla('tela',P+nn*(.004+.022*np.clip((rep[:,1].max()*0+rep[np.unique(Ft)][:,1].max()-rep[:,1])/.45,0,1)**1.3)[:,None],Ft); F0=np.array([v.co for v in to.data.vertices]); mo=to.modifiers.new('u','DECIMATE'); mo.decimate_type='UNSUBDIV'; mo.iterations=1; bpy.context.view_layer.objects.active=to; bpy.ops.object.modifier_apply(modifier='u'); C0=np.array([v.co for v in to.data.vertices]); print('tela',len(F0),'->',len(C0),flush=True)
def cerca(a,b,k=1):
    # vecinos sin scipy, por bloques
    I=[];D=[]
    for i in range(0,len(b),2000):
        d2=((b[i:i+2000,None]-a[None])**2).sum(2); j=np.argpartition(d2,k,1)[:,:k]; I.append(j); D.append(np.take_along_axis(d2,j,1))
    return np.concatenate(D)**.5,np.concatenate(I)
ia=cerca(F0,C0,1)[1][:,0]; y=rep[us][ia][:,1]; t=np.clip((y.max()-y)/(y.max()-y.min()),0,1)
hg=to.vertex_groups.new(name='hol'); pg=to.vertex_groups.new(name='pin')
for i,v in enumerate(t): hg.add([i],float(v**.8),'REPLACE')
for i in np.where(y>y.max()-.045)[0]: pg.add([int(i)],.85,'REPLACE')
m=to.modifiers.new('t','CLOTH'); q=m.settings; q.quality=7; q.mass=.12; q.tension_stiffness=14; q.compression_stiffness=14; q.shear_stiffness=5; q.bending_stiffness=.012; q.air_damping=2.; q.vertex_group_mass='pin'; q.pin_stiffness=1.
q.vertex_group_shrink='hol'; q.shrink_min=-.02; q.shrink_max=-hol; q.tension_damping=6; q.compression_damping=6; q.bending_damping=.4
c=m.collision_settings; c.distance_min=.003; c.collision_quality=3; c.use_self_collision=False; c.self_distance_min=.0025; m.point_cache.frame_start=1; m.point_cache.frame_end=CU
t0=time.time()
for f in range(1,CU+1):
    s.frame_set(f)
    if f%10==0: print(f,round(time.time()-t0),flush=True)
e=to.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; a=np.empty(len(e.vertices)*3,'f4'); e.vertices.foreach_get('co',a); a=a.reshape(-1,3); mv=a-C0; D_,I_=cerca(C0,F0,4); w=1/(D_+.0008)**2; w/=w.sum(1,keepdims=True); a=F0+(mv[I_]*w[...,None]).sum(1); X=P.copy(); X[us]=np.stack([a[:,0],a[:,2],-a[:,1]],1)
print(k,'segundos',round(time.time()-t0),'movio',np.abs(X[us]-P[us]).max(),np.linalg.norm(X[us]-P[us],axis=1).mean()); d['P_vieja']=P.astype('f4'); d['P_tanque']=X.astype('f4'); np.savez(SI+f'p-t{k}.npz',**d)
