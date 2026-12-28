import { useEffect, useMemo, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { clasesDelDia, estadoDeClase, hora, nombreCoach, proximosDias } from './datos';
import { ritmoDe } from './sitio/marcaRitmos';
import { Hora, Simbolo } from './piezas';
import { quieto } from './movil/gestos';

/** Los días: el elegido en oscuro; la rayita marca los días en que ya tienes clase. */
export function TiraDias({ fecha, alElegir, dias = 7 }) {
  const { globalClasses, myReservations } = useAuth();
  const lista = useMemo(() => proximosDias(dias), [dias]);
  const mias = useMemo(() => new Set((myReservations || []).map((r) => r.date).filter(Boolean)), [myReservations]);
  // el día que escoges se acomoda a la vista
  const tira = useRef(null); const primera = useRef(true);
  useEffect(() => { if (primera.current) { primera.current = false; return; } const c = tira.current; const b = c.querySelector('[aria-selected="true"]'); if (b) c.scrollTo({ left: b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2, behavior: quieto() ? 'auto' : 'smooth' }); }, [fecha]);
  return (
    <div ref={tira} className="ak-dias" role="tablist" aria-label="Día">
      {lista.map((d) => (
        <button key={d.fecha} type="button" role="tab" aria-selected={d.fecha === fecha} aria-label={`${d.i === 0 ? 'Hoy' : d.dia} ${d.num}${mias.has(d.fecha) ? ', tienes clase' : ''}`} data-vacio={!clasesDelDia(globalClasses, d.fecha).length} onClick={() => alElegir(d.fecha)}>
          {d.i === 0 ? 'Hoy' : d.dia}<b>{d.num}</b>{mias.has(d.fecha) && <i data-ritmo="soltar" />}
        </button>
      ))}
    </div>
  );
}

const ETIQUETA = { mia: 'Reservada', espera: 'En espera', oferta: 'Lugar libre', llena: 'Llena', paso: 'Ya pasó' };
const lugares = (c) => (c.spots === 1 ? 'Queda 1' : c.spots <= 3 ? `Quedan ${c.spots}` : `${c.spots} lugares`);

export function FilaClase({ c, fecha, alAbrir }) {
  const { myReservations, coaches } = useAuth(); const e = estadoDeClase(c, myReservations, fecha).tipo; const r = ritmoDe(c.title);
  return (
    <button type="button" className="ak-clase" data-paso={e === 'paso'} onClick={(e) => alAbrir(c, fecha, e.currentTarget)}>
      <Hora h={hora(c.time)} /><Simbolo titulo={c.title} />
      <span><b>{c.title}</b><small>Con {nombreCoach(c, coaches)}{c.level && <span className="solo-compu">, {c.level.toLowerCase()}</span>}</small></span>
      <span className={`ak-pas ${['mia', 'oferta'].includes(e) ? 'r' : ''}`} data-ritmo={r.id}>{ETIQUETA[e] || lugares(c)}</span>
    </button>
  );
}

/** Las clases de un día (pestaña Clases). */
export function ListaDia({ fecha, filtro, alAbrir, lado }) {
  const { globalClasses, classesLoaded, myReservations } = useAuth(); const paso = (c) => estadoDeClase(c, myReservations, fecha).tipo === 'paso';
  const todas = clasesDelDia(globalClasses, fecha); const clases = todas.filter((c) => !filtro || ritmoDe(c.title).id === filtro).sort((x, y) => paso(x) - paso(y));   // hoy, las que ya pasaron van al final
  if (!classesLoaded) return <div className="ak-vacio">Cargando el horario…</div>;
  if (!clases.length) return <div className="ak-vacio"><b>{todas.length ? 'No hay clases de esta intensidad' : 'No hay clases este día'}</b>{todas.length ? 'Prueba con otro día.' : 'Escoge otro día arriba.'}</div>;
  return <div key={`${fecha}-${filtro}`} className="ak-lista ak-llega" data-lado={lado}>{clases.map((c) => <FilaClase key={c.id} c={c} fecha={fecha} alAbrir={alAbrir} />)}</div>;
}
