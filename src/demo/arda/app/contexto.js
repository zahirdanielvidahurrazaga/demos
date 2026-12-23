import { createContext, useContext } from 'react';
import { mayus } from '../centro/cuentas';
import { archivoDe } from '../cuadros';
import { enPalabras } from '../datos';
import { PALETAS } from './paletas';

// lo que cualquier pantalla de la app puede pedir: { e, c, fase, cel, cartera, ir, abrir, hoja, avisar }
export const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
// cómo cerrar la pantalla u hoja en la que estás
export const Cierre = createContext(() => {});
export const useCerrar = () => useContext(Cierre);
// la hoja cambia de título y pone «atrás» cuando adentro se da un paso: cabeza({ titulo, atras }) o cabeza(null)
export const Cabeza = createContext(() => {});
export const useCabeza = () => useContext(Cabeza);
// de dónde nace el zoom: el cuadro que va adentro de lo que se tocó
export const origenDe = (ev) => ev?.currentTarget?.querySelector?.('[data-origen]') || null;

// los colores de una obra para su pared: el más oscuro de la pintura (--a1) y el más vivo (--a2)
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const luz = (h) => { const [r, g, b] = rgb(h); return r * 0.3 + g * 0.59 + b * 0.11; };
const viveza = (h) => { const c = rgb(h); const m = Math.max(...c); return (m - Math.min(...c)) * (0.4 + m / 255); };
export function coloresDe(obra) { return PALETAS[archivoDe(obra.nombre)]?.[2] || obra.colores; }
export function tonosDe(obra) {
  const cs = coloresDe(obra);
  const a1 = [...cs].sort((a, b) => luz(a) - luz(b))[0]; const a2 = cs.filter((x) => x !== a1).sort((a, b) => viveza(b) - viveza(a))[0] || a1;
  return { '--a1': a1, '--a2': a2 };
}

// «Mesa 4» → «tu mesa 4»; «Mesas 11 y 12» → «tus mesas 11 y 12»
export const tuMesa = (m) => (m === 'Sin mesa' ? 'tu mesa' : `${/ y /.test(m) ? 'tus' : 'tu'} ${m.toLowerCase()}`);
// «Copa de tinto, 2 aguas minerales»
export const loPedido = (cosas) => mayus(enPalabras(cosas, ''));
