"""Un ciclo completo que se repite sin corte. Guarda los cuadros del cuerpo base y la ropa ajustada."""
from dominada import *
T=3.6; NF=90; dt=T/NF; t=np.arange(NF)*dt
def u_de(t):
    t=t%T; e=lambda x:x*x*x*(x*(x*6-15)+10); k=np.clip
    su=e(k((t-.30)/1.05,0,1)); ba=e(k((t-1.62)/1.55,0,1)); return su-ba+ .012*np.sin(np.pi*k((t-1.35)/.27,0,1))
U=u_de(t); vel=np.gradient(np.r_[U,U,U],dt)[NF:2*NF]; acc=np.gradient(np.r_[vel,vel,vel],dt)[NF:2*NF]
# las piernas llegan tarde: péndulo con freno
w0=2*np.pi/1.35; s=0.;q=0.; S=[]
for k in range(NF*12):
    for _ in range(10): a=-w0*w0*s-2*.28*w0*q-acc[k%NF]*1.0; q+=a*dt/10; s+=q*dt/10
    S.append(s)
S=np.array(S[-NF:]); 
if __name__=='__main__':
    print('oscila',S.min(),S.max(),'vel',vel.min(),vel.max())
    P=[];W=[]
    for k in range(NF):
        f=np.clip(.25+.75*np.sin(np.pi*np.clip(U[k],0,1)*.5)*(1 if vel[k]>-.05 else .82),0,1)
        w,p,R,_,e=cuadro(U[k],0.,S[k]*16,f); P.append(p); 
    P=np.array(P); np.savez('ciclo.npz',P=P.astype('f4'),U=U,sway=S,C=C)
    ref=c.v; ti=np.unique(np.array(base()[1]['helper-tights'])); print('mallas',ref[ti].min(0),ref[ti].max(0),len(ti)); print('pesos ropa',c.W[ti].sum(1).min())
    X=P[:,us0].reshape(NF,-1); m=X.mean(0); a,b,vt=np.linalg.svd(X-m,full_matrices=False)
    for k in (3,4,5,6,8,10): r=(a[:,:k]*b[:k])@vt[:k]+m-X; r=r.reshape(NF,-1,3); print(k,'error máx mm',np.linalg.norm(r,axis=2).max()*1000,'rms',np.sqrt((r**2).sum(2).mean())*1000)
