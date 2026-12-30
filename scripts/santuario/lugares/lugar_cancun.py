# Cancún: pared encalada, sol de mediodía y sombra de palma
bg.inputs[0].default_value=(.42,.56,.72,1); bg.inputs[1].default_value=.55; cil(.021,-.95,.95,rojo); YP=.30
for x_ in (-.80,.80): soporte(x_,YP)
pa=concreto('pared',(.80,.77,.71),.85,1.); plano(40,(0,YP,0),(math.pi/2,0,0),pa); 
import numpy as np
rg=np.random.default_rng(5)
def palma(ox,oy,oz,ang,largo=2.6,n=46,caida=.55):
    """una hoja: nervio curvo y foliolos a los dos lados"""
    vs,fs=[],[]; t=np.linspace(0,1,n); d_=np.array([math.cos(ang),0,math.sin(ang)]); up=np.array([0,0,1.]); P=[np.array([ox,oy,oz])+d_*largo*a-up*caida*largo*a*a for a in t]
    for i in range(2,n-1):
        T=P[i+1]-P[i]; T/=np.linalg.norm(T); N=np.cross(T,[0,1,0]); l=.62*math.sin(math.pi*min(1,(i/n)*.93+.07))**.7*largo*.42
        for sg in (-1,1):
            q=N*sg*.80+T*.62+np.array([0,rg.normal(0,.12),-.18]); q/=np.linalg.norm(q); a=P[i]; m=a+q*l*.45+T*.006; f=a+q*l*rg.uniform(.86,1.05)-up*.05*l; an_=T*.017*largo/2.6; k=len(vs); vs+=[a-an_*.5,a+an_*.5,m+an_,f,m-an_]; fs.append((k,k+1,k+2,k+3,k+4))
    me=bpy.data.meshes.new('palma'); me.from_pydata([tuple(map(float,v)) for v in vs],[],fs); o=bpy.data.objects.new('palma',me); s.collection.objects.link(o); o.visible_camera=False; me.materials.append(simple('hoja',(.05,.12,.03),.6)); return o
SOL=Vector((-1.35,-1.75,1.95)).normalized()
for (hx,hz,an,la) in HOJAS if 'HOJAS' in globals() else [(-1.9,1.2,-.35,2.3),(-2.1,1.35,-.95,2.2),(1.9,1.45,3.55,2.3),(2.2,1.5,2.95,2.4)]: q=Vector((hx,YP,hz))+SOL*2.4; palma(q.x,q.y,q.z,an,la)
l=luz(tuple(SOL*10),(0,0,0),4.6,math.radians(.5),(1,.93,.82),tipo='SUN')
