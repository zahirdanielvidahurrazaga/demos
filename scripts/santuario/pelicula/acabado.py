import numpy as np,cv2
F='/home/claude/persona/foto/'; O='/mnt/project-files/santuario/'; rg=np.random.default_rng(3)
def cabeza(n,h,cx,cy,rx,ry):
    a=cv2.imread(F+n); b=cv2.imread(F+h); hh,ww=b.shape[:2]; r=cv2.matchTemplate(a,b,cv2.TM_CCOEFF_NORMED); _,v,_,(x,y)=cv2.minMaxLoc(r); print(n,'empalme',x,y,round(v,4))
    yy,xx=np.mgrid[0:hh,0:ww]; m=np.clip((1-np.hypot((xx/ww-cx)/rx,(yy/hh-cy)/ry))/.22,0,1)[...,None]*.9; q=a[y:y+hh,x:x+ww].astype(float); a[y:y+hh,x:x+ww]=(q*(1-m)+b*m).round(); return a
def ac(a,sal,gr=.006,gan=1.,hombro=True):
    a=(cv2.imread(F+a) if isinstance(a,str) else a).astype(np.float32)/255*gan; l=a.max(2,keepdims=True)
    k=.74 if hombro else .90; to=.80 if hombro else .985; l2=np.where(l>k,k+(to+.17*(hombro)-k)*(1-np.exp(-(l-k)/(to+.17*(hombro)-k))),l); a=a*l2/np.maximum(l,1e-4)
    h,w=a.shape[:2]; g=cv2.GaussianBlur(rg.normal(0,1,(h,w,1)).astype(np.float32),(0,0),.7)[...,None]; g/=g.std(); lu=a.mean(2,keepdims=True); a=a+g*gr*(.35+1.3*np.sqrt(np.clip(lu*(1-lu),0,1)))*(lu>.004)
    a=np.clip(a,0,1); u=cv2.GaussianBlur(a,(0,0),1.1); a=np.clip(a+(a-u)*.35,0,1); cv2.imwrite(O+sal,(a*255+.5).astype('u1'),[cv2.IMWRITE_JPEG_QUALITY,94])
ac(cabeza('f-cerca.png','h1.png',.485,.44,.50,.52),'nueva-1-cerca-compu.jpg'); ac(cabeza('f-celular.png','h2.png',.485,.44,.50,.50),'nueva-2-cerca-celular.jpg'); ac('f-santuario.png','nueva-3-santuario.jpg',.004,1.09,False); ac('f-elite.png','nueva-4-elite.jpg',.004,1.05,False)
