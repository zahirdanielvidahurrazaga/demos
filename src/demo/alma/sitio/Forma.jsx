import { useEffect, useRef, useState } from 'react';
import { crearForma } from './motorForma';
import { Carga } from './comun';
import FichaTipo from './Tipos';
import { usePasos } from './usePasos';
import { useSinMovimiento, useTipos } from './usos';
import { rechina, sopla } from './sonido';

// D · LA FORMA — cerrada es una figura que hace el ejercicio; la jalas de lado y
// el movimiento completo se abre como una escultura. Cada clase deja la suya.
const NOMBRES = ['Reformer Basics', 'Reformer Flow', 'Barre', 'Stretch & Restore', 'Power Reformer'];
const PIEZAS = ['barra', 'empuje', 'elefante', 'barra', 'rodar', 'teaser'];
const FASES = [1500, 1700]; // ida y vuelta del ejercicio

export default function Forma({ alApp }) {
  const raiz = useRef(null); const lienzo = useRef(null); const m = useRef({ abre: 0, meta: 0, desde: 0, fase: 0, mano: false, giro: 0, llego: 0, toco: false, mx: 0 }); const quieto = useSinMovimiento(); const tipos = useTipos(NOMBRES);
  const [v, setV] = useState(0); const [clase, setClase] = useState(null); const [fallo, setFallo] = useState(false); const [abierta, setAbierta] = useState(false);
  const [n, irA] = usePasos(raiz, PIEZAS.length, (que, o) => {
    const s = m.current; if (que === 'pasa') { s.mx = (o.x / o.W) * 2 - 1; return false; }
    if (que === 'baja') { s.desde = s.meta; s.giro0 = s.giro; return false; }
    if (que === 'mueve') { s.mano = true; s.toco = true; const lleno = Math.min(520, o.W * 0.55); const q = s.desde + o.dx / lleno; s.meta = Math.max(0, Math.min(1, q)); s.giro = s.giro0 + Math.max(0, q - 1) * 0.7 + Math.min(0, q) * 0.25; }
    if (que === 'suelta' && s.mano) { s.mano = false; if (s.meta < 0.12) s.meta = 0; s.giro = Math.max(-0.25, Math.min(0.5, s.giro)); }
    return false;
  });
  useEffect(() => { const s = m.current; s.n = n; s.meta = 0; s.giro = 0; s.toco = false; s.reloj = 0; s.llego = performance.now(); }, [n]);
  useEffect(() => {
    let x; let cuadro = 0; let antes = performance.now(); let previo = 0; const s = m.current; let ab = false;
    try { x = crearForma(lienzo.current, PIEZAS, setV); } catch { queueMicrotask(() => setFallo(true)); return undefined; }
    const corre = (t) => {
      const dt = Math.min(50, t - antes); antes = t; const cual = PIEZAS[s.n || 0]; if (!x.listo(cual)) s.llego = t;
      if (!s.toco && t - s.llego > 3600) s.meta = 0.78; // si nadie la jala, se abre sola una vez
      const anda = quieto ? 0 : Math.max(0, 1 - x.s.abre * 5); s.reloj = (s.reloj || 0) + dt * anda; const c = FASES[0] + FASES[1]; const q = s.reloj % c; const k = q < FASES[0] ? q / FASES[0] : 1 - (q - FASES[0]) / FASES[1]; const fase = quieto ? 0.8 : k * k * (3 - 2 * k);
      x.pinta(t / 1000, dt, { cual, fase, abre: quieto ? Math.max(s.meta, 0.7) : s.meta, mx: quieto ? 0 : s.mx, giro: s.giro }); const vel = Math.abs(x.s.abre - previo) / dt; previo = x.s.abre; rechina(Math.min(1, vel * 260), x.s.abre); sopla(Math.min(1, vel * 130), true);
      if ((x.s.abre > 0.5) !== ab) { ab = !ab; setAbierta(ab); } cuadro = requestAnimationFrame(corre);
    };
    cuadro = requestAnimationFrame(corre); if (import.meta.env.DEV) window.__forma = { x, s }; return () => { cancelAnimationFrame(cuadro); x.cierra(); };
  }, [quieto]);
  return (
    <section ref={raiz} className="as-d" data-parada={n}>
      <canvas ref={lienzo} className="as-lienzo" aria-label="Una figura de perfil hace el ejercicio; al jalarla se abre en láminas, una por cada instante" />
      <Carga v={fallo ? 1 : v} />
      <div className="as-tipo as-portada" data-on={n === 0} inert={n !== 0}><h1>Cada clase deja una forma</h1><p>{abierta ? 'Así se ve un movimiento completo. Regrésalo para cerrarlo.' : 'Jálala de lado y ábrela.'}</p></div>
      {tipos.map((t, i) => <FichaTipo key={t.titulo} {...t} on={n === i + 1} elegida={clase} alElegir={setClase} alApp={alApp} />)}
      <nav className="as-pasos" aria-label="Clases">{['Inicio', 'Basics', 'Flow', 'Barre', 'Stretch', 'Power'].map((t, i) => <button key={t} type="button" aria-current={i === n} onClick={() => irA(i)}>{t}</button>)}</nav>
    </section>
  );
}
