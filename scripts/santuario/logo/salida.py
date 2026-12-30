"""Escribe los logos: svg sueltos, logos.js para el sitio y letras3.json para la portada en 3D."""
import os
from simbolo import figura, linea, v as VS, cx, Z
from glifos import *
n1=lambda x:('%.1f'%x).rstrip('0').rstrip('.').replace('-0.','-.').lstrip('0') if abs(x)<1 and x!=0 else ('%.1f'%x).rstrip('0').rstrip('.')
n1=lambda x:(lambda s:'0' if s in('-0','') else s)(('%.1f'%x).rstrip('0').rstrip('.'))
def camino(p,r,ox=0,oy=0):
    """polígono con esquinas redondeadas, con curvas de verdad"""
    if r is None: return 'M'+'L'.join(f'{n1(a-ox)} {n1(b-oy)}' for a,b in p)+'Z'
    s=''; N=len(p)
    for i in range(N):
        a,b,c=p[i-1],p[i],p[(i+1)%N]; u=a-b; w=c-b; lu,lw=np.linalg.norm(u),np.linalg.norm(w); u,w=u/lu,w/lw; an=np.arccos(np.clip(u@w,-1,1)); t=min(r[i]/np.tan(an/2),lu*.48,lw*.48); q=[b+u*t,b,b+w*t]
        if t<.05: s+=('L' if s else 'M')+f'{n1(b[0]-ox)} {n1(b[1]-oy)}'; continue
        s+=('L' if s else 'M')+f'{n1(q[0][0]-ox)} {n1(q[0][1]-oy)}Q{n1(b[0]-ox)} {n1(b[1]-oy)} {n1(q[2][0]-ox)} {n1(q[2][1]-oy)}'
    return s+'Z'
def simbolo(ox,oy):
    z,c1,c2,dK=Z; f=lambda q,s:f'{n1(cx+s*q[0]-ox)} {n1(q[1]-oy)}'; k1=z['K']+dK*np.linalg.norm(z['O']-z['K'])*.9; k2=np.array([z['O'][0]*.75,z['T'][1]])
    d='M'+f(z['A'],1)+'L'+f(z['B'],1)+'L'+f(z['p1'],1)+'Q'+f(z['C'],1)+' '+f(z['p2'],1)+'L'+f(z['q1'],1)+'Q'+f(z['D'],1)+' '+f(z['q2'],1)+'L'+f(z['J'],1)+'C'+f(c1,1)+' '+f(c2,1)+' '+f(z['K'],1)+'C'+f(k1,1)+' '+f(k2,1)+' '+f(z['T'],1)
    d+='C'+f(k2,-1)+' '+f(k1,-1)+' '+f(z['K'],-1)+'C'+f(c2,-1)+' '+f(c1,-1)+' '+f(z['J'],-1)+'L'+f(z['q2'],-1)+'Q'+f(z['D'],-1)+' '+f(z['q1'],-1)+'L'+f(z['p2'],-1)+'Q'+f(z['C'],-1)+' '+f(z['p1'],-1)+'L'+f(z['B'],-1)+'Z'; return d
def porletra(P,ox,oy): 
    o={}
    for q,h,r,i in P: o[i]=o.get(i,'')+camino(q,r,ox,oy)
    return [o[i] for i in sorted(o)]
def gl(P,ox,oy): return ''.join(camino(p,None,ox,oy) for p,h in P)
rojo=lambda f,c:(lambda a:'#%02x%02x%02x'%tuple(int(x) for x in np.median(a[(a[...,0].astype(int)-a[...,1]>90)],0)))(cv2.imread(f)[...,:3][...,::-1])
RS,RE_=rojo('s.png',0),rojo('e.png',0); print('rojos',RS,RE_)
# ── logo de Santuario: origen en la esquina de la S y la punta de la aguja ──
ox,oy=121.5,33.7; P=santuario(True,5,0); s=53.65/68.7
me=nivel(mascara('e.png','blanco'),'blanco'); xs=[242.3,265.3,288.2,300.9,323.6,356.9,382.2,405.2,428.0,577.1,599.8,632.7,666.2,688.9,711.8,744.7,767.6,790.5]; y0,e=511.9,.379
XS=[(x-512.75)*s+521.8+(3.3 if i>8 else 0) for i,x in enumerate(xs)]; LS=lema(XS,(y0-527.75)*s+756.3,e*s); print('lema S',comp(LS,nivel(mascara('s.png','blanco'),'blanco'),(300,735,770,775),1).shape)
rS=RAYO*s+[521.8,756.3]; rE=RAYO+[512.75,527.75]
SAN=dict(w=801.2,h=round(rS[:,1].max()-oy,1),aguja=simbolo(ox,oy),punto=[round(cx-ox,1),round(379.8-oy,1),21.8],letras=porletra(P,ox,oy),calis=gl(calis(),ox,oy),lema=gl(LS,ox,oy),rayo=camino(rS,None,ox,oy))
# solo el símbolo y solo la palabra (con su curva), para la barra
sx=cx-VS[3]; SIM=dict(w=round(2*VS[3],1),h=round(VS[4]-VS[0],1),aguja=simbolo(sx,VS[0]),punto=[round(VS[3],1),round(379.8-VS[0],1),21.8])
# ── Elite ──
oxe,oye=101.45,154.8; EL=[]
for l,x in zip('ELITE',XE): EL.append(camino(np.array(ELITE[l],float)+[x,154.8],None,oxe,oye))
ELI=dict(w=845.9,h=round(rE[:,1].max()-oye,1),letras=EL,alto=164.4,by=gl(bylinea(),oxe,oye),lema=gl(lema(xs,y0,e),oxe,oye),rayo=camino(rE,None,oxe,oye))
# ── palabra derecha y simétrica, para la portada ──
FS={k:[np.array(q,float) for q in F[k][1]] for k in F}; giro180=lambda q,w,h=H:np.stack([w-q[:,0],h-q[:,1]],-1)
FS['S']=[np.array([(20.2,0),(51.8,0),(72,18.9),(72,46),(47.8,46),(47.8,28.4),(41.8,22.8),(30.2,22.8),(24.2,28.4),(24.2,52.1),(30.3,57.75),(51.8,57.75),(72,76.65),(72,119.4),(51.8,138.3),(20.2,138.3),(0,119.4),(0,92.3),(24.2,92.3),(24.2,109.9),(30.2,115.5),(41.8,115.5),(47.8,109.9),(47.8,86.2),(41.7,80.55),(20.2,80.55),(0,61.65),(0,18.9)])]
assert np.allclose(sorted(map(tuple,giro180(FS['S'][0],72).round(2))),sorted(map(tuple,FS['S'][0].round(2))))
FS['N']=[np.array([(0,0),(23.2,0),(47.7,66),(47.7,0),(72,0),(72,138.3),(48.8,138.3),(24.3,72.3),(24.3,138.3),(0,138.3)])]
assert np.allclose(giro180(FS['N'][0],72),np.roll(FS['N'][0],5,0),atol=.06)
for l in 'AUOIT':   # espejo exacto
    w=F[l][0]; FS[l]=[np.round(q,2) for q in FS[l]]
    for q in FS[l]: e_=np.stack([w-q[:,0],q[:,1]],-1); d=np.linalg.norm(q[:,None]-e_[None],axis=-1); j=d.argmin(1); q[:]=(q+e_[j])/2
FS['I'][0][:,1]=np.where(FS['I'][0][:,1]<1,0,FS['I'][0][:,1])
AIRE=9.; KE={'SA':-3,'AN':-3,'TU':1,'UA':-3,'AR':-3,'NT':0,'RI':1,'IO':1}
def fila(t):
    x=0; o=[]
    for i,c in enumerate(t):
        if i: x+=AIRE+KE.get(t[i-1]+c,0)
        o.append(x); x+=F[c][0]
    return o,x
xd,WD=fila(PAL); print('ancho derecho',WD,WD/H)
DER=dict(w=round(WD,1),h=H,letras=[''.join(camino(q+[x,0],radios(q,k>0,5,0)) for k,q in enumerate(FS[c])) for c,x in zip(PAL,xd)])
os.makedirs('/mnt/project-files/santuario/logo',exist_ok=True); D='/mnt/project-files/santuario/logo/'
def svg(n,vb,cuerpo): open(D+n,'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{cuerpo}</svg>\n')
def cS(c='#fff'): return f'<g fill="{c}"><path d="{SAN["aguja"]}"/>'+''.join(f'<path fill-rule="evenodd" d="{d}"/>' for d in SAN['letras'])+f'<path fill-rule="evenodd" d="{SAN["lema"]}"/><path d="{SAN["rayo"]}"/></g><g fill="{RS}"><circle cx="{SAN["punto"][0]}" cy="{SAN["punto"][1]}" r="21.8"/><path fill-rule="evenodd" d="{SAN["calis"]}"/></g>'
def cE(c='#fff'): return f'<g fill="{c}">'+''.join(f'<path d="{d}"/>' for d in EL)+f'<path fill-rule="evenodd" d="{ELI["lema"]}"/><path d="{ELI["rayo"]}"/></g><path fill="{RE_}" fill-rule="evenodd" d="{ELI["by"]}"/>'
svg('santuario-blanco.svg',f'0 0 801.2 {SAN["h"]}',cS()); svg('santuario-negro.svg',f'0 0 801.2 {SAN["h"]}',cS('#0b0b0c')); svg('elite-blanco.svg',f'0 0 845.9 {ELI["h"]}',cE()); svg('elite-negro.svg',f'0 0 845.9 {ELI["h"]}',cE('#131b23')); svg('simbolo-blanco.svg',f'0 0 {SIM["w"]} {SIM["h"]}',f'<path fill="#fff" d="{SIM["aguja"]}"/><circle cx="{SIM["punto"][0]}" cy="{SIM["punto"][1]}" r="21.8" fill="{RS}"/>')
json.dump(dict(rojo=RS,santuario=SAN,simbolo=SIM,elite=ELI,derecha=DER),open('logos.json','w'))
# letras para Blender: metros, base en 0, x desde el centro de la T
def tres(alto=2.75):
    e=alto/H; t=PAL.index('T'); c=xd[t]+F['T'][0]/2; L=[]
    for ch,x in zip(PAL,xd):
        p=[]
        for k,q in enumerate(FS[ch]): 
            r=redondea(q,[a for a in radios(q,k>0,5,0)],5); r=np.stack([r[:,0]*e,(H-r[:,1])*e],-1); p.append(r.round(5).tolist())
        L.append(dict(l=ch,x=(x-c)*e,w=F[ch][0]*e,p=p,hueco=[i>0 for i in range(len(p))]))
    yb=(H-21.8)*e; w=F['T'][0]*e; tl=L[t]; tl['p']=[[[0,yb],[w,yb],[w,alto],[0,alto]]]; tl['hueco']=[False]
    return dict(alto=alto,yb=yb,letras=L,x0=L[0]['x'],x1=L[-1]['x']+L[-1]['w'])
J3=tres(); old=json.load(open('/home/claude/persona/foto/letras2.json')); 
def calis3(alto):   # CALISTHENICS derecho, para el piso
    e=alto/Hc; x=0; o=[]
    for c in 'CALISTHENICS':
        w=GL[c].bounds[2]*e; o.append(dict(l=c,x=x,w=w,p=[np.stack([p[:,0]*e,alto-p[:,1]*e],-1).round(5).tolist() for p,h in polis(GL[c])],hueco=[h for p,h in polis(GL[c])])); x+=w+31*e
    return dict(alto=alto,letras=o,ancho=x-31*e)
json.dump(dict(SANTUARIO=J3,ELITE=old['ELITE'],CALIS=calis3(1.)),open('/home/claude/persona/foto/letras3.json','w')); print('3D ancho',J3['x1']-J3['x0'],'T grueso',J3['alto']-J3['yb'],'calis',calis3(1.)['ancho'])
