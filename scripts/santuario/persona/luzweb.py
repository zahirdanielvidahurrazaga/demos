import numpy as np, cv2, sys
from PIL import Image
for p,s in (('SANTUARIO','s'),('ELITE','e')):
    for f in 'hv':
        a=np.load(f'piso-{p}-{f}.npy').astype('f4'); a[~np.isfinite(a)]=0; k=1280/a.shape[1]
        b=cv2.bilateralFilter(a,9,.06,3); b=cv2.GaussianBlur(b,(0,0),1.0/k if k>1 else .9)
        l=np.clip((b/.88),0,1)**.55 if s=='s' else np.clip(b/1.2,0,1)**.95
        Image.fromarray((l*255).round().astype('u1')).convert('RGB').save(f'../../../public/santuario/luz-{f}-{s}.webp',quality=88,method=6); print(p,f,a.shape,np.percentile(l,[1,25,50,75,99]).round(2))
