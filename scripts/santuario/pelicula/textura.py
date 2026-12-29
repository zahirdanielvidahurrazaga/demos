"""Piel morena clara: mezcla de pieles CC0 de MakeHuman, mapa de pelo, poros y venas."""
import numpy as np, cv2
T='/home/claude/persona/paq/ar/package/assets/textures/'; FO='/home/claude/persona/foto/'
r=lambda n:cv2.imread(T+n).astype(np.float32)/255
lin=lambda x:x**2.2; srgb=lambda x:np.clip(x,0,1)**(1/2.2)
a=lin(r('skin_young_caucasian_male2.jpg')); ab=lin(r('skin_young_caucasian_male2_bare.jpg')); ar=lin(r('skin_middleage_caucasian_male.jpg')); m=lin(r('skin_young_african_male.jpg')); mb=lin(r('skin_young_african_male_bare.jpg'))
pelo=np.clip((ab-a).sum(2)*2.2,0,1); pelo=cv2.GaussianBlur(pelo,(0,0),9); pelo=np.clip(pelo/np.percentile(pelo[pelo>.05],80),0,1)
pelo2=np.clip((mb-m).sum(2),0,None); pelo2=cv2.GaussianBlur(pelo2,(0,0),7); pelo2=np.clip(pelo2/np.percentile(pelo2[pelo2>.02],70),0,1)
cv2.imwrite(FO+'pelo.png',(np.maximum(pelo,pelo2)*255).astype('u1')); cv2.imwrite(FO+'pelo_a.png',(pelo*255).astype('u1')); cv2.imwrite(FO+'pelo_b.png',(pelo2*255).astype('u1'))
# mezcla en logaritmo: el tono queda entre las dos y conserva manchas y poros de la foto
k=.42; mz=np.exp(np.log(ab+.004)*(1-k)+np.log(mb+.004)*k)
det=np.log(ar+.01)-cv2.GaussianBlur(np.log(ar+.01),(0,0),14); mz=mz*np.exp(np.clip(det,-.25,.25)*.35)
big=cv2.resize(srgb(mz),(4096,4096),interpolation=cv2.INTER_CUBIC); cv2.imwrite(FO+'color.png',(np.clip(big,0,1)*255).astype('u1'))
# cuero cabelludo rapado: se oscurece donde nace el pelo
hm=np.maximum(pelo,pelo2)[...,None]; rap=np.exp(np.log(a+.004)*.45+np.log(m+.004)*.55); mz2=mz*(1-hm*.85)+rap*hm*.85*.62; big=cv2.resize(srgb(mz2),(4096,4096),interpolation=cv2.INTER_CUBIC); cv2.imwrite(FO+'color.png',(np.clip(big,0,1)*255).astype('u1'))
# relieve fino que ya trae la foto (nudillos, líneas de la mano, orejas)
g=np.log(ab.mean(2)+.02); h=(g-cv2.GaussianBlur(g,(0,0),5))*1.; h=cv2.resize(h,(4096,4096),interpolation=cv2.INTER_CUBIC); np.save(FO+'rel_foto.npy',h.astype('f4')); print(h.std())
