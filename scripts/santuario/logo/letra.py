"""La letra de los títulos: el alfabeto completo dibujado con las mismas reglas de las 8 letras del logo de Santuario
(palo de 24.2, travesaño de 22.8, esquinas cortadas de 20.2 x 18.9, orillas de 5). Todo por construcción: cada letra que debe ser simétrica lo es exacto."""
import sys,numpy as np
from shapely.geometry import Polygon,box
from shapely.ops import unary_union
from shapely.affinity import scale as esc,translate as tr,rotate as rot
H=138.3; W=72.; V=24.2; B=22.8; CX,CY=20.2,18.9; IX,IY=6.,5.6; M=H/2; T1,T2=46.,92.3
P=lambda *q:Polygon(q)
def caja(x0,y0,x1,y1,e='1234',c=(CX,CY)):
    a,b=c; q=[]
    q+=[(x0,y0+b),(x0+a,y0)] if '1' in e else [(x0,y0)]
    q+=[(x1-a,y0),(x1,y0+b)] if '2' in e else [(x1,y0)]
    q+=[(x1,y1-b),(x1-a,y1)] if '3' in e else [(x1,y1)]
    q+=[(x0+a,y1),(x0,y1-b)] if '4' in e else [(x0,y1)]
    return Polygon(q)
hueco=lambda x0,y0,x1,y1,e='1234':caja(x0,y0,x1,y1,e,(IX,IY))
U_=lambda *a:unary_union(a)
m180=lambda g,w,h=H:rot(g,180,origin=(w/2,h/2))
O=caja(0,0,W,H)-hueco(V,B,W-V,H-B)
S=P((20.2,0),(51.8,0),(72,18.9),(72,46),(47.8,46),(47.8,28.4),(41.8,22.8),(30.2,22.8),(24.2,28.4),(24.2,52.1),(30.3,57.75),(51.8,57.75),(72,76.65),(72,119.4),(51.8,138.3),(20.2,138.3),(0,119.4),(0,92.3),(24.2,92.3),(24.2,109.9),(30.2,115.5),(41.8,115.5),(47.8,109.9),(47.8,86.2),(41.7,80.55),(20.2,80.55),(0,61.65),(0,18.9))
G={}
G['O']=(O,W); G['S']=(S,W)
G['A']=(P((35.7,0),(58.8,0),(94.5,H),(69.05,H),(63.35,115.7),(31.15,115.7),(25.45,H),(0,H))-P((47.25,53.4),(57.4,92.65),(37.1,92.65)),94.5)
G['N']=(P((0,0),(23.2,0),(47.7,66),(47.7,0),(72,0),(72,H),(48.8,H),(24.3,72.3),(24.3,H),(0,H)),W)
G['T']=(U_(box(0,0,69,21.8),box(34.5-V/2+.4,0,34.5+V/2-.4,H)),69.)
G['U']=(P((0,0),(V,0),(V,110),(30.3,115.6),(41.7,115.6),(47.8,110),(47.8,0),(W,0),(W,119.4),(51.8,H),(20.2,H),(0,119.4)),W)
G['R']=(P((0,0),(51.9,0),(72.3,18.9),(72.3,68.8),(63.4,77.3),(75.,H),(50.1,H),(40.6,88),(24.5,88),(24.5,H),(0,H))-P((24.5,22.8),(41.8,22.8),(47.9,28.4),(47.9,59.3),(41.8,64.9),(24.5,64.9)),75.)
G['P']=(P((0,0),(51.9,0),(72.3,18.9),(72.3,68.8),(51.9,88),(24.5,88),(24.5,H),(0,H))-P((24.5,22.8),(41.8,22.8),(47.9,28.4),(47.9,59.3),(41.8,64.9),(24.5,64.9)),72.3)
G['I']=(U_(box(0,0,60,B),box(0,H-B,60,H),box(30-V/2,0,30+V/2,H)),60.)
G['B']=(P((0,0),(51.8,0),(72,18.9),(72,58),(62.6,M),(72,H-58),(72,119.4),(51.8,H),(0,H))-hueco(V,B,W-V,57.75,'23')-hueco(V,80.55,W-V,H-B,'23'),W)
G['C']=(O-box(W-V-.01,T1,W+1,T2),W)
G['G']=(U_(O-box(W-V-.01,T1,W+1,66),box(38,66,W,66+B)),W)
G['D']=(caja(0,0,W,H,'23')-hueco(V,B,W-V,H-B,'23'),W)
G['E']=(U_(box(0,0,V,H),box(0,0,63,B),box(0,H-B,63,H),box(0,M-B/2,55,M+B/2)),63.)
G['F']=(U_(box(0,0,V,H),box(0,0,63,B),box(0,M-B/2,55,M+B/2)),63.)
G['H']=(U_(box(0,0,V,H),box(W-V,0,W,H),box(0,M-B/2,W,M+B/2)),W)
G['J']=(P((W-V,0),(W,0),(W,119.4),(51.8,H),(20.2,H),(0,119.4),(0,92.3),(V,92.3),(V,110),(30.2,115.6),(41.8,115.6),(47.8,110)),W)
G['K']=(U_(box(0,0,V,H),P((20,68.3),(46.2,0),(73.5,0),(47,M),(73.5,H),(46.2,H),(20,70))),73.5)
G['L']=(U_(box(0,0,V,H),box(0,H-B,61,H)),61.)
G['M']=(P((0,0),(27.5,0),(48,63),(68.5,0),(96,0),(96,H),(72,H),(72,52),(55.2,104),(40.8,104),(24,52),(24,H),(0,H)),96.)
G['Q']=(U_(O,P((38,100),(55,90),(82,H+2),(65,H+12))),W+4)
G['V']=(P((0,0),(25.45,0),(47.25,88),(69.05,0),(94.5,0),(58.8,H),(35.7,H)),94.5)
G['W']=(P((0,0),(24.4,0),(37.4,86),(52.5,20),(75.5,20),(90.6,86),(103.6,0),(128,0),(103.4,H),(79.6,H),(64,72),(48.4,H),(24.6,H)),128.)
G['X']=(P((0,0),(27.2,0),(44,43),(60.8,0),(88,0),(58.2,M),(88,H),(60.8,H),(44,H-43),(27.2,H),(0,H),(29.8,M)),88.)
G['Y']=(P((0,0),(26.8,0),(44,46),(61.2,0),(88,0),(44+V/2,82),(44+V/2,H),(44-V/2,H),(44-V/2,82)),88.)
G['Z']=(P((0,0),(70,0),(70,27.5),(28.6,H-B),(70,H-B),(70,H),(0,H),(0,H-27.5),(41.4,B),(0,B)),70.)
arriba2=[(20.2,0),(51.8,0),(72,18.9)]; ab=[(47.8,46),(47.8,28.4),(41.8,22.8),(30.2,22.8),(24.2,28.4),(24.2,46),(0,46),(0,18.9)]
G['0']=(O,W)
G['1']=(P((19,0),(46.2,0),(46.2,H),(22,H),(22,34),(0,34),(0,16)),46.2)
G['2']=(P(*arriba2,(72,55),(29.5,H-B),(72,H-B),(72,H),(0,H),(0,H-27),*ab),W)
tres=[(20.2,0),(51.8,0),(72,18.9),(72,58),(62.6,M),(72,H-58),(72,119.4),(51.8,H),(20.2,H),(0,119.4),(0,92.3),(24.2,92.3),(24.2,109.9),(30.2,115.5),(41.8,115.5),(47.8,109.9),(47.8,86.2),(41.8,80.55),(25,80.55),(25,57.75),(41.8,57.75),(47.8,52.1),(47.8,28.4),(41.8,22.8),(30.2,22.8),(24.2,28.4),(24.2,46),(0,46),(0,18.9)]
G['3']=(P(*tres),W)
G['4']=(U_(box(40.5,48,40.5+V,H),P((31,0),(57.5,0),(27.2,84),(27.2,106.8),(0,106.8),(0,84)),box(0,84,77,84+B)),77.)
G['5']=(P((0,0),(67,0),(67,B),(V,B),(V,49),(51.8,49),(72,67.9),(72,119.4),(51.8,H),(20.2,H),(0,119.4),(0,92.3),(24.2,92.3),(24.2,109.9),(30.2,115.5),(41.8,115.5),(47.8,109.9),(47.8,77.4),(41.8,71.8),(0,71.8)),W)
seis=caja(0,0,W,H)-hueco(V,B+54,W-V,H-B)-hueco(V,B,W-V,54,'12')-box(W-V-.01,T1,W+1,54)-box(V,46,W+1,54)-P((51.8,54),(73,54),(73,73.9))
G['6']=(seis,W); G['9']=(m180(seis,W),W)
G['7']=(P((0,0),(70,0),(70,25),(38.5,H),(12,H),(43.5,B),(0,B)),70.)
G['8']=(P((20.2,0),(51.8,0),(72,18.9),(72,58),(62.6,M),(72,H-58),(72,119.4),(51.8,H),(20.2,H),(0,119.4),(0,H-58),(9.4,M),(0,58),(0,18.9))-hueco(V,B,W-V,57.75)-hueco(V,80.55,W-V,H-B),W)
pt=box(0,H-V,V,H)
G['.']=(pt,V); G[',']=(P((0,H-V),(V,H-V),(V,H+2),(12,H+20),(1,H+20),(6,H),(0,H)),V); G[':']=(U_(pt,box(0,H-V-54,V,H-54)),V); G['·']=(box(0,M-V/2,V,M+V/2),V)
q_=U_(P(*arriba2,(72,60),(48.1,82.4),(48.1,97),(23.9,97),(23.9,71.5),(47.8,49),(47.8,28.4),(41.8,22.8),(30.2,22.8),(24.2,28.4),(24.2,46),(0,46),(0,18.9)),box(23.9,H-V,48.1,H))
G['?']=(q_,W); G['¿']=(m180(q_,W),W); ex=U_(box(0,0,V,97),pt); G['!']=(ex,V); G['¡']=(m180(ex,V),V)
G['$']=(U_(S,box(36-8.5,-15,36+8.5,6),box(36-8.5,H-6,36+8.5,H+15)),W)
G['-']=(box(0,M-B/2,42,M+B/2),42.); G['–']=(box(0,M-B/2,64,M+B/2),64.); G['+']=(U_(box(0,M-10.5+6,66,M+10.5+6),box(22.5,M-33+6,43.5,M+33+6)),66.)
G['/']=(P((37,0),(60,0),(23,H),(0,H)),60.)
G['(']=(P((26,-6),(44,-6),(44,8),(24.2,28),(24.2,H-28),(44,H-8),(44,H+6),(26,H+6),(0,H-20),(0,20)),44.); G[')']=(m180(G['('][0],44.),44.)
c1=esc(O,.46,.46,origin=(0,0)); G['%']=(U_(c1,tr(c1,62,H*.54),P((62,0),(79,0),(33,H),(16,H))),95.12)
G["'"]=(box(0,0,20,42),20.); G['"']=(U_(box(0,0,20,42),box(31,0,51,42)),51.)
ac=P((0,-13),(17,-40),(43,-40),(21,-13)); til=P((0,-15),(0,-29),(6,-35.5),(19,-35.5),(27,-28),(31,-28),(31,-35.5),(44,-35.5),(44,-21.5),(38,-15),(25,-15),(17,-22.5),(13,-22.5),(13,-15))
for b,c in zip('AEIOU','ÁÉÍÓÚ'): g,w=G[b]; G[c]=(U_(g,tr(ac,w/2-19+(2 if b=='E' else 0),0)),w)
G['Ñ']=(U_(G['N'][0],tr(til,W/2-22,0)),W); G['Ü']=(U_(G['U'][0],box(9,-37,30,-16),box(42,-37,63,-16)),W)
LADO={**{k:7. for k in G},**{k:2.2 for k in 'AÁVY'},**{k:3.6 for k in 'TW'},'X':2.6,'K':6.6,'L':5.6,'Z':5.,'7':4.,'.':6,',':6}
DER={'R':3.6,'K':2.6,'L':2.6,'P':4.6,'F':3.,'E':5.,'É':5.,'4':4.,'Q':3.}
KERN={('A','T'):-9,('T','A'):-9,('A','V'):-13,('V','A'):-13,('A','Y'):-11,('Y','A'):-11,('L','T'):-13,('L','V'):-13,('L','Y'):-13,('P','A'):-11,('F','A'):-9,('T','.'):-13,('T',','):-13,('P','.'):-15,('P',','):-15,('V','O'):-3,('O','V'):-3,('Y','O'):-5,('O','Y'):-5,('L','O'):-2,('A','O'):-2,('O','A'):-2,('A','C'):-2,('A','U'):-1,('7','.'):-13,('7',','):-13,('D','A'):-3,('L','A'):2,('R','T'):-3,('R','V'):-3,('R','Y'):-3,('L','L'):0}
VAR={'A':'AÁ','O':'OÓ','U':'UÚÜ','E':'EÉ','I':'IÍ','N':'NÑ'}
KERN={(x,y):v for (a,b),v in KERN.items() for x in VAR.get(a,a) for y in VAR.get(b,b)}
def anillos(g):
    """polígonos limpios: sin puntos repetidos ni a media recta, el de afuera en un sentido y los huecos en el otro"""
    o=[]
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        for k,r in enumerate([p.exterior,*p.interiors]):
            q=np.array(r.coords)[:-1]; 
            while True:
                n=len(q); a,c=np.roll(q,1,0),np.roll(q,-1,0); u,v=q-a,c-q; lu=np.linalg.norm(u,axis=1); lv=np.linalg.norm(v,axis=1); cr=np.abs(u[:,0]*v[:,1]-u[:,1]*v[:,0])/np.maximum(lu*lv,1e-9); mal=(lu<.35)|(cr<.012); 
                if not mal.any(): break
                q=np.delete(q,np.argmax(mal),0)
            s=.5*np.sum(q[:,0]*np.roll(q[:,1],-1)-np.roll(q[:,0],-1)*q[:,1])
            if (s>0)==(k>0): q=q[::-1]
            o.append((q,k>0))
    return o
def curvas(q,hu,re=5.,ri=0.):
    """lista de (entra, esquina, sale) por punto"""
    n=len(q); o=[]
    for i in range(n):
        a,b,c=q[i-1],q[i],q[(i+1)%n]; u,w=a-b,c-b; lu,lw=np.linalg.norm(u),np.linalg.norm(w); u,w=u/lu,w/lw; cr=(b-a)[0]*(c-b)[1]-(b-a)[1]*(c-b)[0]
        sale=cr>0   # con el giro ya parejo, positivo = esquina que sale
        r=re if sale else ri; an=np.arccos(np.clip(u@w,-1,1)); t=min(r/np.tan(an/2),lu*.46,lw*.46) if r else 0; o.append((b+u*t,b,b+w*t,t))
    return o
if __name__=='__main__':
    from fontTools.fontBuilder import FontBuilder
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    from fontTools.ttLib import TTFont
    K=700/H; nom={'.':'period',',':'comma',':':'colon','·':'periodcentered','?':'question','¿':'questiondown','!':'exclam','¡':'exclamdown','$':'dollar','-':'hyphen','–':'endash','+':'plus','/':'slash','(':'parenleft',')':'parenright','%':'percent',"'":'quotesingle','"':'quotedbl','Á':'Aacute','É':'Eacute','Í':'Iacute','Ó':'Oacute','Ú':'Uacute','Ñ':'Ntilde','Ü':'Udieresis',**{str(i):n for i,n in enumerate('zero one two three four five six seven eight nine'.split())}}
    N=lambda c:nom.get(c,c); gl,ad,cm={}, {}, {}
    def hecho(g,izq):
        p=TTGlyphPen(None); f=lambda v:(round((v[0]+izq)*K),round((H-v[1])*K))
        for q,hu in anillos(g):
            c=curvas(q,hu); p.moveTo(f(c[0][2]) if c[0][3] else f(c[0][1]))
            for e,b,s_,t in c[1:]+c[:1]:
                if t: p.lineTo(f(e)); p.qCurveTo(f(b),f(s_))
                else: p.lineTo(f(b))
            p.closePath()
        return p.glyph()
    for c,(g,w) in G.items():
        i=LADO[c]; d=DER.get(c,i); gl[N(c)]=hecho(g,i); ad[N(c)]=(round((w+i+d)*K),0); cm[ord(c)]=N(c)
        if c.isalpha(): cm[ord(c.lower())]=N(c)
    for n,w in (('.notdef',300),('space',190)): p=TTGlyphPen(None); gl[n]=p.glyph(); ad[n]=(w,0)
    cm[32]=cm[160]='space'; cm[0x2019]='quotesingle'
    fb=FontBuilder(1000,isTTF=True); fb.setupGlyphOrder(['.notdef','space']+[N(c) for c in G]); fb.setupCharacterMap(cm); fb.setupGlyf(gl); fb.setupHorizontalMetrics({n:(a,gl[n].xMin if hasattr(gl[n],'xMin') else 0) for n,(a,_) in ad.items()}); fb.setupHorizontalHeader(ascent=930,descent=-150)
    fb.setupNameTable(dict(familyName='Templo',styleName='Bold',fullName='Templo Bold',psName='Templo-Bold',version='Version 1.0')); fb.setupOS2(sTypoAscender=930,sTypoDescender=-150,sTypoLineGap=0,usWinAscent=930,usWinDescent=170,usWeightClass=700,sCapHeight=700,sxHeight=700); fb.setupPost()
    fb.addOpenTypeFeatures('feature kern {\n'+'\n'.join(f'pos {N(a)} {N(b)} {round(v*K)};' for (a,b),v in KERN.items())+'\n} kern;')
    fb.save('templo.ttf'); f=TTFont('templo.ttf')
    try: f.flavor='woff2'; f.save('templo.woff2')
    except Exception as e: print('woff2',e); f.flavor='woff'; f.save('templo.woff')
    import os; print({x:os.path.getsize(x) for x in os.listdir('.') if x.startswith('templo')})
