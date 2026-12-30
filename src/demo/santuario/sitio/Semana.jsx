import { useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { DIAS, hora } from '../sucursales';
import { dice } from '../app/dia';
import { useCierres } from './cierres';
import { Titulo, clasesDe, enMin, proxima, useAhora, useAsoma } from './piezas';

// EL HORARIO. Se escoge el día y sale qué se trabaja y a qué horas hay clase. No hay cupo ni se aparta: se llega y se entrena.
const SE_HACE = { // DE MUESTRA: qué se trabaja en cada día
  'Pierna 1': 'Se trabajan piernas y glúteos con sentadilla, pistol y saltos.', 'Pierna 2': 'Se trabajan piernas y abdomen con peso muerto, zancadas y core.', Pierna: 'Se trabajan piernas y abdomen con sentadilla, zancadas y core.', Jalón: 'Se trabajan espalda y bíceps con dominadas, remo y front lever.', Empuje: 'Se trabajan pecho, hombros y tríceps con fondos, lagartijas y parada de manos.',
  'Jalón y empuje': 'Se trabaja toda la parte de arriba con muscle up, dominadas y fondos.', Acondicionamiento: 'Circuitos cortos con poco descanso para mejorar la condición.', 'Cuerpo completo': 'Un poco de todo, con ejercicios en pareja o en equipo.',
};
const en = (m) => (m < 60 ? `en ${m} min` : `en ${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
const TEXTO = { santuario: 'Hay seis clases al día de lunes a viernes y tres el sábado. Duran hora y media. No se aparta lugar: llega diez minutos antes y entrena.', elite: 'Hay clases en grupo de lunes a sábado, de hora y media. No se aparta lugar: llega diez minutos antes y entrena.' };

export default function Semana({ s }) {
  const t = useAhora(); const cierra = useCierres(s.id); const [dia, setDia] = useState(() => (clasesDe(s, t.dia).some(([a]) => enMin(a) > t.min) ? t.dia : (t.dia + 1) % 7)); /* ya que pasó la última clase del día, abre en mañana */ const [ref, asoma] = useAsoma(); const toca = s.programa[dia]; const cerrado = cierra((dia - t.dia + 7) % 7); const lista = cerrado ? [] : clasesDe(s, dia); const sigue = proxima(s, t, cierra); const abierto = cerrado ? null : dia < 5 ? s.abierto.semana : dia === 5 ? s.abierto.sabado : s.abierto.domingo;
  return (
    <section id="horarios" ref={ref} className={`st-sec st-semana ${asoma}`} aria-label="Horario de clases">
      <Titulo texto={TEXTO[s.id]}>Horario de clases</Titulo>
      <div className="st-dias" role="tablist" aria-label="Día de la semana">
        {DIAS.map((d, i) => <button key={d} type="button" role="tab" aria-selected={i === dia} onClick={() => setDia(i)}><b>{d}</b><span>{cierra((i - t.dia + 7) % 7) ? 'Cerrado' : i === t.dia ? 'Hoy' : i === (t.dia + 1) % 7 ? 'Mañana' : ''}</span>{i === dia && <Motion.i layoutId="st-dia" className="st-tubo" transition={{ type: 'spring', stiffness: 420, damping: 38 }} />}</button>)}
      </div>
      <div className="st-dia" key={`${s.id}${dia}`}>
        <div><h3>{cerrado ? 'Cerrado' : toca || (abierto ? 'Gimnasio abierto' : 'Cerrado')}</h3><p>{cerrado ? `Por ${cerrado.titulo}, el ${dice(cerrado.k).toLowerCase()} no hay clases ni gimnasio abierto.` : toca ? SE_HACE[toca] : abierto ? 'No hay clase. El gimnasio abre para quien ya entrena por su cuenta.' : 'El domingo no hay clases. Volvemos el lunes a las 6:00 a.m.'}</p></div>
        <ol className="st-horas">
          {lista.map(([a, b, que], i) => { const ya = dia === t.dia && enMin(a) <= t.min; const es = sigue?.faltan === 0 && dia === t.dia && sigue.clase[0] === a; return <li key={a} className={`${ya ? 'ya' : ''} ${es ? 'es' : ''}`} style={{ '--i': i }}><strong>{hora(a)}</strong><span>{es ? `Empieza ${en(enMin(a) - t.min)}` : ya ? 'Ya empezó' : que || `Termina ${hora(b)}`}</span></li>; })}
          {!lista.length && abierto && <li><strong>{hora(abierto[0])}</strong><span>Cierra {hora(abierto[1])}</span></li>}
        </ol>
      </div>
      {(s.abierto.semana || s.abierto.domingo) && <div className="st-abierto"><h3>Gimnasio abierto</h3><p>{s.abiertoDice}</p></div>}
    </section>
  );
}
