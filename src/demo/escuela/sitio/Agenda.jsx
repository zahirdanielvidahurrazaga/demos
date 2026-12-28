import { useState } from 'react';
import { GRADOS, HOY, clave, deClave, diaDeVisita, fechaCorta, fechaLarga, grado, gradoPara, hora, horaAmPm, horasVisita, mayus, solicitar } from '../datos';
import { Animal } from '../marca';
import { Ventana } from '../comun';
import { bajarArchivo } from '../util';

// Agendar una visita: qué día, a qué hora y de quién se trata. Cae en Dirección → Inscripciones, ya con su cita.
const DIAS = diaDeVisita(8, HOY);
const semana = (f) => f.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', '');

export default function Agenda({ e, nino, alCerrar, alRol }) {
  const ocupadas = e.solicitudes.map((s) => s.cita); const libres = (k) => (k ? horasVisita.filter((h) => !ocupadas.includes(`${k} ${h}`) && !(deClave(k).getDay() === 6 && h > 13)) : []);
  const [dia, setDia] = useState(() => DIAS.find((k) => libres(k).length)); const [h, setH] = useState(null); const [lista, setLista] = useState(false); const [falta, setFalta] = useState(false);
  const [d, setD] = useState({ nino: nino.nombre.trim(), nacimiento: '', adulto: '', tel: '' }); const pon = (k) => (ev) => setD({ ...d, [k]: ev.target.value });
  const sale = gradoPara(d.nacimiento); const g = sale?.grado || (d.nacimiento ? null : grado(nino.grado)); const tel = d.tel.replace(/\D/g, '');
  const mal = { h: !h, nino: !d.nino.trim(), nacimiento: !d.nacimiento || !g, adulto: d.adulto.trim().length < 3, tel: tel.length !== 10 }; const hay = Object.values(mal).some(Boolean);
  const cuando = `${mayus(fechaLarga(deClave(dia)))} a las ${h ? hora(h * 60) : ''}`;
  const manda = (ev) => {
    ev.preventDefault(); if (hay) { setFalta(true); return; }
    const [n, ...ap] = d.nino.trim().split(/\s+/); solicitar({ nino: n, apellidos: ap.join(' '), nacimiento: d.nacimiento, grado: g.id, adulto: d.adulto.trim(), tel: tel.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3'), cita: `${dia} ${h}`, nota: 'Agendó desde el sitio.' }); setLista(true);
  };
  const guarda = () => { const f = dia.replace(/-/g, ''); const z = (x) => String(x).padStart(2, '0'); bajarArchivo('visita-colegio-amate.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Colegio Amate//Visita//ES', 'BEGIN:VEVENT', `UID:${f}${h}@colegioamate`, `DTSTART;TZID=America/Mexico_City:${f}T${z(h)}0000`, `DTEND;TZID=America/Mexico_City:${f}T${z(h)}4500`, 'SUMMARY:Visita a Colegio Amate', 'LOCATION:Calle del Amate 14\\, San Andrés Cholula\\, Puebla', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'), 'text/calendar'); };
  if (lista) {
    return (
      <Ventana titulo="Visita agendada" alCerrar={alCerrar} ancho={560} cabeza={<div className="am-ag-ok" style={{ '--p': g.papel, '--s': g.sobre }}><h2>Los esperamos</h2><p>{cuando}</p><Animal de={g.animal} className={g.animal} /></div>}>
        <p>Los recibe Lupita en la puerta y les enseña los salones con niños adentro. Dura unos cuarenta minutos. Si {d.nino.trim().split(' ')[0]} quiere venir, mejor.</p>
        <div className="am-acciones"><button type="button" className="am-boton" onClick={guarda}>Guardar en mi calendario</button><button type="button" className="am-enlace" onClick={() => { alCerrar(); alRol('direccion', 'inscripciones'); }}>Ver cómo le llega a la escuela</button></div>
      </Ventana>
    );
  }
  return (
    <Ventana titulo="Agenda una visita" sub="Cuarenta minutos, en un día normal de clases." alCerrar={alCerrar} ancho={620}>
      <form className="am-pila am-ag" onSubmit={manda} noValidate>
        <fieldset><legend>Día</legend><div className="am-ag-dias">{DIAS.map((k) => { const f = deClave(k); const no = !libres(k).length; return <button key={k} type="button" aria-pressed={dia === k} disabled={no} onClick={() => { setDia(k); setH(null); }}><small>{mayus(semana(f))}</small><b>{f.getDate()}</b><small>{fechaCorta(f).split(' ')[1]}</small></button>; })}</div></fieldset>
        <fieldset><legend>Hora</legend><div className="am-opciones">{horasVisita.map((x) => <button key={x} type="button" aria-pressed={h === x} disabled={!libres(dia).includes(x)} onClick={() => setH(x)}>{horaAmPm(x * 60)}</button>)}</div>{falta && mal.h && <p className="falla">Escoge una hora.</p>}</fieldset>
        <div className="am-dos">
          <label className={`am-campo ${falta && mal.nino ? 'mal' : ''}`}>¿Cómo se llama?<input value={d.nino} onChange={pon('nino')} autoComplete="off" /></label>
          <label className={`am-campo ${falta && mal.nacimiento ? 'mal' : ''}`}>¿Cuándo nació?<input type="date" value={d.nacimiento} onChange={pon('nacimiento')} min="2014-01-01" max={clave(HOY)} /></label>
        </div>
        {d.nacimiento && <p className="am-ag-grado" style={g ? { '--p': g.papel, '--s': g.sobre } : undefined}>{g ? <><Animal de={g.animal} /><span><b>Le toca {g.nombre}</b>El ciclo que empieza en agosto de 2027, con los {g.plural.toLowerCase()}.</span></> : <span><b>{sale?.fuera === 'chico' ? 'Todavía no le toca' : 'Ya pasó la primaria'}</b>{sale?.fuera === 'chico' ? 'Recibimos desde los tres años cumplidos en 2027.' : `Llegamos hasta ${GRADOS[8].nombre}.`}</span>}</p>}
        <div className="am-dos">
          <label className={`am-campo ${falta && mal.adulto ? 'mal' : ''}`}>Tu nombre<input value={d.adulto} onChange={pon('adulto')} autoComplete="name" /></label>
          <label className={`am-campo ${falta && mal.tel ? 'mal' : ''}`}>Tu WhatsApp<input value={d.tel} onChange={pon('tel')} type="tel" inputMode="numeric" placeholder="222 000 0000" autoComplete="tel-national" /></label>
        </div>
        {falta && hay && <p className="falla" role="alert">{mal.tel && !mal.h && !mal.nino && !mal.nacimiento && !mal.adulto ? 'El teléfono lleva 10 números.' : 'Faltan los datos marcados.'}</p>}
        <button type="submit" className="am-boton ancho">{h ? `Agendar para el ${fechaCorta(deClave(dia))}, ${hora(h * 60)}` : 'Agendar'}</button>
      </form>
    </Ventana>
  );
}
