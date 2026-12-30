"""Ropa pegada al cuerpo: un campo por punto (positivo = tela) que la foto recorta con orilla limpia."""
import numpy as np
sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def campos(rep,J,br):
    """rep: cuerpo en reposo; J: articulaciones; br: cuánto es de brazo (0..1)"""
    x,y,z=np.abs(rep[:,0]),rep[:,1],rep[:,2]; hom=J['upperarm']; cue=J['neck']; cin=J['spine05']; pe=J['spine01']; ank=J['foot']; zc=J['neckz']
    r_c=np.hypot(x,(z-zc)*.8)
    esc=np.where(z<zc-.01,cue-.055,cue-.125)                                        # escote: más alto en la espalda
    tanque=np.minimum.reduce([y-(cin-.075),(hom[0]-.045)-x+.0*y,np.maximum(r_c-.098,(esc-y)*.9),(.30-br)*.2,cue-.012-y])
    atras=z<zc+.0
    ban=np.minimum(y-(pe-.062),(pe+.055)-y)
    s_=sm(y,pe+.03,hom[1]+.04); tirA=.024-np.abs(x-(.012+.066*s_)); tirF=.019-np.abs(x-(.088-.012*s_)); tir=np.minimum(np.where(atras,tirA,tirF),y-(pe+.02))
    top=np.minimum.reduce([np.maximum(ban,tir),(.34-br)*.2,cue+.012-y])
    malla=np.minimum.reduce([(cin+.062)-y,y-(ank+.085),(.3-br)*.3])
    return dict(tanque=tanque,top=top,mallas=malla)
