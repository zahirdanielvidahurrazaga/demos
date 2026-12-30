"""Hoja rápida para revisar posturas sin foto: malla sombreada de lado y de tres cuartos. python ve.py <ejercicio> [t t t]"""
import sys; from libre import *; from cuerpo import base; import cv2
from malla import normales
sys.path.insert(0,'/home/claude/persona/videos'); from poses import P as EJ
c=Cuerpo(); F=np.array(base()[1]['body']); T=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])
def cuadro_(k,t):
    E=EJ[k]
    if E.get('viejo'): return coloca(c,t,0.,0.)
    ps=E['p']; i=max(j for j,(u,_) in enumerate(ps) if u<=t+1e-9); i=min(i,len(ps)-2); a,b=ps[i],ps[i+1]; q=entre(a[1],b[1],(t-a[0])/(b[0]-a[0]))
    if E.get('pie'): q=pon_pie(c,q,*E['pie'])
    return coloca3(c,q)
def pinta(v,yaw,W=330,H=400,esc=None,cen=None):
    a=np.radians(yaw); atr=np.array([np.sin(a)*-1,0,-np.cos(a)]); der=np.array([-np.cos(a),0,np.sin(a)])   # cámara en atr; yaw 0 = de espaldas
    x=v@der; y=v[:,1]; z=v@atr; n=normales(v,F); 
    if cen is None: cen=((x.min()+x.max())/2,(y.min()+y.max())/2)
    esc=esc or min(W/(np.ptp(x)+.3),H/(np.ptp(y)+.3)); px=np.stack([(x-cen[0])*esc+W/2,H/2-(y-cen[1])*esc],1)
    L=n_(der*-.5+np.array([0,.6,0])+atr*.7); s=np.clip(n@L,0,1)*.8+.2; im=np.full((H,W),24,np.uint8); fz=z[T].mean(1); fr=((px[T[:,1],0]-px[T[:,0],0])*(px[T[:,2],1]-px[T[:,0],1])-(px[T[:,2],0]-px[T[:,0],0])*(px[T[:,1],1]-px[T[:,0],1]))
    o=np.argsort(fz); 
    if np.sum(fr<0)>np.sum(fr>0): pass
    for t in o: cv2.fillConvexPoly(im,np.int32(px[T[t]]*16),int(s[T[t]].mean()*255),cv2.LINE_8,4)
    g=lambda y_: int(H/2-(y_-cen[1])*esc)
    return im,g
if __name__=='__main__':
    for k in sys.argv[1].split(','):
        E=EJ[k]; ts=[float(x) for x in sys.argv[2:]] or [0,.5,1]; fi=[]
        for t in ts:
            R,Pp,e=cuadro_(k,t); v=piel(c,R,Pp); col=[]
            for yw in (90,E['cam'][0]):
                im,g=pinta(v,yw); 
                if yw==90: y0=g(0.); cv2.line(im,(0,y0),(330,y0),90,1)
                col.append(im)
            fi.append(np.vstack(col)); print(k,t,'miny',v[:13380,1].min().round(3),{L:(round(float(e[L]['falta']),3),round(float(e[L].get('codo',0)),1),[round(float(z)) for z in e[L]['tw']]) for L in 'L'},'hombro',Pp['upperarm01.L'].round(2),'muñeca',Pp['wrist.L'].round(2),'dedo pie',Pp['toe3-1.L'].round(3))
        cv2.imwrite(f'/tmp/ve-{k}.png',np.hstack(fi))
