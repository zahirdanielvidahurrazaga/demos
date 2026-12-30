import { useEffect, useRef, useState } from 'react';
import { ESCUELA, GRADOS, HOY, clave, deClave, diaDeVisita, fechaCorta, fechaLarga, grado, gradoPara, hora, horaAmPm, horasVisita, mayus, proximosDe, solicitar } from '../datos';
import { Amigo } from '../marca';
import { QUIETO, bajarArchivo, whats } from '../util';

// Agendar una visita, ahí mismo en la página: qué día, a qué hora y de quién se trata. Es la única manera de saber los costos desde el sitio.
// Cae en Dirección → Inscripciones, ya con su cita.
const DIAS = diaDeVisita(8, HOY);
const semana = (f) => f.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', '');

function Formulario({ e, nino, alLista }) {
  const ocupadas = e.solicitudes.map((s) => s.cita); const libres = (k) => (k ? horasVisita.filter((h) => !ocupadas.includes(`${k} ${h}`) && !(deClave(k).getDay() === 6 && h > 13)) : []);
  const [dia, setDia] = useState(() => DIAS.find((k) => libres(k).length)); const [h, setH] = useState(null); const [falta, setFalta] = useState(false);
  // el nombre llega solo si ya lo escribió en «¿En qué grado va?»
  const [d, setD] = useState({ nino: null, nacimiento: '', adulto: '', tel: '' }); const pon = (k) => (ev) => setD({ ...d, [k]: ev.target.value }); const suNombre = d.nino ?? nino.nombre;
  const sale = gradoPara(d.nacimiento); const g = sale?.grado || (d.nacimiento ? null : grado(nino.grado)); const tel = d.tel.replace(/\D/g, '');
  const mal = { h: !h, nino: !suNombre.trim(), nacimiento: !d.nacimiento || !g, adulto: d.adulto.trim().length < 3, tel: tel.length !== 10 }; const hay = Object.values(mal).some(Boolean);
  const manda = (ev) => {
    ev.preventDefault(); if (hay) { setFalta(true); return; }
    const [n, ...ap] = suNombre.trim().split(/\s+/); solicitar({ nino: n, apellidos: ap.join(' '), nacimiento: d.nacimiento, grado: g.id, adulto: d.adulto.trim(), tel: tel.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3'), cita: `${dia} ${h}`, nota: 'Agendó desde el sitio.' });
    alLista({ g, dia, h, nino: n });
  };
  return (
    <form className="cc-pila cc-ag" onSubmit={manda} noValidate>
      <fieldset><legend>Día</legend><div className="cc-ag-dias">{DIAS.map((k) => { const f = deClave(k); const no = !libres(k).length; return <button key={k} type="button" aria-pressed={dia === k} disabled={no} onClick={() => { setDia(k); setH(null); }}><small>{mayus(semana(f))}</small><b>{f.getDate()}</b><small>{fechaCorta(f).split(' ')[1]}</small></button>; })}</div></fieldset>
      <fieldset><legend>Hora</legend><div className="cc-opciones">{horasVisita.map((x) => <button key={x} type="button" aria-pressed={h === x} disabled={!libres(dia).includes(x)} onClick={() => setH(x)}>{horaAmPm(x * 60)}</button>)}</div>{falta && mal.h && <p className="falla">Escoge una hora.</p>}</fieldset>
      <div className="cc-dos">
        <label className={`cc-campo ${falta && mal.nino ? 'mal' : ''}`}>¿Cómo se llama?<input value={suNombre} onChange={pon('nino')} autoComplete="off" /></label>
        <label className={`cc-campo ${falta && mal.nacimiento ? 'mal' : ''}`}>¿Cuándo nació?<input type="date" value={d.nacimiento} onChange={pon('nacimiento')} min="2014-01-01" max={clave(HOY)} /></label>
      </div>
      {d.nacimiento && <p className="cc-ag-grado" style={g ? { '--p': g.suave, '--s': g.tinta } : undefined}>{g ? <><Amigo de={g.animal} /><span><b>Le toca {g.nombre}</b>El ciclo que empieza en agosto de 2027, con los {g.plural.toLowerCase()}.</span></> : <span><b>{sale?.fuera === 'chico' ? 'Todavía no le toca' : 'Ya pasó la primaria'}</b>{sale?.fuera === 'chico' ? 'Recibimos desde los tres años cumplidos en 2027.' : `Llegamos hasta ${GRADOS[8].nombre}.`}</span>}</p>}
      <div className="cc-dos">
        <label className={`cc-campo ${falta && mal.adulto ? 'mal' : ''}`}>Tu nombre<input value={d.adulto} onChange={pon('adulto')} autoComplete="name" /></label>
        <label className={`cc-campo ${falta && mal.tel ? 'mal' : ''}`}>Tu WhatsApp<input value={d.tel} onChange={pon('tel')} type="tel" inputMode="numeric" placeholder="241 000 0000" autoComplete="tel-national" /></label>
      </div>
      {falta && hay && <p className="falla" role="alert">{mal.tel && !mal.h && !mal.nino && !mal.nacimiento && !mal.adulto ? 'El teléfono lleva 10 números.' : 'Faltan los datos marcados.'}</p>}
      <button type="submit" className="cc-boton ancho">{h ? `Agendar para el ${fechaCorta(deClave(dia))}, ${hora(h * 60)}` : 'Agendar'}</button>
    </form>
  );
}

export default function Agenda({ e, nino, alRol }) {
  const [lista, setLista] = useState(null); const hoja = useRef(null); const sabados = proximosDe('visita', 2);
  useEffect(() => { if (lista) hoja.current.scrollIntoView({ block: 'nearest', behavior: QUIETO ? 'instant' : 'smooth' }); }, [lista]);   // ya agendada mide menos: que no se quede arriba
  const guarda = () => { const f = lista.dia.replace(/-/g, ''); const z = (x) => String(x).padStart(2, '0'); bajarArchivo('visita-cri-cri.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cri Cri//Visita//ES', 'BEGIN:VEVENT', `UID:${f}${lista.h}@cricri`, `DTSTART;TZID=America/Mexico_City:${f}T${z(lista.h)}0000`, `DTEND;TZID=America/Mexico_City:${f}T${z(lista.h)}4500`, 'SUMMARY:Visita a Cri Cri', `LOCATION:${ESCUELA.direccion.replace(/,/g, '\\,')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'), 'text/calendar'); };
  return (
    <section id="visita" className="cc-vi" data-piso="#D9F0FC #1B2559">
      <div className="cc-vi-dice">
        <h2>Agenda una visita</h2>
        <p>Vengan en un día normal, con niños en los salones. Les damos los costos, vemos si hay lugar y contestamos todo. Son unos cuarenta minutos.</p>
        <dl>
          <div><dt>Dónde</dt><dd>{ESCUELA.direccion}</dd></div>
          <div><dt>Sábados de puertas abiertas</dt>{sabados.map((x) => <dd key={x.f}>{mayus(fechaLarga(deClave(x.f)).replace(/^sábado,? /, ''))}, de 10 a 1</dd>)}</div>
          <div><dt>Recepción, de 8:00 a 3:00</dt><dd>{ESCUELA.telefono}</dd><dd><a className="cc-enlace" href={whats('', `Hola, quiero conocer ${ESCUELA.nombre}.`)} target="_blank" rel="noreferrer">Escríbenos por WhatsApp</a></dd></div>
        </dl>
      </div>
      <div className="cc-vi-hoja" ref={hoja}>
        {lista ? (
          <div className="cc-ag-ok" style={{ '--p': lista.g.suave, '--s': lista.g.tinta }} role="status">
            <h3>Los esperamos</h3><p>{mayus(fechaLarga(deClave(lista.dia)))} a las {hora(lista.h * 60)}</p><Amigo de={lista.g.animal} className={lista.g.animal} />
            <div><p>Los recibe Lupita en la puerta y les enseña los salones. Si {lista.nino} quiere venir, mejor.</p>
              <div className="cc-acciones"><button type="button" className="cc-boton" onClick={guarda}>Guardar en mi calendario</button><button type="button" className="cc-enlace" onClick={() => alRol('direccion', 'inscripciones')}>Ver cómo le llega a la escuela</button></div></div>
          </div>
        ) : <Formulario e={e} nino={nino} alLista={setLista} />}
      </div>
    </section>
  );
}
