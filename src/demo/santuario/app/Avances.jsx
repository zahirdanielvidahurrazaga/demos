import { HABILIDADES } from './datos';
import { elReloj } from '../sitio/fecha';
import Tiempos from './reloj/Tiempos';
import Evaluacion, { FotosCoach } from './Evaluacion';
import { useSeguimiento } from './almacen';
import { asistencia } from './cliente/asistencia';

// AVANCES: kilos en su dominada, el camino a cada habilidad y los días que ha venido. Lo ven igual el coach y el cliente.
export function Kilos({ sube, cuenta = false }) {
  const tope = Math.max(...sube, cuenta ? 1 : 10); const ultimo = sube.length - 1; const gano = sube[ultimo] - sube[0];
  const que = cuenta ? '' : ' kg'; const dice = cuenta ? `${gano} más que hace diez semanas` : `${gano} kg más que hace diez semanas`;
  return (
    <figure className="sa-kilos">
      <figcaption><b>{cuenta ? 'Dominadas seguidas' : 'Dominada con peso'}</b><strong>{cuenta ? '' : '+'}{sube[ultimo]}{que && <small>{que}</small>}</strong><span>{gano > 0 ? dice : 'Igual que hace diez semanas'}</span></figcaption>
      <div role="img" aria-label={`${cuenta ? 'Dominadas' : 'Kilos'} por semana: ${sube.join(', ')}`}>{sube.map((v, i) => <i key={i} className={i === ultimo ? 'hoy' : ''} style={{ '--v': Math.max(v / tope, 0.03), '--i': i }}><em>{i === 0 || i === ultimo || v !== sube[i - 1] ? v : ''}</em></i>)}</div>
      <p><span>Hace 10 semanas</span><span>Esta semana</span></p>
    </figure>
  );
}
export function Camino({ id, va }) {
  const h = HABILIDADES[id]; const [paso, marca] = va;
  return (
    <div className="sa-camino"><header><b>{h.nombre}</b><span>{h.pasos[paso]}, {marca} {h.mide === 'seg' ? 'segundos' : marca === 1 ? 'repetición' : 'repeticiones'}</span></header>
      <ol>{h.pasos.map((p, i) => <li key={p} className={i < paso ? 'ya' : i === paso ? 'va' : ''}><i /><span>{p}</span></li>)}</ol></div>
  );
}
export default function Avances({ c }) {
  const s = useSeguimiento(); const { sem, cuatro: dias } = asistencia({ ...c, suc: 'elite' }, s, (elReloj().getDay() + 6) % 7); const vino = sem.slice(1).map((l) => l.filter((x) => x.va).length); // la misma cuenta que ve el cliente en su app
  if (c.nuevo) return <div className="sa-avances"><Evaluacion key={c.id} c={c} /><section className="sa-vino"><b>{dias ? `Vino ${dias} ${dias === 1 ? 'día' : 'días'} en cuatro semanas` : 'Todavía no ha venido a entrenar'}</b></section><Tiempos id={c.id} titulo="Tiempos desde su reloj" clase="sa-tiempos" /><FotosCoach c={c} /></div>;
  return (
    <div className="sa-avances">
      <Kilos sube={c.sube} cuenta={c.cuenta} />
      <section>{Object.keys(HABILIDADES).map((k) => <Camino key={k} id={k} va={c.habil[k]} />)}</section>
      <section className="sa-vino"><b>Vino {dias} días en cuatro semanas</b><div>{vino.map((n, i) => <span key={i}>{Array.from({ length: 5 }, (_, k) => <i key={k} className={k < n ? 'si' : ''} />)}<em>{i === 3 ? 'Esta semana' : i === 2 ? 'La semana pasada' : `Hace ${3 - i} semanas`}</em></span>)}</div></section>
      <Tiempos id={c.id} titulo="Tiempos desde su reloj" clase="sa-tiempos" />
      <Evaluacion key={c.id} c={c} /><FotosCoach c={c} />
    </div>
  );
}
