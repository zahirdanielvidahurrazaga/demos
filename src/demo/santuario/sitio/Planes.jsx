import { pesos } from '../sucursales';
import { pideVisita } from './Visita';
import { useAsoma } from './piezas';

// LOS PLANES. Precios de lo que publican en Instagram; hay que confirmarlos con el dueño (ver sucursales.js).
export default function Planes({ s }) {
  const [ref, asoma] = useAsoma();
  return (
    <section ref={ref} className={`st-planes ${asoma}`} aria-label={`Planes de ${s.nombre}`}>
      <h2>Planes</h2>
      <ul>{s.planes.map((p, i) => <li key={`${s.id}${p.nombre}`} style={{ '--i': i }}><button type="button" onClick={() => pideVisita({ de: s.id, plan: p.nombre, fija: true })}><b>{p.nombre}</b><span>{p.nota || 'Al mes'}</span><strong>{pesos(p.precio)}</strong><i className="st-tubo" /></button></li>)}</ul>
      <dl>{s.sueltos.map(([n, v]) => <div key={`${s.id}${n}`}><dt>{n}</dt><dd>{pesos(v)}</dd></div>)}</dl>
    </section>
  );
}
