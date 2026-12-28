import { useEffect, useImperativeHandle, useRef, useState } from 'react';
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

/** Ondas de los tres ritmos que salen volando: el pedido listo, las velas apagadas. */
export function Fiesta() {
  const [ps] = useState(() => Array.from({ length: 18 }, (_, i) => { const a = (Math.PI * 2 * i) / 18 + Math.random() * 0.3; const d = 120 + Math.random() * 90; return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.9, g: Math.random() * 300 - 150, c: ['#ffd23f', '#ffa4b9', '#fffaf3', '#394ee1'][i % 4] }; }));
  return <span className="cf-fiesta" aria-hidden="true">{ps.map((p, i) => <svg key={i} viewBox="0 0 34 14" style={{ '--x': `${p.x}px`, '--y': `${p.y}px`, '--g': `${p.g}deg`, color: p.c }}><path d="M2 7c5-8 10-8 15 0s10 8 15 0" /></svg>)}</span>;
}
