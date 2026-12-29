"""Anatomía dibujada: cada músculo es un contorno sobre la piel en reposo, con su panza, su borde y la dirección de su fibra."""
from comun import *; import cv2
n__=lambda a:a/np.linalg.norm(a,axis=-1,keepdims=True)
def redondea(p,k=3):
    p=np.asarray(p,float)
    for _ in range(k): q=np.roll(p,-1,0); p=np.stack([p*.75+q*.25,p*.25+q*.75],1).reshape(-1,2)
    return p
class Plano:
    """Un plano (u,v) en metros a RES m por pixel"""
    def __init__(s,u0,u1,v0,v1,res=.0007): s.u0,s.v0,s.r=u0,v0,res; s.w=int((u1-u0)/res)+1; s.h=int((v1-v0)/res)+1; s.H=np.zeros((s.h,s.w),np.float32); s.F=np.zeros((s.h,s.w),np.float32)
    def px(s,p): return (np.asarray(p,float)-[s.u0,s.v0])/s.r
    def musculo(s,pts,h,borde,fibra=None,estria=.0,pot=.62,hueco=.0016):
        """domo: sube rápido en la orilla y se aplana al centro; 'hueco' deja surco entre vecinos"""
        q=redondea(pts); m=np.zeros((s.h,s.w),np.uint8); cv2.fillPoly(m,[np.round(s.px(q)*16).astype(np.int32)],1,cv2.LINE_8,4); d=cv2.distanceTransform(m,cv2.DIST_L2,5)*s.r
        t=np.clip((d-hueco)/borde,0,1); z=h*(1-(1-t)**2)**pot
        if fibra is not None and estria>0:
            yy,xx=np.mgrid[0:s.h,0:s.w].astype(np.float32); f=np.asarray(fibra,float); f=f/np.linalg.norm(f); pe=(-f[1]*xx+f[0]*yy)*s.r; al=(f[0]*xx+f[1]*yy)*s.r
            r=np.random.default_rng(int(abs(pts[0][0])*1e4)%9999); e=np.zeros_like(pe)
            for lam,a in ((.0125,1.),(.0082,.75),(.0051,.5),(.0034,.3)): e+=a*np.sin(2*np.pi*pe/lam+r.random()*6.28+1.2*np.sin(al/.045*6.28*.35+r.random()*6.28)+.8*np.sin(al/.021+r.random()*6.28))
            z=z+estria*.42*e*np.clip(t*1.4,0,1)*(.55+.45*np.sin(al/.03+r.random()*6.28))
        s.H=np.maximum(s.H,z)
    def cierra(s,ancho=.030,gmax=.0036,bl=.0024):
        """la piel tapa los huecos: los surcos quedan someros y suaves"""
        k=int(ancho/s.r)|1; e=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k)); C_=cv2.GaussianBlur(cv2.morphologyEx(cv2.copyMakeBorder(s.H,k,k,k,k,cv2.BORDER_REPLICATE),cv2.MORPH_CLOSE,e),(0,0),ancho*.22/s.r)[k:-k,k:-k]
        g=np.clip(C_-s.H,0,None); s.H=cv2.GaussianBlur((np.maximum(C_,s.H)-gmax*(1-np.exp(-g/gmax))).astype(np.float32),(0,0),bl/s.r)
    def surco(s,pts,ho,an):
        m=np.full((s.h,s.w),255,np.uint8); cv2.polylines(m,[np.round(s.px(pts)*16).astype(np.int32)],False,0,1,cv2.LINE_8,4); d=cv2.distanceTransform(m,cv2.DIST_L2,5)*s.r; s.F-=ho*np.exp(-np.minimum(d/an,9)**2)
    def linea(s,pts,al,an): s.surco(pts,-al,an)
    def bola(s,p,al,ru,rv=None):
        rv=rv or ru; yy,xx=np.mgrid[0:s.h,0:s.w]; u=xx*s.r+s.u0-p[0]; v=yy*s.r+s.v0-p[1]; s.F+=al*np.exp(-((u/ru)**2+(v/rv)**2)).astype(np.float32)
    def lee(s,u,v,que=None):
        if len(u)==0: return np.zeros(0)
        im=(s.H+s.F) if que is None else que; k=len(u); a=1000; n=-(-k//a)*a; f=lambda x,x0:np.pad((x-x0)/s.r,(0,n-k),constant_values=-99).astype(np.float32).reshape(-1,a)
        return cv2.remap(im.astype(np.float32),f(u,s.u0),f(v,s.v0),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0).ravel()[:k]
def curva(pts,k=3):
    p=np.asarray(pts,float)
    for _ in range(k): q=np.stack([p[:-1]*.75+p[1:]*.25,p[:-1]*.25+p[1:]*.75],1).reshape(-1,2); p=np.concatenate([p[:1],q,p[-1:]])
    return p
# ───────── espalda (x hacia su lado, y hacia arriba)
E=Plano(-.03,.30,.10,.86)
E.musculo([(-.02,.82),(.030,.805),(.052,.765),(.085,.737),(.150,.716),(.215,.700),(.205,.685),(.13,.690),(.065,.703),(.025,.722),(-.02,.735)],.0115,.026,(.9,-.35),.00030)
E.musculo([(.012,.690),(.055,.692),(.130,.683),(.195,.676),(.185,.660),(.128,.648),(.082,.630),(.040,.622),(.014,.628)],.0078,.016,(1,.12),.00035)
E.musculo([(.007,.622),(.045,.616),(.078,.622),(.088,.612),(.066,.565),(.044,.515),(.024,.455),(.007,.400)],.0088,.018,(.42,.9),.00042)
E.musculo([(.094,.632),(.135,.648),(.190,.655),(.232,.645),(.205,.622),(.160,.598),(.122,.566),(.104,.552),(.095,.585)],.0125,.020,(.85,.5),.00045)
E.musculo([(.110,.545),(.140,.572),(.180,.600),(.222,.622),(.226,.600),(.196,.572),(.160,.540),(.128,.518),(.108,.522)],.0135,.017,(.75,.6),.00040)
E.musculo([(.064,.550),(.082,.596),(.092,.606),(.098,.560),(.104,.525),(.088,.505),(.062,.505)],.0060,.014,(.75,-.55),.00040)
E.musculo([(.104,.512),(.140,.520),(.180,.552),(.225,.592),(.240,.560),(.222,.500),(.185,.430),(.158,.370),(.142,.325),(.112,.292),(.076,.283),(.056,.330),(.046,.400),(.056,.470),(.078,.500)],.0150,.042,(.52,.85),.00055)
E.musculo([(.007,.425),(.024,.430),(.042,.392),(.054,.340),(.056,.290),(.042,.240),(.020,.200),(.009,.235)],.0125,.019,(.12,1),.00035)
E.musculo([(.128,.318),(.150,.352),(.185,.340),(.190,.260),(.170,.225),(.120,.236),(.092,.262),(.100,.284)],.0040,.030,(.5,.85),.00010)
E.cierra(.046,.0024,.0038)
E.linea(curva([(0,.67),(0,.55),(0,.40),(0,.24)]),.0062,.017)
E.surco(curva([(0,.655),(0,.55),(0,.40),(0,.24),(0,.16)]),.0030,.0065)
E.bola((0,.716),.0065,.034,.024)
for y,a in ((.722,.0026),(.699,.0020),(.677,.0010),(.655,.0006)): E.bola((0,y),a,.008,.0065)
for y in np.arange(.632,.25,-.0235): E.bola((0,y),.00045,.006,.008)
E.surco([(.074,.622),(.088,.560),(.100,.520)],.0007,.009)            # borde del omóplato
E.linea([(.090,.640),(.140,.664),(.205,.690)],.0008,.007)             # espina del omóplato
# ───────── brazo y antebrazo: (largo, alrededor) en metros
RB=.050; RA=.036
def brazo():
    p=Plano(-.11,.30,-.16,.30); la=.271; k=lambda L:[(t*la,np.radians(g)*RB) for t,g in L]
    p.musculo(k([(-.30,42),(-.12,14),(.08,8),(.28,24),(.54,58),(.50,69),(.2,54),(-.1,58)]),.0130,.018,(.27,.03),.00055)
    p.musculo(k([(-.34,66),(-.1,64),(.2,60),(.50,73),(.57,80),(.50,88),(.2,112),(-.1,122),(-.34,116)]),.0135,.020,(.27,0),.00055)
    p.musculo(k([(-.30,122),(-.1,128),(.2,118),(.52,90),(.50,100),(.25,146),(-.02,172),(-.22,166)]),.0125,.018,(.27,-.03),.0005)
    p.musculo(k([(.18,30),(.34,58),(.58,66),(.78,46),(.80,30),(.66,20),(.45,14),(.26,10)]),.0145,.015,(.27,-.02),.0005)
    p.musculo(k([(.02,-6),(.28,4),(.54,6),(.70,-6),(.82,-34),(.68,-62),(.36,-66),(.10,-44)]),.0145,.017,(.27,.02),.0005)
    p.musculo(k([(.70,-66),(.80,-42),(.94,-28),(1.0,-50),(.88,-78)]),.0070,.010,(.27,.02),.0002)
    p.musculo(k([(.80,48),(.72,60),(.86,74),(1.0,66),(.98,44),(.90,36)]),.0050,.010,(.27,.02),.0002)
    p.musculo(k([(.52,90),(.60,76),(.84,84),(1.02,96),(.98,116),(.78,122),(.58,112)]),.0085,.012,(.27,.02),.0003)
    p.musculo(k([(.18,160),(.34,130),(.60,127),(.86,146),(.98,176),(.90,214),(.64,236),(.36,226),(.18,190)]),.0150,.024,(.27,0),.0004)
    p.cierra(.026,.0027,.0030); return p,la
def ante():
    p=Plano(-.09,.31,-.14,.22); la=.253; k=lambda L:[(t*la,np.radians(g)*RA) for t,g in L]
    p.musculo(k([(-.28,74),(-.08,54),(.22,50),(.50,42),(.66,48),(.50,72),(.18,96),(-.15,98)]),.0110,.013,(1,-.05),.0004)
    p.musculo(k([(-.05,24),(.08,42),(.32,42),(.62,34),(.74,24),(.60,18),(.30,20),(.05,14)]),.0085,.010,(1,0),.0004)
    p.musculo(k([(.0,-6),(.08,10),(.35,15),(.68,16),(.84,8),(.70,-3),(.35,-6)]),.0080,.010,(1,0),.0004)
    p.musculo(k([(.02,-30),(.10,-12),(.45,-10),(.80,-12),(.70,-26),(.40,-36)]),.0078,.010,(1,0),.0004)
    p.musculo(k([(.0,-50),(.15,-40),(.55,-34),(.82,-36),(.72,-54),(.45,-86),(.12,-98),(-.02,-76)]),.0100,.014,(1,.03),.0004)
    p.musculo(k([(.02,108),(.28,102),(.62,92),(.86,118),(.90,170),(.70,215),(.35,246),(.05,240),(-.05,170)]),.0095,.018,(1,0),.0004)
    p.cierra(.018,.0016,.0026)
    # tendones hacia la muñeca
    for g0,g1 in ((26,20),(10,8),(2,-2),(-16,-22),(-44,-52)): p.linea(curva(k([(.60,g0),(.80,(g0+g1)/2),(1.04,g1)])),.0005,.0028)
    return p,la
B_,LB=brazo(); A_,LAn=ante()
J=lambda h:c.j(h)
def cil(v,Aa,Bb,atras,sg):
    a=n__(Bb-Aa); b=n__(atras-(atras@a)*a); d=n__(np.cross(a,b)); r=v-Aa; al=r@a; ra=r-al[:,None]*a; g=np.degrees(np.arctan2(ra@d*sg,ra@b)); return al/np.linalg.norm(Bb-Aa),g,np.linalg.norm(ra,axis=1)
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def suma_g(p,al,g,R,que=None):
    # el corte del ángulo queda lejos de los músculos: se lee en g y g±360
    z=np.zeros(len(g))
    for o in (-360,0,360): z=np.maximum(z,p.lee(al,np.radians(g+o)*R,p.H if que is None else que)) if que is None else z+p.lee(al,np.radians(g+o)*R,que)
    return z
def evalua(v,n,W):
    """regresa (H,F): masa del músculo y detalle"""
    H=np.zeros(len(v)); Fi=np.zeros(len(v)); at=1-sm(n[:,2],-.05,.45); braz=W['brazo']
    x=np.abs(v[:,0]); q=(x<.29)&(v[:,1]>.12)&(v[:,1]<.85)&(at>0)&(v[:,2]<.10)
    lat=1-sm(braz[q],.45,.85); H[q]=E.lee(x[q],v[q,1],E.H)*at[q]*lat; Fi[q]=E.lee(x[q],v[q,1],E.F)*at[q]*lat*sm(x[q]*0+1,0,.5)
    for sg,L in ((1,'L'),(-1,'R')):
        S_,E_,Wr=J('upperarm01.'+L),J('lowerarm01.'+L),J('wrist.'+L); lado=v[:,0]*sg>.10
        t,g,r=cil(v,S_,E_,np.array([0,0,-1.]),sg); q=lado&(t>-.38)&(t<1.08)&(r<.12); pe=sm(braz[q],.18,.5)*sm(t[q],-.38,-.26)*(1-sm(t[q],1.0,1.08)); H[q]=np.maximum(H[q],suma_g(B_,t[q]*LB,g[q],RB)*pe)
        t,g,r=cil(v,E_,Wr,np.array([0,1.,-.2]),sg); q=lado&(t>-.32)&(t<1.06)&(r<.09); pe=sm(t[q],-.32,-.18)*(1-sm(t[q],1.0,1.06)); H[q]=np.maximum(H[q],suma_g(A_,t[q]*LAn,g[q],RA)*pe); Fi[q]+=suma_g(A_,t[q]*LAn,g[q],RA,A_.F)*pe
    return H,Fi
def peso(ns): return c.W[:,[ID[n] for n in HUESOS if any(k in n for k in ns)]].sum(1)
if __name__=='__main__':
    sys.path.insert(0,'/home/claude/persona'); import musculo
    w=S1@c.v; n=normales(w,F1); W1=dict(brazo=S1@peso(('upperarm','shoulder','lowerarm','wrist')))
    H,Fi=evalua(w,n,W1); us=np.unique(F1); AF=vecinos(F1,len(w))
    # piernas y pecho: lo de antes, un poco más marcado
    Jt=c.J; H0=musculo.campo(w,n,Jt); abajo=(w[:,1]<.12)|((n[:,2]>.3)&(np.abs(w[:,0])<.2)&(w[:,1]<.72)); H=np.where(abajo&(S1@peso(('arm','wrist','finger'))<.3),np.maximum(H,H0*1.15),H)
    H=alisa(AF,H[:,None],1)[:,0]; med=alisa(AF,H[:,None],70)[:,0]; D=H-med*.62+alisa(AF,Fi[:,None],1)[:,0]
    a=np.zeros(N)
    for u in (0,.15,.6,1.): a=np.maximum(a,aprieta(mush(piel(c,*coloca(c,u)[:2]))))
    D=D*.86*(1-np.clip(S1@a,0,1)*.75); np.save(FO+'D1.npy',D); print('relieve mm',D[us].min()*1000,D[us].max()*1000)
