"""Cualquier postura del atleta: colgado, en paralelas, en el piso o de pie. Sale de pose.coloca, con la cadena suelta.
x = su izquierda, y = arriba, z = al frente. Los ángulos van en grados; flexión de cadera y rodilla en positivo."""
import sys; sys.path.insert(0,'/home/claude/persona'); sys.path.insert(0,'/home/claude/persona/foto')
from pose import *
ex,ey,ez=np.eye(3)
# el pulgar, visto desde la mano: (hacia los dedos, hacia la palma, hacia el lado del pulgar)
def _enmano(dirs,al):
    a=np.radians(al); dm=np.array([0,np.cos(a),np.sin(a)]); pal=np.array([0,-np.sin(a),np.cos(a)]); return [tuple((np.array(d)@dm,np.array(d)@pal,-d[0])) for d in dirs]
PUL_CUELGA=_enmano([(-.50,.55,.42),(-.42,.05,.90),(-.16,.62,.78)],39.)
PUL_APOYA=_enmano([(-.72,-.20,-.10),(-.45,-.80,.10),(-.10,-.80,.55)],100.)
PUL_PLANA=[(.42,.12,.90),(.62,.10,.72),(.80,.06,.55)]
PUL_SUELTA=[(.62,.45,.60),(.75,.52,.35),(.80,.60,.15)]
BASE=dict(G=0.,esp=0.,pecho=0.,cue=0.,gira=0.,ladea=0.,hipL=0.,hipR=0.,abL=0.,abR=0.,roL=0.,roR=0.,rodL=0.,rodR=0.,tobL=0.,tobR=0.,punL=0.,punR=0.,
    dep=0.,ade=0.,modo='manos',agarre='cuelga',AG=.30,hs=(0,-1,0),codo=171.,al=39.,nud=.42,polo=(1.,-.1,.55),H=(.30,0,0),br=(0,-1,.1),fam=0.,ancla='foot',lugar=(0,0,0),RB=RAD,f=.7,palma=None,mun=0.)
def coloca3(c,q):
    Q={**BASE,**q}; R={};P={};j=c.j; v3=lambda t,sg:np.array([sg*t[0],t[1],t[2]],float)
    G=rot(ex,Q['G']); R['root']=G
    for k,n in enumerate(('spine05','spine04','spine03','spine02','spine01')): R[n]=G@rot(ex,Q['esp']*(.18,.38,.58,.80,1.)[k]+Q['pecho']*(0,0,.2,.6,1.)[k])
    for n,k in (('neck01',.25),('neck02',.5),('neck03',.75),('head',1.)): R[n]=R['spine01']@rot(ey,Q['gira']*k)@rot(ez,Q['ladea']*k)@rot(ex,Q['cue']*k)
    for L,sg in (('L',1),('R',-1)):
        R['pelvis.'+L]=G; hp,ab,ro=Q['hip'+L],Q['ab'+L],Q['ro'+L]
        fl=lambda k: rot(ex,-hp*k)@rot(ez,-sg*(9.3-ab)*k)@rot(ey,sg*ro*k)
        R['upperleg01.'+L]=G@fl(.72 if hp<60 else .80); R['upperleg02.'+L]=G@fl(1.)@rot(ey,sg*5)
        R['lowerleg01.'+L]=R['upperleg02.'+L]@rot(ex,Q['rod'+L]); R['lowerleg02.'+L]=R['lowerleg01.'+L]
        R['foot.'+L]=R['lowerleg02.'+L]@rot(ex,Q['tob'+L])
        for n in c.baja('foot.'+L)[1:]: R[n]=R['foot.'+L]@rot(ex,Q['pun'+L])
    def arma(n):
        if n not in R: p=PADRE[n]; arma(p); R[n]=R[p]
    def sube(n):
        if n in P: return P[n]
        p=PADRE[n]
        if p is None: P[n]=j(n).copy(); return P[n]
        if p not in R: arma(p)
        P[n]=sube(p)+R[p]@(j(n)-j(p)); return P[n]
    Rt=R['spine01']; est={}; ap=Q['RB']+CARNE; corr=np.zeros(3); fijo=Q['modo']=='manos'
    A_=lambda sg:n_(v3(Q.get('eje',(1,0,0)),sg)); hs=n_(np.array(Q['hs'],float))
    def mano(sg,L):
        """hacia dónde van los dedos y la palma, y dónde queda la muñeca"""
        f=lambda n:n+'.'+L; a=np.radians(Q['al'])
        if Q['palma'] is not None: dm=n_(v3(Q['palma'][0],sg)); pal=v3(Q['palma'][1],sg); pal=n_(pal-(pal@dm)*dm)
        else: dm=np.array([-sg*np.sin(np.radians(2.)),np.cos(a),np.sin(a)]); pal=np.array([0,-np.sin(a),np.cos(a)]); dm=n_(dm); pal=n_(pal-(pal@dm)*dm)
        k0=(j(f('finger2-1'))+j(f('finger3-1'))+j(f('finger4-1'))+j(f('finger5-1')))/4; d0=n_(k0-j(f('wrist'))); tr=j(f('finger5-1'))-j(f('finger2-1')); p0=n_(np.cross(d0,tr)*sg*-1); p0=n_(p0-(p0@d0)*d0)
        return dm,pal,k0,d0,p0
    for it in range(12):
        for L,sg in (('L',1),('R',-1)):
            f=lambda n:n+'.'+L; u0=n_(j(f('lowerarm01'))-j(f('upperarm01')))
            if it==0: est[L]=dict(u=Rt@u0 if not fijo else n_(-hs+np.array([sg*.2,0,0])))
            sw=gira(Rt@u0,est[L]['u']); e,a=ejeang(sw); dep=Q['dep']; ade=Q['ade']
            R[f('clavicle')]=rot(e,a*.24)@Rt@rot(ez,-sg*7*dep)@rot(ey,sg*8*dep-sg*ade)
            R[f('shoulder01')]=rot(e,a*.50)@Rt@rot(ez,-sg*4*dep)@rot(ey,sg*5*dep-sg*ade*1.2)
        P.clear(); P['root']=j('root')
        if fijo: med=(sube('upperarm01.L')+sube('upperarm01.R'))/2; d=corr-med
        else:
            an=[Q['ancla']] if '.' in Q['ancla'] or Q['ancla'] in ID else [Q['ancla']+'.L',Q['ancla']+'.R']; d=np.array(Q['lugar'],float)-np.mean([sube(n) for n in an],0); d[0]=0.
        P.clear(); P['root']=j('root')+d; dv=[]
        for L,sg in (('L',1),('R',-1)):
            f=lambda n:n+'.'+L; la=np.linalg.norm(j(f('lowerarm01'))-j(f('upperarm01'))); lb=np.linalg.norm(j(f('wrist'))-j(f('lowerarm01'))); S=sube(f('upperarm01')); u0=n_(j(f('lowerarm01'))-j(f('upperarm01'))); f0=n_(j(f('wrist'))-j(f('lowerarm01')))
            polo=v3(Q['polo'],sg); 
            if Q['modo']=='suelto': polo=Rt@polo
            largo_=lambda cod: np.sqrt(la*la+lb*lb-2*la*lb*np.cos(np.radians(cod)))
            dm,pal,k0,d0,p0=mano(sg,L)
            if Q['modo']=='suelto': Rh=None; D=Rt@n_(v3(Q['br'],sg))*largo_(Q['codo'])
            else:
                Rh=marco(dm,pal)@marco(d0,p0).T; b0=np.array([sg*Q['AG'],0,0]) if fijo else v3(Q['H'],sg)
                nud=b0-pal*ap*1.0+dm*ap*Q['nud'] if Q['agarre']!='plana' else b0-pal*.043
                Wp=nud-Rh@(k0-j(f('wrist'))) if Q['agarre']!='plana' else nud+dm*.045-Rh@(k0-j(f('wrist')))
                D=Wp-S
                if fijo:
                    q_=np.sqrt(max(largo_(Q['codo'])**2-D[0]**2,1e-4)); dv.append(np.array([0,D[1],D[2]])+hs*q_); D=np.array([D[0],0,0])-hs*q_
            dist=min(np.linalg.norm(D),(la+lb)*.9992); dd=n_(D); polo=n_(polo-(polo@dd)*dd)
            x=(la*la-lb*lb+dist*dist)/(2*dist); y=np.sqrt(max(la*la-x*x,0)); E=S+dd*x+polo*y; Wq=S+dd*dist; uu=n_(E-S); ff=n_(Wq-E); h=n_(np.cross(polo,dd)); h0=n_(np.cross(u0,f0))
            if Rh is None:   # mano suelta: sigue al antebrazo, con la palma hacia donde se pide
                pl=Rt@v3(Q.get('palmaS',(0,-1,0)),sg); pl=n_(pl-(pl@ff)*ff); dd_=rot(np.cross(ff,pl),Q['mun'])@ff; pl=n_(pl-(pl@dd_)*dd_); Rh=marco(dd_,pl)@marco(d0,p0).T
            est[L].update(u=uu,falta=np.linalg.norm(D)-dist,codo=np.degrees(np.arccos(np.clip((la*la+lb*lb-dist*dist)/(2*la*lb),-1,1))))
            RU=marco(uu,h)@marco(u0,h0).T; RF=marco(ff,h)@marco(f0,h0).T
            s1=gira(R[f('shoulder01')]@u0,uu)@R[f('shoulder01')]; tw=giro_en(RU@s1.T,uu)
            R[f('upperarm01')]=rot(uu,tw*.45)@s1; R[f('upperarm02')]=rot(uu,tw*.9)@s1
            tf=giro_en(Rh@(gira(RF@d0,Rh@d0)@RF).T,Rh@d0); est[L]['tw']=(tw,tf)
            R[f('lowerarm01')]=rot(ff,tf*.12)@RF; R[f('lowerarm02')]=rot(ff,tf*.62)@RF; R[f('wrist')]=Rh
            for m in range(1,5): R[f(f'metacarpal{m}')]=Rh
        if fijo: corr=corr+sum(dv)/2
    for L,sg in (('L',1),('R',-1)):
        f=lambda n:n+'.'+L; Rm=R[f('wrist')]; pm=pal_(c,R,f,sg); d3=n_(Rm@(c.T[ID[f('finger3-1')]]-j(f('finger3-1')))); d3=n_(d3-(d3@pm)*pm); ejem=n_(np.cross(d3,pm)); lat=n_(np.cross(pm,d3))*1.
        k2=Rm@(j(f('finger2-1'))-j(f('finger5-1'))); lat=lat if lat@k2>0 else -lat
        ag=Q['agarre']; cierra=ag in('cuelga','apoya'); A=A_(sg); b0=np.array([sg*Q['AG'],0,0]) if fijo else v3(Q['H'],sg)
        if cierra:
            for m_,g_ in ((1,3),(3,3),(4,13)): R[f(f'metacarpal{m_}')]=rot(ejem,g_)@Rm
        for z in range(2,6):
            n1=f(f'finger{z}-1'); dq=n_(Rm@(c.T[ID[n1]]-j(n1))); a3=d3; aq=n_(dq-(dq@pm)*pm); ju=parte(gira(aq,a3),{2:.80,3:0.,4:.85,5:.80}[z]) if ag!='plana' else np.eye(3); r_=ju
            for k in (1,2,3):
                n=f(f'finger{z}-{k}'); base_=sube(n); lar=c.T[ID[n]]-j(n); Rp=r_@Rm
                if cierra:
                    obj=Q['RB']+CARNE*(1.0 if k==1 else .55 if k==2 else .40); angs=np.arange(-20,96,1.)
                    def dis_(ang):
                        M=rot(ejem,ang)@Rp; o=[]
                        for t in (.4,.75,1.): w=base_+M@lar*t-b0; o.append(np.linalg.norm(w-(w@A)*A))
                        return min(o)
                    dis=np.array([dis_(a_) for a_ in angs]); im=int(np.argmin(dis)); bj=np.where(dis[:im+1]>=obj)[0]; g=angs[bj[-1]] if len(bj) else angs[0]; g=min(g,{1:80,2:85,3:55}[k])
                elif ag=='plana': g={1:-2,2:1,3:1}[k]
                else: g=Q.get('cierra',1.)*{1:20,2:28,3:18}[k]*(1+.12*(z-2))
                r_=rot(ejem,g)@r_; R[n]=rot(ejem,g)@Rp; P[n]=base_
        dirs={'cuelga':PUL_CUELGA,'apoya':PUL_APOYA,'plana':PUL_PLANA}.get(ag,PUL_SUELTA)
        for k in (1,2,3):
            n=f(f'finger1-{k}'); l0=n_(c.T[ID[n]]-j(n)); w=dirs[k-1]; obj=n_(d3*w[0]+pm*w[1]+lat*w[2]); Rp=Rm if k==1 else R[f(f'finger1-{k-1}')]; R[n]=parte(gira(Rp@l0,obj),{1:.55,2:.9,3:.95}[k])@Rp
    for n in HUESOS: arma(n)
    P2={}
    def pos(n):
        if n in P2: return P2[n]
        p=PADRE[n]; P2[n]=P['root'] if p is None else pos(p)+R[p]@(j(n)-j(p)); return P2[n]
    for n in HUESOS: pos(n)
    return R,P2,est
def entre(a,b,t):
    """mezcla de dos posturas: los números se interpolan, lo demás se queda como en la primera"""
    A={**BASE,**a}; B={**BASE,**b}; o={}
    for k in {**A,**B}:
        x,y=A.get(k,B.get(k)),B.get(k,A.get(k))
        if isinstance(x,(int,float)) and not isinstance(x,bool): o[k]=x+(y-x)*t
        elif k=='palma' and x is not None: o[k]=tuple(tuple(np.array(m)*(1-t)+np.array(n)*t) for m,n in zip(x,y))
        elif isinstance(x,tuple) and x and isinstance(x[0],(int,float)): o[k]=tuple(np.array(x,float)*(1-t)+np.array(y,float)*t)
        else: o[k]=x
    return o

def pon_pie(c,q,L,meta):
    """acomoda cadera y rodilla para que el tobillo quede en (alto, fondo)"""
    from scipy.optimize import least_squares
    j=c.j; f=lambda n:n+'.'+L; o='R' if L=='L' else 'L'
    def tob(x):
        Q={**BASE,**q,'hip'+L:x[0],'rod'+L:x[1]}; G=rot(ex,Q['G'])
        def cad(S,sg):
            hp,ab,ro=Q['hip'+S],Q['ab'+S],Q['ro'+S]; fl=lambda k: rot(ex,-hp*k)@rot(ez,-sg*(9.3-ab)*k)@rot(ey,sg*ro*k); g=lambda n:n+'.'+S
            A=G@fl(.72 if hp<60 else .80); B=G@fl(1.)@rot(ey,sg*5); K=B@rot(ex,Q['rod'+S])
            return G@(j(g('upperleg01'))-j('root'))+A@(j(g('upperleg02'))-j(g('upperleg01')))+B@(j(g('lowerleg01'))-j(g('upperleg02')))+K@(j(g('foot'))-j(g('lowerleg01')))
        a=cad(o,1 if o=='L' else -1); b=cad(L,1 if L=='L' else -1); d=np.array(Q['lugar'],float)+b-a; return [d[1]-meta[0],d[2]-meta[1]]
    r=least_squares(tob,[q.get('hip'+L,0),q.get('rod'+L,60)],bounds=([-60,0],[140,150])); return {**q,'hip'+L:float(r.x[0]),'rod'+L:float(r.x[1])}
