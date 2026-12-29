import { useEffect, useRef, useState } from 'react';
import { Cabeza, QUIETO, avance, avisar, fijo, limpio, mezcla, useCiclo } from './comun';
import { etapas, suave, tramo } from './barra/etapas';

// PORTADA · BARRA (la escogida, idea de Zahir). Abre de cerca con una persona en 3D haciendo dominadas; al bajar, la cámara se aleja y se ve que la barra es la T de
// una palabra gigante: SANTUARIO. Si sigues bajando, las demás letras giran y la misma T se queda en ELITE: él nunca se suelta.
//
// `barra/escena3d.js` arma la escena, `barra/persona3d.js` mueve a la persona y `barra/letras3d.js` dibuja las letras. Todo el modelo se hizo aquí (ver scripts/santuario/persona).
// Si el navegador no puede con el 3D se ven tres imágenes de la misma escena. Para capturas: ?p=0.4 fija el avance y ?t=1.5 fija el segundo de la dominada.
const numero = (c) => { const v = new URLSearchParams(window.location.search).get(c); return v === null || v === '' ? null : Number(v); };

export default function Barra() {
  const caja = useRef(null); const lienzo = useRef(null); const motor = useRef(null); const pieA = useRef(null); const pieB = useRef(null); const pieC = useRef(null); const fotos = useRef([]);
  const m = useRef({ p: 0, t: 0, dpr: 1, lentos: 0, n: 0, cursor: { x: 0, y: 0 } }); const [van, setVan] = useState(0); const [listo, setListo] = useState(false); const [falla, setFalla] = useState(''); const [enElite, setEnElite] = useState(false);

  useEffect(() => {
    let vivo = true; const s = m.current; s.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const medir = () => { const c = lienzo.current; if (motor.current && c) motor.current.medir(c.clientWidth, c.clientHeight, s.dpr); }; s.medir = medir;
    const mover = (e) => { if (e.pointerType === 'mouse') s.cursor = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 }; };
    import('./barra/escena3d').then(({ montar }) => montar(lienzo.current, { alAvanzar: (x) => vivo && setVan(x) })).then((x) => { if (!vivo) { x.soltar(); return; } motor.current = x; if (import.meta.env.DEV || limpio()) window.__barra = x; medir(); setListo(true); }).catch((e) => { console.error(e); if (vivo) setFalla(String(e?.message || e)); });
    window.addEventListener('resize', medir); window.addEventListener('pointermove', mover, { passive: true });
    return () => { vivo = false; window.removeEventListener('resize', medir); window.removeEventListener('pointermove', mover); motor.current?.soltar(); motor.current = null; };
  }, []);

  useCiclo((dt) => {
    const s = m.current; const x = motor.current; if (!x && !falla) return; const r = caja.current.getBoundingClientRect(); if (r.bottom < 0) return;
    const f = fijo(); const meta = f ?? avance(caja.current); s.p = f === null ? s.p + (meta - s.p) * (1 - Math.exp(-dt * 6)) : f; const tf = numero('t'); s.t = tf ?? s.t + dt * (QUIETO() ? 0 : 1);
    // si el equipo va lento se baja la nitidez, no la fluidez
    s.n += 1; if (s.n > 30 && dt > 0.024) s.lentos += 1; else s.lentos = Math.max(0, s.lentos - 0.5); if (x && s.lentos > 24 && s.dpr > 1) { s.dpr = Math.max(1, s.dpr * 0.8); s.lentos = 0; s.medir(); }
    x?.pinta(s.p, s.t, s.cursor); const e = etapas(s.p); const k = suave(tramo(e.q, 0.2, 0.75));
    const color = `color-mix(in srgb, #26394b ${(k * 100).toFixed(1)}%, #f4ece2)`; if (caja.current.style.getPropertyValue('--c') !== color) caja.current.style.setProperty('--c', color);
    if (falla) [1, tramo(e.lejos, 0.3, 0.7), tramo(e.q, 0.3, 0.7)].forEach((v, i) => { if (fotos.current[i]) fotos.current[i].style.opacity = v; });
    if (pieA.current) pieA.current.style.opacity = 1 - tramo(e.lejos, 0.02, 0.2);
    const b = tramo(e.lejos, 0.86, 1) * (1 - tramo(e.q, 0, 0.16)); const c = tramo(e.q, 0.84, 1);
    for (const [n, v] of [[pieB.current, b], [pieC.current, c]]) if (n) { n.style.opacity = v; n.style.transform = `translateY(${mezcla(16, 0, suave(v))}px)`; n.style.visibility = v > 0.01 ? 'visible' : 'hidden'; }
    const ya = k > 0.5; if (ya !== enElite) setEnElite(ya);
  });

  return (
    <section ref={caja} className="snb" aria-label="Santuario y Elite">
      <div className="snb-escena">
        <h1 className="sn-solo-lector">Santuario, calistenia en Puebla y Cancún</h1>
        <canvas ref={lienzo} className={listo ? 'si' : ''} aria-label="Una persona hace dominadas colgada de la T de Santuario" role="img" />
        {falla && ['cerca', 'santuario', 'elite'].map((n, i) => <picture key={n} ref={(y) => { fotos.current[i] = y; }} className="snb-foto"><source media="(max-aspect-ratio: 4/5)" srcSet={`/santuario/barra-v-${n}.webp`} /><img src={`/santuario/barra-h-${n}.webp`} alt="" /></picture>)}
        <Cabeza marca={enElite ? 'Elite' : 'Santuario'} enlaces={enElite ? ['Coaches', 'El lugar', 'Recuperación', 'Planes'] : undefined} className="snb-cab" />
        <div ref={pieA} className="snb-pie a"><p>Calistenia en grupo,<br />desde cero.</p><p>Baja despacio</p></div>
        <div ref={pieB} className="snb-pie b"><p>Clases en grupo, a la hora que llegues.</p><button type="button" onClick={() => avisar()}>Ver horarios</button></div>
        <div ref={pieC} className="snb-pie c"><p>Un coach para ti, con tu plan y tus avances.</p><button type="button" onClick={() => avisar()}>Conoce a los coaches</button></div>
        {!listo && !falla && <div className="snb-carga" role="progressbar" aria-label="Cargando" aria-valuenow={Math.round(van * 100)}><i style={{ transform: `scaleX(${van})` }} /></div>}
      </div>
    </section>
  );
}
