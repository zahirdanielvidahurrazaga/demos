"""Cuerpo de atleta (MakeHuman, CC0) y su esqueleto. Unidades en metros; y arriba, z al frente, +x es su izquierda."""
import gzip, json, numpy as np, functools
B='mpfb2/'
N=19158
@functools.lru_cache(None)
def base():
    v=[];grupo='';caras={};uv=[];cuv={}
    for l in open(B+'3dobjs/base.obj'):
        if l.startswith('v '): v.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): uv.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): grupo=l.split()[1]
        elif l.startswith('f '):
            p=[q.split('/') for q in l.split()[1:]]
            caras.setdefault(grupo,[]).append([int(q[0])-1 for q in p]); cuv.setdefault(grupo,[]).append([int(q[1])-1 for q in p])
    return np.array(v),caras,np.array(uv),cuv
@functools.lru_cache(None)
def blanco(r):
    d=np.zeros((N,3))
    for l in gzip.open(B+'targets/'+r+'.target.gz','rt'):
        if l.startswith('#') or not l.strip(): continue
        p=l.split(); d[int(p[0])]=[float(x) for x in p[1:4]]
    return d
def lados(r,k): return {r.replace('*','l'):k, r.replace('*','r'):k}
ATLETA={'macrodetails/caucasian-male-young':.45,'macrodetails/asian-male-young':.2,'macrodetails/african-male-young':.35,
 'macrodetails/universal-male-young-maxmuscle-averageweight':.62,'macrodetails/universal-male-young-maxmuscle-minweight':.30,'macrodetails/universal-male-young-averagemuscle-averageweight':.08,
 'macrodetails/height/male-young-maxmuscle-averageweight-maxheight':.10,
 'macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions':.85,
 'torso/torso-vshape-incr':.35,'torso/torso-muscle-dorsi-incr':.45,
 **lados('arms/*-upperarm-shoulder-muscle-incr',.35),**lados('arms/*-upperarm-muscle-incr',.3),**lados('arms/*-lowerarm-muscle-incr',.45),
 **lados('legs/*-lowerleg-muscle-incr',.25),**lados('hands/*-hand-scale-incr',.45)}
def forma(extra=None):
    v=base()[0].copy()
    for r,k in {**ATLETA,**(extra or {})}.items(): v+=k*blanco(r)
    return v*.1
grupos=json.load(open(B+'mesh_metadata/basemesh_vertex_groups.json'))
def idx(g): return np.concatenate([np.arange(a,b+1) for a,b in grupos[g]])
rig=json.load(open(B+'rigs/standard/rig.default.json'))['bones'] if 'bones' in json.load(open(B+'rigs/standard/rig.default.json')) else json.load(open(B+'rigs/standard/rig.default.json'))
pes=json.load(open(B+'rigs/standard/weights.default.json'))['weights']
def punto(h,v):
    s=h['strategy']
    if s=='CUBE': return v[idx(h['cube_name'])].mean(0)
    if s=='VERTEX': return v[h['vertex_index']]
    if s=='MEAN': return v[h['vertex_indices']].mean(0)
    raise ValueError(h)
HUESOS=[]
def _orden():
    falta=dict(rig)
    while falta:
        for n in list(falta):
            p=falta[n].get('parent') or ''
            if not p or p in HUESOS: HUESOS.append(n); del falta[n]
_orden()
PADRE={n:(rig[n].get('parent') or None) for n in HUESOS}; ID={n:i for i,n in enumerate(HUESOS)}
def pesos():
    W=np.zeros((N,len(HUESOS)))
    for n,l in pes.items():
        if l: a=np.array(l); W[a[:,0].astype(int),ID[n]]=a[:,1]
    s=W.sum(1,keepdims=True); return W/np.where(s>0,s,1)
def cabezas(v): return np.array([punto(rig[n]['head'],v) for n in HUESOS]), np.array([punto(rig[n]['tail'],v) for n in HUESOS])
if __name__=='__main__':
    v=forma(); c=v[:13380]; print('alto',np.ptp(c[:,1]),'ancho',np.ptp(c[:,0]),'min y',c[:,1].min())
    J,T=cabezas(v)
    for n in HUESOS:
        if not any(k in n for k in ('oris','levator','oculi','special','temporal','risor','orbic','tongue','toe','finger','eye','jaw')) and not n.endswith('.R'): print(n,'<-',PADRE[n],J[ID[n]].round(3),T[ID[n]].round(3))
    W=pesos(); print('sin peso',(W[:13380].sum(1)<.99).sum()); print({k:len(x) for k,x in base()[1].items() if 'joint' not in k})
