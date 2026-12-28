import { useEffect, useLayoutEffect, useRef } from 'react';
import { QUIETO } from '../util';
import { derecha, hojota, recorte, trazoFranja, trazoHoja } from './hoja';

// Una pantalla que nace como hoja en `desde`, llena su franja y al cerrar vuelve a ser hoja en `hacia`.
// `desde` y `hacia` son funciones que dan { x, y, largo, giro } en la pantalla; si `hacia` da null, se va volando.
export default function Capa({ i = 0, n = 1, desde, hacia, cierra = false, alFin, className = '', style, children, ...resto }) {
  const el = useRef(null); const f = useRef({ desde, hacia, alFin });
  useEffect(() => { f.current = { desde, hacia, alFin }; });

  const local = (p, r) => ({ ...p, x: p.x - r.left, y: p.y - r.top });
  useLayoutEffect(() => {
    const r = el.current.getBoundingClientRect(); const d = local(desde?.() || { x: r.left + r.width / 2, y: r.bottom, largo: 40, giro: -60 }, r);
    const a = el.current.animate([{ ...recorte(trazoHoja(derecha(d))), easing: 'cubic-bezier(.5,0,.7,.6)' }, { ...recorte(trazoHoja(hojota(r, i, n, d, 0.5))), offset: 0.46, easing: 'cubic-bezier(.25,.5,.2,1)' }, recorte(trazoFranja(r.width, r.height, i, n))], { duration: QUIETO ? 1 : 720, delay: QUIETO ? 0 : i * 90, fill: 'both' });
    return () => a.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- se abre una sola vez, desde donde estaba al leerse
  }, []);

  useEffect(() => {
    if (!cierra) return undefined;
    const r = el.current.getBoundingClientRect(); const h = f.current.hacia?.(); const lleno = recorte(trazoFranja(r.width, r.height, i, n));
    const cx = (r.width / n) * (i + 0.5);
    const f0 = h && local(h, r);
    const pasos = h
      ? [{ ...lleno, easing: 'cubic-bezier(.6,0,.75,.6)' }, { ...recorte(trazoHoja(hojota(r, i, n, f0, 0.42))), offset: 0.44, easing: 'cubic-bezier(.25,.45,.2,1)' }, recorte(trazoHoja(derecha(f0)))]
      : [lleno, { ...recorte(trazoHoja({ x: cx, y: r.height * 0.5, largo: Math.min(r.width / n, r.height) * 0.46, giro: 118 })), offset: 0.5, easing: 'cubic-bezier(.5,0,.9,.5)' }, recorte(trazoHoja({ x: cx + r.width * 0.16, y: -170, largo: 90, giro: 158 }))];
    const a = el.current.animate(pasos, { duration: QUIETO ? 1 : h ? 860 : 1200, delay: QUIETO ? 0 : 130 + i * 90, fill: 'both' });
    a.onfinish = () => { if (i === n - 1) f.current.alFin?.(); };
    return () => { a.onfinish = null; };
  }, [cierra, i, n]);

  return <div ref={el} className={`am-pt-capa ${cierra ? 'cierra' : ''} ${className}`} style={{ '--i': i, ...style }} {...resto}>{children}</div>;
}
