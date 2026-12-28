import { useEffect, useRef, useState } from 'react';
import { GRADOS, hora } from '../datos';
import { Amigo } from '../marca';
import { QUIETO, tope } from '../util';
import { DIA } from './dia';

// ─────────────────────────────────────────────────────────────────────────────
// UN DÍA EN CRI CRI — el día es un pentagrama y cada momento es una nota. Al bajar,
// el pentagrama corre de lado, el grillo lo camina y el reloj avanza. El fondo pasa
// de un color suave a otro, uno a la vez.
// ─────────────────────────────────────────────────────────────────────────────
const FONDO = ['k2', 'p2', 'p1', 'p3', 'k3', 'k1'].map((id) => GRADOS.find((g) => g.id === id).suave);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const mix = (a, b, t) => a + (b - a) * t;
const N = DIA.length; const suave = (t) => t * t * (3 - 2 * t);

export default function UnDia() {
  const seccion = useRef(null); const escena = useRef(null); const pista = useRef(null); const grillo = useRef(null); const reloj = useRef(null); const [cual, setCual] = useState(0); const [d, setD] = useState({ paso: 900, W: 1280, H: 700 });
  useEffect(() => { const mide = () => { const r = escena.current.getBoundingClientRect(); setD({ W: r.width, H: r.height, paso: r.width < 820 ? r.width * 0.94 : Math.max(r.width * 0.56, 640) }); }; const ro = new ResizeObserver(mide); ro.observe(escena.current); return () => ro.disconnect(); }, []);
  const movil = d.W < 820; const largo = d.paso * (N - 1); const g = d.H * (movil ? 0.026 : 0.04); const base = d.H * (movil ? 0.5 : 0.6); const onda = (x) => base + Math.sin(x / (d.paso * 0.52)) * d.H * (movil ? 0.018 : 0.035);
  useEffect(() => {
    let raf = 0; let ult = -1; let antes = window.scrollY;
    const pinta = () => {
      raf = 0; const el = seccion.current; if (!el) return; const r = el.getBoundingClientRect(); const p = tope(-r.top / Math.max(1, r.height - window.innerHeight)); const u = p * (N - 1); const x = p * largo;
      pista.current.style.transform = `translate3d(${-x}px, 0, 0)`; const i = Math.min(N - 2, Math.floor(u)); const k = suave(tope((u - i - 0.15) / 0.7));
      escena.current.style.background = `rgb(${rgb(FONDO[i]).map((v, j) => Math.round(mix(v, rgb(FONDO[i + 1])[j], k))).join(',')})`;
      const gx = x + d.W * (movil ? 0.17 : 0.1); const y = onda(gx) + g * 4; const y2 = onda(gx + 30) + g * 4; const anda = Math.abs(Math.sin(gx / 34)); const voltea = window.scrollY < antes - 1 ? -1 : 1; antes = window.scrollY;
      grillo.current.style.transform = `translate3d(0, ${(y - anda * (movil ? 7 : 12)).toFixed(1)}px, 0) rotate(${(Math.atan2(y2 - y, 30) + Math.sin(gx / 34) * 0.05).toFixed(3)}rad) scaleX(${voltea})`;
      const min = mix(DIA[i].t, DIA[i + 1].t, tope((u - i - 0.12) / 0.76)); const h = hora(Math.round(min / 5) * 5); if (reloj.current.textContent !== h) reloj.current.textContent = h;
      const c = Math.round(u); if (c !== ult) { ult = c; setCual(c); }
    };
    const pide = () => { if (!raf) raf = requestAnimationFrame(pinta); }; pinta(); window.addEventListener('scroll', pide, { passive: true }); return () => { window.removeEventListener('scroll', pide); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `onda` sale de las medidas
  }, [d]);
  const lineas = [0, 1, 2, 3, 4].map((n) => { let s = ''; for (let x = -d.W * 0.2; x <= largo + d.W * 1.2; x += 40) s += `${s ? 'L' : 'M'}${x.toFixed(0)} ${(onda(x) + n * g).toFixed(1)}`; return s; });
  const ir = (i) => { const r = seccion.current.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + r.top + (i / (N - 1)) * (r.height - window.innerHeight), behavior: QUIETO ? 'instant' : 'smooth' }); };
  return (
    <section id="un-dia" ref={seccion} className="cc-dia" data-piso={`${FONDO[cual]} #1B2559`} style={{ height: `calc(${(N - 1) * 62}vh + 100lvh)` }}>
      <div ref={escena} className="cc-dia-escena">
        <div ref={pista} className="cc-dia-pista" style={{ width: largo + d.W }}>
          <svg width={largo + d.W} height={d.H} aria-hidden="true">{lineas.map((l, i) => <path key={i} d={l} />)}</svg>
          {DIA.map((m, i) => { const x = i * d.paso + (movil ? d.W * 0.5 : d.W * 0.33); return (
            <article key={m.t} className={cual === i ? 'on' : ''} style={{ left: x, top: onda(x) + g * (movil ? 0.6 : 0.4 + (i % 2) * 0.9) }}>
              <i /><span className="cc-dia-foto"><img src={`/escuela/img/${m.foto}${movil ? '-c' : ''}.webp`} alt="" loading="lazy" style={{ objectPosition: `${m.f[0] * 100}% ${m.f[1] * 100}%`, transform: `scale(${m.f[2]})`, transformOrigin: `${m.f[0] * 100}% ${m.f[1] * 100}%` }} /></span>
              <div><h3>{m.titulo}</h3><p>{m.texto}</p></div>
            </article>
          ); })}
        </div>
        <header><h2>Un día en Cri Cri</h2><p ref={reloj} aria-hidden="true">8:00</p></header>
        <div ref={grillo} className="cc-dia-grillo" aria-hidden="true"><Amigo de="grillo" vivo /></div>
        <nav aria-label="Momentos del día">{DIA.map((m, i) => <button key={m.t} type="button" aria-current={cual === i} onClick={() => ir(i)}>{hora(m.t)}</button>)}</nav>
      </div>
    </section>
  );
}
