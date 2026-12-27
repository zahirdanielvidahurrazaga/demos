import { useCallback, useEffect, useRef, useState } from 'react';
import { crearListones } from './listones';
import { apartaTexto, lugaresTexto, useClases, useSinMovimiento } from './usos';
import { campana, despierta, duerme, sopla } from './sonido';

// ─────────────────────────────────────────────────────────────────────────────
// B · RESPIRA — la página no se baja: se respira. Mantener presionado inhala,
// soltar exhala, y con cada respiración completa los cinco listones del logo
// toman otra forma, hasta quedar tendidos como los cinco días de la semana.
// ─────────────────────────────────────────────────────────────────────────────
const TEXTOS = [
  ['Respira.', 'Mantén presionado para inhalar. Suelta para exhalar.'],
  ['Haz espacio entre cada vértebra.', 'Así empieza la clase: crecer antes de moverse.'],
  ['Estira, y regresa con control.', 'El resorte no perdona las prisas. Aquí nadie te apura.'],
  ['Escoge tu día.', ''],
];
const INHALA = 3400; const EXHALA = 3000; const COMPLETA = 0.62;

export default function Respira({ alApp }) {
  const raiz = useRef(null); const lienzo = useRef(null); const aro = useRef(null); const dias = useRef([]);
  const quieto = useSinMovimiento(); const [n, setN] = useState(0); const [fase, setFase] = useState('reposo'); const [pedido, setDia] = useState(null); const [clase, setClase] = useState(null); const [fallo, setFallo] = useState(false);
  const m = useRef({ aire: 0, presion: false, forma: 0, meta: 0, pico: 0, dia: 0, mx: 0, my: 0 });
  const semana = useClases(5); const dia = pedido ?? Math.max(0, semana.findIndex((d) => d.clases.some((c) => c.estado !== 'paso')));
  useEffect(() => { m.current.dia = dia; }, [dia]);
  const visibles = (semana[dia]?.clases || []).filter((c) => c.estado !== 'paso'); const elegida = visibles.find((c) => c.id === clase);
  const irA = useCallback((k) => { const s = m.current; s.meta = Math.max(0, Math.min(3, k)); setN(s.meta); campana(s.meta); }, []);

  useEffect(() => {
    const s = m.current; const el = raiz.current; let x; let cuadro = 0; let antes = performance.now();
    try { x = crearListones(lienzo.current); } catch { queueMicrotask(() => setFallo(true)); return undefined; }
    const baja = (e) => { if (e.target.closest?.('button, a') || (e.pointerType === 'mouse' && e.button)) return; despierta(); s.presion = true; s.pico = s.aire; setFase('inhala'); };
    const suelta = () => { if (!s.presion) return; s.presion = false; setFase('exhala'); if (s.pico >= COMPLETA && s.meta < 3) { navigator.vibrate?.(10); irA(s.meta + 1); } };
    const mueve = (e) => { const c = el.getBoundingClientRect(); s.mx = ((e.clientX - c.left) / c.width) * 2 - 1; s.my = ((e.clientY - c.top) / c.height) * 2 - 1; };
    const tecla = (e) => { if (e.key !== ' ' || e.target.closest?.('button')) return; e.preventDefault(); if (e.type === 'keydown') { if (!e.repeat) baja(e); } else suelta(); };
    let rueda0 = 0; const rueda = (e) => { if (e.target.closest?.('.as-desliza')) return; e.preventDefault(); const t = performance.now(); if (t - rueda0 < 1400 || Math.abs(e.deltaY) < 12) return; rueda0 = t; irA(s.meta + Math.sign(e.deltaY)); };
    const menu = (e) => e.preventDefault();
    el.addEventListener('pointerdown', baja); window.addEventListener('pointerup', suelta); window.addEventListener('pointercancel', suelta); window.addEventListener('blur', suelta); el.addEventListener('pointermove', mueve); window.addEventListener('keydown', tecla); window.addEventListener('keyup', tecla); el.addEventListener('wheel', rueda, { passive: false }); el.addEventListener('contextmenu', menu);
    let previo = 0;
    const corre = (t) => {
      const dt = Math.min(50, t - antes); antes = t;
      if (s.presion) { s.aire = Math.min(1, s.aire + dt / INHALA); s.pico = Math.max(s.pico, s.aire); } else if (s.aire > 0) { s.aire = Math.max(0, s.aire - dt / EXHALA); if (!s.aire) setFase('reposo'); }
      s.forma += (s.meta - s.forma) * (1 - Math.exp(-dt / (quieto ? 1 : 720))); if (Math.abs(s.meta - s.forma) < 0.001) s.forma = s.meta;
      const a = s.aire * s.aire * (3 - 2 * s.aire); const vivo = quieto ? 0 : 0.06 + 0.06 * Math.sin(t / 1300); // en reposo también respira, bajito
      x.pinta(t / 1000, { aire: Math.max(a, vivo), forma: s.forma, elegido: s.meta === 3 ? s.dia : -1, mx: quieto ? 0 : s.mx, my: quieto ? 0 : s.my });
      el.style.setProperty('--aire', a.toFixed(3)); aro.current?.style.setProperty('--v', s.aire.toFixed(3)); sopla(Math.min(1, Math.abs(a - previo) * 55), s.presion); previo = a;
      dias.current.forEach((b, i) => { if (b) b.style.top = `${x.renglon(i)}px`; });
      cuadro = requestAnimationFrame(corre);
    };
    cuadro = requestAnimationFrame(corre); if (import.meta.env.DEV) window.__respira = { s, irA };
    return () => { cancelAnimationFrame(cuadro); x.cierra(); duerme(); el.removeEventListener('pointerdown', baja); window.removeEventListener('pointerup', suelta); window.removeEventListener('pointercancel', suelta); window.removeEventListener('blur', suelta); el.removeEventListener('pointermove', mueve); window.removeEventListener('keydown', tecla); window.removeEventListener('keyup', tecla); el.removeEventListener('wheel', rueda); el.removeEventListener('contextmenu', menu); };
  }, [irA, quieto]);

  return (
    <section ref={raiz} className="as-b" data-parada={n} data-fase={fase}>
      <canvas ref={lienzo} className="as-lienzo" aria-label="Cinco listones de satín que se abren cuando inhalas" />
      {fallo && <p className="as-fallo">Este navegador no puede mostrar la pieza en 3D. Abajo puedes escoger tu clase.</p>}
      {TEXTOS.map(([t, p], i) => <div key={t} className="as-frase" data-on={n === i} inert={n !== i}>{i ? <h2>{t}</h2> : <h1>{t}</h1>}{p && <p>{p}</p>}</div>)}
      <div className="as-dias" data-on={n === 3} inert={n !== 3}>
        {semana.map((d, i) => <button key={d.fecha} type="button" ref={(e) => { dias.current[i] = e; }} aria-pressed={i === dia} onClick={() => { setDia(i); setClase(null); campana(i); }}><b>{d.i === 0 ? 'Hoy' : d.dia}</b><span>{d.num} {d.mes}</span></button>)}
      </div>
      <div className="as-tarde as-desliza" data-on={n === 3} inert={n !== 3}>
        {visibles.length ? visibles.map((c) => <button key={c.id} type="button" aria-pressed={c.id === clase} onClick={() => setClase(c.id)}>{c.hora}<em>{c.sufijo}</em></button>) : <p>Ese día ya no quedan clases.</p>}
        {elegida && <div className="as-ficha"><p><b>{elegida.titulo}</b> con {elegida.coach}. {lugaresTexto(elegida)}.</p><button type="button" className="as-boton" onClick={() => alApp(elegida)}>{apartaTexto(elegida)}</button></div>}
      </div>
      {n < 3 && <div ref={aro} className="as-aro" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" /><circle cx="50" cy="50" r="46" pathLength="1" /></svg><span>{{ reposo: 'Mantén', inhala: 'Inhala', exhala: 'Exhala' }[fase]}</span></div>}
      <nav className="as-pasos" aria-label="Respiraciones">{['Inicio', 'Columna', 'Resorte', 'Tu día'].map((t, i) => <button key={t} type="button" aria-current={i === n} onClick={() => irA(i)}>{t}</button>)}</nav>
    </section>
  );
}
