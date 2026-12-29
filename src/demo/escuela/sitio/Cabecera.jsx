import { useEffect, useState } from 'react';
import { ESCUELA } from '../datos';
import { Amigo, Logo } from '../marca';

// Encabezado. Sobre el carrusel va del color de cada grado; después se esconde al bajar y regresa al subir,
// pintado como la sección que tiene debajo (`data-piso="fondo tinta"` en esa sección; sin él, crema).
// En la portada no lleva el nombre: ya está enorme atrás del castillo.
const SECCIONES = [['grados', 'Grados'], ['un-dia', 'Un día'], ['maestras', 'Maestras'], ['calendario', 'Calendario'], ['preguntas', 'Preguntas']];
const enElCastillo = () => (document.getElementById('grados')?.getBoundingClientRect().bottom ?? 0) >= window.innerHeight - 8;
const pisoDebajo = () => [...document.querySelectorAll('[data-piso]')].find((x) => { const r = x.getBoundingClientRect(); return r.top < 90 && r.bottom > 90; })?.dataset.piso || '';

export default function Cabecera({ tinta, alVisita, ir, grado }) {
  const [modo, setModo] = useState('portada'); const [piso, setPiso] = useState(''); const [menu, setMenu] = useState(false);
  useEffect(() => {
    let y = -99; let raf = 0;
    const f = () => { raf = 0; const n = window.scrollY; if (Math.abs(n - y) < 6) return; const fuera = !enElCastillo(); setModo(!fuera ? (n < window.innerHeight * 0.55 ? 'portada' : '') : n > y ? 'papel sube' : 'papel'); setPiso(fuera ? pisoDebajo() : ''); y = n; };
    const s = () => { if (!raf) raf = requestAnimationFrame(f); }; s(); window.addEventListener('scroll', s, { passive: true }); return () => { window.removeEventListener('scroll', s); cancelAnimationFrame(raf); };
  }, []);
  // al escoger un año su sección cambia de color sin que nadie baje la página
  useEffect(() => { const r = requestAnimationFrame(() => setPiso(enElCastillo() ? '' : pisoDebajo())); return () => cancelAnimationFrame(r); }, [grado]);
  useEffect(() => {
    if (!menu) return undefined; document.documentElement.classList.add('cc-sin-scroll'); const t = (ev) => { if (ev.key === 'Escape') setMenu(false); }; window.addEventListener('keydown', t);
    return () => { document.documentElement.classList.remove('cc-sin-scroll'); window.removeEventListener('keydown', t); };
  }, [menu]);
  const va = (id) => { setMenu(false); requestAnimationFrame(() => ir(id)); }; const [fondo, sobre] = menu ? ['var(--cc-sol)', 'var(--cc-tinta)'] : piso.split(' ');
  return (
    <header className={`cc-cab ${menu ? '' : modo}`} style={{ '--cab': menu ? 'var(--cc-tinta)' : tinta, '--piso': fondo || undefined, '--sobre': sobre }}>
      <button type="button" className="cc-cab-logo" onClick={() => va('inicio')} aria-label={`${ESCUELA.nombre}, al inicio`}><Logo size={34} /></button>
      <nav aria-label="Sitio">{SECCIONES.map(([id, n]) => <button key={id} type="button" onClick={() => va(id)}>{n}</button>)}</nav>
      <button type="button" className="cc-boton" onClick={alVisita}>Agenda una visita</button>
      <button type="button" className="cc-cab-menu" aria-expanded={menu} aria-label={menu ? 'Cerrar el menú' : 'Abrir el menú'} onClick={() => setMenu(!menu)}><i /><i /></button>
      {menu && <div className="cc-cab-hoja"><nav aria-label="Menú">{SECCIONES.map(([id, n]) => <button key={id} type="button" onClick={() => va(id)}>{n}</button>)}</nav><button type="button" className="cc-boton" onClick={() => { setMenu(false); alVisita(); }}>Agenda una visita</button><Amigo de="grillo" vivo /></div>}
    </header>
  );
}
