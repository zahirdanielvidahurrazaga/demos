"""Lo que no trae Blender: la malla de la playera (delantero y espalda cosidos) y el símbolo como imagen."""
import numpy as np,re,cv2
from scipy.spatial import Delaunay
L=re.search(r'"simbolo":\{"w":([\d.]+),"h":([\d.]+),"aguja":"([^"]+)","punto":\[([^\]]+)\]',open('/home/claude/demos/src/demo/santuario/marcas.js').read()); w,h=float(L[1]),float(L[2]); px,py,pr=map(float,L[4].split(','))
P=[]; cur=np.zeros(2)
for c,a in re.findall(r'([MLQCZ])([^MLQCZ]*)',L[3]):
    n=np.array(re.findall(r'-?[\d.]+',a),float).reshape(-1,2)
    if c in'ML': [P.append(q) for q in n]; cur=n[-1]
    elif c=='Q':
        for i in range(0,len(n),2): b,e=n[i],n[i+1]; P+=[(1-t)**2*cur+2*t*(1-t)*b+t*t*e for t in np.linspace(.1,1,10)]; cur=e
    elif c=='C':
        for i in range(0,len(n),3): b,d,e=n[i:i+3]; P+=[(1-t)**3*cur+3*t*(1-t)**2*b+3*t*t*(1-t)*d+t**3*e for t in np.linspace(.05,1,20)]; cur=e
P=np.array(P); S=1000/h; W=int(w*S)+40; im=np.zeros((1040,W,4),'u1')
for nom,col in(('claro',(244,244,242)),('oscuro',(16,16,14))):
    m=np.zeros((1040*2,W*2),'u1'); cv2.fillPoly(m,[((P*S+20)*2).astype(int)],255,cv2.LINE_AA); r=np.zeros_like(m); cv2.circle(r,(int((px*S+20)*2),int((py*S+20)*2)),int(pr*S*2),255,-1,cv2.LINE_AA); m,r=[cv2.resize(x,(W,1040),interpolation=cv2.INTER_AREA) for x in(m,r)]
    o=np.zeros((1040,W,4),'f4'); o[...,:3]=col; k=r[...,None]/255; o[...,:3]=o[...,:3]*(1-k)+np.array((38,38,190.))*k; o[...,3]=np.maximum(m,r); cv2.imwrite(f'simbolo-{nom}.png',o.astype('u1'))
# playera: media silueta (x,y) en metros, y arriba
cur=lambda a,b,c,n:[tuple((1-t)**2*np.array(a)+2*t*(1-t)*np.array(b)+t*t*np.array(c)) for t in np.linspace(0,1,n)]
cuello=.085; medio=[(0,-.36),(.262,-.365)]+cur((.262,-.365),(.256,0),(.252,.155),16)[1:]+cur((.252,.155),(.30,.12),(.395,.045),10)[1:]+[(.475,.165)]+cur((.475,.165),(.36,.30),(.215,.345),12)[1:]+[(cuello,.375)]
def dentro(pt,pol): return cv2.pointPolygonTest(pol.astype('f4').reshape(-1,1,2),(float(pt[0]),float(pt[1])),True)
def densa(p,d=.011):
    o=[]
    for a,b in zip(p[:-1],p[1:]): a,b=np.array(a),np.array(b); n=max(1,round(np.linalg.norm(b-a)/d)); o+=[a+(b-a)*i/n for i in range(n)]
    return o+[np.array(p[-1])]
V=[];F=[];cose={}
def cara(baja,z,sg):
    esc=cur((cuello,.375),(cuello*.72,.375-baja),(0,.375-baja),10); d=densa(medio+esc[1:]); izq=[np.array([-q[0],q[1]]) for q in d[::-1]][1:-1]; B=np.array(d+izq); g=np.arange(-.5,.5,.011); G=np.array([(x+(.0055 if j%2 else 0),y) for j,y in enumerate(np.arange(-.38,.40,.0095)) for x in g]); G=np.array([q for q in G if dentro(q,B)>.0065])
    T=np.vstack([B,G]); t=[f for f in Delaunay(T).simplices if dentro(T[f].mean(0),B)>0]; ids=[]
    for i,q in enumerate(T):
        borde=i<len(B); ab=abs(q[0]); abierto=q[1]<-.355 or (ab>.394 and .044<q[1]<.166 and abs((q[1]-.045)*(.475-.395)-(ab-.395)*(.165-.045))<2e-3) or (ab<cuello-1e-4 and q[1]>.2); k=(round(q[0],4),round(q[1],4))
        if borde and not abierto and k in cose: ids.append(cose[k]); continue
        V.append((q[0],z*(0 if borde and not abierto else 1),q[1])); ids.append(len(V)-1)
        if borde and not abierto: cose[k]=ids[-1]
    for f in t:
        a,b,c=[ids[i] for i in f]; u=T[f[1]]-T[f[0]]; v=T[f[2]]-T[f[0]]; F.append((a,b,c) if (u[0]*v[1]-u[1]*v[0])*sg>0 else (a,c,b))
    return
cara(.105,-.012,1); cara(.028,.012,-1); np.savez('playera.npz',V=np.array(V),F=np.array(F)); print(len(V),len(F),len(cose))
