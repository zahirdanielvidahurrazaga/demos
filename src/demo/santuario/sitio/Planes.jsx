import { ArrowRight } from 'lucide-react';
import { pesos } from '../sucursales';
import { pideVisita } from './Visita';
import { Titulo, useAsoma } from './piezas';

// LOS PLANES. Precios de lo que publican en Instagram; hay que confirmarlos con el dueño (ver sucursales.js).
const DICE = {
  santuario: 'El plan se escoge por las veces que quieres entrenar a la semana y se paga cada mes. La inscripción se paga una sola vez y no vence.',
  elite: 'Hay planes para entrenar en grupo y planes con un coach para ti. Todos se pagan por mes.',
};
// cada plan es una placa: se inclina hacia el cursor y la luz le corre por encima
const inclina = (e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height; const t = e.currentTarget.style; t.setProperty('--rx', `${((0.5 - y) * 9).toFixed(2)}deg`); t.setProperty('--ry', `${((x - 0.5) * 12).toFixed(2)}deg`); t.setProperty('--lx', `${(x * 100).toFixed(1)}%`); t.setProperty('--ly', `${(y * 100).toFixed(1)}%`); };
const endereza = (e) => ['--rx', '--ry'].forEach((k) => e.currentTarget.style.setProperty(k, '0deg'));
export default function Planes({ s }) {
  const [ref, asoma] = useAsoma();
  return (
    <section id="planes" ref={ref} className={`st-sec st-planes ${asoma}`} aria-label="Planes y precios">
      <Titulo texto={DICE[s.id]}>Planes y precios</Titulo>
      <ul className={`sp-placas n${s.planes.length}`}>{s.planes.map((p, i) => <li key={p.nombre} style={{ '--i': i }}><button type="button" className={p.fuerte ? 'fuerte' : ''} onPointerMove={inclina} onPointerLeave={endereza} onClick={() => pideVisita({ de: s.id, plan: p.nombre, fija: true })}><b>{p.nombre}</b><strong>{pesos(p.precio)}</strong><small>al mes</small><span>{p.dice}</span><em>Me interesa <ArrowRight size={18} /></em></button></li>)}</ul>
      <div className="sp-otros"><h3>Otros pagos</h3><dl>{s.sueltos.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{pesos(v)}</dd></div>)}</dl></div>
    </section>
  );
}
