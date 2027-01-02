# La portada de Santuario en video, con el símbolo de su logo arriba de la palabra: una dominada entera que se repite sin salto. python portada_logo.py <v|h> [prueba]
# El símbolo es el mismo de la portada en compu (portada/h/logo.webp, hecho con el vector calcado). En la vertical se recorta de ahí y la palabra baja para hacerle lugar.
import sys, io, json, re, subprocess, numpy as np
from PIL import Image
R='/home/claude/demos/'; P=R+'public/santuario/portada/'; G=json.loads(re.search(r'GUION = (\{.*\});?\s*$',open(R+'src/demo/santuario/portadas/pelicula/guion.js').read(),re.S)[1].rstrip(';'))
o=sys.argv[1]; prueba=len(sys.argv)>2; g=G[o]; W,H=(1080,1920) if o=='v' else (1920,1080); FPS=30; SUBE,ARR,BAJA,AB=1.4,.24,1.95,.36; V=SUBE+ARR+BAJA+AB; N=round(V*FPS)
lee=lambda f:np.asarray(Image.open(P+f).convert('RGB'),np.float32); b=open(P+o+'/persona.bin','rb').read(); c=g['persona']['cortes']; orden=g['persona'].get('orden'); F=[None]*(len(c)-1)
for k in range(len(c)-1): F[orden[k] if orden else k]=np.asarray(Image.open(io.BytesIO(b[c[k]:c[k+1]])).convert('RGBA'),np.float32)
n=len(F)-1; x,y,w,h=g['persona']['caja']; logo=lee('h/logo.webp')
if o=='h':
    t=150; base=logo[t:t+1440]; y+=g_mas-t if (g_mas:=G['h']['mas']) else 0
else:
    ARRIBA,ALTO,AIRE,PISO=130,380,82,110; x0,y0,x1,y1=g['palabra']; k=(H-ARRIBA-PISO)/(ALTO+AIRE+y1-y0); an,al=round(W/k),round(H/k); s=lee('v/palabra.webp'); sh,sw=s.shape[:2]
    dx=(an-sw)//2; dy=round(ARRIBA/k)+ALTO+AIRE-y0; lado=np.pad(s,((0,0),(dx,an-sw-dx),(0,0)),mode='edge'); cae=np.ones(an,np.float32); cae[:dx]=np.linspace(.72,1,dx); cae[sw+dx:]=np.linspace(1,.72,an-sw-dx); lado*=cae[None,:,None]
    lado[:200]*=np.linspace(0,1,200)[:,None,None]; base=np.zeros((al,an,3),np.float32); hasta=min(al,dy+sh); base[dy:hasta]=lado[:hasta-dy]
    m=logo[337-6:932+8,1118-8:1441+9]; z=ALTO/(932-337); im=Image.fromarray(m.astype('uint8')).resize((round(m.shape[1]*z),round(m.shape[0]*z)),Image.LANCZOS); m=np.asarray(im,np.float32)
    sx=round((x0+x1)/2+dx-m.shape[1]/2); sy=round(ARRIBA/k-6*z); q=base[sy:sy+m.shape[0],sx:sx+m.shape[1]]; q[:]=np.maximum(q,m); x+=dx; y+=dy; print('escala',round(k,3),'símbolo de',round(ARRIBA),'a',round(ARRIBA+ALTO*k),'palabra hasta',round((dy+y1)*k))
def postura(t):
    if t<SUBE: return t/SUBE*n
    if t<SUBE+ARR: return n
    if t<SUBE+ARR+BAJA: return (1-(t-SUBE-ARR)/BAJA)*n
    return 0
def cuadro(i):
    f=F[round(min(n,max(0,postura(i/N*V))))]; r=base.copy(); a=f[...,3:]/255; r[y:y+h,x:x+w]=r[y:y+h,x:x+w]*(1-a)+f[...,:3]*a
    return Image.fromarray(r.clip(0,255).astype('uint8')).resize((W,H),Image.LANCZOS)
if prueba: cuadro(N*40//100).save(f'/tmp/logo_{o}.png'); sys.exit()
sal=f'/mnt/project-files/santuario/portada-santuario-{"vertical" if o=="v" else "horizontal"}-logo.mp4'
p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','slow','-crf','18','-pix_fmt','yuv420p','-profile:v','high','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-movflags','+faststart',sal],stdin=subprocess.PIPE)
L=[]
for i in range(N):
    im=cuadro(i); p.stdin.write(im.tobytes())
    if i in (0,N-1): L.append(np.asarray(im))
p.stdin.close(); print(sal,N/FPS,'s, salida',p.wait(),'primero y último iguales:',np.array_equal(*L))
