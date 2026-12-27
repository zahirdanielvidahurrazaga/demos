import { useEffect, useRef, useState } from 'react';
import { crearTela } from './motorTela';
import { Carga } from './comun';
import { usePasos } from './usePasos';
import { apartaTexto, lugaresTexto, useClases, useSinMovimiento } from './usos';
import { sopla } from './sonido';

// E · LA CORTINA — el sitio está detrás de una tela. La corres con la mano y
// atrás está el estudio a esa hora, con las clases de esa parte del día.
const foto = (n) => `/alma/pelicula/luz/${String(n).padStart(4, '0')}.webp`;
const ESCENAS = [
  { palabra: 'Alma', foto: foto(8), foco: 0.4, luz: '#fff3e2', titulo: 'En la mañana', texto: 'El sol entra de lado y el estudio todavía está callado.', de: 0, a: 720 },
  { palabra: 'Tarde', foto: foto(56), foco: 0.4, luz: '#ffd9ac', titulo: 'En la tarde', texto: 'Sales del trabajo y alcanzas la última luz.', de: 720, a: 1140 },
  { palabra: 'Noche', foto: foto(64), foco: 0.44, luz: '#a9a8b8', titulo: 'En la noche', texto: 'Con las luces bajas, para cerrar el día.', de: 1140, a: 1441 },
];

export default function Cortina({ alApp }) {
  const raiz = useRef(null); const lienzo = useRef(null); const motor = useRef(null); const m = useRef({ n: 0, mano: null, abre: 0 }); const quieto = useSinMovimiento(); const semana = useClases(6); const [v, setV] = useState(0); const [fallo, setFallo] = useState(false); const [jala, setJala] = useState(false); const [clase, setClase] = useState(null); const ir = useRef(null);
  const [n, irA] = usePasos(raiz, 6, (que, o) => {
    const s = m.current; const x = motor.current; if (!x) return false; if (que === 'pasa') { x.apunta(o); return false; }
    if (que === 'baja') { if (!x.agarra(o)) return false; s.mano = { a: x.s.a }; s.abre = x.s.a; setJala(true); return false; }
    if (que === 'mueve' && s.mano) { x.jala(o); s.abre = Math.max(0, Math.min(1, s.mano.a - o.dx / (o.W * 0.62))); }
    if (que === 'suelta') { x.suelta(); setJala(false); if (!s.mano) return false; const par = Math.floor(s.n / 2) * 2; const fue = s.mano.a > 0.5; const si = fue ? s.abre > 0.78 : s.abre > 0.24; s.mano = null; if (o.eje === 'x') ir.current(par + (si ? 1 : 0)); }
    return false;
  });
  useEffect(() => { ir.current = irA; }, [irA]); useEffect(() => { m.current.n = n; }, [n]);
  useEffect(() => {
    let x; let cuadro = 0; let antes = performance.now(); const s = m.current; try { x = crearTela(lienzo.current, { escenas: ESCENAS, alListo: setV }); } catch { queueMicrotask(() => setFallo(true)); return undefined; } motor.current = x;
    const corre = (t) => { const dt = Math.min(50, t - antes); antes = t; x.pinta(t / 1000, dt, { abre: s.mano ? s.abre : s.n % 2, cual: Math.floor(s.n / 2), jalando: !!s.mano, quieto }); sopla(Math.min(1, Math.abs(x.s.va) * 420), true); raiz.current?.style.setProperty('--abre', x.s.a.toFixed(3)); cuadro = requestAnimationFrame(corre); };
    cuadro = requestAnimationFrame(corre); if (import.meta.env.DEV) window.__tela = { x, s }; return () => { cancelAnimationFrame(cuadro); motor.current = null; x.cierra(); };
  }, [quieto]);
  const k = Math.floor(n / 2); const e = ESCENAS[k]; const lista = semana.flatMap((d) => d.clases).filter((c) => c.estado !== 'paso' && c.min >= e.de && c.min < e.a).slice(0, 4); const elegida = lista.find((c) => c.id === clase) || lista[0];
  return (
    <section ref={raiz} className={`as-e${jala ? ' jala' : ''}`} data-parada={n}>
      <h1 className="as-oculto">Alma</h1><canvas ref={lienzo} className="as-lienzo" aria-label={`Cortina de lino con la palabra ${e.palabra}`} /><Carga v={fallo ? 1 : v} />
      <p className="as-jala" data-on={n % 2 === 0}>{k === 0 ? 'Corre la cortina hacia la izquierda' : `Córrela para ver el estudio ${e.titulo.toLowerCase()}`}</p>
      <div className="as-atras" data-on={n % 2 === 1} inert={n % 2 === 0}>
        <h2>{e.titulo}</h2><p>{e.texto}</p>
        <div className="as-lista">{lista.map((c) => <button key={c.id} type="button" aria-pressed={c === elegida} onClick={() => setClase(c.id)}><b>{c.hora}<em>{c.sufijo}</em></b><span>{c.titulo}<small>{c.dia}, con {c.coach}</small></span></button>)}</div>
        {elegida ? <div className="as-va"><button type="button" className="as-boton" onClick={() => alApp(elegida)}>{apartaTexto(elegida)}</button><span>{lugaresTexto(elegida)}.</span></div> : <p>Esta semana ya no quedan clases a esta hora.</p>}
      </div>
      <nav className="as-pasos" aria-label="Momentos del día">{['Mañana', 'Tarde', 'Noche'].map((t, i) => <button key={t} type="button" aria-current={i === k} onClick={() => irA(i * 2 + 1)}>{t}</button>)}</nav>
    </section>
  );
}
