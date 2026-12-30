"""La letra chica de los dos logos, dibujada en su retícula (alto 68.6): medida en BY SANTUARIO, que es donde se ve más grande."""
from logo import *
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
Hc,Wc,V=68.6,42.2,15.4; a,b=15.5,53.1; m1,m2=26.6,41.9; R0=5.5
def caja(w,rs,h=Hc):
    p=[(0,0),(w,0),(w,h),(0,h)]; return Polygon(redondea(np.array(p,float),list(rs),6))
q=lambda x0,y0,x1,y1:box(x0,y0,x1,y1)
r=R0; D=Wc-V; mu=lambda x,y,s=3.2:Polygon([(x+.01,y-s),(x-s*.8,y),(x+.01,y+s)])   # la mordida de la B y la R
def LETRAS():
    G={}
    G['O']=caja(Wc,(r,r,r,r))-q(V,a,D,b); G['D']=caja(Wc,(0,r,r,0))-q(V,a,D,b); G['U']=caja(Wc,(0,0,r,r))-q(V,-1,D,b); G['N']=caja(Wc,(0,r,0,0))-q(V,a,D,99); G['I']=caja(15.1,(0,0,0,0)); G['L']=unary_union([q(0,0,V,Hc),q(0,b,Wc,Hc)])&caja(Wc,(0,0,0,0))
    G['A']=caja(Wc,(r,r,0,0))-q(V,a,D,m1)-q(V,m2,D,99); G['R']=caja(Wc,(0,r,0,0))-q(V,a,D,m1)-q(V,m2,D,99)-mu(Wc,34.2); G['B']=caja(Wc,(0,r,r,0))-q(V,a,D,m1)-q(V,m2,D,b)-mu(Wc,34.2); G['P']=unary_union([Polygon(redondea(np.array([(0,0),(Wc,0),(Wc,m2),(0,m2)],float),[0,r,r,0],6)),q(0,0,V,Hc)])-q(V,a,D,m1)
    G['T']=unary_union([q(0,0,Wc,a),q(13.5,0,28.8,Hc)]); G['E']=unary_union([q(0,0,V,Hc),q(0,0,Wc,a),q(0,m1,36,m2),q(0,b,Wc,Hc)]); G['H']=unary_union([q(0,0,V,Hc),q(D,0,Wc,Hc),q(0,m1,Wc,m2)])
    G['S']=Polygon(redondea(np.array([(0,0),(Wc,0),(Wc,21.5),(D,21.5),(D,a),(V,a),(V,m1),(Wc,m1),(Wc,Hc),(0,Hc),(0,46.8),(V,46.8),(V,b),(D,b),(D,m2),(0,m2)],float),[r,r,0,0,0,0,0,r,r,r,0,0,0,0,0,r],6)); G['C']=caja(Wc,(r,r,r,r))-q(V,a,D,b)-q(V,21.5,99,46.8)
    G['Y']=Polygon([(0,0),(16.6,0),(24.85,18.),(33.1,0),(49.7,0),(32.6,37.6),(32.6,Hc),(17.1,Hc),(17.1,37.6)])
    w=68.4; s2=11.1; M=caja(w,(r,r,0,0)); M=M-q(V,a,V+s2,99)-q(w-V-s2,a,w-V,99)-Polygon([(w/2-2.6,-.01),(w/2+2.6,-.01),(w/2,2.6)]); G['M']=M; from shapely import affinity as af; G['W']=af.scale(M,1,-1,origin=(0,Hc/2))
    return G
GL=LETRAS()
def polis(g):
    o=[]
    for p in (g.geoms if g.geom_type!='Polygon' else [g]): o.append((np.array(p.exterior.coords)[:-1],False)); o+=[(np.array(i.coords)[:-1],True) for i in p.interiors]
    return o
def texto(t,xs,y0,e,cur=None):
    o=[]
    for ch,x in zip(t,xs):
        for p,h in polis(GL[ch]):
            p=p*e+[x,0]; yy=p[:,1]+(y0 if cur is None else y0+cur*(p[:,0]-CX)**2); o.append((np.stack([p[:,0],yy],-1),h))
    return o
XB=(194.9,254.1,356.1,416.7,476.5,536.9,597.4,657.6,717.4,778.6,811.7); XC=(210.9,268.2,326.,384.1,424.,482.6,540.2,597.7,655.5,713.4,754.4,811.4)
def bylinea(): return texto('BYSANTUARIO',XB,380.3,1.)
def calis(): return texto('CALISTHENICS',XC,633.2,43.4/Hc,1.84e-4)
def lema(xs,y0,e): return texto('BUILDYOUROWNTEMPLE',xs,y0,e)
def comp(P,m,cj,z):
    K2=6; tam=m.shape; im=np.zeros((tam[0]*K2,tam[1]*K2),'u1')
    for p,h in P: cv2.fillPoly(im,[np.round((p*K2+(K2-1)/2)*16).astype(np.int32)],0 if h else 255,lineType=cv2.LINE_8,shift=4)
    g=cv2.GaussianBlur(cv2.resize(im,(tam[1],tam[0]),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),.75); x0,y0,x1,y1=cj; A,B=g[y0:y1,x0:x1],np.clip(m,0,1)[y0:y1,x0:x1]; print('media',round(float(abs(A-B).mean()),4)); return cv2.resize((np.dstack([A,B,A])*255).astype('u1'),None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC)
if __name__=='__main__':
    me=nivel(mascara('e.png','blanco'),'blanco'); C=sorted([(p[:,0].min(),p[:,0].max(),p[:,1].min(),p[:,1].max()) for p,h in contornos(me,(235,505,815,548)) if not h and len(p)>70]); C=[c for c in C if not 470<c[0]<555]; xs=[round(float(c[0]),1) for c in C]; print(len(C),xs,[round(float(c[1]-c[0]),1) for c in C],np.mean([c[2] for c in C]),np.mean([c[3] for c in C]))
    y0=np.mean([c[2] for c in C]); e=(np.mean([c[3] for c in C])-y0)/Hc; print('lema',y0,e)
    v=[comp(bylinea(),nivel(mascara('e.png','rojo'),'rojo'),(185,370,865,460),2),comp(lema(xs,y0,e),me,(235,505,815,548),2.4),comp(calis(),nivel(mascara('s.png','rojo'),'rojo'),(200,625,850,700),2)]
    s=53.65/68.7; XS=[(x-512.75)*s+521.8 for x in xs]; v.append(comp(lema(XS,(y0-527.75)*s+756.3,e*s),nivel(mascara('s.png','blanco'),'blanco'),(300,735,770,775),2.8))
    w=max(i.shape[1] for i in v); cv2.imwrite('v3.png',np.vstack([cv2.copyMakeBorder(i,0,14,0,w-i.shape[1],cv2.BORDER_CONSTANT) for i in v]))
