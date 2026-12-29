import sys,re; sys.path.insert(0,'/home/claude/persona/foto'); from comun import *
src=open(FO+'pelo.py').read(); parte,de=int(sys.argv[1]),int(sys.argv[2]); fijo=dict(np.load(FO+'an/fijo.npz')); 
src=src.replace("d=np.load(FO+sys.argv[1]); sal=FO+sys.argv[2];","sal=SAL_; d=D__;"); code=compile(src,'pelo','exec')
for i in range(parte,36,de):
    p=np.load(FO+f'an/p{i}.npz'); g=dict(globals()); g['D__']={**fijo,'V':p['V'].astype(float),'Rcab':p['Rcab'],'u':p['u']}; g['SAL_']=FO+f'an/h{i}.npz'; exec(code,g)
