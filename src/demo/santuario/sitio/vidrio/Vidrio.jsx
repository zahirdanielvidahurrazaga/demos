import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { DOBLA, mapa } from './lente';
import { espejo } from './espejo';
import './vidrio.css';

// EL VIDRIO. Va como fondo de cualquier pieza flotante: dobla la luz en la orilla, separa un poco los colores y trae un brillo que sigue al cursor. En Chrome lo hace un filtro sobre lo de atrás;
// en Safari y Firefox, espejo.js. El desenfoque va aparte para que, si un navegador no aplica el filtro, quede vidrio esmerilado y las letras se lean. `vivo={false}` deja solo desenfoque y brillo, para piezas chicas.
export default function Vidrio({ radio = 30, bisel = 20, grueso = 30, borroso = 5, vivo = true }) {
  const caja = useRef(null); const lienzo = useRef(null); const id = `vd${useId().replace(/[^a-z0-9]/gi, '')}`; const [q, setQ] = useState(null);
  useLayoutEffect(() => {
    if (!vivo || !DOBLA) return undefined; let w = 0; let h = 0; let pide = 0;
    const pon = () => { const r = caja.current; if (!r || (r.offsetWidth === w && r.offsetHeight === h)) return; w = r.offsetWidth; h = r.offsetHeight; if (w && h) setQ({ w, h, ...mapa({ w, h, radio, bisel, grueso }) }); };
    pon(); const o = new ResizeObserver(() => { cancelAnimationFrame(pide); pide = requestAnimationFrame(pon); }); o.observe(caja.current); return () => { o.disconnect(); cancelAnimationFrame(pide); };
  }, [radio, bisel, grueso, vivo]);
  useEffect(() => { if (!vivo || DOBLA) return undefined; const m = espejo(lienzo.current, { radio, bisel, grueso }); return m.fin; }, [radio, bisel, grueso, vivo]);
  // el brillo de la orilla gira con el cursor
  useEffect(() => { if (!window.matchMedia('(hover: hover)').matches) return undefined; const f = (e) => { const r = caja.current?.getBoundingClientRect(); if (r) caja.current.style.setProperty('--giro', `${Math.round((Math.atan2(e.clientY - r.top - r.height / 2, (e.clientX - r.left - r.width / 2) * 0.35) * 180) / Math.PI + 90)}deg`); }; window.addEventListener('pointermove', f, { passive: true }); return () => window.removeEventListener('pointermove', f); }, []);
  const u = vivo ? q : null; const capa = (n, f, m) => <><feDisplacementMap in="SourceGraphic" in2="m" scale={(q.escala * f).toFixed(2)} xChannelSelector="R" yChannelSelector="G" result={`d${n}`} /><feColorMatrix in={`d${n}`} type="matrix" values={m} result={n} /></>;
  return (
    <div ref={caja} className="vd" aria-hidden="true" style={{ borderRadius: radio }}>
      {u && <svg width="0" height="0"><filter id={id} x="0" y="0" width={q.w} height={q.h} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feImage href={q.url} x="0" y="0" width={q.w} height={q.h} preserveAspectRatio="none" result="m" />
        {capa('r', 1, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0')}{capa('g', 0.93, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0')}{capa('b', 0.86, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0')}<feBlend in="r" in2="g" mode="screen" result="rg" /><feBlend in="rg" in2="b" mode="screen" /></filter></svg>}
      <div className="vd-atras" style={{ backdropFilter: `blur(${borroso}px) saturate(165%)${u ? ` url(#${id})` : ''}`, WebkitBackdropFilter: `blur(${DOBLA ? borroso : borroso * 1.8}px) saturate(165%)${u ? ` url(#${id})` : ''}` }} />
      {vivo && !DOBLA && <canvas ref={lienzo} className="vd-espejo" />}
      <i className="vd-tinta" /><i className="vd-orilla" />
    </div>
  );
}
