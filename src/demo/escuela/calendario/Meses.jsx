import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { crearPaginas } from '../../alma/movil/motores';
import { HOY_K, clave, deClave, mayus } from '../datos';
import { CICLO, comoSeLee, cuadros, eventosMes, nombreDelMes } from './fechas';
import './calendario.css';

// Los meses se pasan con el dedo, uno por uno, con el mismo motor de las pestañas de la app. El alto va con el mes: unos tienen cinco semanas y otros seis.
// `i` es el mes del ciclo (0 = agosto). Los días donde pasa algo son ladrillitos de color y se tocan.
const TODOS = CICLO.map((_, i) => cuadros(i));
const SEMANA = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

export default function Meses({ i, alMes, dia, alDia }) {
  const pista = useRef(null); const motor = useRef(null); const cambia = useEffectEvent((j) => alMes(j));
  useLayoutEffect(() => {
    const m = crearPaginas(pista.current, { inicial: i, alMover: (a, b, u) => { const k = Math.max(0, Math.min(1, u)); pista.current?.style.setProperty('--filas', (TODOS[a].filas + (TODOS[b].filas - TODOS[a].filas) * k).toFixed(3)); }, alCambiar: (j) => cambia(j) });
    motor.current = m; return () => { m.fin(); motor.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- se monta una vez; después lo mueve `ir`
  }, []);
  useEffect(() => { motor.current?.ir(i); }, [i]);
  return (
    <div className="cc-me">
      <header>
        <h3 aria-live="polite">{mayus(nombreDelMes(i))} <small>{CICLO[i][0]}</small></h3>
        <button type="button" onClick={() => alMes(i - 1)} disabled={!i} aria-label="Mes anterior"><ChevronLeft size={24} strokeWidth={2.8} /></button>
        <button type="button" onClick={() => alMes(i + 1)} disabled={i === CICLO.length - 1} aria-label="Mes siguiente"><ChevronRight size={24} strokeWidth={2.8} /></button>
      </header>
      <div className="cc-me-semana" aria-hidden="true">{SEMANA.map((d) => <span key={d}>{d.charAt(0)}</span>)}</div>
      <div className="cc-me-pista" ref={pista}>
        {TODOS.map((m, j) => (
          <div key={CICLO[j].join('-')} className="cc-me-mes" inert={j !== i} aria-label={`${nombreDelMes(j)} de ${CICLO[j][0]}`} role="group">
            {Array.from({ length: m.hueco }, (_, h) => <span key={`h${h}`} />)}
            {m.dias.map((x) => { const c = `${x.tipo} ${x.k === HOY_K ? 'hoy' : ''}`; return x.que.length
              ? <button key={x.k} type="button" className={c} aria-pressed={dia === x.k} aria-label={`${x.d} de ${nombreDelMes(j)}: ${x.que.map((q) => comoSeLee(q)[0]).join(', ')}`} onClick={() => alDia(dia === x.k ? '' : x.k)}>{x.d}</button>
              : <span key={x.k} className={c}>{x.d}</span>; })}
          </div>
        ))}
      </div>
    </div>
  );
}

// Lo que pasa en ese mes. El que se tocó arriba se marca aquí.
export function LoDelMes({ i, dia }) {
  const inicio = clave(new Date(CICLO[i][0], CICLO[i][1] - 1, 1)); const caja = useRef(null);
  useEffect(() => { if (dia) caja.current?.querySelector('.on')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [dia]);
  return (
    <ul className="cc-me-lista" ref={caja} key={i}>
      {eventosMes(i).map((x) => {
        const [t, s] = comoSeLee(x); const de = x.f < inicio; const f = deClave(de ? x.a : x.f); const on = dia && (x.a ? dia >= x.f && dia <= x.a : dia === x.f);
        return <li key={x.f} className={`${x.tipo} ${on ? 'on' : ''} ${(x.a || x.f) < HOY_K ? 'ya' : ''}`}><time dateTime={x.f}><small>{de ? 'hasta' : f.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', '')}</small><b>{f.getDate()}</b></time><p><b>{t}</b>{s && <span>{s}</span>}</p></li>;
      })}
    </ul>
  );
}
