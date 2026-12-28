import { useEffect, useImperativeHandle, useRef } from 'react';
import { arrastre, liga, resorte } from '../movil/gestos';
import { pesos } from './datos';

/** Lo que se inclina con el dedo y regresa como resorte; `salta()` lo hace brincar. */
export function Inclina({ ref, children, className = '', alMover }) {
  const caja = useRef(null); const e = useRef({ x: 0, para: null });
  const pon = (x) => { e.current.x = x; const n = caja.current; if (!n) return; n.style.transform = `translate3d(${(x * 0.55).toFixed(2)}px, 0, 0) rotate(${(x * 0.13).toFixed(2)}deg)`; alMover?.(x); };
  const suelta = (v = 0) => { e.current.para?.(); e.current.para = resorte({ de: e.current.x, a: 0, v, respuesta: 0.5, amort: 0.34, mueve: pon }); };
  useImperativeHandle(ref, () => ({ img: () => caja.current?.querySelector('img'), salta: () => suelta((Math.random() > 0.5 ? 1 : -1) * 520), nodo: () => caja.current }));
  useEffect(() => {
    const m = e.current; let ini = 0;
    const quita = arrastre(caja.current, { eje: 'x', inicia: () => { m.para?.(); ini = m.x; }, mueve: (d) => { const x = ini + d; pon(Math.sign(x) * liga(Math.abs(x), 200)); }, suelta: (d, v) => suelta(v * 0.5) });
    return () => { quita(); m.para?.(); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={caja} className={`cf-inclina ${className}`}>{children}</div>;
}

/** Un número que rueda al cambiar. */
export const Cuenta = ({ n, pesos: dinero }) => <span className="cf-cuenta"><i key={n}>{dinero ? pesos(n) : n}</i></span>;
