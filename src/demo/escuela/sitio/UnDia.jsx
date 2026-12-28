import { useEffect, useRef, useState } from 'react';
import { hora } from '../datos';
import { tope } from '../util';
import { DIA, avanceDe, crearDia, enCual, minutoDe } from './dia';

const PASO = 0.62;   // pantallas de scroll por momento
export default function UnDia() {
  const seccion = useRef(null); const lienzo = useRef(null); const reloj = useRef(null); const regla = useRef(null); const [cual, setCual] = useState(0); const [quieto, setQuieto] = useState(true);
  useEffect(() => {
    const m = crearDia(lienzo.current); m.medir(); let ult = ''; let raf = 0;
    const cuadro = () => {
      raf = 0; const el = seccion.current; if (!el) return; const r = el.getBoundingClientRect(); const d = enCual(-r.top / (r.height - window.innerHeight)); m.pinta(d);
      const min = Math.round(minutoDe(d)); const h = hora(min).padStart(5, ' ');
      if (h !== ult) { ult = h; [...reloj.current.children].forEach((s, j) => { const c = h[j].trim(); if (s.textContent !== c) s.textContent = c; }); regla.current.value = min; regla.current.style.setProperty('--v', (min - DIA[0].t) / (DIA[DIA.length - 1].t - DIA[0].t)); }
      setCual(d.i + (d.k > 0.5 ? 1 : 0)); setQuieto(d.k < 0.2 || d.k > 0.8);
    };
    const pide = () => { if (!raf) raf = requestAnimationFrame(cuadro); };
    const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) m.cargar(); }, { rootMargin: '120%' }); io.observe(seccion.current);
    const ve = new IntersectionObserver(([x]) => { if (x.isIntersecting) { window.addEventListener('scroll', pide, { passive: true }); pide(); } else window.removeEventListener('scroll', pide); }); ve.observe(seccion.current);
    const ro = new ResizeObserver(() => { m.medir(); pide(); }); ro.observe(lienzo.current); pide();
    return () => { io.disconnect(); ve.disconnect(); ro.disconnect(); window.removeEventListener('scroll', pide); cancelAnimationFrame(raf); };
  }, []);
  const ir = (min) => { const el = seccion.current; const r = el.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + r.top + tope(avanceDe(min)) * (r.height - window.innerHeight), behavior: 'instant' }); };
  const a = DIA[0].t; const b = DIA[DIA.length - 1].t;
  return (
    <section id="un-dia" ref={seccion} className="am-dia" data-piso="#2342D6 #fff" style={{ height: `${((DIA.length - 1) * PASO + 1) * 100}vh` }}>
      <div className="am-dia-escena">
        <canvas ref={lienzo} aria-hidden="true" />
        <div className="am-dia-dice">
          <h2>Un día aquí</h2>
          <p className="am-dia-hora" ref={reloj} aria-hidden="true">{['', '7', ':', '4', '0'].map((c, i) => <span key={i}>{c}</span>)}</p>
          <div className={`am-dia-texto ${quieto ? 'on' : ''}`} aria-live="polite"><h3>{DIA[cual].titulo}</h3><p>{DIA[cual].texto}</p></div>
          <div className="am-regla">
            <input ref={regla} type="range" min={a} max={b} step="1" defaultValue={a} onChange={(ev) => ir(Number(ev.target.value))} aria-label="Hora del día" aria-valuetext={hora(DIA[cual].t)} />
            <span aria-hidden="true">{DIA.map((d) => <button key={d.t} type="button" tabIndex={-1} style={{ left: `${((d.t - a) / (b - a)) * 100}%` }} onClick={() => ir(d.t)}>{hora(d.t)}</button>)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
