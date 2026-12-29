import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Cabeza, QUIETO, avance, fijo, ir, limpio, mezcla, suave, tramo, useCiclo } from './comun';
import { pideVisita } from '../sitio/Visita';
import { etapas, fotoCerca, montar } from './pelicula/pelicula';

// PORTADA · LA BARRA (idea de Zahir, aprobada el 29-dic-2026). Abre de cerca con una persona haciendo dominadas; al bajar, la cámara se aleja y se ve que la barra es la T
// de una palabra gigante: SANTUARIO. Si sigues bajando, las letras giran, se abre ELITE y la misma T se queda: él nunca se suelta.
//
// Son cuadros ya hechos que se pintan en un lienzo (`pelicula/`), no 3D en vivo: así se ve igual en cualquier equipo. Con «reducir movimiento», o si algo falla, son tres imágenes fijas.
// Para capturas: ?p=0.4 fija cuánto se ha bajado y ?t=1.5 fija el segundo de la dominada.
const numero = (c) => { const v = new URLSearchParams(window.location.search).get(c); return v === null || v === '' ? null : Number(v); };
const FOTOS = ['cerca', 'santuario', 'elite'];
const parado = () => window.innerWidth / window.innerHeight < 0.9;

export default function Barra() {
  const caja = useRef(null); const lienzo = useRef(null); const motor = useRef(null); const pieA = useRef(null); const pieB = useRef(null); const pieC = useRef(null); const fotos = useRef([]);
  const m = useRef({ p: 0, cursor: { x: 0, y: 0 } }); const [alto, setAlto] = useState(parado); const [van, setVan] = useState(0); const [pintado, setPintado] = useState(false); const [falla, setFalla] = useState(QUIETO); const [enElite, setEnElite] = useState(false);

  // la foto que se ve mientras carga cae justo donde va a caer el primer cuadro
  useLayoutEffect(() => {
    const pon = () => { const e = caja.current?.querySelector('.snb-escena'); const i = fotos.current[0]?.querySelector('img'); if (!e || !i) return; const q = fotoCerca(parado(), e.clientWidth, e.clientHeight, parseFloat(getComputedStyle(caja.current).getPropertyValue('--barra')) || 0); for (const k in q) i.style[k] = `${q[k]}px`; i.style.right = i.style.bottom = 'auto'; i.style.maxWidth = 'none'; };
    pon(); window.addEventListener('resize', pon); return () => window.removeEventListener('resize', pon);
  }, []);

  useEffect(() => {
    if (falla) return undefined;
    let vivo = true; const s = m.current; const c = lienzo.current; const medir = () => { const x = motor.current; if (!x) return; x.medir(c.clientWidth, c.clientHeight, Math.min(window.devicePixelRatio || 1, 2), parseFloat(getComputedStyle(caja.current).getPropertyValue('--barra')) || 0); caja.current?.style.setProperty('--hueco', `${Math.max(0, x.hueco()).toFixed(0)}px`); };
    const cambio = () => { setAlto(parado()); medir(); }; const mover = (e) => { if (e.pointerType === 'mouse') s.cursor = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 }; };
    montar(c, { alto, alAvanzar: (x) => vivo && setVan(x) }).then((x) => { if (!vivo) { x.soltar(); return; } motor.current = x; if (import.meta.env.DEV || limpio()) window.__barra = x; medir(); }).catch((e) => { console.error(e); if (vivo) setFalla(true); });
    const ojo = new ResizeObserver(medir); ojo.observe(c); window.addEventListener('resize', cambio); window.addEventListener('pointermove', mover, { passive: true });
    return () => { vivo = false; ojo.disconnect(); window.removeEventListener('resize', cambio); window.removeEventListener('pointermove', mover); motor.current?.soltar(); motor.current = null; setPintado(false); };
  }, [alto, falla]);

  useCiclo((dt) => {
    const s = m.current; const x = motor.current; if (!x && !falla) return; const r = caja.current.getBoundingClientRect(); if (r.bottom < 0) return;
    const f = fijo(); const meta = f ?? avance(caja.current); s.p = f === null && !falla ? s.p + (meta - s.p) * (1 - Math.exp(-dt * 7)) : meta; if (Math.abs(meta - s.p) < 2e-4) s.p = meta;
    if (x && x.pinta(s.p, dt, s.cursor, numero('t')) && !pintado) setPintado(true);
    const e = etapas(s.p); const real = x && f === null ? x.estado() : e; const v = Math.min(e.v, real.v); const q = real.e;
    if (falla) [1, tramo(v, 0.35, 0.6), tramo(q, 0.35, 0.6)].forEach((o, i) => { if (fotos.current[i]) fotos.current[i].style.opacity = o; });
    const A = 1 - tramo(s.p, 0.012, 0.05); const B = tramo(v, 0.9, 1) * (1 - tramo(q, 0, 0.14)); const C = tramo(q, 0.86, 1);
    for (const [n, o] of [[pieA.current, A], [pieB.current, B], [pieC.current, C]]) if (n) { n.style.opacity = o; n.style.transform = `translateY(${mezcla(14, 0, suave(o))}px)`; n.style.visibility = o > 0.01 ? 'visible' : 'hidden'; }
    const ya = q > 0.5; if (ya !== enElite) setEnElite(ya);
  });

  return (
    <section ref={caja} className={`snb ${enElite ? 'e' : 's'}`} aria-label="Santuario y Elite">
      <div className="snb-escena">
        <h1 className="sn-solo-lector">Santuario, calistenia en Puebla y Cancún</h1>
        {(falla ? FOTOS : FOTOS.slice(0, 1)).map((n, i) => <picture key={n} ref={(y) => { fotos.current[i] = y; }} className={`snb-foto ${pintado ? 'no' : ''}`}><source media="(max-aspect-ratio: 9/10)" srcSet={`/santuario/pelicula/v/${n}.webp`} /><img src={`/santuario/pelicula/h/${n}.webp`} alt="" fetchPriority={i ? 'auto' : 'high'} /></picture>)}
        {!falla && <canvas ref={lienzo} className={pintado ? 'si' : ''} aria-label="Una persona hace dominadas colgada de la T de Santuario" role="img" />}
        <div className="snb-sombra" />
        <Cabeza marca={enElite ? 'Elite' : 'Santuario'} alIr={(e) => ir(e.toLowerCase(), enElite ? 'elite' : 'santuario')} alBoton={() => pideVisita({ de: enElite ? 'elite' : 'santuario' })} className="snb-cab" />
        <div ref={pieA} className="snb-pie a"><p>Calistenia en grupo,<br />desde cero.</p><span className="snb-baja" aria-hidden="true">Baja</span></div>
        <div ref={pieB} className="snb-pie b"><p>Clases en grupo. Llegas y entrenas.</p><button type="button" onClick={() => ir('horarios', 'santuario')}>Ver horarios</button></div>
        <div ref={pieC} className="snb-pie c"><p>Un coach para ti, con tu plan y tus avances.</p><button type="button" onClick={() => ir('coaches', 'elite')}>Conoce a tu coach</button></div>
        {!falla && van < 1 && <div className="snb-carga" role="progressbar" aria-label="Cargando" aria-valuenow={Math.round(van * 100)}><i style={{ transform: `scaleX(${van})` }} /></div>}
      </div>
    </section>
  );
}
