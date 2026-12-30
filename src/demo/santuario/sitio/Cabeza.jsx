import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { baja } from '../portadas/comun';
import { pideVisita } from './Visita';
import { LogoBarra } from './piezas';

// LA BARRA DE ARRIBA. Logo a la izquierda, las partes de la página en medio y «Agenda tu visita» a la derecha. Se queda fija; al bajar se pone sólida. En celular, las partes van en un menú.
export default function Cabeza({ de = 'santuario', enlaces, alInicio, visita }) {
  const [solida, setSolida] = useState(false); const [abierto, setAbierto] = useState(false);
  useEffect(() => { const f = () => setSolida(window.scrollY > 40); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  useEffect(() => { if (!abierto) return undefined; const k = (e) => e.key === 'Escape' && setAbierto(false); document.documentElement.style.overflow = 'hidden'; window.addEventListener('keydown', k); return () => { document.documentElement.style.overflow = ''; window.removeEventListener('keydown', k); }; }, [abierto]);
  const va = (a) => { setAbierto(false); requestAnimationFrame(() => baja(a)); }; const pide = () => { setAbierto(false); pideVisita(visita); };
  return (
    <header className={`sn-cab ${de} ${solida || abierto ? 'solida' : ''} ${abierto ? 'abierta' : ''}`}>
      <button type="button" className="sn-logo" aria-label={alInicio ? 'Ir al inicio de Santuario' : 'Subir al principio'} onClick={() => { setAbierto(false); if (alInicio) alInicio(); else window.scrollTo({ top: 0, behavior: 'smooth' }); }}><LogoBarra de={de} /></button>
      <nav aria-label="Partes de la página">{alInicio && <button type="button" onClick={alInicio}>Inicio</button>}{enlaces.map(([a, t]) => <button key={a} type="button" onClick={() => va(a)}>{t}</button>)}</nav>
      <button type="button" className="sn-cita" onClick={pide}>Agenda tu visita</button>
      <button type="button" className="sn-menu" aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={abierto} onClick={() => setAbierto((x) => !x)}>{abierto ? <X size={24} /> : <Menu size={24} />}</button>
      {abierto && <div className="sn-panel">{alInicio && <button type="button" onClick={() => { setAbierto(false); alInicio(); }}>Inicio</button>}{enlaces.map(([a, t]) => <button key={a} type="button" onClick={() => va(a)}>{t}</button>)}<button type="button" className="st-boton" onClick={pide}>Agenda tu visita</button></div>}
    </header>
  );
}
