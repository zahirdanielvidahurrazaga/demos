import { Check } from 'lucide-react';
import { LUGARES, PEDAZOS } from '../sitio/marcaSala';
import './cama.css';

/** Lo que le toca a un reformer dentro de la foto. */
const recorte = (n) => `polygon(${PEDAZOS[n].map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`).join(', ')})`;

export const Amarilla = ({ ritmo, n }) => <img className="tuya" src={`/alma/marca/camas-${ritmo}.webp`} alt="" style={{ clipPath: recorte(n) }} />;

/** La foto de la sala con tu reformer en amarillo y su número. Va adentro de algo que ya tenga su tamaño. `sola`: sin la foto, para ponerlo encima de una que ya está. */
export function CamaTuya({ ritmo, n, sola }) {
  const [x, y] = n === null ? [0.45, 0.45] : LUGARES.v[n];
  return (
    <span className="cm-foto" style={{ '--cx': x, '--cy': y }} aria-hidden="true">
      {!sola && <img src={`/alma/marca/sala-${ritmo}-v.webp`} alt="" />}
      {n !== null && <><Amarilla key={n} ritmo={ritmo} n={n} /><b style={{ left: `${x * 100}%`, top: `${y * 100}%` }}>{n + 1}</b></>}
    </span>
  );
}

/** En la clase: la sala en chico para escoger tu reformer o, si ya la apartaste, cuál es el tuyo. De aquí nace la sala completa. */
export default function Tarjeta({ ritmo, n, cama, Cama, cambia, alAbrir, disabled }) {
  const mia = n !== null; const Caja = mia && !cambia ? 'div' : 'button';
  return (
    <Caja className="cm-tarjeta" data-ritmo={ritmo} data-mia={mia} {...(Caja === 'button' ? { type: 'button', onClick: (e) => alAbrir(e.currentTarget), disabled } : {})} aria-label={mia ? `Tu lugar está apartado. ${Cama} ${n + 1}${cambia ? '. Cambiar' : ''}` : undefined}>
      <CamaTuya ritmo={ritmo} n={n} />
      {mia ? <span className="cm-dato"><small><Check size={17} strokeWidth={3.4} className="ak-palomea" />Apartado</small><span><strong>{n + 1}</strong>Tu {cama}</span>{cambia && <em>Cambiar</em>}</span> : <span className="ak-boton marca ancho">Escoger mi {cama}</span>}
    </Caja>
  );
}
