import { useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { DIAS, hora } from '../sucursales';
import { clasesDe, enMin, proxima, useAhora, useAsoma } from './piezas';

// QUÉ TOCA HOY. El programa de la semana y las horas del día, colgadas de la barra. No hay cupo ni se aparta: se llega y se entrena.
const SE_HACE = { // DE MUESTRA: qué se trabaja en cada día
  'Pierna 1': 'Sentadilla, pistol y salto.', 'Pierna 2': 'Peso muerto, zancada y core.', Pierna: 'Sentadilla, zancada y core.', Jalón: 'Dominadas, remo y front lever.', Empuje: 'Fondos, lagartijas y parada de manos.',
  'Jalón y empuje': 'Muscle up, dominadas y fondos.', Acondicionamiento: 'Circuitos cortos y mucho aire.', 'Cuerpo completo': 'De todo un poco, en equipo.',
};
const en = (m) => (m < 60 ? `en ${m} min` : `en ${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);

export default function Semana({ s }) {
  const t = useAhora(); const [dia, setDia] = useState(() => (clasesDe(s, t.dia).some(([a]) => enMin(a) > t.min) ? t.dia : (t.dia + 1) % 7)); /* ya que pasó la última clase del día, abre en mañana */ const [ref, asoma] = useAsoma(); const toca = s.programa[dia]; const lista = clasesDe(s, dia); const sigue = proxima(s, t); const abierto = dia < 5 ? s.abierto.semana : dia === 5 ? s.abierto.sabado : s.abierto.domingo;
  const cuando = dia === t.dia ? 'Hoy' : dia === (t.dia + 1) % 7 ? 'Mañana' : DIAS[dia];
  return (
    <section ref={ref} className={`st-semana ${asoma}`} aria-label="Horarios">
      <header>
        <h2>{toca ? <><span>{cuando} toca</span> <strong key={`${s.id}${dia}`}>{toca.toLowerCase()}.</strong></> : <><span>{cuando}</span> <strong key={`${s.id}${dia}`}>{abierto ? 'gym abierto.' : 'se descansa.'}</strong></>}</h2>
        <p>{toca ? SE_HACE[toca] : abierto ? `De ${hora(abierto[0], true)} a ${hora(abierto[1], true)}, para quien ya entrena por su cuenta.` : 'Nos vemos el lunes.'}</p>
      </header>
      <div className="st-dias" role="tablist" aria-label="Día de la semana">
        {DIAS.map((d, i) => <button key={d} type="button" role="tab" aria-selected={i === dia} onClick={() => setDia(i)}><b>{d.slice(0, 3)}</b><span>{s.programa[i] || (i === 6 && s.abierto.domingo ? 'Gym abierto' : 'Descanso')}</span>{i === dia && <Motion.i layoutId="st-dia" className="st-tubo" transition={{ type: 'spring', stiffness: 420, damping: 38 }} />}</button>)}
      </div>
      <ol className="st-horas">
        {lista.map(([a, b, que], i) => { const ya = dia === t.dia && enMin(a) <= t.min; const es = sigue?.faltan === 0 && dia === t.dia && sigue.clase[0] === a; return (
          <li key={`${s.id}${dia}${a}`} className={`${ya ? 'ya' : ''} ${es ? 'es' : ''}`} style={{ '--i': i }}><strong>{hora(a).split(' ')[0]}<small>{hora(a).split(' ')[1]}</small></strong><span>{es ? `Empieza ${en(enMin(a) - t.min)}` : ya ? 'Ya pasó' : que || `Termina ${hora(b)}`}</span></li>
        ); })}
        {!lista.length && <li className="nada"><strong>{abierto ? hora(abierto[0], true) : 'Cerrado'}</strong><span>{abierto ? `Abierto hasta las ${hora(abierto[1], true)}` : 'Volvemos el lunes'}</span></li>}
      </ol>
      <p className="st-nota">No hay que apartar lugar: llegas y entrenas.</p>
    </section>
  );
}
