import { useEffect, useRef } from 'react';
import { QUIETO, tope } from '../util';

// Color de fondo que, al cambiar, se pone ladrillo por ladrillo desde un lado. Va dentro de algo con position: relative.
const suave = (t) => t * t * (3 - 2 * t);
export default function Fondo({ color, ms = 760 }) {
  const caja = useRef(null); const lienzo = useRef(null); const primero = useRef(true);
  useEffect(() => {
    const c = caja.current; const l = lienzo.current; const deja = () => { c.style.background = color; l.width = 1; };
    if (primero.current || QUIETO) { primero.current = false; deja(); return undefined; }
    const r = c.getBoundingClientRect(); const x = l.getContext('2d'); l.width = r.width; l.height = r.height; const h = r.width < 820 ? 56 : 78; const w = h * 2.3; const ini = performance.now(); let raf = 0;
    const cuadro = (t) => {
      const e = tope((t - ini) / ms); x.clearRect(0, 0, l.width, l.height); x.fillStyle = color;
      for (let f = 0; f * h < r.height; f += 1) for (let n = -1; n * w < r.width + w; n += 1) { const px = n * w + (f % 2 ? w / 2 : 0); const d = (1 - px / r.width) * 0.6 + (((n * 37 + f * 71) % 17) / 17) * 0.25; const s = suave(tope((e * 1.2 - d) / 0.3)); if (s > 0) x.fillRect(px + (w * (1 - s)) / 2, f * h + (h * (1 - s)) / 2, w * s + 0.6, h * s + 0.6); }
      if (e < 1) raf = requestAnimationFrame(cuadro); else deja();
    };
    raf = requestAnimationFrame(cuadro); return () => { cancelAnimationFrame(raf); deja(); };
  }, [color, ms]);
  return <div className="cc-fondo" ref={caja} aria-hidden="true"><canvas ref={lienzo} /></div>;
}
