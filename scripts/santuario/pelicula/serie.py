"""El video de «mi última serie» que el cliente le manda a su coach: tres dominadas de cerca, parado. python serie.py <carpeta de cuadros> [x de recorte]"""
import sys,subprocess,cv2,numpy as np
D=sys.argv[1]; x0=int(sys.argv[2]) if len(sys.argv)>2 else None; FF='/home/claude/ideas/v/lib/python3.13/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2'
S,A,B,C=1.4,.24,1.95,.36; T=S+A+B+C; p=subprocess.Popen([FF,'-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','540x960','-r','30','-i','-','-c:v','libx264','-preset','slow','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart','/home/claude/demos/public/santuario/pelicula/serie.mp4'],stdin=subprocess.PIPE); r=np.random.default_rng(3); ca={}
for f in range(round(T*30)):
    t=f/30; u=t/S if t<S else 1 if t<S+A else 1-(t-S-A)/B if t<S+A+B else 0; i=round(u*70)
    if i not in ca: a=cv2.imread(f'{D}/{i:03d}.png'); a=a[:,x0:x0+506] if x0 is not None else a; ca[i]=cv2.resize(a,(540,960),interpolation=cv2.INTER_AREA)
    p.stdin.write(np.clip(ca[i]+r.normal(0,3,(960,540,1)),0,255).astype('u1').tobytes())
p.stdin.close(); p.wait()
