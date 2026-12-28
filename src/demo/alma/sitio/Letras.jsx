import { useEffect, useRef, useState } from 'react';
import { crearLetras } from './motorLetras';
import FichaTipo from './Tipos';
import { usePasos } from './usePasos';
import { useSinMovimiento, useTipos } from './usos';
import { rechina, tope } from './sonido';

// F · LAS LETRAS — el nombre del estudio hace la clase. Se jalan, se estiran y
// regresan solas; al bajar, cada una pasa al frente con su ejercicio.
const NOMBRES = ['Reformer Flow', 'Power Reformer', 'Reformer Basics', 'Barre', 'Stretch & Restore'];

export default function Letras({ alApp }) {
  const raiz = useRef(null); const lienzo = useRef(null); const motor = useRef(null); const m = useRef({ n: 0, mx: 0 }); const quieto = useSinMovimiento(); const tipos = useTipos(NOMBRES); const [clase, setClase] = useState(null); const [fallo, setFallo] = useState(false); const [mano, setMano] = useState('');
  const [n, irA] = usePasos(raiz, 6, (que, o) => {
    const x = motor.current; if (!x) return false; if (que === 'pasa') { m.current.mx = (o.x / o.W) * 2 - 1; return false; }
    if (que === 'baja') { const si = x.agarra(o); setMano(si ? 'jala' : ''); return si; } if (que === 'mueve') x.jala(o); if (que === 'suelta') { if (x.s.mano) tope(0.5); x.suelta(); setMano(''); } return false;
  });
  useEffect(() => { m.current.n = n; }, [n]);
  useEffect(() => {
    let x; let cuadro = 0; let antes = performance.now(); try { x = crearLetras(lienzo.current); } catch { queueMicrotask(() => setFallo(true)); return undefined; } motor.current = x;
    const corre = (t) => { const dt = Math.min(50, t - antes); antes = t; x.pinta(t / 1000, dt, { foco: m.current.n - 1, mx: quieto ? 0 : m.current.mx, quieto }); if (x.s.mano) rechina(Math.min(1, x.s.velocidad / 60), 0.5); else rechina(0, 0.4); cuadro = requestAnimationFrame(corre); };
    cuadro = requestAnimationFrame(corre); if (import.meta.env.DEV) window.__letras = x; return () => { cancelAnimationFrame(cuadro); motor.current = null; x.cierra(); };
  }, [quieto]);
  return (
    <section ref={raiz} className={`as-f ${mano}`} data-parada={n}>
      <h1 className="as-oculto">Alma</h1><canvas ref={lienzo} className="as-lienzo" aria-hidden="true" />
      {fallo && <p className="as-fallo">Este navegador no puede mostrar la pieza en 3D.</p>}
      <div className="as-pie" data-on={n === 0} inert={n !== 0}><p>Un estudio de pilates en Puebla.</p><p>Jálale a una letra.</p></div>
      {tipos.map((t, i) => <FichaTipo key={t.titulo} {...t} on={n === i + 1} elegida={clase} alElegir={setClase} alApp={alApp} />)}
      <nav className="as-pasos" aria-label="Clases">{['Alma', 'Flow', 'Power', 'Basics', 'Barre', 'Stretch'].map((t, i) => <button key={t} type="button" aria-current={i === n} onClick={() => irA(i)}>{t}</button>)}</nav>
    </section>
  );
}
