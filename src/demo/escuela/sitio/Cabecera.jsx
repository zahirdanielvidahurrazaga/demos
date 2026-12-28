import { useEffect, useState } from 'react';
import { Logo } from '../marca';

// Encabezado. Sobre el árbol va del color de cada parada; después se esconde al bajar y regresa al subir,
// pintado como la sección que tiene debajo (`data-piso="fondo tinta"` en esa sección; sin él, papel blanco).
const SECCIONES = [['arbol', 'Grados'], ['un-dia', 'Un día'], ['lugar', 'El lugar'], ['costos', 'Costos'], ['visita', 'Visítanos']];
// en cuanto el árbol se despega ya no es «suyo»: si no, el último título le pasa por debajo y se enciman
const enElArbol = () => document.getElementById('arbol').getBoundingClientRect().bottom >= window.innerHeight - 8;
const pisoDebajo = () => [...document.querySelectorAll('[data-piso]')].find((x) => { const r = x.getBoundingClientRect(); return r.top < 90 && r.bottom > 90; })?.dataset.piso || '';

export default function Cabecera({ tinta, alVisita, ir, grado }) {
  const [modo, setModo] = useState(''); const [piso, setPiso] = useState(''); const [menu, setMenu] = useState(false);
  useEffect(() => {
    let y = window.scrollY; let raf = 0;
    const f = () => { raf = 0; const n = window.scrollY; if (Math.abs(n - y) < 6) return; const fuera = !enElArbol(); setModo(!fuera ? '' : n > y ? 'papel sube' : 'papel'); setPiso(fuera ? pisoDebajo() : ''); y = n; };
    const s = () => { if (!raf) raf = requestAnimationFrame(f); }; window.addEventListener('scroll', s, { passive: true }); return () => { window.removeEventListener('scroll', s); cancelAnimationFrame(raf); };
  }, []);
  // al escoger un año su sección cambia de color sin que nadie baje la página
  useEffect(() => { const r = requestAnimationFrame(() => setPiso(enElArbol() ? '' : pisoDebajo())); return () => cancelAnimationFrame(r); }, [grado]);
  useEffect(() => {
    if (!menu) return undefined; document.documentElement.classList.add('am-sin-scroll'); const t = (ev) => { if (ev.key === 'Escape') setMenu(false); }; window.addEventListener('keydown', t);
    return () => { document.documentElement.classList.remove('am-sin-scroll'); window.removeEventListener('keydown', t); };
  }, [menu]);
  const va = (id) => { setMenu(false); requestAnimationFrame(() => ir(id)); };
  const [fondo, sobre] = menu ? [] : piso.split(' ');
  return (
    <header className={`am-cab ${menu ? 'papel' : modo} ${/^#fff/i.test(sobre || '') ? 'claro' : ''}`} style={{ '--cab': tinta, '--piso': fondo || undefined, '--sobre': sobre }}>
      <button type="button" className="am-cab-logo" onClick={() => va('arbol')} aria-label="Colegio Amate, al inicio"><Logo size={36} /></button>
      <nav aria-label="Sitio">{SECCIONES.map(([id, n]) => <button key={id} type="button" onClick={() => va(id)}>{n}</button>)}</nav>
      <button type="button" className="am-boton" onClick={alVisita}>Agenda una visita</button>
      <button type="button" className="am-cab-menu" aria-expanded={menu} aria-label={menu ? 'Cerrar el menú' : 'Abrir el menú'} onClick={() => setMenu(!menu)}><i /><i /></button>
      {menu && <div className="am-cab-hoja"><nav aria-label="Menú">{SECCIONES.map(([id, n]) => <button key={id} type="button" onClick={() => va(id)}>{n}</button>)}</nav><button type="button" className="am-boton" onClick={() => { setMenu(false); alVisita(); }}>Agenda una visita</button></div>}
    </header>
  );
}
