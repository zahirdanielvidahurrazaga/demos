# Mural abstracto original para el muro de Santuario: listones gruesos con filo y brillo, tipo grafiti, sin letras ni personajes.
import math, random, sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
random.seed(int(sys.argv[2]) if len(sys.argv)>2 else 7)
W,H=4096,1024
im=Image.new('RGB',(W,H),(16,15,17))
def bez(p,n=90):
    out=[]
    for i in range(n+1):
        t=i/n; q=list(p)
        while len(q)>1: q=[((1-t)*a[0]+t*b[0],(1-t)*a[1]+t*b[1]) for a,b in zip(q,q[1:])]
        out.append(q[0])
    return out
def liston(pts,ancho,col,filo=(8,8,9)):
    global im
    L=[];R=[]
    n=len(pts)
    for i,(x,y) in enumerate(pts):
        a=pts[max(0,i-1)];b=pts[min(n-1,i+1)]
        dx,dy=b[0]-a[0],b[1]-a[1];m=math.hypot(dx,dy) or 1
        w=ancho*(.35+.65*math.sin(math.pi*(i/(n-1))**.8))
        L.append((x-dy/m*w,y+dx/m*w));R.append((x+dy/m*w,y-dx/m*w))
    poly=L+R[::-1]
    d=ImageDraw.Draw(im)
    d.polygon([(x+22,y+26) for x,y in poly],fill=(6,6,7))
    d.line(poly+[poly[0]],fill=filo,width=34,joint='curve')
    m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon(poly,fill=255)
    g=Image.new('RGB',(W,H),col)
    sombra=Image.new('L',(W,H),0);ImageDraw.Draw(sombra).line(R,fill=255,width=int(ancho*1.0))
    sombra=sombra.filter(ImageFilter.GaussianBlur(ancho*.28))
    osc=tuple(int(c*.32) for c in col)
    g=Image.composite(Image.new('RGB',(W,H),osc),g,sombra)
    luz=Image.new('L',(W,H),0);ImageDraw.Draw(luz).line([(x*.72+a*.28,y*.72+b*.28) for (x,y),(a,b) in zip(L,R)],fill=235,width=max(6,int(ancho*.12)))
    luz=luz.filter(ImageFilter.GaussianBlur(5))
    g=Image.composite(Image.new('RGB',(W,H),tuple(min(255,int(c*.55+125)) for c in col)),g,luz)
    im.paste(g,(0,0),m)
cols=[(196,62,20),(150,24,30),(214,104,28),(176,36,60),(188,178,160),(70,78,40),(26,74,84)]
for k in range(30):
    x=random.uniform(-200,W+100); y=random.uniform(-80,H+80)
    p=[(x,y)]
    for _ in range(4): p.append((p[-1][0]+random.uniform(-520,560),p[-1][1]+random.uniform(-560,560)))
    liston(bez(p),random.uniform(46,120),random.choice(cols))
# puntos y goteo
d=ImageDraw.Draw(im)
for _ in range(60):
    x=random.randint(0,W);y=random.randint(0,H);c=random.choice(cols);r=random.randint(3,13)
    d.ellipse([x-r,y-r,x+r,y+r],fill=c)
    if random.random()<.3: d.line([(x,y),(x,y+random.randint(40,220))],fill=c,width=random.randint(3,7))
im.save(sys.argv[1])
