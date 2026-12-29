"""Detalle fino: manos (tendones, nudillos), venas y estrías. Residuo para la malla nivel 2 y mapa de relieve en UV."""
from musculos import *
def mano(sg,L):
    Wr=J('wrist.'+L); M=[J(f'finger{q}-1.{L}') for q in range(2,6)]; PI=[J(f'finger{q}-2.{L}') for q in range(2,6)]; DI=[J(f'finger{q}-3.{L}') for q in range(2,6)]; k0=np.mean(M,0); a=n__(k0-Wr); tr=M[3]-M[0]; no=n__(np.cross(a,tr)); w=S1@c.v; nn=normales(w,F1)
    q=np.linalg.norm(w-(Wr+k0)/2,axis=1)<.05; 
    # dorso: lado donde está el pulgar hacia arriba; se decide con la uña (textura más clara no hace falta): el dorso mira hacia arriba/atrás en reposo
    s_=np.sign((no@np.array([0,1.,-.3]))); no=no*s_; b=np.cross(no,a); return Wr,a,b,no,M,PI,DI
MANO={}
for sg,L in ((1,'L'),(-1,'R')):
    Wr,a,b,no,M,PI,DI=mano(sg,L); p=Plano(-.06,.20,-.09,.09,.0005); uv=lambda P:((P-Wr)@a,(P-Wr)@b); mm=[uv(x) for x in M]; pp=[uv(x) for x in PI]; dd=[uv(x) for x in DI]
    for i,(u,v) in enumerate(mm):
        p.linea(curva([(-.03,v*.18),(.015,v*.30),(u*.55,v*.66),(u-.004,v)]),.00045,.0036); p.bola((u+.001,v),.0022,.0095,.0075)
        if i<3: u2,v2=mm[i+1]; p.bola(((u+u2)/2+.003,(v+v2)/2),-.0014,.0095,.0055); p.bola(((u+u2)/2-.022,(v+v2)/2),-.0006,.018,.0060)
    r=np.random.default_rng(5)
    for i in range(3):
        u,v=mm[i];u2,v2=mm[i+1]; q=[((u+u2)/2-.004,(v+v2)/2),((u+u2)/2-.020,(v+v2)/2+r.normal(0,.003)),(u*.55,(v+v2)/2*.8+r.normal(0,.004)),(.022,(v+v2)/2*.5+.004),(-.03,(v+v2)/2*.3+.006)]; p.linea(curva(q),.0006,.0019)
    for (u,v),(u2,v2),al in [(x,y,.0016) for x,y in zip(pp,dd)]+[(x,(x[0]+.02,x[1]),.0010) for x in dd]:
        p.bola((u,v),al,.0070,.0062)
        for o in (-.0042,-.0015,.0014,.0043): p.surco([(u+o,v-.007),(u+o*1.15,v),(u+o,v+.007)],.00028,.0007)
    MANO[L]=(Wr,a,b,no,p)
def venas():
    f=Plano(-.09,.31,-.14,.22); kk=lambda L:[(t*LAn,np.radians(g)*RA) for t,g in L]; b=Plano(-.11,.30,-.16,.30); kb=lambda L:[(t*LB,np.radians(g)*RB) for t,g in L]
    for L,al,an in (([(1.05,64),(.9,76),(.74,66),(.58,82),(.42,70),(.26,88),(.1,80),(-.1,104),(-.25,118)],.0013,.0019),([(.58,82),(.5,60),(.38,52),(.27,60),(.14,46)],.0009,.0014),([(.95,30),(.80,42),(.70,36),(.58,52),(.5,60)],.0009,.0014),([(1.02,-4),(.86,-18),(.72,-6),(.55,-22),(.4,-12),(.24,-26)],.0009,.0014),([(.74,66),(.68,52),(.70,36)],.0007,.0012),([(.9,140),(.7,150),(.5,132),(.32,146),(.1,130)],.0010,.0016)): f.linea(curva(kk(L)),al*.62,an*1.15)
    for L,al,an in (([(1.05,112),(.9,122),(.74,118),(.58,126),(.42,116),(.24,122),(.05,116)],.0013,.0020),([(.9,122),(.78,142),(.62,150),(.5,166),(.38,160)],.0008,.0014)): b.linea(curva(kb(L)),al*.55,an*1.2)
    return b,f
VB,VF=venas()
def extra(v,n):
    o=np.zeros(len(v))
    for sg,L in ((1,'L'),(-1,'R')):
        lado=v[:,0]*sg>.10; S_,E_,Wr=J('upperarm01.'+L),J('lowerarm01.'+L),J('wrist.'+L)
        q=np.where(lado)[0]; t,g,r=cil(v[q],E_,Wr,np.array([0,1.,-.2]),sg); m=(t>-.32)&(t<1.12)&(r<.085); q2=q[m]; o[q2]+=suma_g(VF,t[m]*LAn,g[m],RA,VF.F)*sm(t[m],-.32,-.2)*(1-sm(t[m],1.02,1.12))
        t,g,r=cil(v[q],S_,E_,np.array([0,0,-1.]),sg); m=(t>-.2)&(t<1.1)&(r<.10); q2=q[m]; o[q2]+=suma_g(VB,t[m]*LB,g[m],RB,VB.F)*sm(t[m],-.1,.1)*(1-sm(t[m],1.0,1.1))
        W_,a,b,no,p=MANO[L]; d=v[q]-W_; u=d@a; w_=d@b; m=(u>-.05)&(u<.19)&(np.abs(w_)<.085); q2=q[m]; o[q2]+=p.lee(u[m],w_[m],p.F)*sm((n[q2]@no),.05,.45)*sm(u[m],-.05,-.01)
    return o
if __name__=='__main__':
    WB=S1@peso(('upperarm','shoulder','lowerarm','wrist')); w=S1@c.v; n=normales(w,F1); w2=S2@w; n2=normales(w2,F2)
    H1,G1=evalua(w,n,dict(brazo=WB)); H2,G2=evalua(w2,n2,dict(brazo=S2@WB)); D2=(H2+G2)-S2@(H1+G1); D2=np.clip(D2,-.0012,.0012)*.5+extra(w2,n2)*.75; np.save(FO+'D2.npy',D2)
    m=np.load(FO+'mapa4096.npz'); P=m['P'];Nn=m['N'];M=m['M']; T=P.shape[0]; yy,xx=np.nonzero(M); out=np.zeros((T,T),np.float32)
    # peso de brazo a la textura
    bz=np.zeros((T,T),np.float32); q=S2@WB
    px=np.round(UV2.mean(1)*[T,-T]+[0,T]).astype(int).clip(0,T-1); co=q[F2].mean(1); im=np.zeros((512,512),np.float32); cn=np.zeros((512,512),np.float32); np.add.at(im,(px[:,1]//8,px[:,0]//8),co); np.add.at(cn,(px[:,1]//8,px[:,0]//8),1); k=(5,5); im=cv2.GaussianBlur(im,(0,0),1.5)/np.maximum(cv2.GaussianBlur(cn,(0,0),1.5),1e-3); bz=cv2.resize(im,(T,T))
    for i in range(0,len(yy),1500000):
        a,b=yy[i:i+1500000],xx[i:i+1500000]; v=P[a,b].astype(float); nn=Nn[a,b].astype(float); nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9); H,G=evalua(v,nn,dict(brazo=bz[a,b])); out[a,b]=H+G+extra(v,nn)*.9
    M_=M.astype(np.float32); bl=lambda x,s:cv2.GaussianBlur(x*M_,(0,0),s)/np.maximum(cv2.GaussianBlur(M_,(0,0),s),1e-4); fi=np.where(M,out-bl(out,9.),0); np.save(FO+'fino_uv.npy',(fi*.55).astype('f4')); print('fino mm',np.percentile(fi[M]*1000,[.1,1,50,99,99.9]))
