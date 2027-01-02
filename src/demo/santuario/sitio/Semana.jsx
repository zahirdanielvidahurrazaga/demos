import { useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { DIAS, hora } from '../sucursales';
import { dice } from '../app/dia';
import { useCierres } from './cierres';
import Hace from './Hace';
import { Titulo, clasesDe, enMin, proxima, useAhora, useAsoma } from './piezas';

// EL HORARIO. Se escoge el día y sale qué se trabaja y a qué horas hay clase. No hay cupo ni se aparta: se llega y se entrena.
const SE_HACE = { // DE MUESTRA: qué se trabaja en cada día
  'Pierna 1': 'Se trabajan piernas y glúteos con sentadilla, pistol y saltos.', 'Pierna 2': 'Se trabajan piernas y abdomen con peso muerto, zancadas y core.', Pierna: 'Se trabajan piernas y abdomen con sentadilla, zancadas y core.', Jalón: 'Se trabajan espalda y bíceps con dominadas, remo y front lever.', Empuje: 'Se trabajan pecho, hombros y tríceps con fondos, lagartijas y parada de manos.',
  'Jalón y empuje': 'Se trabaja el tren superior con muscle up, dominadas y fondos.', Acondicionamiento: 'Circuitos cortos con poco descanso para mejorar la condición física.', 'Cuerpo completo': 'Trabajo de todo el cuerpo, con ejercicios en pareja y en equipo.',
};
const en = (m) => (m < 60 ? `en ${m} min` : `en ${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
const TEXTO = { santuario: 'Seis clases al día de lunes a viernes y tres los sábados, de hora y media. No es necesario reservar: basta con llegar diez minutos antes.', elite: 'Clases en grupo de lunes a sábado, de hora y media. No es necesario reservar: basta con llegar diez minutos antes.' };

// EL DÍA EN LA BARRA. La barra es el día, de la primera a la última hora, y cada clase cuelga de ella donde le toca. Abajo cuelga el horario de gimnasio abierto. En celular la barra va parada.
function Barra({ lista, abierto, ahora, sigue }) {
  const todo = [...lista.map(([a, b]) => [enMin(a), enMin(b)]), ...(abierto ? [[enMin(abierto[0]), enMin(abierto[1])]] : [])]; const ini = Math.floor(Math.min(...todo.map((x) => x[0])) / 60) * 60; const fin = Math.ceil(Math.max(...todo.map((x) => x[1])) / 60) * 60; const x = (m) => `${(((m - ini) / (fin - ini)) * 100).toFixed(3)}%`;
  const pisos = []; const piso = lista.map(([a, b]) => { let k = pisos.findIndex((q) => q <= enMin(a)); if (k < 0) { k = pisos.length; pisos.push(0); } pisos[k] = enMin(b); return k; }); const horas = Array.from({ length: (fin - ini) / 60 + 1 }, (_, i) => ini / 60 + i).filter((h, i, l) => l.length < 9 || (h - ini / 60) % 3 === 0);
  return (
    <div className="sh-barra" style={{ '--pisos': pisos.length }}>
      <ol className="sh-reloj" aria-hidden="true">{horas.map((h) => <li key={h} style={{ '--x': x(h * 60) }}>{hora(`${h}:00`, true)}</li>)}</ol><i className="sd-barra" />
      <ol className="sh-clases">{lista.map(([a, b, que], i) => { const ya = ahora !== null && enMin(a) <= ahora; const es = sigue === a; return <li key={a} className={`${ya ? 'ya' : ''} ${es ? 'es' : ''}`} style={{ '--x': x(enMin(a)), '--w': `${(((enMin(b) - enMin(a)) / (fin - ini)) * 100).toFixed(3)}%`, '--piso': piso[i], '--i': i }}><div><strong>{hora(a)}</strong><span>{es ? `Empieza ${en(enMin(a) - ahora)}` : ya ? (enMin(b) <= ahora ? 'Terminó' : 'Ya empezó') : que || `Termina ${hora(b)}`}</span></div></li>; })}</ol>
      {abierto && <div className="sh-abierto" style={{ '--x': x(enMin(abierto[0])), '--w': `${(((enMin(abierto[1]) - enMin(abierto[0])) / (fin - ini)) * 100).toFixed(3)}%` }}><p><b>Gimnasio abierto</b> de {hora(abierto[0])} a {hora(abierto[1])}</p></div>}
      {ahora !== null && ahora > ini && ahora < fin && <i className="sh-ahora" style={{ '--x': x(ahora) }}><span>Ahora</span></i>}
    </div>
  );
}

export default function Semana({ s }) {
  const t = useAhora(); const cierra = useCierres(s.id); const [dia, setDia] = useState(() => (clasesDe(s, t.dia).some(([a]) => enMin(a) > t.min) ? t.dia : (t.dia + 1) % 7)); /* ya que pasó la última clase del día, abre en mañana */ const [ref, asoma] = useAsoma(); const toca = s.programa[dia]; const cerrado = cierra((dia - t.dia + 7) % 7); const lista = cerrado ? [] : clasesDe(s, dia); const sigue = proxima(s, t, cierra); const abierto = cerrado ? null : dia < 5 ? s.abierto.semana : dia === 5 ? s.abierto.sabado : s.abierto.domingo;
  return (
    <section id="horarios" ref={ref} className={`st-sec st-semana ${asoma}`} aria-label="Horario de clases">
      <Titulo texto={TEXTO[s.id]}>Horario de <b className="st-roja">clases</b></Titulo>
      <div className="sh-dias" role="tablist" aria-label="Día de la semana">
        {DIAS.map((d, i) => <button key={d} type="button" role="tab" aria-selected={i === dia} onClick={() => setDia(i)}>{i === dia && <Motion.i layoutId="sh-dia" className="sh-aqui" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}<b>{d}</b><span>{cierra((i - t.dia + 7) % 7) ? 'Cerrado' : i === t.dia ? 'Hoy' : i === (t.dia + 1) % 7 ? 'Mañana' : ''}</span></button>)}
      </div>
      <div className="sh-dia" key={`${s.id}${dia}`}>
        <div className="sh-que"><h3>{cerrado ? 'Cerrado' : toca || (abierto ? 'Gimnasio abierto' : 'Cerrado')}</h3><p>{cerrado ? `Por ${cerrado.titulo}, el ${dice(cerrado.k).toLowerCase()} no hay clases ni gimnasio abierto.` : toca ? SE_HACE[toca] : abierto ? 'No hay clases. El gimnasio abierto está disponible para alumnos avanzados.' : 'Los domingos no hay clases. Abrimos el lunes a las 6:00 a.m.'}</p></div>
        {!cerrado && toca && <Hace toca={toca} />}
        {(lista.length > 0 || abierto) && <Barra lista={lista} abierto={abierto} ahora={dia === t.dia ? t.min : null} sigue={sigue?.faltan === 0 && dia === t.dia ? sigue.clase[0] : null} />}
      </div>
      {(s.abierto.semana || s.abierto.domingo) && <div className="st-abierto"><h3>Gimnasio abierto</h3><p>{s.abiertoDice}</p></div>}
    </section>
  );
}
