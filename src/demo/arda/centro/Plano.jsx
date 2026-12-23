import { adentro, suma } from './cuentas';
import { archivosDe } from './pintor';

// ─────────────────────────────────────────────────────────────────────────────
// LA TERRAZA VISTA DESDE ARRIBA — mesas de dos en la orilla, frente a la
// Estrella, y mesas de cuatro al centro (plano DE EJEMPLO). Todas las mesas son
// pedazos de la obra de esa noche: la que ya llegó está pintada, la apartada
// sigue a lápiz y la libre va punteada.
// ─────────────────────────────────────────────────────────────────────────────

const RAYOS = Array.from({ length: 27 }, (_, i) => (i / 27) * Math.PI * 2);
function Estrella() {
  return (
    <svg className="ct-estrella" viewBox="0 0 400 96" aria-hidden="true">
      <circle cx="200" cy="112" r="106" /><circle cx="200" cy="112" r="97" /><circle cx="200" cy="112" r="14" />
      {RAYOS.map((a) => <path key={a} d={`M${200 + Math.cos(a) * 14} ${112 + Math.sin(a) * 14}L${200 + Math.cos(a) * 97} ${112 + Math.sin(a) * 97}`} />)}
      {RAYOS.map((a) => <circle key={a} cx={200 + Math.cos(a) * 101.5} cy={112 + Math.sin(a) * 101.5} r="2.6" />)}
    </svg>
  );
}

function Mesa({ m, x, y, sel, alTocar }) {
  const llegaron = m.quien.filter((q) => adentro(q.r)).length;
  const como = !m.quien.length ? 'libre' : llegaron === m.quien.length ? 'dentro' : llegaron ? 'dentro parte' : 'falta';
  const van = suma(m.quien, (q) => q.n);
  const nombres = m.quien.map((q) => q.r.nombre.split(' ')[0]).join(' y ');
  const dice = !m.quien.length ? `libre, ${m.lugares} lugares` : `${nombres}, ${van} de ${m.lugares}, ${llegaron === m.quien.length ? 'ya llegó' : 'por llegar'}`;
  return (
    <button type="button" className={`ct-mesa ${m.orilla ? 'orilla' : ''} ${como} ${m.quien.some((q) => q.r.id === sel) ? 'on' : ''}`} aria-pressed={m.quien.some((q) => q.r.id === sel)}
      style={{ '--x': `${x * 100}%`, '--y': `${y * 100}%` }} aria-label={`Mesa ${m.id}: ${dice}`} onClick={() => alTocar(m)}>
      <span className="m"><b>{m.id}</b></span>
      <span className="q">{nombres || 'Libre'}</span>
      <small>{m.quien.length ? `${van} de ${m.lugares}` : `${m.lugares} lugares`}</small>
    </button>
  );
}

export default function Plano({ n, mesas, sel, alTocar }) {
  const orilla = mesas.filter((m) => m.orilla); const centro = mesas.filter((m) => !m.orilla);
  const pintura = archivosDe(n.obra, 'medio')?.pintura;
  const fila = (lista, cols, de, alto) => lista.map((m, i) => (
    <Mesa key={m.id} m={m} sel={sel} alTocar={alTocar} x={(i % cols) / (cols - 1)} y={de + (Math.floor(i / cols) / Math.max(1, Math.ceil(lista.length / cols) - 1)) * alto} />
  ));
  return (
    <div className={`ct-plano t-${n.tipo}`} style={pintura ? { '--pintura': `url(${pintura})` } : undefined}>
      <div className="ct-barandal"><Estrella /><p>La Estrella de Puebla</p></div>
      {orilla.length > 0 && <><p className="ct-et">En la orilla, para dos</p><div className="ct-mesas orilla">{fila(orilla, orilla.length, 0, 0)}</div></>}
      <p className="ct-et">{orilla.length ? 'Al centro, para cuatro' : 'Estaciones, para cuatro'}</p>
      <div className="ct-mesas">{fila(centro, 5, 0.35, 0.65)}</div>
    </div>
  );
}
