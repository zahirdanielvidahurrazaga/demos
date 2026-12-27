import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { SUCURSALES, sucursalDe } from './datos';
import { CabStaff } from './Staff';
import './equipo.css';

// Marco de Encargado y Dueño: secciones a la izquierda (en celular, tira arriba).
// secciones: [{ id, nombre, Icon, n (pendientes), grupo }]
export default function Marco({ e, titulo, suc, alCambiarSuc, todas, derecha, secciones, vista, setVista, children, clase = '' }) {
  const arriba = useRef(null);
  const S = secciones.find((s) => s.id === vista) || secciones[0];
  const ir = (id) => { setVista(id); arriba.current?.scrollIntoView({ block: 'start' }); };
  return (
    <div className={`bs be-marco ${clase}`} ref={arriba}>
      <CabStaff titulo={titulo} suc={suc} e={e} derecha={derecha} selector={alCambiarSuc && <ElegirBarra suc={suc} alElegir={alCambiarSuc} todas={todas} />} />
      <div className="be-cuerpo">
        <nav className="be-menu" aria-label="Secciones">
          {secciones.map((s) => (
            <button key={s.id} type="button" className={`${S.id === s.id ? 'activo' : ''} ${s.corte ? 'corte' : ''}`} onClick={(ev) => { const b = ev.currentTarget; ir(s.id); b.parentNode.scrollTo({ left: b.offsetLeft - 60, behavior: 'smooth' }); }} aria-current={S.id === s.id ? 'page' : undefined}>
              {S.id === s.id && <motion.i layoutId={`be-menu-${clase}`} className="be-menu-fondo" transition={{ type: 'spring', stiffness: 480, damping: 42 }} />}
              <s.Icon size={18} /><span>{s.nombre}</span>{s.n > 0 && <em>{s.n}</em>}
            </button>
          ))}
        </nav>
        <main className="be-zona">
          <AnimatePresence mode="wait">
            <motion.div key={`${S.id}-${suc || 'todas'}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>{children}</motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export function ElegirBarra({ suc, alElegir, todas }) {
  const [abre, setAbre] = useState(false);
  const ops = [...(todas ? [{ id: null, nombre: 'Las 4 barras' }] : []), ...SUCURSALES];
  return (
    <div className="be-elegir" onBlur={(ev) => { if (!ev.currentTarget.contains(ev.relatedTarget)) setAbre(false); }} onKeyDown={(ev) => { if (ev.key === 'Escape') setAbre(false); }}>
      <button type="button" aria-expanded={abre} onClick={() => setAbre((x) => !x)}>{suc ? sucursalDe(suc).nombre : 'Las 4 barras'}<ChevronDown size={16} /></button>
      <AnimatePresence>{abre && (
        <motion.ul initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }}>
          {ops.map((s) => <li key={s.id || 'todas'}><button type="button" className={(suc || null) === s.id ? 'activo' : ''} onClick={() => { alElegir(s.id); setAbre(false); }}>{s.nombre}</button></li>)}
        </motion.ul>
      )}</AnimatePresence>
    </div>
  );
}

// encabezado de sección + sus partes
export function Partes({ titulo, bajada, partes, parte, setParte, derecha }) {
  return (
    <header className="be-cab">
      <div><h1>{titulo}</h1>{bajada && <p>{bajada}</p>}</div>
      {derecha}
      {partes && <div className="be-partes">{partes.map(([id, n, num]) => <button key={id} type="button" className={parte === id ? 'activo' : ''} aria-current={parte === id ? 'true' : undefined} onClick={(ev) => { const b = ev.currentTarget; setParte(id); b.parentNode.scrollTo({ left: b.offsetLeft - 60, behavior: 'smooth' }); }}>{n}{num > 0 && <i>{num}</i>}</button>)}</div>}
    </header>
  );
}

export function Panel({ titulo, nota, accion, children, className = '' }) {
  return (
    <section className={`be-panel ${className}`}>
      {(titulo || accion) && <div className="be-panel-cab"><div>{titulo && <h2>{titulo}</h2>}{nota && <p>{nota}</p>}</div>{accion}</div>}
      {children}
    </section>
  );
}

export function Cifras({ xs }) {
  return <div className="be-cifras" style={{ '--n': xs.length }}>{xs.map((x) => <div key={x.t} className={x.tono || ''}><span>{x.t}</span><b>{x.v}</b>{x.d && <em>{x.d}</em>}</div>)}</div>;
}
export const Vacio = ({ children }) => <p className="be-vacio">{children}</p>;
export function Delta({ v }) {
  if (!Number.isFinite(v)) return null;
  const n = Math.round(v); return <i className={`be-delta ${n > 0 ? 'sube' : n < 0 ? 'baja' : ''}`}>{n > 0 ? '+' : n < 0 ? '−' : ''}{Math.abs(n)}%</i>; // «0%» sin signo ni color
}
