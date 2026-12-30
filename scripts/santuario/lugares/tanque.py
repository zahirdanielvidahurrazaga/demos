"""Playera sin mangas para él: python tanque.py 12 24 → p-t12.npz"""
import sys; sys.path.insert(0,'/home/claude/persona/foto'); sys.path.insert(0,'/home/claude/persona/sitio'); from comun import *; from prendas import campos; import shutil
SI='/home/claude/persona/sitio/'; fijo=dict(np.load(FO+'an/fijo.npz')); br=np.clip(S2@(S1@c.W[:,[i for i,n_h in enumerate(HUESOS) if any(q in n_h for q in ('upperarm','lowerarm','wrist','finger','metacarpal'))]].sum(1)),0,1)
J=dict(upperarm=c.j('upperarm01.L'),neck=c.j('neck01')[1],neckz=c.j('neck01')[2],spine05=c.j('spine05')[1],spine01=c.j('spine01')[1],foot=c.j('foot.L')[1]); q=campos(fijo['rep'],J,br)['tanque']; A2=vecinos(F2,len(q)); fa=(q[F2]>-.012).any(1); m=np.zeros(len(q)); m[np.unique(F2[fa])]=1
for i in sys.argv[1:]:
    d=dict(np.load(FO+f'an/p{i}.npz')); V=d['V'].astype(float); nn=normales(V,F2); X=V+nn*.0045
    for _ in range(26): X=X+(.6*m)[:,None]*((A2@X)-X)
    al=((X-V)*nn).sum(1); X=X+nn*np.clip(.0032-al,0,None)[:,None]
    np.savez(SI+f'p-t{i}.npz',**d,P_tanque=X.astype('f4'),Q_tanque=q.astype('f4'),F_tanque=F2[fa]); shutil.copy(FO+f'an/h{i}.npz',SI+f'h-t{i}.npz'); print('t',i)
