"""La portada fija: la palabra completa con las letras de su logo (derechas y simétricas) y la persona haciendo dominadas en la T.
python portada2.py <h|v> <fondo|lejos|suelto> <cuadros> --w 2560 --m 40    (71 posturas: las 36 de antes y las de en medio)"""
import sys,os
src=open('/home/claude/persona/foto/anima.py').read()
src=src.replace("letras2.json","letras3.json").replace("NI,NV,NE=36,60,36","NI,NV,NE=71,60,36")
src=src.replace("exec(compile(src,'foto_final','exec'))","exec(compile(src,'foto_final','exec')); FON=.24")
# renglones del mismo ancho en vertical
src=src.replace("""        for l in L[n:n+k]: out.append(dict(l=l,x=xL+l['x']-L[n]['x'],z=dy+(ft-f)*(J_['alto']+GAP),fila=f-ft))""",
"""        anc=lambda a,b:L[b-1]['x']+L[b-1]['w']-L[a]['x']
        mx=max(anc(sum(FILAS[pal][:g]),sum(FILAS[pal][:g+1])) for g in range(len(FILAS[pal]))); su=(mx-anc(n,n+k))/(k-1)
        for q_,l in enumerate(L[n:n+k]): out.append(dict(l=l,x=xL+l['x']-L[n]['x']+su*q_,z=dy+(ft-f)*(J_['alto']+GAP),fila=f-ft))""")
i=src.index("def cam_far(C,pal):"); j=src.index("C0=((-.62"); src=src[:i]+'''def cam_far(C,pal):
    """de lejos y con lente largo: las letras de las orillas se ven casi igual que las de en medio"""
    x0,x1,zt=C; xm=(x0+x1)/2
    if HO: D=44.; return ((xm,-D,.30),(xm,0,-.86),36*D/((x1-x0)/.90))
    zb=PS if pal=='S' else PE; zc=(zt+zb)/2; an=(x1-x0)/.76; al=an*16/9; D=48.; return ((xm,-D,zc+1.2),(xm,0,zc-.12),36*D/al)
'''+src[j:]
src=src.replace("((-4.6,170),(-2.0,300),(.6,430),(3.4,330),(6.2,230),(9.0,140))","((-5.4,230),(-2.5,320),(.5,430),(3.6,360),(6.7,320),(9.8,240))").replace("((.1,300),(2.0,330),(3.6,210))","((.1,310),(2.2,350),(4.3,300))")
src=src.replace("cam.dof.use_dof=True","cam.dof.use_dof=False")
# el travesaño de la T es una letra más, con las mismas esquinas suaves
src=src.replace("    if q['l']['l']!='T': q['o']=curva(q['l'],mS if q in AS else mE)","    if q['l']['l']!='T': q['o']=curva(q['l'],mS if q in AS else mE)\n    elif q in AS: q['o']=curva(q['l'],mT)")
src=src.replace("viga.scale=(w_,FON,g_)","viga.scale=(.01,.01,.01)").replace("viga.location=(0,ZB+FON/2,YB0+g_/2)","viga.location=(0,60,-50)")
src=src.replace("lerp(.02 if False else .0,.40,","lerp(.0,(.84 if HO else .60),").replace("cy.max_bounces=6","cy.max_bounces=5")
# la postura j de 71: las impares son el promedio de sus vecinas
i=src.index("def persona(i):"); j=src.index("W_=AR.w or"); src=src[:i]+'''_c={}
def _l(k):
    if k not in _c:
        if len(_c)>3: _c.pop(next(iter(_c)))
        a=np.load(FO+f'an/p{k}.npz'); h=np.load(FO+f'an/h{k}.npz'); _c[k]=(a['V'][usC],a['ropa'][usR],{n:h[n+'_p'] for n in ('pelo','vello','pelusa')})
    return _c[k]
def persona(i):
    a=_l(i//2); b=_l((i+1)//2); m=lambda x,y:(x+y)/2 if i%2 else x
    cu.data.vertices.foreach_set('co',G(m(a[0],b[0])).ravel()); cu.data.update(); ro.data.vertices.foreach_set('co',G(m(a[1],b[1])).ravel()); ro.data.update()
    for n in ('pelo','vello','pelusa'): x=bpy.data.objects[n].data; x.points.foreach_set('position',G(m(a[2][n],b[2][n])).reshape(-1)); x.update_tag()
'''+src[j:]
# el símbolo del logo encima de la palabra (opción «integrado»): misma cámara, foto más alta
if os.environ.get('SIMBOLO'):
    src=src.replace("for m_ in cu.modifiers: m_.render_levels=0",'''ES=(AS[-1]['x']+AS[-1]['l']['w']-AS[0]['x'])/749.6*.50; SJ=json.load(open(FO+'simbolo.json')); XC=(AS[-1]['x']+AS[-1]['l']['w']+AS[0]['x'])/2; ZT=AS[0]['z']+2.75+22*ES/.50*.8
def _so(n,p,x,z,m):
    c=bpy.data.curves.new(n,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=FON/2; c.bevel_depth=.008; c.bevel_resolution=2; c.offset=-.008; sp=c.splines.new('POLY'); sp.points.add(len(p)-1)
    for q_,(a_,b_) in zip(sp.points,p): q_.co=(a_*ES,b_*ES,0,1)
    sp.use_cyclic_u=True; o=bpy.data.objects.new(n,c); s.collection.objects.link(o); cmun.objects.link(o); o.rotation_euler=(math.pi/2,0,0); o.location=(x,ZB+FON/2,z); c.materials.append(m); return o
_so('aguja',SJ['p'],XC,ZT,mS); _r=SJ['punto'][2]; _so('punto',[(_r*math.cos(t*math.pi/48),_r*math.sin(t*math.pi/48)) for t in range(96)],XC,ZT+SJ['punto'][1]*ES,simple('rojoP',(.17,.0040,.0040),.5,0))
cag=bpy.data.collections.new('cag'); s.collection.children.link(cag); [cag.objects.link(bpy.data.objects[n]) for n in ('aguja','punto')]
luz((XC-1.5,-14,9.5),(XC,.15,5.4),6000,2.,(1,.985,.97),2.,'m',lambda s_,e:1); LUZ[-1][0].light_linking.receiver_collection=cag
for o_ in [q[0] for q in LUZ[:-1]]:
    if o_.light_linking.receiver_collection==cmun:
        if 'cs2' not in globals(): cs2=bpy.data.collections.new('cs2'); s.collection.children.link(cs2); [cs2.objects.link(x) for x in cmun.objects if x.name not in ('aguja','punto')]
        o_.light_linking.receiver_collection=cs2
MAS=int(os.environ['SIMBOLO'])*W_//2560; H_+=MAS; r.resolution_y=H_; cam.shift_y=MAS/2/W_
for m_ in cu.modifiers: m_.render_levels=0''')
exec(compile(src,'anima','exec'))
