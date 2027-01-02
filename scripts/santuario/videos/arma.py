"""De cuadros a clip: cuadros intermedios con el movimiento del cuerpo (exacto.py), ritmo de cada ejercicio y salida en mp4, webm y portada. python arma.py <ejercicio...>"""
import sys,cv2,numpy as np,glob,subprocess,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import exacto
V='/home/claude/persona/videos/'; SAL='/home/claude/demos/public/santuario/ejercicios/'; os.makedirs(SAL,exist_ok=True); FPS=30
# segundos: ida, se queda, regreso, se queda
RIT=dict(dominadaLenta=(.9,.2,4.2,.3),frontAhora=(1.5,1.9,1.3,.4),plancha=(1.5,1.9,1.3,.4),manos=(1.7,1.8,1.5,.4),hollow=(1.2,1.9,1.1,.4),muscle=(1.9,.5,2.2,.4),femoral=(2.4,.2,1.4,.4),dominada=(1.1,.3,1.6,.3),dominadaSola=(1.05,.3,1.4,.3),escapular=(.9,.8,.9,.4))
PORT=dict(lagartija=.55,pistol=.8,sentadilla=.8,zancada=.8,fondo=.75,fondoSolo=.75,pike=.7,muscle=.5)
# con algo en las manos o colgado no alcanza el movimiento del cuerpo: esos siguen con flujo óptico
CARGA={'dominada','fondo','zancada','remo'}
def flujo(a,b): d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); return d.calc(cv2.cvtColor(a,6),cv2.cvtColor(b,6),None)
def orillas(k,I):
    # el halo de atrás se apaga antes de llegar al borde: así el video se pone sobre lo negro en cualquier forma, parada o acostada, sin que se vea el cuadro
    b=cv2.imread(V+f'f2/{k}/fondo.png').astype('f4'); h,w=b.shape[:2]; b=cv2.GaussianBlur(b,(0,0),w*.004); y,x=np.mgrid[0:h,0:w].astype('f4'); x/=w; y/=h; su=lambda t: np.clip(t,0,1)**2*(3-2*np.clip(t,0,1)); m=su((1-np.hypot((x-.5)/.5,(y-.48)/.52))/.62); q=b-cv2.GaussianBlur(b,(0,0),w*.055)*m[...,None]   # y la raya donde el piso toca la pared se vuelve un degradado
    return [np.clip(i.astype('f4')-q,0,255).astype('u1') for i in I]
def clip(k):
    f=sorted(x for x in glob.glob(V+f'f2/{k}/[0-9]*.png') if '.tmp' not in x); I=orillas(k,[cv2.imread(x) for x in f]); N_=np.array([int(os.path.basename(x)[:2]) for x in f],float); n=int(N_[-1])+1; h,w=I[0].shape[:2]; gy,gx=np.mgrid[0:h,0:w].astype('f4')
    ex=exacto.Exacto(k,I,N_) if k not in CARGA and os.path.exists(V+f'cam/{k}.npz') else None; FL=None if ex else [(flujo(I[i],I[i+1]),flujo(I[i+1],I[i])) for i in range(len(I)-1)]; YA={}
    def cuadro(x):
        if ex:
            q=round(float(x),3); YA[q]=YA[q] if q in YA else ex(q); return YA[q]
        i=min(max(int(np.searchsorted(N_,x,'right'))-1,0),len(I)-2); t=float((x-N_[i])/(N_[i+1]-N_[i]))
        if t<.03: return I[i]
        if t>.97: return I[i+1]
        a,b=FL[i]; A=cv2.remap(I[i],gx-a[...,0]*t,gy-a[...,1]*t,1,borderMode=1); B=cv2.remap(I[i+1],gx-b[...,0]*(1-t),gy-b[...,1]*(1-t),1,borderMode=1); return cv2.addWeighted(A,1-t,B,t,0)
    ida,q1,vu,q2=RIT.get(k,(1.35,.25,1.15,.3)); L=[]
    # los cuadros ya vienen con arranque y freno suaves: aquí se recorren parejo
    L+=[(n-1)*i/(ida*FPS) for i in range(round(ida*FPS))]+[n-1]*round(q1*FPS)+[(n-1)*(1-i/(vu*FPS)) for i in range(round(vu*FPS))]+[0]*round(q2*FPS)
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryslow','-crf','26','-tune','film','-pix_fmt','yuv420p','-movflags','+faststart','-an',SAL+k+'.mp4'],stdin=subprocess.PIPE)
    for x in L: p.stdin.write(cuadro(max(0,min(x,n-1))).tobytes())
    p.stdin.close(); p.wait(); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',SAL+k+'.mp4','-c:v','libvpx-vp9','-crf','40','-b:v','0','-row-mt','1','-an',SAL+k+'.webm'])
    from PIL import Image
    im=I[int(np.argmin(abs(N_-(n-1)*PORT.get(k,1.))))]; Image.fromarray(im[:,:,::-1]).resize((720,720),Image.LANCZOS).save(SAL+k+'.webp',quality=84,method=6); print(k,n,round(len(L)/FPS,1),'s',*(os.path.getsize(SAL+k+e)//1024 for e in('.mp4','.webm','.webp')),'KB',flush=True)
for k in sys.argv[1:]: clip(k)
hay=sorted(x[:-5] for x in os.listdir(SAL) if x.endswith('.webp')); open('/home/claude/demos/src/demo/santuario/app/clips.js','w').write("// Lo escribe scripts/santuario/videos/arma.py: los ejercicios que ya tienen su clip en public/santuario/ejercicios.\nexport const HAY = new Set(["+', '.join(f"'{h}'" for h in hay)+"]);\n"); print('clips',len(hay))
