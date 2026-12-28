import { HOY, adulto, cumpleHoy, edadHoy, grado, hora, siguienteClase, titular } from '../datos';
import { LADRILLOS } from '../ladrillos';
import { Amigo, Figura, Retrato, Silueta } from '../marca';
import { Credencial } from '../credencial/Credencial';
import { contactosDe, cortoDe } from './lectura';

// Las pantallas que contestan una lectura. Los datos de salud NO salen aquí: esta pantalla la ve toda la fila.

const manana = () => { const s = siguienteClase(HOY); const d = Math.round((s - HOY) / 86400000); return d === 1 ? 'Hasta mañana,' : `Hasta el ${s.toLocaleDateString('es-MX', { weekday: 'long' })},`; };

// Un alumno a todo color. `modo`: entra · tarde · repetida · sale · solo
export function Saludo({ a, modo, min, d }) {
  const g = grado(a.grado); const t = titular(a.grado); const fiesta = cumpleHoy(a) && ['entra', 'tarde'].includes(modo);
  const saluda = fiesta ? 'Feliz cumpleaños,' : { entra: 'Buenos días,', tarde: 'Qué bueno que llegaste,', repetida: d?.salio != null ? 'Ya habías salido,' : 'Ya estabas adentro,', sale: manana(), solo: manana() }[modo];
  const nota = fiesta ? `Hoy cumples ${edadHoy(a.nacimiento)}. Te espera ${t.corto}` : { entra: `Te espera ${t.corto}`, tarde: `Te espera ${t.corto}. Se anota retardo.`, repetida: d?.salio != null ? `A las ${hora(d.salio)}` : `Desde las ${hora(d?.entro ?? min)}`, sale: g.plural, solo: 'Puede salir por su cuenta' }[modo];
  return (
    <div className="cc-sal" style={{ '--p': g.suave, '--s': g.tinta }}>
      {fiesta && <span className="cc-sal-fiesta" aria-hidden="true">{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 5) % 100}%`, background: LADRILLOS[i % LADRILLOS.length], '--d': `${(i * 53) % 90 / 100}s`, '--g': `${((i * 71) % 60) - 30}deg`, '--v': `${1.9 + ((i * 29) % 10) / 10}s` }} />)}</span>}
      <div className="cc-sal-figura"><Figura a={a} /></div>
      <div className="cc-sal-dice">
        <p>{saluda}</p>
        <h2 style={{ '--n': Math.min(1, 6.4 / a.nombre.length) }}>{a.nombre}</h2>
        <p className="cc-sal-nota"><span>{nota}</span><time>{hora(min)}</time></p>
      </div>
      <span className="cc-sal-grado">{g.nombre}</span>
    </div>
  );
}

export function Personal({ p, min }) {
  return (
    <div className="cc-sal personal" style={{ '--p': '#D6EEDB', '--s': '#1B2559' }}>
      <div className="cc-sal-figura"><Amigo de="grillo" className="cc-sal-grillo" /><Retrato a={p} /></div>
      <div className="cc-sal-dice">
        <p>{min < 720 ? 'Buenos días,' : 'Buenas tardes,'}</p>
        <h2 style={{ '--n': Math.min(1, 7.6 / p.corto.length) }}>{p.corto}</h2>
        <p className="cc-sal-nota"><span>{p.puesto}</span><time>{hora(min)}</time></p>
      </div>
    </div>
  );
}

// Aviso con dibujo a la izquierda y qué hacer a la derecha
export function Aviso({ dibujo, titulo, children, botones, color = '#D9F0FC' }) {
  return (
    <div className="cc-avi">
      <div className="cc-avi-dibujo" style={{ background: color }}>{dibujo}</div>
      <div className="cc-avi-dice"><h2>{titulo}</h2>{children}<div className="cc-avi-botones">{botones}</div></div>
    </div>
  );
}

export function Falsa({ imita, alCerrar }) {
  return (
    <Aviso titulo={imita ? 'Este código no lo hicimos nosotros' : 'Esta credencial no es de aquí'} botones={<button type="button" className="cc-boton" onClick={alCerrar}>Cerrar</button>}
      dibujo={<span className="cc-avi-ajena"><i /><i /><i /><b>?</b></span>}>
      <p>{imita ? 'Se parece a los de la escuela, pero no trae nuestra firma. No abre.' : 'El lector la leyó bien, pero no aparece en la escuela. No abre.'}</p>
    </Aviso>
  );
}

export function Cancelada({ e, a, ad, quien, alCerrar, alPasar }) {
  const nombre = a?.nombre || ad.corto || ad.nombre.split(' ')[0];
  const tarjeta = a ? { tipo: 'alumno', de: a } : { tipo: 'adulto', de: quien };
  return (
    <Aviso titulo="Esta credencial ya no abre"
      dibujo={<span className="cc-avi-rota"><Credencial e={e} {...tarjeta} /><Credencial e={e} {...tarjeta} /></span>}
      botones={<><button type="button" className="cc-boton" onClick={alCerrar}>Recoger la credencial</button>{a && <button type="button" className="cc-boton claro" onClick={alPasar}>Sí es {nombre}, que pase</button>}</>}>
      <p>{nombre} la reportó perdida y ya tiene otra. Si alguien más la trae, pregúntale dónde la encontró.</p>
    </Aviso>
  );
}

export function Acompanado({ a, alBuscar, alCerrar }) {
  const g = grado(a.grado);
  return (
    <Aviso titulo={`${a.nombre} sale con alguien de su lista`} color={g.suave} dibujo={<Figura a={a} />}
      botones={<><button type="button" className="cc-boton" onClick={alBuscar}>¿Quién viene por {a.sexo === 'F' ? 'ella' : 'él'}?</button><button type="button" className="cc-boton claro" onClick={alCerrar}>Que espere adentro</button></>}>
      <p>Su credencial sirve para entrar. Para salir hace falta la de quien viene a recoger.</p>
    </Aviso>
  );
}

export function Vencido({ ad, alCerrar }) {
  return (
    <Aviso titulo={`El pase de ${ad.corto || ad.nombre.split(' ')[0]} ya se usó`} dibujo={ad.foto ? <Retrato a={ad} /> : <Silueta color="#C9CEE4" />}
      botones={<button type="button" className="cc-boton" onClick={alCerrar}>Cerrar</button>}>
      <p>Era para una sola vez. Si viene de nuevo, la familia le manda otro desde su teléfono.</p>
    </Aviso>
  );
}

// Alguien a quien la escuela no puede entregarle, aunque sea de la familia. Sin sonido ni letrero grande: no tiene que enterarse la fila.
export function Vetado({ e, v, alAnotar, alCerrar }) {
  const ad = adulto(e, v.id); const c = cortoDe(ad); const t = adulto(e, contactosDe(e, v.a, v.id)[0]);
  return (
    <Aviso titulo={`A ${c} no se le entrega`} color="#ECE6D8" dibujo={ad.foto ? <Retrato a={ad} /> : <Silueta color="#C9CEE4" />}
      botones={<><button type="button" className="cc-boton" onClick={alAnotar}>Anotar que vino</button>{t && <a className="cc-boton claro" href={`tel:${t.tel.replace(/\s/g, '')}`}>Llamar a {cortoDe(t)}</a>}<button type="button" className="cc-enlace" onClick={alCerrar}>Cerrar</button></>}>
      <p>Es su {ad.parentesco.toLowerCase()}. {v.nota} {v.a.nombre} se queda adentro hasta que venga alguien de su lista.</p>
    </Aviso>
  );
}

// para quien no trae foto en su lista de quién recoge
export const Cara = ({ ad, g }) => (ad.foto ? <Retrato a={ad} /> : <span className="cc-cara-vacia" style={g && { color: g.tinta }}><Silueta color="#C9CEE4" /></span>);
