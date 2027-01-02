import { createContext, memo, use, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { crearRollos } from '../../alma/movil/gestos';
import { useEncima } from './useEncima';

// LAS PANTALLAS QUE SE ENCIMAN EN LA APP. Cada una se pone sobre la última que haya y la deja un poco atrás, como en un teléfono. Si se abrió tocando algo marcado con `data-pieza` (una foto, una tarjeta), crece desde ahí y vuelve ahí.
const Raiz = createContext(null);
/** Mientras algo va saliendo se queda como estaba, aunque sus datos ya se hayan borrado. */
const Congela = memo(({ children }) => children, (_, b) => !b.viva);

let tocado = { el: null, t: 0 }; const anota = (e) => { const b = e.target.closest?.('button, a, [data-pieza]'); tocado = { el: b && (b.matches('[data-pieza]') ? b : b.querySelector('[data-pieza]')), t: performance.now() }; };
/** Va alrededor de la app: aquí se cuelgan todas las pantallas. */
export function ConCapas({ children }) {
  const [raiz, setRaiz] = useState(null); useEffect(() => { document.addEventListener('click', anota, true); return () => document.removeEventListener('click', anota, true); }, []);
  useEffect(() => (raiz ? crearRollos(raiz.closest('.sc'), { alJalar: () => Promise.resolve() }) : undefined), [raiz]); // con el mouse se desliza como con el dedo, con su impulso
  return <Raiz value={raiz}>{children}<div ref={setRaiz} className="sc-capas" /></Raiz>;
}

function Abierta({ abierta, modo, fija, className = '', alCerrar, alFin, children }) {
  const caja = useRef(null); const [origen] = useState(() => (modo === 'zoom' && performance.now() - tocado.t < 700 ? tocado.el : null)); const como = modo === 'zoom' && !origen ? 'lado' : modo;
  useEncima(caja, { modo: como, origen, fija }, abierta, alCerrar, alFin);
  return <div ref={caja} className="sc-encima" data-modo={como} tabIndex={-1}><div className={`sc-capa ${className}`}><Congela viva={abierta}>{children}</Congela></div></div>;
}
/** `modo`: «lado» (entra por la derecha), «zoom» (crece de lo que se tocó; si no hay de dónde, entra de lado) o «sube» (llega de abajo). `fija` = no se cierra deslizando. */
export function Encima({ abierta, modo = 'lado', ...p }) {
  const raiz = use(Raiz); const [q, setQ] = useState({ si: abierta, n: 0 }); if (abierta && !q.si) setQ({ si: true, n: q.n });
  return q.si && raiz ? createPortal(<Abierta key={q.n} abierta={abierta} modo={modo} {...p} alFin={() => setQ((x) => ({ si: false, n: x.n + 1 }))} />, raiz) : null;
}
/** Una pantalla que va abriendo otras (la tienda): `niveles` es lo que hay abierto, de abajo hacia arriba, sin contar la primera. Si se cierran varias de una vez, solo se mueve la de arriba. */
export function Niveles({ niveles, alAtras, n = 5 }) {
  const cuantas = niveles.length; const [q, setQ] = useState({ hay: cuantas, sale: -1 }); if (q.hay !== cuantas) setQ({ hay: cuantas, sale: cuantas < q.hay ? q.hay - 1 : -1 });
  return Array.from({ length: n }, (_, j) => (j < cuantas || j === q.sale ? <Encima key={j} abierta={j < cuantas} modo={niveles[j]?.modo} className={niveles[j]?.className} alCerrar={alAtras}>{niveles[j]?.nodo}</Encima> : null));
}
