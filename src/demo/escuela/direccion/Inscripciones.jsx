import { useState } from 'react';
import { Camera, Check, MessageCircle } from 'lucide-react';
import { ESCUELA, ETAPAS, GRADOS, HOY_K, PAPELES, alumno, clave, deClave, delGrupo, edadHoy, fechaCorta, fechaLarga, grado, hora, horasVisita, inscribir, mayus, moverSolicitud, plural, siguienteClase } from '../datos';
import { decir, whats } from '../util';
import { Ventana } from '../comun';
import { Animal } from '../marca';
import { CredencialViva } from '../credencial/Credencial';
import Foto from '../credencial/Foto';

const cuando = (cita) => { const [k, h] = cita.split(' '); return `${k === HOY_K ? 'Hoy' : mayus(fechaCorta(deClave(k)))}, ${hora(Number(h) * 60)}`; };

function Agendar({ s, alCerrar }) {
  const dias = Array.from({ length: 5 }, (_, i) => siguienteClase(undefined, i + 1)); const [d, setD] = useState(clave(dias[0])); const [h, setH] = useState(11);
  return (
    <Ventana titulo={`Visita de ${s.adulto}`} sub={`Vienen a conocer ${grado(s.grado).nombre} con ${s.nino}.`} alCerrar={alCerrar} ancho={520}>
      <div className="am-pila">
        <div className="am-in-dias" role="radiogroup" aria-label="Día">{dias.map((x) => <button key={clave(x)} type="button" role="radio" aria-checked={d === clave(x)} onClick={() => setD(clave(x))}><small>{x.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', '')}</small><b>{x.getDate()}</b></button>)}</div>
        <div className="am-in-horas" role="radiogroup" aria-label="Hora">{horasVisita.map((x) => <button key={x} type="button" role="radio" aria-checked={h === x} onClick={() => setH(x)}>{hora(x * 60)}</button>)}</div>
        <button type="button" className="am-boton" onClick={() => { moverSolicitud(s.id, { etapa: 'visita', cita: `${d} ${h}` }); decir(`Visita agendada: ${fechaLarga(deClave(d))} a las ${hora(h * 60)}.`, { texto: 'Avisarle', hacer: () => window.open(whats(s.tel, `Hola ${s.adulto.split(' ')[0]}, te esperamos en el Colegio Amate el ${fechaLarga(deClave(d))} a las ${hora(h * 60)}. Estamos en ${ESCUELA.direccion}.`), '_blank', 'noopener') }); alCerrar(); }}>Agendar</button>
      </div>
    </Ventana>
  );
}

function Tarjeta({ e, s, alAgendar, alInscribir, alAbrir, destaca }) {
  const g = grado(s.grado); const p = s.papeles || []; const lugares = ESCUELA.porGrupo + 4 - delGrupo(e, g.id).length;
  const palomea = (i) => moverSolicitud(s.id, { papeles: p.includes(i) ? p.filter((x) => x !== i) : [...p, i].sort() });
  return (
    <article className={`am-in-carta ${s.nueva ? 'nueva' : ''} ${destaca ? 'destaca' : ''}`}>
      <header style={{ '--p': g.papel, '--s': g.sobre }}><div><h3>{s.nino}</h3><p>{edadHoy(s.nacimiento)} años, {g.nombre}</p></div><Animal de={g.animal} /></header>
      <p className="am-in-quien"><b>{s.adulto}</b><a href={whats(s.tel, `Hola ${s.adulto.split(' ')[0]}, te escribimos del Colegio Amate por el lugar de ${s.nino}.`)} target="_blank" rel="noreferrer"><MessageCircle size={15} /> {s.tel}</a></p>
      {s.nota && <p className="am-in-nota">{s.nota}</p>}
      {s.etapa === 'nueva' && <><p className="am-in-dato">{s.hace}. {lugares > 0 ? `Hay ${plural(lugares, 'lugar', 'lugares')}.` : 'Grupo lleno.'}</p><button type="button" className="am-boton chico ancho" onClick={() => alAgendar(s)}>Agendar visita</button></>}
      {s.etapa === 'visita' && <><p className="am-in-cita">{cuando(s.cita)}</p><div className="am-fila"><button type="button" className="am-boton chico" onClick={() => { moverSolicitud(s.id, { etapa: 'papeles', papeles: p }); decir(`${s.nino} pasa a papeles.`); }}>Sí vinieron</button><button type="button" className="am-enlace" onClick={() => alAgendar(s)}>Cambiar</button></div></>}
      {s.etapa === 'papeles' && <><ul className="am-in-papeles">{PAPELES.map((x, i) => <li key={x}><button type="button" role="checkbox" aria-checked={p.includes(i)} onClick={() => palomea(i)}><i>{p.includes(i) && <Check size={13} strokeWidth={3.4} />}</i>{x}</button></li>)}</ul><button type="button" className="am-boton chico ancho" disabled={p.length < PAPELES.length} onClick={() => alInscribir(s)}>{p.length < PAPELES.length ? `Faltan ${PAPELES.length - p.length}` : `Inscribir a ${s.nino}`}</button></>}
      {s.etapa === 'inscrita' && <button type="button" className="am-boton claro chico ancho" onClick={() => alAbrir(s.alumno)}>Ver su ficha</button>}
    </article>
  );
}

export default function Inscripciones({ e, ir, alAbrir, cual }) {
  const [agenda, setAgenda] = useState(null); const [listo, setListo] = useState(null); const [foto, setFoto] = useState(null);
  const a = listo && alumno(e, listo); const g = a && grado(a.grado);
  return (
    <div className="am-in">
      <header className="am-p-cab"><h1>Inscripciones</h1><p className="am-p-sub">Llegan solas desde el sitio. Al inscribir, el niño entra a su grupo, a la puerta y a la app de su familia sin volver a capturar nada.</p></header>
      <div className="am-in-tablero">
        {ETAPAS.map((t) => { const l = e.solicitudes.filter((s) => s.etapa === t.id); return (
          <section key={t.id}><h2>{t.nombre} <span>{l.length}</span></h2>
            {l.map((s) => <Tarjeta key={s.id} e={e} s={s} destaca={cual === s.id} alAgendar={setAgenda} alAbrir={alAbrir} alInscribir={(x) => setListo(inscribir(x.id))} />)}
            {l.length === 0 && <p className="am-in-vacia">{t.id === 'inscrita' ? 'Aquí van a caer los que ya quedaron.' : 'Nada por ahora.'}</p>}
          </section>
        ); })}
      </div>
      <section className="am-in-lugares am-caja"><h2>Lugares para {ESCUELA.siguiente}</h2><ul>{GRADOS.map((x) => { const n = delGrupo(e, x.id).length; const cupo = ESCUELA.porGrupo + 4; return <li key={x.id}><span>{x.nombre}</span><i style={{ '--p': x.papel, '--v': n / cupo }} /><b>{cupo - n > 0 ? plural(cupo - n, 'lugar', 'lugares') : 'Lleno'}</b></li>; })}</ul></section>
      {agenda && <Agendar s={agenda} alCerrar={() => setAgenda(null)} />}
      {a && !foto && (
        <Ventana titulo={`${a.nombre} ya es ${g.singular}`} sub={`${g.nombre}, matrícula ${a.matricula}. Su credencial ya está armada, solo falta la foto.`} alCerrar={() => setListo(null)} ancho={640}>
          <div className="am-in-listo" style={{ '--p': g.papel }}><div className="am-in-cred"><CredencialViva key={a.foto} e={e} de={a} /></div><div className="am-pila"><button type="button" data-foco className="am-boton" onClick={() => setFoto(a.id)}><Camera size={19} /> {a.foto ? 'Cambiar la foto' : 'Ponerle foto'}</button><button type="button" className="am-boton claro" onClick={() => ir('credenciales', a.id)}>{a.foto ? 'Ir a imprimirla' : 'Verla en el taller'}</button><button type="button" className="am-enlace" onClick={() => { setListo(null); alAbrir(a.id); }}>Abrir su ficha</button></div></div>
        </Ventana>
      )}
      {foto && <Foto a={alumno(e, foto)} alCerrar={() => setFoto(null)} />}
    </div>
  );
}
