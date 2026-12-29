import { useEffect, useRef, useState } from 'react';
import { Cabeza, QUIETO, avance, avisar, fijo, grabando, mezcla, recorrido, suave, tope, tramo, useCiclo } from './comun';
import { linea } from './letras';

// PORTADA 2 · LETRA. La I de SANTUARIO es una persona colgada de la barra. Al bajar le da la vuelta completa y termina en parada de manos: ahora es la I
// de ELITE. Su cuerpo es el que barre un color y deja el otro, así que el cambio de sucursal lo hace el ejercicio.
//
// Todo cuelga de un punto (P): una de sus manos, que nunca suelta la barra; la otra se abre en el giro. Los dos mundos se mueven pegados a él y el de Elite se recorta con el ángulo del cuerpo (más su prolongación:
// una recta que gira media vuelta alcanza a barrer toda la pantalla). El giro lleva resorte, por eso se mece solo y responde al cursor.
// La foto es de Pexels (4662470, Elina Fairytale, licencia libre), recortada y pasada a blanco y negro con `scripts/santuario/cuerpo.py`.
const PROP = 522 / 1686; const MANO = 0.341; // la mano que no se suelta: a qué distancia del centro está, en anchos de cuerpo
const FANTASMAS = [1, 2, 3, 4, 5];

function acomodar(W, H) {
  const movil = W / H < 0.85; const pad = movil ? 18 : Math.max(28, W * 0.03); const U = W - 2 * pad;
  const largo = movil ? Math.min(H * 0.44, W * 1.02) : Math.min(H * 0.72, W * 0.5); const cuerpo = largo * PROP; const brazo = cuerpo * MANO; const hueco = cuerpo * (movil ? 0.98 : 1.02);
  let s; let ys; let desde;
  if (movil) {
    ys = H * 0.425; const abajo = linea('ARIO', 0, U, hueco, largo * 0.88, 0.36, 0.15); const alto = ys - Math.max(84, H * 0.105) - 14;
    const arriba = linea('SANTU', 0, U, 0, alto, 0.36, 0.15); desde = abajo.centro - brazo;
    s = [...arriba.letras.map((l) => ({ ...l, x: l.x - desde, y: -alto - 13, pie: true })), ...abajo.letras.map((l) => ({ ...l, x: l.x - desde, y: 7 }))];
  } else { ys = Math.max(96, H * 0.135); const una = linea('SANTUARIO', 0, U, hueco, largo * 0.93, 0.38, 0.15); desde = una.centro - brazo; s = una.letras.map((l) => ({ ...l, x: l.x - desde, y: 8 })); }
  const altoE = movil ? largo * 0.34 : largo * 0.4; const e = linea('ELITE', 0, U, hueco * 1.06, altoE, movil ? 0.17 : 0.15, 0.2); const hasta = e.centro + brazo;
  return { W, H, movil, largo, cuerpo, s, e: e.letras.map((l) => ({ ...l, x: l.x - hasta, y: -altoE - 8 })), P0: [pad + desde, ys], P1: [pad + hasta, movil ? H * 0.75 : H * 0.835] };
}

const Letras = ({ lista, nodos }) => lista.map((l, i) => (
  <g key={`${l.c}${i}`} transform={`translate(${l.x} ${l.y})`}><g ref={(n) => { nodos.current[i] = n; }}><path d={l.d} {...(l.forma ? { fill: 'currentColor' } : { fill: 'none', stroke: 'currentColor', strokeWidth: l.t })} /></g></g>
));

export default function Letra() {
  const caja = useRef(null); const mundoE = useRef(null); const svgS = useRef(null); const svgE = useRef(null); const yo = useRef(null); const sombras = useRef([]); const barra = useRef(null); const polvo = useRef(null);
  const letrasS = useRef([]); const letrasE = useRef([]); const pieS = useRef(null); const pieE = useRef(null);
  const m = useRef({ p: 0, fi: 180, vel: 0, empuje: 0, motas: [], peso: 0 });
  const [g, setG] = useState(() => acomodar(document.documentElement.clientWidth, window.innerHeight)); const [enElite, setEnElite] = useState(false);

  useEffect(() => {
    const medir = () => setG((a) => (a.W === document.documentElement.clientWidth && Math.abs(a.H - window.innerHeight) < 90 ? a : acomodar(document.documentElement.clientWidth, window.innerHeight)));
    let x = null; const mover = (e) => { if (x !== null) m.current.empuje = tope(m.current.empuje - (e.clientX - x) * 0.9, -260, 260); x = e.clientX; }; const soltar = () => { x = null; };
    const id = requestAnimationFrame(medir); window.addEventListener('resize', medir); window.addEventListener('pointermove', mover, { passive: true }); document.addEventListener('pointerleave', soltar);
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', medir); window.removeEventListener('pointermove', mover); document.removeEventListener('pointerleave', soltar); };
  }, []);
  useEffect(() => { const c = polvo.current; const k = Math.min(2, window.devicePixelRatio || 1); c.width = g.W * k; c.height = g.H * k; c.getContext('2d').setTransform(k, 0, 0, k, 0, 0); }, [g]);

  useCiclo((dt, t) => {
    const s = m.current; const f = fijo(); const meta = f ?? (grabando() ? recorrido(t) : avance(caja.current)); s.p = f === null ? s.p + (meta - s.p) * (1 - Math.exp(-dt * 8)) : f;
    const q = suave(tramo(s.p, 0.05, 0.86)); const calma = QUIETO() ? 0 : 1;
    // el giro: resorte hacia donde pide el scroll, con vaivén al colgar y equilibrio al pararse
    const cuelga = 1 - tramo(q, 0, 0.12); const parado = tramo(q, 0.9, 1);
    const pide = 180 + 180 * q + calma * (Math.sin(t * 1.55) * 2.6 * cuelga + (Math.sin(t * 2.1) * 0.45 + Math.sin(t * 3.7) * 0.25) * parado);
    if (f !== null) { s.vel = (pide - s.fi) / Math.max(dt, 0.016) * 0.2; s.fi = pide; } else {
      const k = 64; const c = mezcla(5.2, 11, tope(q * 6)); s.vel += ((pide - s.fi) * k - s.vel * c + s.empuje * cuelga * calma) * dt; s.fi += s.vel * dt; s.empuje *= Math.exp(-dt * 7);
    }
    const e = tope((s.fi - 180) / 180); const px = mezcla(g.P0[0], g.P1[0], suave(e)); const py = mezcla(g.P0[1], g.P1[1], suave(e));
    // la barra se flexiona con el peso y la velocidad
    const carga = Math.cos((s.fi * Math.PI) / 180) * -1; const flexion = 3 + carga * 2 + Math.min(26, (s.vel * s.vel) / 5200) * carga; s.peso += (flexion - s.peso) * (1 - Math.exp(-dt * 16));
    const y = py + s.peso * 0.5;
    if (barra.current) barra.current.setAttribute('d', `M-20 ${py}Q${px} ${py + s.peso} ${g.W + 20} ${py}`);
    const giro = `translate3d(${px - g.cuerpo * (0.5 + MANO)}px, ${y - g.largo * 0.985}px, 0) rotate(${s.fi}deg)`;
    if (yo.current) yo.current.style.transform = giro;
    if (barra.current) barra.current.parentNode.style.zIndex = s.fi > 204 && s.fi < 338 ? 0 : 2; // en el giro él pasa por delante de la barra; colgado y parado, la barra tapa las palmas
    const veloz = tope((Math.abs(s.vel) - 40) / 260); sombras.current.forEach((n, i) => { if (!n) return; n.style.opacity = veloz * (0.24 - i * 0.04); n.style.transform = `translate3d(${px - g.cuerpo * (0.5 + MANO)}px, ${y - g.largo * 0.985}px, 0) rotate(${s.fi - s.vel * 0.011 * (i + 1)}deg)`; });
    for (const n of [svgS.current, svgE.current]) if (n) n.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    letrasS.current.forEach((n, i) => { const l = g.s[i]; if (n && l) n.setAttribute('transform', `rotate(${(tope(s.vel / 60, -4, 4) * (0.35 + 0.08 * i)).toFixed(3)} ${l.w / 2} ${l.pie ? l.h : 0})`); });
    letrasE.current.forEach((n, i) => { const l = g.e[i]; if (n && l) n.setAttribute('transform', `translate(0 ${(-Math.abs(s.vel) * 0.03 * (1 + i * 0.3)).toFixed(2)})`); });
    // el recorte: la recta del cuerpo barre la pantalla
    const d = tope((s.fi - 187) / 170) * 180; const z = mundoE.current;
    if (z) {
      if (d <= 0) z.style.visibility = 'hidden'; else {
        z.style.visibility = 'visible'; const R = Math.hypot(g.W, g.H) * 3; const u = (a) => { const b = (a * Math.PI) / 180; return `${(px + Math.sin(b) * R).toFixed(1)}px ${(py - Math.cos(b) * R).toFixed(1)}px`; }; const c0 = `${px}px ${py}px`;
        z.style.clipPath = d >= 179.5 ? 'none' : `polygon(${[c0, u(180), u(180 + d / 3), u(180 + (2 * d) / 3), u(180 + d), c0, u(0), u(d / 3), u((2 * d) / 3), u(d)].join(',')})`;
      }
    }
    if (pieS.current) pieS.current.style.opacity = 1 - tramo(q, 0, 0.12); if (pieE.current) pieE.current.style.setProperty('--c', suave(tramo(q, 0.82, 1)));
    const ya = q > 0.6; if (ya !== enElite) setEnElite(ya);
    // magnesia de las manos
    const x2 = polvo.current?.getContext('2d'); if (!x2) return; x2.clearRect(0, 0, g.W, g.H);
    if (veloz > 0.25 && s.motas.length < 90 && calma) for (let i = 0; i < 3; i++) { const l = Math.random() < 0.5 ? -1 : 1; s.motas.push({ x: px + (Math.random() - 0.5) * g.cuerpo * 0.16, y: py + l * 5, u: (Math.random() - 0.5) * 60 - s.vel * 0.12, v: -20 - Math.random() * 50, r: 0.6 + Math.random() * 1.8, a: 0.7 }); }
    s.motas = s.motas.filter((o) => { o.v += 70 * dt; o.x += o.u * dt; o.y += o.v * dt; o.u *= 0.985; o.a -= dt * 0.55; if (o.a <= 0) return false; x2.fillStyle = `rgba(250,246,238,${o.a})`; x2.beginPath(); x2.arc(o.x, o.y, o.r, 0, 7); x2.fill(); return true; });
  });

  const persona = { width: g.cuerpo, height: g.largo, transformOrigin: `${(0.5 + MANO) * 100}% 98.5%` };
  return (
    <section ref={caja} className={`snl ${g.movil ? 'movil' : ''}`} aria-label="Santuario y Elite">
      <div className="snl-escena">
        <div className="snl-mundo s">
          <h1 className="sn-solo-lector">Santuario</h1>
          <svg ref={svgS} aria-hidden="true"><Letras lista={g.s} nodos={letrasS} /></svg>
          <Cabeza marca="Santuario" oculto={enElite} />
          <div ref={pieS} className="snl-pie"><p>Calistenia en grupo, desde cero.</p><p>Baja y dale la vuelta</p></div>
        </div>
        <div ref={mundoE} className="snl-mundo e">
          <h2 className="sn-solo-lector">Elite</h2>
          <svg ref={svgE} aria-hidden="true"><Letras lista={g.e} nodos={letrasE} /></svg>
          <Cabeza marca="Elite" enlaces={['Coaches', 'El lugar', 'Recuperación', 'Planes']} oculto={!enElite} />
          <div ref={pieE} className="snl-pie"><p>Un coach para ti, con tu plan y tus avances.</p><button type="button" tabIndex={enElite ? 0 : -1} onClick={() => avisar()}>Conoce a los coaches</button></div>
        </div>
        {FANTASMAS.map((x, i) => <img key={x} ref={(n) => { sombras.current[i] = n; }} className="snl-yo" src="/santuario/cuerpo.webp" alt="" style={{ ...persona, opacity: 0 }} />)}
        <img ref={yo} className="snl-yo" src="/santuario/cuerpo.webp" alt="" style={persona} draggable="false" />
        <svg className="snl-barra" aria-hidden="true"><path ref={barra} d="" /></svg>
        <canvas ref={polvo} className="snl-polvo" aria-hidden="true" />
      </div>
    </section>
  );
}
