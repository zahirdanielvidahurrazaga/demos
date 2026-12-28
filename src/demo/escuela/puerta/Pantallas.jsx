import { HOY, grado, hora, siguienteClase, titular } from '../datos';
import { Figura, Hojas, Retrato } from '../marca';
import { Credencial } from '../credencial/Credencial';

// Las pantallas que contestan una lectura. Los datos de salud NO salen aquí: esta pantalla la ve toda la fila.

const manana = () => { const s = siguienteClase(HOY); const d = Math.round((s - HOY) / 86400000); return d === 1 ? 'Hasta mañana,' : `Hasta el ${s.toLocaleDateString('es-MX', { weekday: 'long' })},`; };

// Un alumno a todo color. `modo`: entra · tarde · repetida · sale · solo
export function Saludo({ a, modo, min, d }) {
  const g = grado(a.grado); const t = titular(a.grado);
  const saluda = { entra: 'Buenos días,', tarde: 'Qué bueno que llegaste,', repetida: d?.salio != null ? 'Ya habías salido,' : 'Ya estabas adentro,', sale: manana(), solo: manana() }[modo];
  const nota = { entra: `Te espera ${t.corto}`, tarde: `Te espera ${t.corto}. Se anota retardo.`, repetida: d?.salio != null ? `A las ${hora(d.salio)}` : `Desde las ${hora(d?.entro ?? min)}`, sale: g.plural, solo: 'Puede salir por su cuenta' }[modo];
  return (
    <div className="am-sal" style={{ '--p': g.papel, '--s': g.sobre }}>
      <div className="am-sal-figura"><Figura a={a} /></div>
      <div className="am-sal-dice">
        <p>{saluda}</p>
        <h2 style={{ '--n': Math.min(1, 6.4 / a.nombre.length) }}>{a.nombre}</h2>
        <p className="am-sal-nota"><span>{nota}</span><time>{hora(min)}</time></p>
      </div>
      <span className="am-sal-grado">{g.nombre}</span>
    </div>
  );
}

export function Personal({ p, min }) {
  return (
    <div className="am-sal personal" style={{ '--p': '#2342D6', '--s': '#fff' }}>
      <div className="am-sal-figura"><Hojas size={560} color="rgb(255 255 255 / .14)" /><Retrato a={p} /></div>
      <div className="am-sal-dice">
        <p>{min < 720 ? 'Buenos días,' : 'Buenas tardes,'}</p>
        <h2 style={{ '--n': Math.min(1, 7.6 / p.corto.length) }}>{p.corto}</h2>
        <p className="am-sal-nota"><span>{p.puesto}</span><time>{hora(min)}</time></p>
      </div>
    </div>
  );
}

// Aviso con dibujo a la izquierda y qué hacer a la derecha
export function Aviso({ dibujo, titulo, children, botones, color = '#F1F2F8' }) {
  return (
    <div className="am-avi">
      <div className="am-avi-dibujo" style={{ background: color }}>{dibujo}</div>
      <div className="am-avi-dice"><h2>{titulo}</h2>{children}<div className="am-avi-botones">{botones}</div></div>
    </div>
  );
}

export function Falsa({ imita, alCerrar }) {
  return (
    <Aviso titulo={imita ? 'Este código no lo hicimos nosotros' : 'Esta credencial no es de aquí'} botones={<button type="button" className="am-boton tinta" onClick={alCerrar}>Cerrar</button>}
      dibujo={<span className="am-avi-ajena"><i /><i /><i /><b>?</b></span>}>
      <p>{imita ? 'Se parece a los de la escuela, pero no trae nuestra firma. No abre.' : 'El lector la leyó bien, pero no aparece en Amate. No abre.'}</p>
    </Aviso>
  );
}

export function Cancelada({ e, a, ad, quien, alCerrar, alPasar }) {
  const nombre = a?.nombre || ad.corto || ad.nombre.split(' ')[0];
  const tarjeta = a ? { tipo: 'alumno', de: a } : { tipo: 'adulto', de: quien };
  return (
    <Aviso titulo="Esta credencial ya no abre"
      dibujo={<span className="am-avi-rota"><Credencial e={e} {...tarjeta} /><Credencial e={e} {...tarjeta} /></span>}
      botones={<><button type="button" className="am-boton tinta" onClick={alCerrar}>Recoger la credencial</button>{a && <button type="button" className="am-boton claro" onClick={alPasar}>Sí es {nombre}, que pase</button>}</>}>
      <p>{nombre} la reportó perdida y ya tiene otra. Si alguien más la trae, pregúntale dónde la encontró.</p>
    </Aviso>
  );
}

export function Acompanado({ a, alBuscar, alCerrar }) {
  const g = grado(a.grado);
  return (
    <Aviso titulo={`${a.nombre} sale con alguien de su lista`} color={g.papel} dibujo={<Figura a={a} />}
      botones={<><button type="button" className="am-boton" onClick={alBuscar}>¿Quién viene por {a.sexo === 'F' ? 'ella' : 'él'}?</button><button type="button" className="am-boton claro" onClick={alCerrar}>Que espere adentro</button></>}>
      <p>Su credencial sirve para entrar. Para salir hace falta la de quien viene a recoger.</p>
    </Aviso>
  );
}

export function Vencido({ ad, alCerrar }) {
  return (
    <Aviso titulo={`El pase de ${ad.corto || ad.nombre.split(' ')[0]} ya se usó`} dibujo={ad.foto ? <Retrato a={ad} /> : <Hojas size={260} color="#C6C9D8" />}
      botones={<button type="button" className="am-boton tinta" onClick={alCerrar}>Cerrar</button>}>
      <p>Era para una sola vez. Si viene de nuevo, la familia le manda otro desde su teléfono.</p>
    </Aviso>
  );
}

// para quien no trae foto en su lista de quién recoge
export const Cara = ({ ad, g }) => (ad.foto ? <Retrato a={ad} /> : <span className="am-cara-vacia" style={g && { color: g.sobre }}><Hojas size={220} /></span>);
