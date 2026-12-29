"""Escultura del músculo sobre el cuerpo en reposo: cada músculo es un huso pegado a la piel; donde dos se encuentran queda el surco."""
from cuerpo import *; from malla import *
def campo(v,nor,J,cual=None):
    """v: vértices (reposo) del cuerpo fino; regresa el relieve en metros por vértice"""
    j=lambda n:J[ID[n]]; n_=lambda a:a/np.linalg.norm(a,axis=-1,keepdims=True)
    H=np.zeros(len(v)); LISTA=[]
    tor=(np.abs(v[:,0])<.26)&(v[:,1]>.0)
    for sg,L in ((1,'L'),(-1,'R')):
        # ── espalda: puntos (x, y) sobre la piel de atrás
        def esp(x,y):
            q=tor&(nor[:,2]<.25)&(v[:,2]<.06); d=np.hypot(v[q,0]-sg*x,v[q,1]-y); i=np.where(q)[0][np.argsort(d)[:3]]; return np.array([sg*x,y,v[i,2].mean()])
        def linea(pts,ws,h,filo=1.): LISTA.append((np.array(pts),np.array(ws,float),h,filo))
        linea([esp(.034,.13),esp(.040,.22),esp(.040,.32),esp(.034,.43)],[.018,.031,.030,.014],.0105)
        linea([esp(.010,.385),esp(.040,.49),esp(.074,.585)],[.008,.030,.022],.0058)
        linea([esp(.020,.645),esp(.085,.655),esp(.150,.672)],[.030,.036,.020],.0080)
        linea([esp(.024,.775),esp(.060,.715),esp(.125,.695)],[.018,.030,.018],.0060)
        linea([esp(.086,.575),esp(.132,.592),esp(.190,.622)],[.026,.036,.016],.0100)
        linea([esp(.098,.500),esp(.142,.532),esp(.200,.585)],[.018,.026,.018],.0095)
        linea([esp(.052,.275),esp(.098,.360),esp(.138,.440),esp(.185,.535)],[.022,.052,.058,.030],.0100)
        linea([esp(.118,.215),esp(.132,.275),esp(.138,.335)],[.026,.034,.022],.0055)
        # ── brazo
        def eje(A,B,atras):
            a=n_(B-A); b=n_(atras-(atras@a)*a); c=n_(np.cross(a,b)); la=np.linalg.norm(B-A)
            def p(t,g):
                o=A+a*la*t; g=np.radians(g); d=b*np.cos(g)+c*np.sin(g)*sg
                r=v-o; al=r@a; rad=r-al[:,None]*a; q=(np.abs(al)<.022)&(np.linalg.norm(rad,axis=1)<.12)&((v[:,0]*sg)>.05)
                k=np.where(q)[0]; co=(rad[k]@d)/np.maximum(np.linalg.norm(rad[k],axis=1),1e-6); e=k[np.argsort(-co)[:3]]; return o+d*np.linalg.norm(rad[e],axis=1).mean()
            return p
        S=j('upperarm01.'+L); E=j('lowerarm01.'+L); Wr=j('wrist.'+L)
        b=eje(S,E,np.array([0,0,-1.])); 
        linea([b(-.02,20),b(.16,34),b(.40,30)],[.022,.036,.010],.0090)     # deltoides de atrás
        linea([b(-.10,92),b(.12,88),b(.42,72)],[.024,.036,.010],.0085)     # deltoides de en medio
        linea([b(.22,52),b(.42,38),b(.66,28)],[.012,.025,.012],.0090)      # tríceps, cabeza de afuera
        linea([b(.10,-34),b(.36,-30),b(.66,-22)],[.014,.031,.013],.0095)   # tríceps, cabeza larga
        linea([b(.62,-62),b(.76,-58),b(.92,-50)],[.010,.018,.010],.0045)
        linea([b(.26,172),b(.52,180),b(.84,186)],[.014,.034,.014],.0085)   # bíceps
        linea([b(.55,108),b(.74,112),b(.95,120)],[.010,.020,.012],.0050)   # braquial
        f=eje(E,Wr,np.array([0,1.,-.2]))
        linea([f(-.12,60),f(.18,66),f(.55,40)],[.012,.026,.010],.0065)
        linea([f(.02,0),f(.26,6),f(.62,4)],[.012,.024,.010],.0065)
        linea([f(.03,-62),f(.28,-60),f(.66,-48)],[.012,.026,.010],.0060)
        linea([f(.04,170),f(.30,170),f(.62,176)],[.014,.028,.010],.0055)
        # ── pierna
        K=j('lowerleg01.'+L); A=j('foot.'+L); hi=j('upperleg01.'+L)
        g=eje(K,A,np.array([0,0,-1.]))
        linea([g(-.04,-22),g(.18,-32),g(.44,-24)],[.014,.036,.012],.0090)
        linea([g(-.04,22),g(.16,34),g(.38,26)],[.014,.034,.012],.0085)
        linea([g(.30,62),g(.50,48),g(.72,24)],[.012,.022,.010],.0040)
        linea([g(.30,-62),g(.50,-48),g(.74,-24)],[.012,.022,.010],.0040)
        m=eje(hi,K,np.array([0,0,-1.]))
        linea([m(.30,28),m(.60,32),m(.98,40)],[.024,.036,.012],.0080)
        linea([m(.30,-24),m(.60,-28),m(1.0,-44)],[.024,.036,.012],.0080)
        linea([m(.25,92),m(.60,96),m(.90,110)],[.030,.044,.018],.0060)
        # ── pecho y abdomen
        def fre(x,y):
            q=tor&(nor[:,2]>-.1)&(v[:,2]>-.02); d=np.hypot(v[q,0]-sg*x,v[q,1]-y); i=np.where(q)[0][np.argsort(d)[:3]]; return np.array([sg*x,y,v[i,2].mean()])
        linea([fre(.045,.555),fre(.100,.560),fre(.175,.605)],[.040,.052,.022],.0090)
        for y,w in ((.452,.021),(.402,.022),(.348,.024)): linea([fre(.022,y),fre(.045,y)],[w,w*.95],.0058)
        for y in (.44,.40,.36): linea([fre(.100,y-.018),fre(.140,y+.012)],[.012,.012],.0040)
    for pts,ws,h,_ in LISTA:
        d=np.full(len(v),9.); 
        for a in range(len(pts)-1):
            for t in np.linspace(0,1,14,endpoint=a==len(pts)-2):
                c=pts[a]*(1-t)+pts[a+1]*t; tt=t*t*(3-2*t); w=ws[a]*(1-tt)+ws[a+1]*tt
                d=np.minimum(d,np.linalg.norm(v-c,axis=1)/w)
        x=np.clip(1-(d/1.12)**2,0,1); H=np.maximum(H,h*x**.72)
    return H
