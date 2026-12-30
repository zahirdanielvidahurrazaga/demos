"""La aguja: media figura medida y su espejo. El lado de adentro es curvo: se ajusta con dos curvas."""
from glifos import *
m=nivel(mascara('s.png','blanco'),'blanco'); P=[p for p,h in contornos(m,(400,20,650,440)) if not h][0]; cx=521.63
Q=P.copy(); Q[:,0]=np.abs(Q[:,0]-cx)   # las dos mitades juntas
bez=lambda p,n=40:(lambda t:(1-t)**3*p[0]+3*t*(1-t)**2*p[1]+3*t*t*(1-t)*p[2]+t**3*p[3])(np.linspace(0,1,n)[:,None])
def media(v):
    tip,hw,hy,fx,fy,r1,ix,r2,jx,jy,kx,ky,ox,oy,ty=v
    # punta → hombro → pie de afuera (redondo) → pie de adentro (redondo) → curva → arco de arriba
    A=np.array([0,tip]); B=np.array([hw,hy]); C=np.array([fx,fy]); D=np.array([ix,fy]); 
    u=(B-C)/np.linalg.norm(B-C); w=np.array([jx,jy])-D; w/=np.linalg.norm(w)
    c1=[A,B]; p1=C+u*r1; p2=C-np.array([1.,0])*min(r1*.9,40); q1=D+np.array([1.,0])*r2; q2=D+w*r2
    k=lambda a,b,c,n=10:np.array([(1-t)**2*a+2*t*(1-t)*b+t*t*c for t in np.linspace(0,1,n)])
    return dict(A=A,B=B,p1=p1,C=C,p2=p2,q1=q1,D=D,q2=q2,J=np.array([jx,jy]),K=np.array([kx,ky]),O=np.array([ox,oy]),T=np.array([0,ty]))
def linea(v):
    z=media(v); k=lambda a,b,c,n=12:np.array([(1-t)**2*a+2*t*(1-t)*b+t*t*c for t in np.linspace(0,1,n)]); seg=lambda a,b,n=60:np.array([a+(b-a)*t for t in np.linspace(0,1,n)])
    # J: inicio de la curva; K: donde empieza el redondeo de arriba; O: control
    dJ=(z['J']-z['D']); dJ/=np.linalg.norm(dJ); L=np.linalg.norm(z['K']-z['J']); c1=z['J']+dJ*L/3; dK=z['O']-z['K']; dK/=np.linalg.norm(dK); c2=z['K']-dK*L/3
    top=bez([z['K'],z['K']+dK*np.linalg.norm(z['O']-z['K'])*.9,np.array([z['O'][0]*.75,z['T'][1]]),z['T']],24)
    return np.vstack([seg(z['A'],z['B'],140),seg(z['B'],z['p1'],90),k(z['p1'],z['C'],z['p2']),seg(z['p2'],z['q1'],30),k(z['q1'],z['D'],z['q2']),seg(z['q2'],z['J'],24),bez([z['J'],c1,c2,z['K']],40),top]),(z,c1,c2,dK)
from scipy.spatial import cKDTree
def err(v):
    l,_=linea(v); d,_=cKDTree(l).query(Q[Q[:,1]>45]); d2,_=cKDTree(Q).query(l); return np.concatenate([d,d2*.7*(l[:,1]>45)])
v0=[33.5,28.3,296.85,109.3,421.,6.,72.,14.,41.,380.,13.,344.5,6.,337.,336.6]
R=least_squares(err,v0,loss='soft_l1',f_scale=.3); v=R.x; print(np.round(v,2),'err medio',np.mean(err(v)).round(3),'max',np.max(err(v)).round(2))
Z=linea(v)[1]; 
def figura():
    l,_=linea(v); l=l[1:]; d=np.stack([cx+l[:,0],l[:,1]],-1); i=np.stack([cx-l[::-1,0],l[::-1,1]],-1); return np.vstack([[[cx,v[0]]],d,i[1:]])
if __name__=='__main__':
    np.savez('aguja.npz',v=v)
    f=figura(); g=comp([(f,False)],m,(400,20,650,440),4); cv2.imwrite('v4.png',np.hstack([g[:900],np.vstack([g[900:],np.zeros((900-(g.shape[0]-900),g.shape[1],3),'u1')])[:900]]))
