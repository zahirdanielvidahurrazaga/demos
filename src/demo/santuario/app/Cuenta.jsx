import { useEffect, useRef } from 'react';
import { quieto, resorte } from '../../alma/movil/gestos';

/** Un número que sube hasta su valor al aparecer y se mueve cuando cambia. */
export default function Cuenta({ v }) {
  const el = useRef(null); const va = useRef(null); const dec = (String(v).split('.')[1] || '').length;
  useEffect(() => {
    const e = el.current; const pon = (x) => { va.current = x; e.textContent = x.toLocaleString('es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }; const de = va.current ?? v * (v > 40 ? 0.86 : 0); if (quieto() || de === v) { pon(v); return undefined; }
    let para = null; const corre = () => { para = resorte({ de, a: v, respuesta: 0.9, amort: 1, mueve: pon }); }; if (va.current !== null) { corre(); return () => para?.(); }
    pon(de); const o = new IntersectionObserver(([q]) => { if (q.isIntersecting) { o.disconnect(); corre(); } }, { threshold: 0.3 }); o.observe(e); return () => { o.disconnect(); para?.(); };
  }, [v, dec]);
  return <span ref={el} className="sn-cuenta">{v.toLocaleString('es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec })}</span>;
}
