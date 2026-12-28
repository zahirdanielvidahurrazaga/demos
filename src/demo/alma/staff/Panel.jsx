import { useEffect, useRef, useState } from 'react';
import '../app.css';
import './panel.css';
import { useLetra } from '../letra';

// ─────────────────────────────────────────────────────────────────────────────
// PANEL DEL EQUIPO — Studio Alma (Mostrador, Coach, Barra y Dirección), en el
// estilo «A tu ritmo». Menú a la izquierda en compu y píldora abajo en celular.
// Son pantallas de trabajo: títulos cortos, números grandes y color con sentido.
// ─────────────────────────────────────────────────────────────────────────────

function useAncho(min = 900) {
  const consulta = `(min-width: ${min}px)`;
  const [ancho, setAncho] = useState(() => window.matchMedia(consulta).matches);
  useEffect(() => { const m = window.matchMedia(consulta); const f = () => setAncho(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, [consulta]);
  return ancho;
}
const temaGuardado = () => { try { return localStorage.getItem('alma_tema') || 'claro'; } catch { return 'claro'; } };

export default function Panel({ claro, rol, secciones, activa, alCambiar, altoEncabezado, children }) {
  useLetra(); const ancho = useAncho(); const [guardado] = useState(temaGuardado); const tema = claro ? 'claro' : guardado;   // mostrador y Dirección usan pantallas de Be Fit, que solo existen de día
  const pest = useRef(null);
  // en celular, la sección abierta queda al centro de la píldora (Dirección tiene dieciséis)
  useEffect(() => { const n = pest.current; const b = n?.querySelector('[aria-current]'); if (b) n.scrollTo({ left: b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); }, [activa, ancho]);
  const boton = (s, texto) => { const on = s.id === activa; return <button key={s.id} type="button" onClick={() => alCambiar(s.id)} aria-current={on ? 'page' : undefined} aria-label={s.texto}><s.Icono size={20} strokeWidth={2.1} />{(texto || on) && s.texto}</button>; };
  return (
    <div className="alma-app ak panel" data-tema={tema} style={{ '--alto': `${altoEncabezado}px` }}>
      {ancho && <aside className="ak-menu"><b>alma</b><span>{rol}</span><nav aria-label="Secciones">{secciones.map((s) => boton(s, true))}</nav></aside>}
      {/* Sin z-index propio: así los modales de las secciones de Be Fit (z 6001) quedan sobre la barra. */}
      <main className="ak-obra">{children}</main>
      {!ancho && secciones.length > 1 && <nav ref={pest} className="ak-pestanas" aria-label="Secciones">{secciones.map((s) => boton(s))}</nav>}
      <div id="alma-hojas" style={{ position: 'relative', zIndex: 9400 }} />
    </div>
  );
}

/** Título de cada sección, con una línea que dice qué se hace ahí. */
export const Encabezado = ({ titulo, sub, children }) => <header className="ak-t"><div><h1>{titulo}</h1>{sub && <p>{sub}</p>}</div>{children}</header>;

/** Los lugares de una clase, uno por reformer: ocupados en oscuro y los que ya llegaron en azul. */
export const Cupo = ({ total, dentro, llegaron = 0 }) => <span className="ak-cupo" role="img" aria-label={`${dentro} de ${total} lugares ocupados`}>{Array.from({ length: Math.min(20, total) }, (_, i) => <i key={i} data-si={i < llegaron ? 'llego' : i < dentro} />)}</span>;
