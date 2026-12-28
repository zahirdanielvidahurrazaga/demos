import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { crearPelicula } from './pelicula';
import { Carga } from './comun';
import { apartaTexto, lugaresTexto, useClases, useSinMovimiento } from './usos';
import { campana, despierta } from './sonido';

// ─────────────────────────────────────────────────────────────────────────────
// C · LA LUZ — arrastras el sol por el cielo y el estudio entero cambia de hora.
// Donde lo sueltas se acomoda en la clase más cercana: la hora de la luz ES la
// hora de tu clase.
// ─────────────────────────────────────────────────────────────────────────────
const DE = 6; const A = 20.5; // las horas de la película (scripts/alma/estudio.py, HORAS)
const u = (h) => (Math.max(DE, Math.min(A, h)) - DE) / (A - DE);
const arco = (k) => 1 - Math.sin(Math.PI * k) ** 0.8; // 0 arriba, 1 en el horizonte
const reloj = (h) => { const m = Math.round((h * 60) / 5) * 5; const H = Math.floor(m / 60); return [`${H % 12 || 12}:${String(m % 60).padStart(2, '0')}`, H < 12 ? 'am' : 'pm']; };
const MOMENTOS = [[7.2, 'Antes de que despierte la casa'], [10, 'Con el sol entrando de lado'], [14, 'A plena luz'], [17.3, 'Cuando la tarde baja'], [19, 'Con el último sol'], [24, 'De noche, con el estudio en calma']];

export default function Luz({ alApp }) {
  const raiz = useRef(null); const lienzo = useRef(null); const cielo = useRef(null); const sol = useRef(null); const hora = useRef(null); const suf = useRef(null); const frase = useRef(null);
  const quieto = useSinMovimiento(); const [carga, setCarga] = useState(0); const [dia, setDia] = useState(null); const [cerca, setCerca] = useState(null); const [tocado, setTocado] = useState(false);
  const semana = useClases(5); const m = useRef({ h: 6, v: 0, meta: null, dedo: null, clases: [], ultimo: null, listo: false });
  const dHoy = dia ?? Math.max(0, semana.findIndex((d) => d.clases.some((c) => c.estado !== 'paso'))); const clases = useMemo(() => (semana[dHoy]?.clases || []).filter((c) => c.estado !== 'paso'), [semana, dHoy]);
  const elegida = clases.find((c) => c.id === cerca);
  const acomoda = useCallback((h) => { const s = m.current; if (!s.clases.length) return h; return s.clases.reduce((a, c) => (Math.abs(c.min / 60 - h) < Math.abs(a - h) ? c.min / 60 : a), s.clases[0].min / 60); }, []);
  useEffect(() => { const s = m.current; s.clases = clases; if (!clases.length) return; s.ultimo = null; if (s.dedo === null) s.meta = acomoda(s.listo ? s.h : 9.3); s.listo = true; }, [clases, acomoda]);

  useEffect(() => {
    const s = m.current; const el = raiz.current; const peli = crearPelicula(lienzo.current, '/alma/pelicula/luz', { fundir: true, foco: [0.42, 0.5], alCargar: setCarga }); let cuadro = 0; let antes = performance.now(); let tRueda = 0;
    const porPx = () => (A - DE) / cielo.current.clientWidth;
    const baja = (e) => { if (e.target.closest?.('button') || (e.pointerType === 'mouse' && e.button)) return; despierta(); s.dedo = e.clientX; s.meta = null; s.v = 0; el.classList.add('jala'); };
    const mueve = (e) => { if (s.dedo === null) return; s.h = Math.max(DE, Math.min(A, s.h + (e.clientX - s.dedo) * porPx())); s.dedo = e.clientX; setTocado(true); };
    const suelta = () => { if (s.dedo === null) return; s.dedo = null; s.meta = acomoda(s.h); el.classList.remove('jala'); };
    const rueda = (e) => { e.preventDefault(); const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; s.h = Math.max(DE, Math.min(A, s.h + d * 0.0042)); s.meta = null; setTocado(true); clearTimeout(tRueda); tRueda = setTimeout(() => { if (s.dedo === null) s.meta = acomoda(s.h); }, 190); };
    const tecla = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || !s.clases.length) return; e.preventDefault(); const hs = s.clases.map((c) => c.min / 60); const i = hs.indexOf(acomoda(s.meta ?? s.h)); s.meta = hs[Math.max(0, Math.min(hs.length - 1, i + d))]; setTocado(true); };
    el.addEventListener('pointerdown', baja); window.addEventListener('pointermove', mueve); window.addEventListener('pointerup', suelta); window.addEventListener('pointercancel', suelta); el.addEventListener('wheel', rueda, { passive: false }); window.addEventListener('keydown', tecla);
    const corre = (t) => {
      const dt = Math.min(50, t - antes) / 1000; antes = t;
      if (s.meta !== null) { if (quieto) { s.h = s.meta; s.v = 0; } else { s.v += ((s.meta - s.h) * 26 - s.v * 9.4) * dt; s.h += s.v * dt; } }
      const k = u(s.h); peli.pinta(k); el.style.setProperty('--noche', Math.max(0, Math.min(1, (s.h - 18.2) / 1.8)).toFixed(3));
      if (sol.current) { sol.current.style.left = `${k * 100}%`; sol.current.style.top = `${arco(k) * 100}%`; }
      const [a, b] = reloj(s.h); if (hora.current.textContent !== a) hora.current.textContent = a; if (suf.current.textContent !== b) suf.current.textContent = b;
      const f = MOMENTOS.find(([x]) => s.h < x)[1]; if (frase.current.textContent !== f) frase.current.textContent = f;
      const c = s.clases.find((x) => Math.abs(x.min / 60 - s.h) < 0.24)?.id ?? null; if (c !== s.ultimo) { s.ultimo = c; setCerca(c); if (c) campana(s.clases.findIndex((x) => x.id === c)); }
      cuadro = requestAnimationFrame(corre);
    };
    cuadro = requestAnimationFrame(corre); if (import.meta.env.DEV) window.__luz = s;
    return () => { cancelAnimationFrame(cuadro); clearTimeout(tRueda); peli.cierra(); el.removeEventListener('pointerdown', baja); window.removeEventListener('pointermove', mueve); window.removeEventListener('pointerup', suelta); window.removeEventListener('pointercancel', suelta); el.removeEventListener('wheel', rueda); window.removeEventListener('keydown', tecla); };
  }, [acomoda, quieto]);

  const curva = Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${((i / 60) * 100).toFixed(2)} ${(arco(i / 60) * 100).toFixed(2)}`).join('');
  return (
    <section ref={raiz} className="as-c">
      <canvas ref={lienzo} className="as-lienzo" aria-label="El estudio con la luz de la hora que elijas" />
      <div className="as-cielo" ref={cielo}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={curva} vectorEffect="non-scaling-stroke" /></svg>
        {clases.map((c) => <button key={c.id} type="button" className="as-marca" aria-pressed={c.id === cerca} aria-label={`${c.hora} ${c.sufijo}, ${c.titulo}`} style={{ left: `${u(c.min / 60) * 100}%`, top: `${arco(u(c.min / 60)) * 100}%` }} onClick={() => { m.current.meta = c.min / 60; setTocado(true); }} />)}
        <div ref={sol} className="as-sol" aria-hidden="true">{!tocado && <span>Arrástrame</span>}</div>
      </div>
      <div className="as-hora"><h1><b ref={hora}>6:00</b><em ref={suf}>am</em></h1><p ref={frase}>{MOMENTOS[0][1]}</p></div>
      <div className="as-clase" data-on={Boolean(elegida)}>
        <div className="as-tira">{semana.map((d, i) => <button key={d.fecha} type="button" aria-pressed={i === dHoy} disabled={!d.clases.some((c) => c.estado !== 'paso')} onClick={() => setDia(i)}>{d.i === 0 ? 'Hoy' : `${d.dia} ${d.num}`}</button>)}</div>
        <p><b>{elegida ? elegida.titulo : 'Suelta el sol en una clase'}</b>{elegida && <span>con {elegida.coach}. {lugaresTexto(elegida)}.</span>}</p>
        <button type="button" className="as-boton" disabled={!elegida} onClick={() => alApp(elegida)}>{apartaTexto(elegida)}</button>
      </div>
      <Carga v={carga} />
    </section>
  );
}
