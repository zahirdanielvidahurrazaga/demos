import { useSeguimiento } from '../almacen';
import { dice } from '../dia';
import { conDecimas } from '../cliente/rutina';

// Los tiempos que se midieron con el cronómetro del reloj. Los ven el cliente y su coach.
export default function Tiempos({ id, titulo = 'Tus tiempos', clase = '' }) {
  const l = useSeguimiento().tiempos[id] || []; if (!l.length) return null;
  return <section className={`sw-tiempos ${clase}`}><h2>{titulo}</h2><ul>{l.slice(0, 5).map((x) => <li key={x.n}><b>{x.que}</b><span>{dice(x.k)}, {x.hora}, desde el reloj</span><strong>{conDecimas(x.ms)}</strong></li>)}</ul></section>;
}
