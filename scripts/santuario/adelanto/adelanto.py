# Video de adelanto de Elite, vertical, sin sonido. Pantallas reales de la demo (carpeta c/), movidas cuadro por cuadro.
import sys, os, math, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from multiprocessing import Pool
cv2.setNumThreads(1)
B='/home/claude/persona/adelanto/'; L='/home/claude/demos/public/santuario/'; W,H,FPS=1080,1920,30
AZ=(158,208,243); TINTA=(11,27,40)
F=lambda n,w=600: ImageFont.truetype(B+f'f/mona{w}.ttf',n)
abre=lambda p: Image.open(B+'c/'+p).convert('RGB')
# --- curvas ---
cl=lambda x: max(0.,min(1.,x)); u=lambda t,a,b: cl((t-a)/(b-a))
sale=lambda x: 1-(1-x)**4; va=lambda x: x*x*(3-2*x); entra=lambda x: x**3
def expo(x): return 1 if x>=1 else (0 if x<=0 else 1-2**(-10*x)*(1-0.0)-(2**-10)*(x))
def resorte(x,b=1.15): return 0 if x<=0 else (1 if x>=1 else 1+ (b+1)*(x-1)**3 + b*(x-1)**2)
mez=lambda a,b,k: a+(b-a)*k
# --- texto con la letra apretada, como en la app ---
def texto(s,n,w=600,col=(255,255,255),tr=-.035,centro=True,alto=1.12):
    f=F(n*2,w); lin=s.split('\n'); an=[]
    def ancho(l): return sum(f.getlength(l[i:i+2])-f.getlength(l[i+1:i+2])+tr*n*2 for i in range(len(l)))
    an=[ancho(l) for l in lin]; A=int(max(an))+40; al=int(n*2*alto); im=Image.new('L',(A,al*len(lin)+n),0); d=ImageDraw.Draw(im)
    for j,l in enumerate(lin):
        x=20+((max(an)-an[j])/2 if centro else 0)
        for i,c in enumerate(l):
            d.text((x,j*al+n*.2),c,font=f,fill=255); x+=f.getlength(l[i:i+2])-f.getlength(l[i+1:i+2])+tr*n*2
    im=im.resize((im.width//2,im.height//2),Image.LANCZOS); a=np.asarray(im,np.float32)/255; r=np.zeros((*a.shape,4),np.float32); r[...,:3]=np.array(col,np.float32)*a[...,None]; r[...,3]=a; return r
def capa(im):   # PIL RGBA a premultiplicado
    a=np.asarray(im.convert('RGBA'),np.float32).copy(); a[...,3]/=255; a[...,:3]*=a[...,3:]; return a
def redonda(w,h,r,s=4):
    m=Image.new('L',(w*s,h*s),0); ImageDraw.Draw(m).rounded_rectangle((0,0,w*s-1,h*s-1),r*s,fill=255); return m.resize((w,h),Image.LANCZOS)
# --- poner una capa con escala, giro y opacidad ---
def pon(fr,c,cx,cy,esc=1.,op=1.,giro=0.,ancla=(.5,.5)):
    if op<=.003 or esc<=.01: return
    h,w=c.shape[:2]; M=cv2.getRotationMatrix2D((0,0),giro,esc); ax,ay=ancla[0]*w,ancla[1]*h
    p=M[:,:2]@np.array([ax,ay]); M[:,2]=[cx-p[0],cy-p[1]]
    q=(M[:,:2]@np.array([[0,w,w,0],[0,0,h,h]],float)).T+M[:,2]; x0,y0=np.floor(q.min(0)).astype(int)-1; x1,y1=np.ceil(q.max(0)).astype(int)+2
    x0,y0,x1,y1=max(0,x0),max(0,y0),min(W,x1),min(H,y1)
    if x1<=x0 or y1<=y0: return
    M[:,2]-=[x0,y0]; src=c
    if esc<.6: k=.5; src=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); M[:,:2]/=k
    o=cv2.warpAffine(src,M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR if esc>=.98 and giro==0 else cv2.INTER_AREA if False else cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0)); o=np.clip(o,0,255); o[...,3]=np.clip(o[...,3],0,1)
    fr[y0:y1,x0:x1]=fr[y0:y1,x0:x1]*(1-o[...,3:]*op)+o[...,:3]*op
# --- parches: nombres de pila y sin porcentajes ---
def parcha(im,caja,col=None):
    d=ImageDraw.Draw(im); d.rectangle(caja,fill=col or im.getpixel((caja[0]-2,(caja[1]+caja[3])//2)))
def escribe(im,xy,s,n,w=600,col=TINTA,tr=-.035):
    t=texto(s,n,w,col,tr,centro=False); x,y=xy; a=np.asarray(im,np.float32).copy(); h,w2=t.shape[:2]; a[y:y+h,x-10:x-10+w2]=a[y:y+h,x-10:x-10+w2]*(1-t[...,3:])+t[...,:3]; return Image.fromarray(a.clip(0,255).astype('uint8'))
top=abre('top.jpg'); parcha(top,(20,98,420,156),(255,255,255)); top=escribe(top,(29,103),'Daniel',45,600); parcha(top,(355,212,480,292),(255,255,255))
parcha(top,(20,1257,420,1300),(255,255,255)); top=escribe(top,(29,1258),'Miércoles. 9 series en total',23,400,(58,74,88),-.01); parcha(top,(140,1390,420,1426),(255,255,255)); top=escribe(top,(147,1391),'Pendiente',23,400,(58,74,88),-.01); ImageDraw.Draw(top).rounded_rectangle((495,1122,669,1130),4,fill=(44,60,74))
lista=abre('lista.jpg'); panel=abre('panel.jpg'); grid=abre('grid.jpg'); _g=Image.new('RGB',(778,1469)); _g.paste(grid.crop((0,0,778,146)),(0,0)); _g.paste(grid.crop((0,221,778,1544)),(0,146)); grid=_g; hoy=abre('hoy.jpg'); ent=abre('entrena.jpg'); coach=abre('coach.jpg')
# la rutina, de arriba al panel para agregar: una sola tira
Y1=1351; PA=1016; P0=Y1+1030; tira=Image.new('RGB',(778,P0+1160+60),'#ffffff'); tira.paste(top.crop((0,0,778,1290+0)),(0,0)); tira.paste(top.crop((0,1290,778,1544)),(0,1290)); tira.paste(lista.crop((0,84,778,1040)),(0,Y1+84)); parcha(tira,(0,P0-20,777,P0+1200),(255,255,255))
tira.paste(panel.crop((0,PA,778,1131-40)),(0,P0)); GY=P0+(1131-PA)-23; tira.paste(grid.crop((0,0,778,1025)),(0,GY)); tira.paste(panel.crop((0,1131-45,778,1131+36)),(0,P0+1131-45-PA)); parcha(tira,(0,GY+1014,777,GY+1130),(255,255,255))
MOS=[(53,164,'fondo'),(399,164,'fondoSolo'),(53,590,'pike'),(399,590,'lagartija')]  # lugares de los videos en la cuadrícula, 326 px
def clip(n):
    c=cv2.VideoCapture(L+f'ejercicios/{n}.mp4'); r=[]
    while True:
        ok,f=c.read()
        if not ok: break
        r.append(cv2.cvtColor(f,cv2.COLOR_BGR2RGB))
    return r
# --- el teléfono: marco propio, sin marca ---
SW,SH,BZ=700,1389,15; PW,PH=SW+2*BZ,SH+2*BZ; RS=84; mp=np.asarray(redonda(SW,SH,RS),np.float32)/255
def marco():
    s=3; im=Image.new('RGBA',((PW+16)*s,PH*s),(0,0,0,0)); d=ImageDraw.Draw(im)
    for y,h in ((250,58),(350,104),(478,104)): d.rounded_rectangle((3*s,y*s,20*s,(y+h)*s),3*s,fill=(70,78,88,255))
    d.rounded_rectangle(((PW-4)*s,400*s,(PW+13)*s,570*s),3*s,fill=(70,78,88,255))
    g=np.linspace(0,1,PH*s)[:,None]*.55+np.linspace(0,1,PW*s)[None]*.45; v=(np.interp(g,[0,.18,.5,.8,1],[150,70,48,90,160])).astype('uint8'); gr=Image.fromarray(np.dstack([v,(v*1.03).clip(0,255).astype('uint8'),(v*1.1).clip(0,255).astype('uint8')])); m=redonda(PW*s,PH*s,(RS+BZ)*s,1); im.paste(gr,(8*s,0),m)
    d.rounded_rectangle((8*s+4*s,4*s,8*s+(PW-4)*s,(PH-4)*s),(RS+BZ-4)*s,fill=(4,6,9,255)); return im.resize((PW+16,PH),Image.LANCZOS)
MARCO=capa(marco())
def tel(pant):  # pant: SH x SW x 3 float
    c=MARCO.copy(); y=BZ; x=8+BZ; a=mp[...,None]; c[y:y+SH,x:x+SW,:3]=c[y:y+SH,x:x+SW,:3]*(1-a)+pant*a; c[y:y+SH,x:x+SW,3]=np.maximum(c[y:y+SH,x:x+SW,3],mp); return c
K=SW/778
esc=lambda im: cv2.resize(np.asarray(im),(SW,round(im.height*K)),interpolation=cv2.INTER_AREA).astype(np.float32)
sombra=Image.new('L',(PW+400,PH+400),0); ImageDraw.Draw(sombra).rounded_rectangle((200,230,200+PW,230+PH),100,fill=150); sombra=sombra.filter(ImageFilter.GaussianBlur(70)); SOM=np.zeros((*np.asarray(sombra).shape,4),np.float32); SOM[...,3]=np.asarray(sombra)/255.
parcha(hoy,(26,18,420,92),hoy.getpixel((440,56))); hoy=escribe(hoy,(31,36),'Hola, Daniel',30,600,(240,244,247))
_e=ent.copy(); _d=ImageDraw.Draw(_e)
for y in range(0,262): _d.line((0,y,778,y),fill=ent.getpixel((4,max(4,y))))
_e.paste(ent.crop((0,24,778,76)),(0,82)); _e.paste(ent.crop((0,116,778,246)),(0,146)); ent=_e
TIRA=esc(tira); HOY=esc(hoy)[:SH]; ENT=esc(ent)[:SH]
# --- coach: la tarjeta escogida va blanca, solo nombres de pila ---
def limpia_coach():
    im=coach.copy(); d=ImageDraw.Draw(im); d.rounded_rectangle((18,170,760,314),28,fill=(255,255,255))
    base=[(150,184,220,236),(150,333,260,384)]
    for y0,y1,s in ((330,380,'Emilio'),(456,504,'Regina'),(580,628,'Tomás')):
        for y in range(y0,y1): d.line((36,y,330,y),fill=im.getpixel((600,y)))
        im=escribe(im,(41,y0+16-0),s,27,600); d=ImageDraw.Draw(im)
    im=escribe(im,(41,199),'Daniel',27,600); return im
COA=limpia_coach()
def pcoach(n,k):  # n series hechas de 9, k avance de la barra
    im=COA.copy(); im=escribe(im,(41,236),f'Entrenando ahora, {n} de 9 series',23,600,(38,56,70),-.02); d=ImageDraw.Draw(im); s=im.resize((778,1544)); d.rounded_rectangle((40,281,738,290),4,fill=(196,205,213)); d.rounded_rectangle((40,281,40+max(10,698*k),290),4,fill=(48,136,190)); return esc(im)[:SH]
# --- reloj ---
DE=tira.crop((0,0,778,P0-20)).copy(); parcha(DE,(20,1257,420,1300),(255,255,255)); DE=escribe(DE,(29,1258),'Miércoles. Lleva 3 de 9 series',23,400,(58,74,88),-.01); parcha(DE,(140,1390,420,1426),(255,255,255)); DE=escribe(DE,(147,1391),'3 de 3 hechas',23,600,(36,112,160),-.01); _d=ImageDraw.Draw(DE); _d.rounded_rectangle((495,1122,553,1130),4,fill=(92,172,224))
DET=np.concatenate([esc(DE)[round(395*K):], np.full((round(395*K)+40,SW,3),255,np.float32)])[:SH]
def reloj(p):
    im=abre(p); m=Image.new('L',im.size,0); d=ImageDraw.Draw(m); d.rounded_rectangle((74,66,932,1087),252,fill=255); d.rounded_rectangle((925,322,962,495),10,fill=255); d.rounded_rectangle((925,618,952,811),9,fill=255); im=im.convert('RGBA'); im.putalpha(m.filter(ImageFilter.GaussianBlur(.8))); return im
R1=reloj('reloj1.jpg'); R2=reloj('reloj2.jpg')
def correa():
    c=np.zeros((1700,560,4),np.float32); x=np.linspace(-1,1,560); lado=np.clip((1-np.abs(x))/.06,0,1); luz=1-.45*np.abs(x)**2.2; y=np.linspace(0,1,1700); al=np.clip((y-.135)/.07,0,1)*np.clip((1-y)/.16,0,1); a=lado[None]*al[:,None]; col=np.array([25,37,51],np.float32); c[...,:3]=col*luz[None,:,None]*a[...,None]; c[...,3]=a; return c
COR=correa()
TF=ImageFont.truetype(B+'f/templo.ttf',118)
def reloj_descansa(seg,k):
    im=R2.copy(); d=ImageDraw.Draw(im); s=3; aro=Image.new('RGBA',(400*s,400*s),(0,0,0,0)); e=ImageDraw.Draw(aro); 
    fondo=R2.crop((330,277,682,629)); 
    bg=Image.new('RGB',(352,352)); yy,xx=np.mgrid[0:352,0:352]; r=np.hypot(xx-176,yy-190)/250; c0,c1=np.array([40,92,130]),np.array([24,62,94]); bg=Image.fromarray((c0*(1-r.clip(0,1))[...,None]+c1*r.clip(0,1)[...,None]).astype('uint8')); m=Image.new('L',(352*2,352*2),0); ImageDraw.Draw(m).ellipse((44,44,352*2-44,352*2-44),fill=255); m=m.resize((352,352),Image.LANCZOS); 
    e.ellipse((12*s,12*s,388*s,388*s),outline=(52,92,122,255),width=34*s); e.arc((12*s,12*s,388*s,388*s),-90,-90+360*k,fill=(*AZ,255),width=34*s); aro=aro.resize((400,400),Image.LANCZOS); im.paste(bg,(329,277),m); im.alpha_composite(aro,(305,253)); d=ImageDraw.Draw(im); t=f'1:{seg:02d}'; w=d.textlength(t,font=TF); d.text((505-w/2,455),t,font=TF,fill=(247,247,245),anchor='ls') if False else d.text((505-w/2,398),t,font=TF,fill=(247,247,245)); return im
# --- aviso en el teléfono ---
def aviso():
    s=2; w,h=560,92; im=Image.new('RGBA',(w*s,h*s),(0,0,0,0)); d=ImageDraw.Draw(im); d.rounded_rectangle((0,0,w*s-1,h*s-1),h,fill=(0,0,0,255),outline=(62,74,86,255),width=3); cx,cy=58*s,46*s; g=(255,255,255,255); d.rounded_rectangle((cx-22,cy-22,cx+22,cy+22),14,outline=g,width=5); d.rounded_rectangle((cx-13,cy-40,cx+13,cy-22),5,outline=g,width=5); d.rounded_rectangle((cx-13,cy+22,cx+13,cy+40),5,outline=g,width=5); d.line((cx,cy-10,cx,cy+2,cx+9,cy+7),fill=g,width=5)
    im=im.resize((w,h),Image.LANCZOS); return escribe2(im,(100,25),'Fondo en paralelas, serie 1',30)
def escribe2(im,xy,s,n,w=600,col=(255,255,255)):
    t=texto(s,n,w,col,-.02,centro=False); a=capa(im); x,y=xy; h,w2=t.shape[:2]; r=a[y:y+h,x-10:x-10+w2]; r[...,:3]=r[...,:3]*(1-t[:r.shape[0],:r.shape[1],3:])+t[:r.shape[0],:r.shape[1],:3]; r[...,3]=np.maximum(r[...,3],t[:r.shape[0],:r.shape[1],3]); return a
AVISO=aviso()
# --- fondo y portada ---
agua=np.asarray(Image.open(L+'lugares/agua-v.webp').convert('RGB').resize((1188,2138),Image.LANCZOS),np.float32); POR=np.asarray(Image.open(L+'lugares/elite-v.webp').convert('RGB').resize((1188,2138),Image.LANCZOS),np.float32)
vel=np.linspace(0,1,H,dtype=np.float32)[:,None,None]
def cuadro(base,z,dy=0.):
    M=np.float32([[z,0,W/2-594*z],[0,z,H/2-1069*z+dy]]); return cv2.warpAffine(base,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
ELITE=capa(Image.open(B+'c/elite.png'))
T=[texto('El entrenamiento\npersonal de Elite,\nen una sola app',84),texto('El coach arma\nla rutina',82),texto('El cliente entrena\ncon el video',82),texto('Marca cada serie\nen su reloj',82),texto('Su coach lo ve\nal momento',82)]
CIE=[texto('Hecho para Elite',58),texto('Vista de ejemplo. Las personas y los datos no son reales.',29,500,(170,190,206),-.01)]
CL={n:clip(n) for n in ('fondo','fondoSolo','pike','lagartija')}
# --- toque: un punto que se hunde y una onda ---
def toque(fr,x,y,t,claro=False):
    if t<-.35 or t>.6: return
    r=np.zeros((200,200,4),np.float32); yy,xx=np.mgrid[0:200,0:200]; d=np.hypot(xx-99.5,yy-99.5); c=np.array([20,60,92] if claro else [255,255,255],np.float32)
    k=sale(cl((t+.35)/.3)); hund=.82 if 0<=t<.12 else 1; R=34*hund; a=np.clip(R-d+.5,0,1)*(.5 if claro else .55)*k*(1-u(t,.18,.4))
    q=u(t,0,.55); o=np.clip(2.2-np.abs(d-(34+56*sale(q))),0,1)*(1-q)*(.7 if t>0 else 0); a=np.maximum(a,o); r[...,:3]=c*a[...,None]; r[...,3]=a; pon(fr,r,x,y)
def titulo(fr,i,t,a,b,y=250):
    k=sale(u(t,a,a+.55)); s=entra(u(t,b-.28,b)); pon(fr,T[i],W/2,y+mez(46,0,k)-34*s,1,k*(1-s))
# --- tiempos ---
A0,A1,A2,A3,A4,A5,FIN=0.,2.6,7.9,11.9,16.3,20.7,23.2
CY=1130; DX=(PW+16)/2
def lugar(x,y,s=1): return lambda px,py: (x+(8+BZ+px*K-DX)*s, y+(BZ+py*K-PH/2)*s)   # de la pantalla capturada (778) al cuadro
def telefono(fr,p,x,y,s=1.,op=1.,g=0.): pon(fr,SOM,x,y,s,op*.9,g); pon(fr,tel(p),x,y,s,op,g)
def hacer(i):
    t=i/FPS; fr=cuadro(agua,1.0+.04*math.sin(t*.35),-60)*1.0; fr*=.92
    if t<A1+.5:   # portada
        z=.94+.05*t/3; f0=cuadro(POR,z,40); osc=np.clip((vel-.6)/.3,0,1)*.55; f0=f0*(1-osc); k=1-va(u(t,A1-.25,A1+.35)); fr=fr*(1-k)+f0*k
        s=entra(u(t,A1-.35,A1)); e=1; pon(fr,ELITE,W/2,210+30*(1-e)-30*s,.42,e*(1-s)); k2=1; pon(fr,T[0],W/2,1590+50*(1-k2)-30*s,1,k2*(1-s))
    if A1-.1<t<A2+.7:   # el coach arma la rutina
        titulo(fr,1,t,A1+.15,A2); q=t-A1; x=W/2+mez(0,-W*1.0,entra(u(t,A2-.1,A2+.45))); y=mez(H+800,CY,resorte(u(t,A1-.05,A1+.85),.7)) if t<A1+.85 else CY
        z=mez(1,1.2,va(u(q,1.0,2.0))); G=(GY+1014-1489)*K; S=(G)*(1-va(u(q,3.35,4.35))); pan=np.full((SH,SW,3),255,np.float32); S0=int(round(S)); ti=TIRA[S0:S0+SH]; pan[:ti.shape[0]]=ti
        for (mx,my,n) in MOS:   # los videos corren en la cuadrícula
            yy=(GY+my)*K-S0; l=round(326*K); x0=round(mx*K); y0=round(yy)
            if y0+l>0 and y0<SH:
                c=cv2.resize(CL[n][int(t*FPS)%len(CL[n])],(l,l),interpolation=cv2.INTER_AREA).astype(np.float32); m=np.asarray(redonda(l,l,round(22*K)),np.float32)[...,None]/255; a,b=max(0,y0),min(SH,y0+l); pan[a:b,x0:x0+l]=pan[a:b,x0:x0+l]*(1-m[a-y0:b-y0])+c[a-y0:b-y0]*m[a-y0:b-y0]
                bt=Image.new('RGBA',(180,72),(0,0,0,0)); d=ImageDraw.Draw(bt); listo=n=='fondoSolo' and q>2.35; kk=sale(u(q,2.35,2.65)) if listo else 0; w=mez(66,150,kk); d.rounded_rectangle((180-w-2,2,177,68),33,fill=(255,255,255,255) if not listo else (15,49,74,255))
                bt=bt.resize((180,72)); bc=capa(bt)
                if listo and kk>.6: tt=texto('Listo',27,600,(255,255,255),-.02,False); ph,pw=tt.shape[:2]; r=bc[16:16+ph,64:64+pw]; r[...,:3]=r[...,:3]*(1-tt[:r.shape[0],:r.shape[1],3:])+tt[:r.shape[0],:r.shape[1],:3]; cv2.polylines(bc,[np.int32([[46,36],[52,42],[62,29]])],False,(255,255,255,1),4,cv2.LINE_AA)
                elif not listo: cv2.line(bc,(144-10,35),(144+10,35),(11,27,40,1),3,cv2.LINE_AA); cv2.line(bc,(144,25),(144,45),(11,27,40,1),3,cv2.LINE_AA)
                bc=cv2.resize(bc,None,fx=K,fy=K,interpolation=cv2.INTER_AREA); bx=round((mx+326-12-178)*K); by=y0+round(11*K); ha,hb=max(0,by),min(SH,by+bc.shape[0])
                if hb>ha: o=bc[ha-by:hb-by]; pan[ha:hb,bx:bx+bc.shape[1]]=pan[ha:hb,bx:bx+bc.shape[1]]*(1-o[...,3:])+o[...,:3]
        br=va(u(q,4.3,4.6))*(1-va(u(q,4.95,5.4)))   # se enciende el ejercicio nuevo en el día de hoy
        if br>0:
            cap=np.zeros((SH,SW),np.float32); m=Image.new('L',(SW,SH),0); ImageDraw.Draw(m).rounded_rectangle((484*K,852*K,682*K,934*K),14,fill=255); cap=np.asarray(m.filter(ImageFilter.GaussianBlur(1)),np.float32)/255*br*.3; pan=pan*(1-cap[...,None])+np.array(AZ,np.float32)*cap[...,None]
        yz=y+PH/2*(z-1); telefono(fr,pan,x,yz,z); px,py=lugar(x,yz,z)(680,GY+209-S/K); 
        if q<3.3: toque(fr,px,py,q-2.3,True)
    if A2-.1<t<A3+1.2:   # el cliente la hace con su video
        titulo(fr,2,t,A2+.25,A3); q=t-A2; atr=va(u(t,A3-.05,A3+.6)); x=mez(W/2+W*1.0,W/2,sale(u(t,A2-.05,A2+.75)));
        pan=HOY.copy(); k=sale(u(q,1.2,1.75)); d0=round(SH*(1-k))
        if k>0:
            e=ENT.copy(); c=cv2.resize(CL['fondoSolo'][int(max(0,q-1.2)*FPS)%len(CL['fondoSolo'])],(SW,SW),interpolation=cv2.INTER_CUBIC).astype(np.float32).clip(0,255); y0=round(289*K); dg=np.clip(np.minimum(np.arange(SW),SW-1-np.arange(SW))/60,0,1).astype(np.float32)[:,None,None]; e[y0:y0+SW]=e[y0:y0+SW]*(1-dg)+c*dg; pan*=1-.5*k
            if d0<SH: pan[d0:]=e[:SH-d0]
        if t<A3+.6: s=mez(1,.86,atr); telefono(fr,pan,x,mez(CY,CY-60,atr),s); px,py=lugar(x,CY)(389,666); toque(fr,px,py,q-1.05,True); 
        q3=t-A3
    if A3<t<A4+.6:   # el reloj
        q=t-A3; titulo(fr,3,t,A3+.2,A4); fuera=entra(u(t,A4-.1,A4+.4))
        if t>=A3+.6:   # el teléfono atrás, con el aviso que le llega
            e=ENT.copy(); c=cv2.resize(CL['fondoSolo'][int(max(0,t-A2-1.2)*FPS)%len(CL['fondoSolo'])],(SW,SW),interpolation=cv2.INTER_CUBIC).astype(np.float32).clip(0,255); y0=round(289*K); dg=np.clip(np.minimum(np.arange(SW),SW-1-np.arange(SW))/60,0,1).astype(np.float32)[:,None,None]; e[y0:y0+SW]=e[y0:y0+SW]*(1-dg)+c*dg
            ap=resorte(u(q,2.15,2.75),1.0)*(1-entra(u(q,4.3,4.6)))
            if ap>0: g=round(168*K*va(u(q,2.2,2.7))); cv2.rectangle(e,(round(94*K),round(103*K)),(round((94+63*u(q,2.2,2.7))*K),round(112*K)),AZ,-1)
            telefono(fr,e,W/2+W*fuera,CY-60,.86)
            pon(fr,AVISO,W/2+W*fuera,mez(CY-60-PH*.43+30,CY-60-PH*.43+49,ap),mez(.35,.74,ap),min(1,ap*1.4))
        vv=va(u(q,.0,.6))*.62*(1-fuera); ycap=np.clip((np.arange(H,dtype=np.float32)-430)/260,0,1)[:,None,None] if q<2.1 else np.clip((np.arange(H,dtype=np.float32)-760)/200,0,1)[:,None,None]
        kq=va(u(q,1.9,2.4)); ya=np.clip((np.arange(H,dtype=np.float32)-430)/260,0,1)[:,None,None]; yb=np.clip((np.arange(H,dtype=np.float32)-720)/220,0,1)[:,None,None]; fr=fr*(1-vv*(ya*(1-kq)+yb*kq))
        k=resorte(u(q,.15,.95),.8); ry=mez(H+700,mez(1190,1330,va(u(q,1.85,2.5))),k); ry+=H*.9*fuera; rs=mez(.93,.84,va(u(q,1.85,2.5))); golpe=1-.02*math.exp(-((q-1.62)/.05)**2)
        im=capa(R1) if q<1.72 else None; w=u(q,1.72,1.98)
        if q>=1.72: seg=30-int(min(29,max(0,(q-1.9)))) if q>1.9 else 30; seg=max(27,seg); r2=capa(reloj_descansa(seg if seg<30 else 30,1-(max(0,q-1.9))/90)); im=capa(R1)*(1-w)+r2*w
        pon(fr,COR,W/2,ry,rs*1.0,1); pon(fr,im,W/2+ (518-503)*rs,ry,rs*golpe,1); toque(fr,W/2,ry+(895-579.5)*rs,q-1.6,True)
    if t>A4-.1:   # el coach lo ve
        q=t-A4; titulo(fr,4,t,A4+.25,A5); sal=va(u(t,A5-.1,A5+.4)); n=1 if q<1.1 else 2 if q<1.6 else 3; kk=(1/9)*sale(u(q,.55,1.))+(1/9)*sale(u(q,1.05,1.5))+(1/9)*sale(u(q,1.55,1.95)); pas=sale(u(q,2.35,2.95)); x=mez(-W*.6,W/2,sale(u(t,A4-.05,A4+.7))); z=mez(1,1.24,va(u(q,.35,1.1))); y=CY+PH/2*(z-1); 
        if sal<1:
            pan=pcoach(n,kk); d0=round(SW*(1-pas))
            if pas>0: pan=np.roll(pan,-round(SW*.3*pas),1)*(1-.25*pas); pan[:,d0:]=DET[:,:SW-d0]
            telefono(fr,pan,x,y+140*sal,z,1-sal); px,py=lugar(x,y,z)(389,240); toque(fr,px,py,q-2.25,True)
    if t>A5-.1:   # cierre
        k=va(u(t,A5-.05,A5+.45)); fr=fr*(1-k*.86); q=t-A5; s=4; an=640; al=round(an*120/498); g=Image.new('L',(an*s,al*s),0); d=ImageDraw.Draw(g); f=an*s/498
        for j,p in enumerate([[(7,0),(7,100)],[(66,0),(12,54)],[(30,37),(70,100)],[(92,100),(132,6),(172,100)],[(201,0),(201,100)],[(230,7),(300,7),(230,93),(300,93)],[(388,7),(322,7),(360,50),(322,93),(388,93)],[(417,100),(417,7),(473,93),(473,0)]]):
            kk=sale(u(q,.25+j*.05,.85+j*.05)); lo=[math.dist(p[m],p[m+1]) for m in range(len(p)-1)]; tot=sum(lo)*kk; pts=[p[0]]
            for m,l in enumerate(lo):
                if tot<=0: break
                r=min(1,tot/l); pts.append((p[m][0]+(p[m+1][0]-p[m][0])*r,p[m][1]+(p[m+1][1]-p[m][1])*r)); tot-=l
            if len(pts)>1 and kk>.001: d.line([((a+8)*f,(b+10)*f) for a,b in pts],fill=255,width=round(ANCHO*f),joint='curve')
        g=np.asarray(g.resize((an,al),Image.LANCZOS),np.float32)/255; c=np.zeros((al,an,4),np.float32); c[...,:3]=255*g[...,None]; c[...,3]=g; pon(fr,c,W/2,870)
        k=sale(u(q,.75,1.3)); pon(fr,CIE[0],W/2,1040+24*(1-k),1,k); k=sale(u(q,1.,1.5)); pon(fr,CIE[1],W/2,1780,1,k)
    return fr.clip(0,255).astype('uint8')
ANCHO=13
def guarda(i): cv2.imwrite(f'{B}s/{i:04d}.png',cv2.cvtColor(hacer(i),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_PNG_COMPRESSION,1]); return i
if __name__=='__main__':
    os.makedirs(B+'s',exist_ok=True); N=round(FIN*FPS)
    if len(sys.argv)>1:
        ts=[float(x) for x in sys.argv[1:]]
        with Pool(4) as p: r=p.map(hacer,[round(x*FPS) for x in ts])
        an=360; o=np.concatenate([cv2.resize(x,(an,640),interpolation=cv2.INTER_AREA) for x in r],1); Image.fromarray(o).save('/tmp/hoja.jpg',quality=88)
    else:
        with Pool(4) as p:
            for i in p.imap_unordered(guarda,range(N),8): pass
        print(N)
