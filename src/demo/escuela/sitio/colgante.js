import { useEffect, useRef } from 'react';
import { QUIETO, tope } from '../util';

// Una credencial colgada de su cordón: péndulo de verdad. Se mece al bajar la página, se jala con el dedo o el
// cursor, y `empuja(x)` le da un golpecito. El giro sale en `--giro` sobre el elemento.
export function useColgante() {
  const ref = useRef(null); const s = useRef({ a: 0, v: 0, toma: null });
  useEffect(() => {
    const el = ref.current; if (!el || QUIETO) return undefined;
    const k = s.current; let raf = 0; let antes = 0; let y = window.scrollY; let ve = false;
    const paso = (t) => {
      const dt = Math.min(0.032, (t - antes) / 1000); antes = t; k.v += tope((window.scrollY - y) * 0.0016, -0.09, 0.09); y = window.scrollY;
      if (k.toma !== null) { k.v += (k.toma - k.a) * 90 * dt; k.v *= Math.exp(-9 * dt); } else { k.v += -11 * Math.sin(k.a) * dt; k.v *= Math.exp(-0.62 * dt); }
      k.a = tope(k.a + k.v * dt, -0.7, 0.7); el.style.setProperty('--giro', `${k.a.toFixed(4)}rad`);
      raf = ve ? requestAnimationFrame(paso) : 0;
    };
    const io = new IntersectionObserver(([x]) => { ve = x.isIntersecting; if (ve && !raf) { antes = performance.now(); y = window.scrollY; raf = requestAnimationFrame(paso); } }); io.observe(el);
    const angulo = (ev) => { const r = el.parentElement.getBoundingClientRect(); return Math.atan2(-(ev.clientX - (r.left + r.width / 2)), Math.max(120, ev.clientY - r.top)); };
    let d = 0;
    const baja = (ev) => { if (ev.pointerType === 'mouse' && ev.button) return; d = angulo(ev) - k.a; k.toma = k.a; el.setPointerCapture(ev.pointerId); };
    const mueve = (ev) => { if (k.toma !== null) k.toma = tope(angulo(ev) - d, -0.6, 0.6); };
    const suelta = () => { k.toma = null; };
    el.addEventListener('pointerdown', baja); el.addEventListener('pointermove', mueve); el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', suelta);
    return () => { ve = false; cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener('pointerdown', baja); el.removeEventListener('pointermove', mueve); el.removeEventListener('pointerup', suelta); el.removeEventListener('pointercancel', suelta); };
  }, []);
  const empuja = (x) => { s.current.v += x; };
  return [ref, empuja];
}
