import { useCallback, useEffect, useRef, useState } from 'react';
import { campana, despierta, duerme } from './sonido';

/**
 * Pasar de una pieza a otra con rueda, dedo (vertical) o flechas; el arrastre
 * de lado se le entrega a la pieza: arrastra('baja'|'mueve'|'suelta', datos).
 * Si `baja` regresa true, la pieza se queda con el dedo en cualquier dirección.
 */
export function usePasos(raiz, total, arrastra) {
  const [n, setN] = useState(0); const s = useRef({ n: 0 }); const jala = useRef(arrastra);
  useEffect(() => { jala.current = arrastra; });
  const irA = useCallback((k) => { const q = Math.max(0, Math.min(total - 1, k)); if (q === s.current.n) return; s.current.n = q; setN(q); campana(q); }, [total]);
  useEffect(() => {
    const el = raiz.current; let d = null; let rueda0 = 0; let suma = 0;
    const punto = (e) => { const c = el.getBoundingClientRect(); return { x: e.clientX - c.left, y: e.clientY - c.top, W: c.width, H: c.height }; };
    const baja = (e) => { if (e.target.closest?.('button, a, .as-desliza') || (e.pointerType === 'mouse' && e.button)) return; despierta(); const p = punto(e); d = { x: p.x, y: p.y, id: e.pointerId, eje: '', dedo: e.pointerType !== 'mouse' }; if (jala.current?.('baja', p) || !d.dedo) d.eje = 'x'; };
    const mueve = (e) => {
      const p = punto(e); jala.current?.('pasa', p); if (!d || e.pointerId !== d.id) return; const dx = p.x - d.x; const dy = p.y - d.y;
      if (!d.eje && Math.hypot(dx, dy) > 9) d.eje = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (d.eje === 'x') jala.current?.('mueve', { ...p, dx, dy }); else if (d.eje === 'y' && Math.abs(dy) > 56) { irA(s.current.n - Math.sign(dy)); d.eje = 'ya'; }
    };
    const suelta = (e) => { if (!d || (e.pointerId !== undefined && e.pointerId !== d.id)) return; const p = e.clientX === undefined ? { x: d.x, y: d.y, W: 1, H: 1 } : punto(e); jala.current?.('suelta', { ...p, dx: p.x - d.x, dy: p.y - d.y, eje: d.eje }); d = null; };
    const rueda = (e) => { if (e.target.closest?.('.as-desliza')) return; e.preventDefault(); const t = performance.now(); if (t - rueda0 < 850) return; if (t - rueda0 > 1400 && Math.abs(e.deltaY) < 3) return; suma = Math.sign(suma) === Math.sign(e.deltaY) ? suma + e.deltaY : e.deltaY; if (Math.abs(suma) < 40) return; suma = 0; rueda0 = t; irA(s.current.n + Math.sign(e.deltaY)); };
    const tecla = (e) => { if (['ArrowDown', 'PageDown'].includes(e.key)) irA(s.current.n + 1); else if (['ArrowUp', 'PageUp'].includes(e.key)) irA(s.current.n - 1); else return; e.preventDefault(); };
    el.addEventListener('pointerdown', baja); window.addEventListener('pointermove', mueve); window.addEventListener('pointerup', suelta); window.addEventListener('pointercancel', suelta); window.addEventListener('blur', suelta); el.addEventListener('wheel', rueda, { passive: false }); window.addEventListener('keydown', tecla);
    return () => { duerme(); el.removeEventListener('pointerdown', baja); window.removeEventListener('pointermove', mueve); window.removeEventListener('pointerup', suelta); window.removeEventListener('pointercancel', suelta); window.removeEventListener('blur', suelta); el.removeEventListener('wheel', rueda); window.removeEventListener('keydown', tecla); };
  }, [raiz, irA]);
  return [n, irA];
}
