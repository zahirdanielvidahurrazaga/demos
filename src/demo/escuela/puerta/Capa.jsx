import { useEffect, useLayoutEffect, useRef } from 'react';
import { QUIETO } from '../util';

// Una pantalla que nace de `desde` (la credencial o un ladrillo), llena su franja y al cerrar se vuelve el ladrillo `hacia`.
// `desde` y `hacia` son funciones que dan { x, y, w, h } en la pantalla.
const corta = (r, l, q) => `inset(${l.y.toFixed(1)}px ${(r.width - l.x - l.w).toFixed(1)}px ${(r.height - l.y - l.h).toFixed(1)}px ${l.x.toFixed(1)}px round ${q}px)`;
const franja = (r, i, n) => ({ x: (r.width / n) * i - (i ? 0.5 : 0), y: 0, w: r.width / n + (i < n - 1 ? 1 : 0), h: r.height });
export default function Capa({ i = 0, n = 1, desde, hacia, cierra = false, alFin, className = '', style, children, ...resto }) {
  const el = useRef(null); const f = useRef({ hacia, alFin });
  useEffect(() => { f.current = { hacia, alFin }; });
  const local = (p, r) => ({ ...p, x: p.x - r.left, y: p.y - r.top });
  useLayoutEffect(() => {
    const r = el.current.getBoundingClientRect(); const d = local(desde?.() || { x: r.left + r.width / 2 - 60, y: r.bottom, w: 120, h: 40 }, r);
    const a = el.current.animate([{ clipPath: corta(r, d, 8) }, { clipPath: corta(r, franja(r, i, n), 0) }], { duration: QUIETO ? 1 : 560, delay: QUIETO ? 0 : i * 80, easing: 'cubic-bezier(.3, .9, .25, 1)', fill: 'both' });
    return () => a.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- se abre una sola vez, desde donde estaba al leerse
  }, []);
  useEffect(() => {
    if (!cierra) return undefined;
    const r = el.current.getBoundingClientRect(); const h = f.current.hacia?.() || { x: r.left + r.width / 2 - 40, y: r.bottom + 10, w: 80, h: 30 };
    const a = el.current.animate([{ clipPath: corta(r, franja(r, i, n), 0) }, { clipPath: corta(r, local(h, r), 3) }], { duration: QUIETO ? 1 : 620, delay: QUIETO ? 0 : 110 + i * 80, easing: 'cubic-bezier(.5, 0, .15, 1)', fill: 'both' });
    a.onfinish = () => { if (i === n - 1) f.current.alFin?.(); };
    return () => { a.onfinish = null; };
  }, [cierra, i, n]);
  return <div ref={el} className={`cc-pt-capa ${cierra ? 'cierra' : ''} ${className}`} style={{ '--i': i, ...style }} {...resto}>{children}</div>;
}
