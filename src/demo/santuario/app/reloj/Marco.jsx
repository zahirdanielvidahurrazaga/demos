import { useAhora } from '../../sitio/piezas';
import { reloj12 } from './mano';
import './reloj.css';

// UN RELOJ, el dibujo. Es genérico a propósito: ni es el de Apple ni el de otra marca. Cuadrado para iPhone, redondo para Android. La caja, el vidrio y la correa son una foto hecha en 3D (scripts/santuario/reloj) con la pantalla apagada; adentro se dibuja a 198 x 242 puntos (o 220 x 220) y se agranda con --k.
export default function Marco({ redondo = false, suc, children }) {
  return <div className={`sw ${redondo ? 'redondo' : ''}`} data-suc={suc}><img className="sw-cuerpo" src={`/santuario/reloj/${suc}-${redondo ? 'r' : 'c'}.webp`} alt="" draggable="false" /><div className="sw-pantalla">{children}</div><i className="sw-brillo" aria-hidden="true" /></div>;
}
export function Hora() { const { min } = useAhora(); return <time>{reloj12(min)}</time>; }

// LA ORILLA de la pantalla: arranca arriba al centro y le da la vuelta. Sirve para las marcas de los segundos y para el descanso que se vacía.
const FORMA = { c: { w: 198, h: 242, r: 50 }, r: { w: 220, h: 220, r: 110 } };
function puntoEn({ w, h, r }, aire, t) {
  const W = w - aire * 2; const H = h - aire * 2; const R = Math.max(1, r - aire); const a = W - R * 2; const b = H - R * 2; const q = (Math.PI / 2) * R; const tramos = [[a / 2, 'x', 1], [q, 'e', 0], [b, 'y', 1], [q, 'e', 1], [a, 'x', -1], [q, 'e', 2], [b, 'y', -1], [q, 'e', 3], [a / 2, 'x', 1]]; let d = ((t % 1) + 1) % 1 * (2 * a + 2 * b + 4 * q);
  const ini = [[w / 2, aire, 0, -1], null, [aire + W, aire + R, 1, 0], null, [aire + W - R, aire + H, 0, 1], null, [aire, aire + H - R, -1, 0], null, [aire + R, aire, 0, -1]]; const centro = [[aire + W - R, aire + R], [aire + W - R, aire + H - R], [aire + R, aire + H - R], [aire + R, aire + R]];
  for (let i = 0; i < 9; i += 1) { const [l, que, s] = tramos[i]; if (d <= l || i === 8) { if (que === 'e') { const g = -Math.PI / 2 + s * (Math.PI / 2) + d / R; const [x, y] = centro[s]; return [x + R * Math.cos(g), y + R * Math.sin(g), Math.cos(g), Math.sin(g)]; } const [x, y, nx, ny] = ini[i]; return que === 'x' ? [x + d * s, y, nx, ny] : [x, y + d * s, nx, ny]; } d -= l; }
  return [0, 0, 0, 0];
}
const MARCAS = Object.fromEntries(Object.entries(FORMA).map(([k, f]) => [k, Array.from({ length: 60 }, (_, i) => { const [x, y, nx, ny] = puntoEn(f, 7, i / 60); const l = i % 5 ? 5 : 9; return [x, y, x - nx * l, y - ny * l].map((v) => v.toFixed(2)); })]));
const trazo = ({ w, h, r }, a) => { const R = Math.max(1, r - a); const [x0, y0, x1, y1] = [a, a, w - a, h - a]; return `M${w / 2} ${y0}H${x1 - R}A${R} ${R} 0 0 1 ${x1} ${y0 + R}V${y1 - R}A${R} ${R} 0 0 1 ${x1 - R} ${y1}H${x0 + R}A${R} ${R} 0 0 1 ${x0} ${y1 - R}V${y0 + R}A${R} ${R} 0 0 1 ${x0 + R} ${y0}Z`; };
/** Un tiempo con cada número en su lugar, para que no brinque al correr. */
export const Fijo = ({ t }) => <span className="sw-fijo">{[...t].map((c, i) => <i key={i} className={/\d/.test(c) ? '' : 'p'}>{c}</i>)}</span>;
/** Sesenta marcas alrededor; `v` = cuántas van prendidas. */
export function Marcas({ v, redondo }) { const f = redondo ? 'r' : 'c'; return <svg className="sw-marcas" viewBox={`0 0 ${FORMA[f].w} ${FORMA[f].h}`} aria-hidden="true">{MARCAS[f].map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={i === v ? 'va' : i < v ? 'ya' : ''} />)}</svg>; }
/** Una línea que le da la vuelta a la pantalla; `v` va de 0 a 1. */
export function Orilla({ v, redondo }) { const f = FORMA[redondo ? 'r' : 'c']; const d = trazo(f, 6.5); return <svg className="sw-orilla" viewBox={`0 0 ${f.w} ${f.h}`} aria-hidden="true"><path d={d} /><path d={d} pathLength="1" style={{ strokeDashoffset: 1 - v }} /></svg>; }
