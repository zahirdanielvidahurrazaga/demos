import { useState } from 'react';
import { useSeguimiento } from '../app/almacen';
import { dice, hoyK } from '../app/dia';
import { SOCIOS } from '../app/datos';
import { SUCURSALES } from '../sucursales';
import { pideVisita } from './Visita';
import { Titulo, useAsoma } from './piezas';
import './comunidad.css';

// COMUNIDAD. El reto y las fechas, los mismos de la app: lo que se suma allá o agrega Dirección se ve aquí. Cada persona es una anilla que cuelga de la barra: mientras más dominadas
// lleva, más abajo llega. La raya de puntos es la meta. Solo sale el nombre de pila.
const pila = (id) => (SOCIOS.find((x) => x.id === id)?.nombre || id).split(' ')[0];
const ORDEN_ANILLAS = ['camila', 'hugo', 'andres', 'mateo', 'lucia', 'jorge', 'noemi'];

function Anilla({ id, n, meta, i }) {
  const [mece, setMece] = useState(0);
  return (
    <li style={{ '--v': Math.min(1, n / meta), '--i': i }} onPointerEnter={() => setMece((x) => x + 1)}>
      <div key={mece} className={mece ? 'mece' : ''}><i className="sm-cinta" /><i className="sm-anilla"><b>{n}</b></i><span>{pila(id)}</span></div>
    </li>
  );
}
export default function Comunidad() {
  const [ref, asoma] = useAsoma(); const { reto, fechas } = useSeguimiento(); const h = hoyK();
  const quienes = [...ORDEN_ANILLAS.filter((id) => id in reto.va), ...Object.keys(reto.va).filter((id) => !ORDEN_ANILLAS.includes(id))].slice(0, 7);
  const eventos = fechas.filter((f) => f.tipo === 'evento' && f.id !== 'reto' && f.k >= h).slice(0, 3); const fin = fechas.find((f) => f.id === 'reto');
  return (
    <section id="comunidad" className="st-sec sm" aria-label="Comunidad">
      <Titulo texto="Entrenar en comunidad ayuda a mantener la constancia. Organizamos retos, talleres y clases en grupo de lunes a sábado.">Comunidad</Titulo>
      <div ref={ref} className={`sm-reto ${asoma}`}>
        <header><h3>{reto.nombre}</h3><p>{fin && `Termina el ${dice(fin.k).toLowerCase()}. `}Cada participante registra en la app las que realiza en clase y en gimnasio abierto.</p></header>
        <div className="sm-cuelga"><i className="sd-barra" /><p className="sm-meta" aria-hidden="true">{reto.meta}</p><ul>{quienes.map((id, i) => <Anilla key={id} id={id} n={reto.va[id]} meta={reto.meta} i={i} />)}</ul></div>
      </div>
      <ul className="sm-fechas">
        {eventos.map((f) => <li key={f.id}><b>{dice(f.k, 'corto')}</b><h3>{f.titulo}</h3><p>{f.para === 'todas' ? 'En las tres sucursales' : `En ${SUCURSALES[f.para].nombre}`}</p></li>)}
        <li><b>Todo el año</b><h3>Invita a alguien</h3><p>Conoce las instalaciones y entrena una clase contigo. <button type="button" onClick={() => pideVisita()}>Agenda su visita</button></p></li>
      </ul>
    </section>
  );
}
