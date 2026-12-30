import { Watch } from 'lucide-react';
import { useSeguimiento } from './almacen';
import { amanecio, hm, viaDe } from './salud';
import Tendencia from './Tendencia';
import './salud.css';

// LO QUE MIDE EL RELOJ DE SU CLIENTE, para el coach: tres señales contra su propio promedio y qué conviene hacer hoy. Solo sale lo que el cliente decidió compartir.
export default function Salud({ c }) {
  const s = useSeguimiento(); const mio = s.salud[c.id]; const x = amanecio(c.id); const uno = c.nombre.split(' ')[0];
  if (!mio || !x) return <section className="hc nada"><h3>De su reloj</h3><p>{uno} todavía no conecta su reloj. Lo hace desde su app, en Perfil.</p></section>;
  const L = [['sueno', 'Sueño', hm(x.hoy.sueno), `Suele dormir ${hm(x.usual.sueno)}`, x.sueno, x.usual.sueno, 'minutos'], ['pulso', 'Pulso en reposo', x.hoy.pulso, `Su promedio es ${x.usual.pulso}`, x.pulso, x.usual.pulso, 'por minuto'], ['hrv', 'Variabilidad del pulso', `${x.hoy.hrv} ms`, `Su promedio es ${x.usual.hrv}`, x.hrv, x.usual.hrv, 'milisegundos']].filter(([k]) => mio.ve.includes(k));
  return (
    <section className="hc"><header><div><h3>De su reloj</h3><p><Watch size={16} />{mio.reloj}, llega por {viaDe(mio.reloj)}</p></div><div className={`hc-dice n${x.nivel}`}><b>{['Amaneció cansado', 'Amaneció como siempre', 'Amaneció descansado'][x.nivel].replace(/ado$/, ['regina', 'valeria'].includes(c.id) ? 'ada' : 'ado')}</b><span>{x.coach}</span></div></header>
      <ul>{L.map(([k, n, v, u, l, p, un]) => <li key={k}><span>{n}</span><strong>{v}</strong><Tendencia valores={l} usual={p} nombre={n} unidad={un} /><em>{u}</em></li>)}</ul>
      {mio.ve.includes('entrenos') && x.entrenos.length > 0 && <p>Fuera del gimnasio: {x.entrenos.map(([n, d, t, cu]) => `${n.toLowerCase()} ${[d, t].filter(Boolean).join(', ')} (${cu.toLowerCase()})`).join('; ')}.</p>}</section>
  );
}
