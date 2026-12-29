"""Contornos de las palabras. Santuario: Teko (OFL) con las curvas vueltas corte recto; Elite: Mona Sans expandida (OFL)."""
import sys,json,numpy as np
sys.path.insert(0,'/home/claude/persona/fuentes'); from corta import *
F='/home/claude/persona/fuentes/t/'
def area(p): return .5*np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1])
def limpia(p):
    p=np.asarray(p,float); q=[]
    for i in range(len(p)):
        if np.linalg.norm(p[i]-p[i-1])>1.: q.append(p[i])
    return np.array(q)
from shapely.geometry import Polygon
from shapely.ops import unary_union
def une(P,ar,g):
    m=unary_union([Polygon(p).buffer(0) for p,a in zip(P,ar) if a*g>0]); h=[Polygon(p).buffer(0) for p,a in zip(P,ar) if a*g<0]
    if h: m=m.difference(unary_union(h))
    m=m.simplify(1.2); m=m if m.geom_type=='Polygon' else max(m.geoms,key=lambda q:q.area)
    return [np.array(m.exterior.coords)[:-1]]+[np.array(i.coords)[:-1] for i in m.interiors]
def palabra(ttf,txt,alto,ey,aire,kern={},corte=True):
    f=TTFont(ttf); L=[]; x=0; ref=max(p[:,1].max() for p in corta(segs(f,'T')[0])); e=alto/ref
    for i,ch in enumerate(txt):
        C,w=segs(f,ch); P=[limpia(p) for p in corta(C)]; ar=[area(p) for p in P]; g=np.sign(max(ar,key=abs)); P=une(P,ar,g); x0=min(p[:,0].min() for p in P); x1=max(p[:,0].max() for p in P)
        if i: x+=(aire+kern.get(txt[i-1]+ch,0))*alto
        Q=[((p-[x0,0])*[e/ey,e]) for p in P]; L.append(dict(l=ch,x=x,w=(x1-x0)*e/ey,p=[(q*[1,1]).round(4).tolist() for q in Q],hueco=[i>0 for i in range(len(P))])); x+=(x1-x0)*e/ey
    t=next(l for l in L if l['l']=='T'); c=t['x']+t['w']/2; ys=sorted({round(y,3) for p in t['p'] for _,y in p}); 
    for l in L: l['x']-=c
    tp=np.array(t['p'][0]); yb=min(y for y in tp[:,1] if y>alto*.4); 
    t['p']=[[[0,yb],[t['w'],yb],[t['w'],alto],[0,alto]]]; t['hueco']=[False]
    return dict(alto=alto,yb=yb,letras=L,x0=L[0]['x'],x1=L[-1]['x']+L[-1]['w'])
S=palabra(F+'teko.ttf','SANTUARIO',2.75,1.34,.050,{'SA':-.02,'AN':-.012,'NT':-.0,'TU':-.0,'UA':-.018,'AR':-.012})
E=palabra(F+'mona-sans-w.ttf','ELITE',2.87,1.,.045)
json.dump(dict(SANTUARIO=S,ELITE=E),open('/home/claude/persona/foto/letras2.json','w'))
for n,w in (('S',S),('E',E)): print(n,'barra abajo',round(w['yb'],3),'grueso',round(w['alto']-w['yb'],3),'ancho',round(w['x1']-w['x0'],2),[ (l['l'],round(l['w'],2)) for l in w['letras']])
im=Image.new('RGB',(1900,900),'black'); d=ImageDraw.Draw(im)
for w,y in ((S,430),(E,860)):
    e=1800/(w['x1']-w['x0'])*.98; e=min(e,130)
    for l in w['letras']:
        for p,h in sorted(zip(l['p'],l['hueco']),key=lambda t:t[1]): d.polygon([(950+(l['x']+a-(w['x0']+w['x1'])/2)*e,y-b*e) for a,b in p],fill='black' if h else 'white')
im.save('/home/claude/persona/foto/letras2.png')
