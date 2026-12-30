import { pesos } from '../sucursales';
import { pideVisita } from './Visita';
import { Titulo, useAsoma } from './piezas';

// LOS PLANES. Precios de lo que publican en Instagram; hay que confirmarlos con el dueño (ver sucursales.js).
const DICE = {
  santuario: 'El plan se escoge por las veces que quieres entrenar a la semana y se paga cada mes. La inscripción se paga una sola vez y no vence.',
  elite: 'Hay planes para entrenar en grupo y planes con un coach para ti. Todos se pagan por mes.',
};
export default function Planes({ s }) {
  const [ref, asoma] = useAsoma();
  return (
    <section id="planes" ref={ref} className={`st-sec st-planes ${asoma}`} aria-label="Planes y precios">
      <Titulo texto={DICE[s.id]}>Planes y precios</Titulo>
      <ul>{s.planes.map((p, i) => <li key={p.nombre} style={{ '--i': i }}><button type="button" onClick={() => pideVisita({ de: s.id, plan: p.nombre, fija: true })}><b>{p.nombre}</b><span>{p.dice}</span><strong>{pesos(p.precio)}<small>al mes</small></strong><i className="st-tubo" /></button></li>)}</ul>
      <h3>Otros pagos</h3>
      <dl>{s.sueltos.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{pesos(v)}</dd></div>)}</dl>
    </section>
  );
}
