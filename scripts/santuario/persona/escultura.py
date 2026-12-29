from musculo import *
C=np.array(base()[1]['body']); v=forma(); J,_=cabezas(v); S,F=subdivide(C,N); w=S@v; us=np.unique(F); nor=normales(w,F)
H=campo(w,nor,J); A=vecinos(F,len(w)); H=alisa(A,H[:,None],3)[:,0]; med=alisa(A,H[:,None],60)[:,0]
D=H-med*.75; print(D[us].min(),D[us].max())
w2=w+nor*D[:,None]
np.savez('fino.npz',D=D,F=F); np.savez('rep.npz',V=np.array([w2]),C=F,O=F[:1],r=.001,sub=0)
