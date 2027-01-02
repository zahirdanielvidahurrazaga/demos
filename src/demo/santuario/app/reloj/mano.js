import { useEffect, useRef } from 'react';
import { quieto } from '../../../alma/movil/gestos';

export const reloj12 = (min) => `${Math.floor(min / 60) % 12 || 12}:${String(min % 60).padStart(2, '0')}`;
/** El reflejo del vidrio se mueve con el cursor, como si tuvieras el reloj en la mano. Se pone en lo que lo rodea. */
export function useInclina() {
  const el = useRef(null);
  useEffect(() => {
    const e = el.current; if (!e || quieto() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined; let id = 0; let va = [0, 0]; let es = [0, 0];
    const paso = () => { es = es.map((v, i) => v + (va[i] - v) * 0.09); e.style.setProperty('--gx', es[0].toFixed(4)); e.style.setProperty('--gy', es[1].toFixed(4)); id = Math.abs(es[0] - va[0]) + Math.abs(es[1] - va[1]) > 0.002 ? requestAnimationFrame(paso) : 0; }; const anda = () => { if (!id) id = requestAnimationFrame(paso); };
    const mueve = (q) => { const r = e.getBoundingClientRect(); va = [(q.clientX - r.left) / r.width - 0.5, (q.clientY - r.top) / r.height - 0.5].map((v) => Math.max(-0.7, Math.min(0.7, v))); anda(); }; const sale = () => { va = [0, 0]; anda(); };
    e.addEventListener('pointermove', mueve); e.addEventListener('pointerleave', sale); return () => { cancelAnimationFrame(id); e.removeEventListener('pointermove', mueve); e.removeEventListener('pointerleave', sale); };
  }, []);
  return el;
}
