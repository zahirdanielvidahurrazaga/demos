"""Limpiador de ruido (Open Image Denoise, el mismo que ya trae Blender), llamado directo."""
import ctypes as C,glob,numpy as np
D_='/home/claude/blender/lib/python3.13/site-packages/bpy/lib/'
L=C.CDLL(D_+'libOpenImageDenoise.so.2',mode=C.RTLD_GLOBAL)
def f(n,r,*a): x=getattr(L,n); x.restype=r; x.argtypes=a; return x
P=C.c_void_p; S=C.c_char_p; Z=C.c_size_t
nd=f('oidnNewDevice',P,C.c_int); cd=f('oidnCommitDevice',None,P); nf=f('oidnNewFilter',P,P,S); si=f('oidnSetSharedFilterImage',None,P,S,P,C.c_int,Z,Z,Z,Z,Z); sb=f('oidnSetFilterBool',None,P,S,C.c_bool); cf=f('oidnCommitFilter',None,P); ef=f('oidnExecuteFilter',None,P); rf=f('oidnReleaseFilter',None,P); ge=f('oidnGetDeviceError',C.c_int,P,C.POINTER(S)); sd=f('oidnSetDeviceInt',None,P,S,C.c_int)
dev=nd(1)
def arranca(h=4): sd(dev,b'numThreads',h); sd(dev,b'setAffinity',0); cd(dev); er()
def er():
    m=S(); e=ge(dev,C.byref(m))
    if e: raise RuntimeError(m.value)
def limpia(c,alb=None,nor=None,aux=False,hdr=True):
    a={b'color':c}; 
    if alb is not None: a[b'albedo']=alb
    if nor is not None: a[b'normal']=nor
    a={k:np.ascontiguousarray(v[...,:3],dtype=np.float32) for k,v in a.items()}; o=np.zeros_like(a[b'color']); h,w=o.shape[:2]; F=nf(dev,b'RT')
    for k,v in list(a.items())+[(b'output',o)]: si(F,k,v.ctypes.data,3,w,h,0,12,12*w)
    sb(F,b'hdr',hdr); sb(F,b'cleanAux',aux); cf(F); ef(F); er(); rf(F); return o
