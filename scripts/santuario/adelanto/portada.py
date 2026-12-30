# La portada de Santuario en video: la palabra completa y una dominada entera, que se repite sin salto. python portada.py <v|h>
import sys, io, json, re, subprocess, numpy as np
from PIL import Image
P='/home/claude/demos/public/santuario/portada/'; G=json.loads(re.search(r'GUION = (\{.*\});?\s*$',open('/home/claude/demos/src/demo/santuario/portadas/pelicula/guion.js').read(),re.S)[1].rstrip(';'))
o=sys.argv[1]; g=G[o]; W,H=(1080,1920) if o=='v' else (1920,1080); FPS=30; SUBE,ARR,BAJA,AB=1.4,.24,1.95,.36; V=SUBE+ARR+BAJA+AB; N=round(V*FPS)
fondo=Image.open(P+o+'/palabra.webp').convert('RGB'); print(o,fondo.size,g['ancho'],g['alto'],g['palabra'])
b=open(P+o+'/persona.bin','rb').read(); c=g['persona']['cortes']; orden=g['persona'].get('orden'); F=[None]*(len(c)-1)
for k in range(len(c)-1): F[orden[k] if orden else k]=np.asarray(Image.open(io.BytesIO(b[c[k]:c[k+1]])).convert('RGBA'),np.float32)
x,y,w,h=g['persona']['caja']; base=np.asarray(fondo,np.float32); n=len(F)-1
def postura(t):
    if t<SUBE: return t/SUBE*n
    if t<SUBE+ARR: return n
    if t<SUBE+ARR+BAJA: return (1-(t-SUBE-ARR)/BAJA)*n
    return 0
def cuadro(i):
    f=F[round(min(n,max(0,postura(i/N*V))))]; r=base.copy(); a=f[...,3:]/255; r[y:y+h,x:x+w]=r[y:y+h,x:x+w]*(1-a)+f[...,:3]*a
    im=Image.fromarray(r.clip(0,255).astype('uint8')); an,al=im.size; z=W/an
    if round(al*z)!=H: al2=round(an*H/W); t=(al-al2)//2; im=im.crop((0,t,an,t+al2))
    return im.resize((W,H),Image.LANCZOS)
sal=f'/mnt/project-files/santuario/portada-santuario-{"vertical" if o=="v" else "horizontal"}.mp4'
p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','slow','-crf','18','-pix_fmt','yuv420p','-profile:v','high','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-movflags','+faststart',sal],stdin=subprocess.PIPE)
L=[]
for i in range(N):
    im=cuadro(i); p.stdin.write(im.tobytes())
    if i in (0,N*18//100,N*40//100,N-1): L.append(im)
p.stdin.close(); p.wait(); s=(270,480) if o=='v' else (480,270); hj=Image.new('RGB',(s[0]*4,s[1])); [hj.paste(a.resize(s,Image.LANCZOS),(s[0]*i,0)) for i,a in enumerate(L)]; hj.save(f'/tmp/p{o}.jpg',quality=92); L[2].save(f'/tmp/p{o}1.png'); print(N,N/FPS,sal, 'primero y último iguales:', np.array_equal(np.asarray(L[0]),np.asarray(L[-1])))
