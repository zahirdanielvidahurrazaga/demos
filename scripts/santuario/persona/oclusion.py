# Oclusión por vértice en tres alturas: python (blender) oclusion.py
import bpy, numpy as np, json, math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
d=np.load('oc_in.npz'); L=json.load(open('letras.json')); H=L['ALTO']; B=L['BARRA']; rng=np.random.default_rng(3)
M=72; z=np.sqrt(1-(np.arange(M)+.5)/M); ph=np.pi*(1+5**.5)*np.arange(M); D=np.stack([np.cos(ph)*np.sqrt(1-z*z),np.sin(ph)*np.sqrt(1-z*z),z],1)
def ao(v,n,arb,mx=1.6):
    r=np.empty(len(v))
    for i in range(len(v)):
        nn=n[i]; t=np.cross(nn,[.3,.8,.5]); t/=np.linalg.norm(t); b=np.cross(nn,t); dd=D[:,:1]*t+D[:,1:2]*b+D[:,2:]*nn; o=Vector(v[i]+nn*.0025); s=0
        for q in dd:
            h=arb.ray_cast(o,Vector(q),mx)
            if h[3] is not None: s+=1-(h[3]/mx)**.5*.75
        r[i]=1-s/M
    return r
def caja(x0,x1,y0,y1,z0,z1):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]; return v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
out=[];outr=[]
for k in range(3):
    vs=[tuple(x) for x in d['V'][k]]; fs=[tuple(int(i) for i in f) for f in d['C']]; o=len(vs); vs+=[tuple(x) for x in d['Rp'][k]]; fs+=[tuple(int(i)+o for i in f) for f in d['RF']]
    n=20; o=len(vs)
    for x in(-.68,.68): vs+=[(x,B/2*math.cos(a),B/2*math.sin(a)) for a in np.linspace(0,2*np.pi,n,endpoint=False)]
    fs+=[(o+i,o+(i+1)%n,o+n+(i+1)%n,o+n+i) for i in range(n)]
    a,b=caja(-.135,.135,-H+B/2,B/2,.14,.26); o=len(vs); vs+=a; fs+=[tuple(i+o for i in f) for f in b]
    arb=BVHTree.FromPolygons(vs,fs,epsilon=0.); out.append(ao(d['V'][k],d['n'][k],arb)); outr.append(ao(d['Rp'][k],d['nr'][k],arb)); print(k,out[-1].min(),out[-1].mean(),outr[-1].mean(),flush=True)
np.savez('oc_out.npz',A=np.array(out),R=np.array(outr))
