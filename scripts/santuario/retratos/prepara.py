"""Los cuerpos de los retratos de ejemplo de los coaches: de pie, con playera. python prepara.py <él|ella> <nombre> "dict(postura)"
El mismo cuerpo de la portada y el de la clase (MakeHuman, CC0): no sale nadie real."""
import sys; QUE,NOM,POS=sys.argv[1:4]; sys.argv=sys.argv[:1]
sys.path[:0]=['/home/claude/persona/retratos','/home/claude/persona/sitio','/home/claude/persona/videos','/home/claude/persona/foto','/home/claude/persona']
ELLA=QUE=='ella'
if ELLA:
    import cuerpo; L_=cuerpo.lados; src_=open('/home/claude/persona/sitio/mujer.py').read(); i=src_.index('cuerpo.ATLETA='); j=src_.index('from comun import'); exec(src_[i:j])
from comun import *; from libre import coloca3; import scipy.spatial as ss
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
D_=np.load(FO+'D1.npy'); D2=np.load(FO+'D2.npy'); SAL='/home/claude/persona/retratos/'
PIE=dict(modo='suelto',ancla='foot',agarre='suelta',br=(.16,-1,.06),codo=164.,polo=(.5,0,-1.),palmaS=(-1,0,0),abL=2.,abR=2.)
q={**PIE,**eval(POS)}; R,Pp=coloca3(c,q)[:2]
v=c.v if ELLA else c.v+ESP['bi']*.10+ESP['de']*.08+ESP['torso']*.05
p=mush(piel(c,R,Pp,v)); a=aprieta(p); p=p+a[:,None]*(alisa(A0,p,14)-p); w=S1@p; n_1=normales(w,F1); w=w+n_1*(D_*(.34 if ELLA else .8)*(1-np.clip(S1@a,0,1)*.9))[:,None]; w2=S2@w; n2=normales(w2,F2); w2=w2+n2*(D2*(.35 if ELLA else .8))[:,None]; rep=S2@(S1@c.v)
mn=np.clip(S2@(S1@c.W[:,[ID[n] for n in HUESOS if any(k in n for k in ('wrist','finger','metacarpal'))]].sum(1)),0,1)
# la playera: cuerpo y medio brazo, con cuello redondo
hom=c.j('upperarm01.L'); cod=c.j('lowerarm01.L'); cue=c.j('neck01'); cin=c.j('spine05')[1]; x,y,z=np.abs(rep[:,0]),rep[:,1],rep[:,2]
ax=cod-hom; la=np.linalg.norm(ax); ax=ax/la; t=(np.stack([x,y,z],1)-hom)@ax; br=np.clip(S2@(S1@c.W[:,[ID[n] for n in HUESOS if any(k in n for k in ('upperarm','lowerarm','wrist','finger','metacarpal'))]].sum(1)),0,1)
ho=np.sqrt(x**2+((z-cue[2]-.012)*.92)**2+((y-cue[1]-(.040 if not ELLA else .036))*.95)**2)-(.094 if not ELLA else .088)   # el hueco del cuello es una esfera: deja la orilla redonda
Qp=np.minimum.reduce([y-(cin-.20),np.where(br>.25,la*(.60 if not ELLA else .46)-t,.2),ho,(cue[1]+.035-y),np.where(z>cue[2]+.045,cue[1]-.028-y,.2)])
A2=vecinos(F2,len(rep)); fa=(Qp[F2]>-.014).any(1); us=np.unique(F2[fa]); m=np.zeros(len(w2)); m[us]=1; nn=normales(w2,F2)
hol=.0045+.010*sm(t/la,.05,.55)*(br>.2)+.0075*sm(cue[1]-.08-y,0,.28)*(br<.5); X=w2+nn*hol[:,None]
for _ in range(60 if not ELLA else 40): X=X+(.6*m)[:,None]*((A2@X)-X)
kd=ss.cKDTree(w2); 
for _ in range(4):
    d2,ii=kd.query(X[us],k=6); ng=nn[ii].mean(1); ng/=np.maximum(np.linalg.norm(ng,axis=1,keepdims=True),1e-3); al=((X[us]-w2[ii].mean(1))*ng).sum(1); X[us]+=ng*np.clip(.0034-al,0,.02)[:,None]; X=X+(.25*m)[:,None]*((A2@X)-X)
d=dict(V=w2.astype('f4'),F=F2,UV=UV2,rep=rep.astype('f4'),mano=mn.astype('f4'),Rcab=R['head'],Pcab=Pp['head'],u=0.,P_playera=X.astype('f4'),Q_playera=Qp.astype('f4'),F_playera=F2[fa],cue=Pp['neck01'],cab=Pp['head'],ojos=np.stack([Pp['eye.L'],Pp['eye.R']]),mira=R['head']@np.array([0,0,1.]))
if ELLA:
    import cv2; from scipy.ndimage import map_coordinates; mk_=np.maximum(cv2.imread(FO+'pelo_a.png',0),cv2.imread(FO+'pelo_b.png',0)).astype(float)/255; T_=mk_.shape[0]; qv=np.zeros(len(rep)); uvf=map_coordinates(mk_,[np.clip((1-UV2.reshape(-1,2)[:,1])*T_-.5,0,T_-1),np.clip(UV2.reshape(-1,2)[:,0]*T_-.5,0,T_-1)],order=1); np.maximum.at(qv,F2.ravel(),uvf); go=np.where(rep[:,1]>rep[:,1].max()-.24,alisa(A2,qv[:,None],3)[:,0]*.03-.013,-1.); fg=(go[F2]>-.012).any(1); d.update(P_gorro=(w2+nn*.0022).astype('f4'),Q_gorro=go.astype('f4'),F_gorro=F2[fg])
np.savez(SAL+f'p-{NOM}.npz',**d)
if ELLA:
    src=open(FO+'pelo.py').read().replace("d=np.load(FO+sys.argv[1]); sal=FO+sys.argv[2];","sal=SAL_; d=D__;").replace("RH,PH,_=coloca(c,float(d['u']),0.,0.)","RH=RH_")
    g=dict(globals()); g.update(D__={**d,'V':w2},SAL_=SAL+f'h-{NOM}.npz',RH_=R); i=src_.index("s_=src; a=s_.index"); j=src_.index("    g['cab_']=",i); exec(src_[i:j].replace('\n    s_=s_[:a]','\ns_=s_[:a]')); g['cab_']=np.stack([S2@(S1@c.W[:,ID['head']])]*2,1); exec(compile(s_,'pelo','exec'),g)
else:
    p0=np.load('/home/claude/persona/videos/pelo0.npz'); print(p0.files)
print('listo',NOM,'cabeza',Pp['head'],'cuello',Pp['neck01'],'alto',w2[:,1].max(),flush=True)
