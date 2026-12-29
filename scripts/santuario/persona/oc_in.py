from dominada import *; from ciclo import U
P=np.load('ciclo.npz')['P']; ks=[int(np.argmin(U)),int(np.argmin(np.abs(U-.5)*(np.arange(90)<45)+9*(np.arange(90)>=45))),int(np.argmax(U))]; print(ks,U[ks])
o=np.load('ropa_out.npz'); V=P[ks][:,us0]; q=-np.ones(N,int); q[us0]=np.arange(len(us0)); C_=q[C]
np.savez('oc_in.npz',V=V,C=C_,n=np.array([normales(v,C_) for v in V]),Rp=o['V'][[90+k for k in ks]],RF=o['F'],nr=np.array([normales(v,o['F']) for v in o['V'][[90+k for k in ks]]]),ks=ks)
