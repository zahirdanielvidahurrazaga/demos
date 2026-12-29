import { useEffect, useMemo, useRef } from 'react';
import { Amigo, Logo } from '../marca';
import { LADRILLOS, pared } from '../ladrillos';
import { QUIETO } from '../util';
import { KAIZEN, KaizenWordmark } from '../../kaizen/marca';

// El castillo de noche. La luciérnaga sigue el cursor o el dedo y donde alumbra se ven los
// colores de los ladrillos: es el único lugar del sitio donde salen todos. Si nadie la mueve, pasea sola.
const W = 1440; const H = 420; const PISO = 420; const MURO = 210;
function Castillo({ dia }) {
  const l = useMemo(() => [...pared({ x: 0, y: MURO, w: 560, h: PISO - MURO, alto: 30, semilla: 11, almenas: true }), ...pared({ x: 880, y: MURO, w: 560, h: PISO - MURO, alto: 30, semilla: 23, almenas: true }), ...pared({ x: 560, y: 130, w: 320, h: PISO - 130, alto: 30, semilla: 5, almenas: true }), ...pared({ x: 96, y: 150, w: 128, h: PISO - 150, alto: 30, semilla: 40 }), ...pared({ x: 1216, y: 150, w: 128, h: PISO - 150, alto: 30, semilla: 41 })], []);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g fill={dia ? '#FFF8EA' : '#28346F'} stroke={dia ? '#FFF8EA' : '#202B61'} strokeWidth={dia ? 3 : 2.5}>{l.map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} fill={dia ? LADRILLOS[b.c] : undefined} />)}</g>
      {[160, 1280].map((x) => <g key={x}><path d={`M${x} 18q28 78 84 134q-84 22-168 0q56-56 84-134z`} fill={dia ? '#E5402F' : '#3C2F68'} /><path d={`M${x - 22} 262v-48a22 22 0 0 1 44 0v48z`} fill={dia ? '#FFF8EA' : '#FFC629'} /></g>)}
      <path d={`M625 ${PISO}V280a95 95 0 0 1 190 0v140z`} fill={dia ? '#fff' : '#FFC629'} opacity={dia ? 1 : 0.92} />
    </svg>
  );
}

export default function Pie({ ir }) {
  const noche = useRef(null);
  useEffect(() => {
    const el = noche.current; let raf = 0; let ve = false; let suya = 0; const p = { x: 0.3, y: 0.7 }; const m = { x: 0.3, y: 0.7 };
    const cuadro = (t) => { raf = 0; if (t - suya > 2600) { const c = el.querySelector('.cc-pie-castillo'); m.x = 0.5 + Math.sin(t / 3400) * 0.38; m.y = (c.offsetTop + c.offsetHeight * (0.42 + Math.sin(t / 1900) * 0.2)) / el.offsetHeight; } p.x += (m.x - p.x) * 0.07; p.y += (m.y - p.y) * 0.07; el.style.setProperty('--x', `${(p.x * 100).toFixed(2)}%`); el.style.setProperty('--y', `${(p.y * 100).toFixed(2)}%`); const c = el.querySelector('.cc-pie-castillo'); el.style.setProperty('--cy', `${(p.y * el.offsetHeight - c.offsetTop).toFixed(1)}px`); el.style.setProperty('--g', `${((m.x - p.x) * 60).toFixed(1)}deg`); if (ve && !QUIETO) raf = requestAnimationFrame(cuadro); };
    const mueve = (ev) => { const r = el.getBoundingClientRect(); m.x = (ev.clientX - r.left) / r.width; m.y = (ev.clientY - r.top) / r.height; suya = performance.now(); };
    const io = new IntersectionObserver(([x]) => { ve = x.isIntersecting; if (ve && !raf) raf = requestAnimationFrame(cuadro); }); io.observe(el); el.addEventListener('pointermove', mueve); el.addEventListener('pointerdown', mueve);
    return () => { ve = false; cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener('pointermove', mueve); el.removeEventListener('pointerdown', mueve); };
  }, []);
  return (
    <footer ref={noche} className="cc-pie" data-piso="#1B2559 #FFF8EA">
      <Logo size={96} abajo />
      <div className="cc-pie-castillo"><Castillo /><div className="luz"><Castillo dia /></div></div>
      <Amigo de="luciernaga" vivo className="cc-pie-luz" />
      <div className="cc-pie-abajo">
        <nav aria-label="Secciones">{[['grados', 'Grados'], ['un-dia', 'Un día'], ['maestras', 'Maestras'], ['calendario', 'Calendario'], ['preguntas', 'Preguntas'], ['visita', 'Visítanos']].map(([id, n]) => <button key={id} type="button" onClick={() => ir(id)}>{n}</button>)}</nav>
        <p>Demo de KaiZen. Las personas, las fotos, el teléfono y las fiestas son de ejemplo.</p>
        <a href={KAIZEN.sitio} target="_blank" rel="noreferrer">Developed by <KaizenWordmark height={13} /></a>
      </div>
    </footer>
  );
}
