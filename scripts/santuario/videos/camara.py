"""Guarda la cámara de un ejercicio para exacto.py. Se corre dentro de graba.py: graba.py <ejercicio> 0 --px 960 --ex "exec(open('camara.py').read())". Con APARATO=1 también mide dónde está el aparato, para los que tienen una barra por delante (fondoSolo)."""
import os; VC="/home/claude/persona/videos/cam/"
if os.environ.get("APARATO"):
    import numpy as _n
    from mathutils.bvhtree import BVHTree as _B
    bpy.context.view_layer.update(); _dg=bpy.context.evaluated_depsgraph_get(); _v=[];_f=[]
    for o in cp.objects:
        if o in (cu,ro) or o.name=='pelo' or o.type!='MESH': continue
        e=o.evaluated_get(_dg); m=e.to_mesh(); b=len(_v); _v+=[e.matrix_world@q.co for q in m.vertices]; _f+=[[b+i for i in p.vertices] for p in m.polygons]; print('pieza',o.name,len(m.polygons)); e.to_mesh_clear()
    _t=_B.FromPolygons(_v,_f); W=AR.px; f=cam.lens/cam.sensor_width*W; M=co.matrix_world; R=M.to_3x3(); O=M.translation; D=_n.full((W,W),99,'f4')
    for y in range(W):
        for x in range(W):
            d=Vector(((x+.5-W/2)/f,-(y+.5-W/2)/f,-1.)); h=_t.ray_cast(O,(R@d).normalized())
            if h[0] is not None: D[y,x]=h[3]/d.length
    _n.savez_compressed(VC+AR.k+'-a.npz',D=D); print('APARATO',AR.k,(D<90).mean(),flush=True); sys.exit()
import numpy as _n
bpy.context.view_layer.update()
_n.savez(VC+AR.k+'.npz',M=_n.array(co.matrix_world),lens=cam.lens,sw=cam.sensor_width,usC=usC,F=F_,RF=d['RF'],usR=usR)
print('CAMARA',AR.k,flush=True); sys.exit()
