import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, UserRound, X } from 'lucide-react';
import { baja } from '../portadas/comun';
import { pideEntrar } from './Entrar';
import { pideVisita } from './Visita';
import Vidrio from './vidrio/Vidrio';
import { LogoBarra } from './piezas';
import { cuentaDe, useSesion } from '../app/sesion';

// LA BARRA DE ARRIBA. Una sola pieza de vidrio que flota (Zahir, 29-dic: «liquid glass real como el de iPhone»): logo, las partes de la página, la cuenta y «Agenda tu visita».
// Una gota marca la parte que se está viendo y se estira al pasar a otra. Las letras se vuelven oscuras cuando lo que pasa por debajo es claro. En celular las partes van en un menú, también de vidrio.
const claro = (c) => { const m = c.match(/[\d.]+/g)?.map(Number); return m && (m.length < 4 || m[3] > 0.5) ? (m[0] * 0.3 + m[1] * 0.59 + m[2] * 0.11) / 255 : null; };

/** Qué parte se está viendo y si el fondo que pasa por debajo de la barra es claro. */
function useDonde(barra, enlaces) {
  const [v, setV] = useState({ va: '', dia: false });
  useEffect(() => {
    let id = 0; const f = () => {
      id = 0; const r = barra.current?.getBoundingClientRect(); if (!r) return; const y = r.top + r.height / 2; let luz = 0;
      document.querySelectorAll('.sn-rol :is(main, section, footer)').forEach((s) => { const q = s.getBoundingClientRect(); if (q.top <= y && q.bottom >= y) { const l = claro(getComputedStyle(s).backgroundColor); if (l !== null) luz = l; } });
      const mitad = window.innerHeight * 0.45; let va = ''; enlaces.forEach(([a]) => { const q = document.getElementById(a)?.getBoundingClientRect(); if (q && q.top < mitad && q.bottom > r.bottom) va = a; });
      setV((x) => (x.va === va && x.dia === luz > 0.45 ? x : { va, dia: luz > 0.45 }));
    };
    const pide = () => { if (!id) id = requestAnimationFrame(f); }; pide(); const t = setTimeout(pide, 400); window.addEventListener('scroll', pide, { passive: true }); window.addEventListener('resize', pide); return () => { cancelAnimationFrame(id); clearTimeout(t); window.removeEventListener('scroll', pide); window.removeEventListener('resize', pide); };
  }, [barra, enlaces]);
  return v;
}
function Gota({ nav, va }) {
  const [q, setQ] = useState(null);
  useLayoutEffect(() => { const pon = () => { const b = va && nav.current?.querySelector(`[data-a="${va}"]`); setQ((x) => (b ? { i: b.offsetLeft, d: nav.current.offsetWidth - b.offsetLeft - b.offsetWidth, hacia: x && b.offsetLeft < x.i ? 'izq' : 'der', ve: true } : x && { ...x, ve: false })); }; pon(); window.addEventListener('resize', pon); const t = setTimeout(pon, 600); return () => { window.removeEventListener('resize', pon); clearTimeout(t); }; }, [nav, va]);
  return q && <i className={`sn-gota ${q.hacia} ${q.ve ? 'si' : ''}`} style={{ left: q.i, right: q.d }} />;
}

export default function Cabeza({ de = 'santuario', enlaces, alInicio, aElite, visita }) {
  const [abierto, setAbierto] = useState(false); const barra = useRef(null); const nav = useRef(null); const { va, dia } = useDonde(barra, enlaces); const yo = cuentaDe(useSesion());
  useEffect(() => { if (!abierto) return undefined; const k = (e) => e.key === 'Escape' && setAbierto(false); const f = (e) => { if (!barra.current?.contains(e.target)) setAbierto(false); }; window.addEventListener('keydown', k); window.addEventListener('pointerdown', f); return () => { window.removeEventListener('keydown', k); window.removeEventListener('pointerdown', f); }; }, [abierto]);
  const lleva = (a) => { setAbierto(false); requestAnimationFrame(() => baja(a)); }; const pide = () => { setAbierto(false); pideVisita(visita); }; const cuenta = () => { setAbierto(false); pideEntrar({ de }); };
  return (
    <header ref={barra} className={`sn-cab ${de} ${dia ? 'dia' : ''} ${abierto ? 'abierta' : ''}`}>
      <Vidrio radio={31} bisel={26} grueso={44} borroso={5} />
      <button type="button" className="sn-logo" aria-label={alInicio ? 'Ir al inicio de Santuario' : 'Subir al principio'} onClick={() => { setAbierto(false); if (alInicio) alInicio(); else window.scrollTo({ top: 0, behavior: 'smooth' }); }}><LogoBarra de={de} /></button>
      <nav ref={nav} aria-label="Partes de la página"><Gota nav={nav} va={va} />{alInicio && <button type="button" onClick={alInicio}>Inicio</button>}{aElite && <button type="button" onClick={aElite}>Elite</button>}{enlaces.map(([a, t]) => <button key={a} type="button" data-a={a} aria-current={a === va || undefined} onClick={() => lleva(a)}>{t}</button>)}</nav>
      <button type="button" className="sn-entra" onClick={cuenta} aria-label={yo ? `Abrir la app de ${yo.nombre}` : 'Iniciar sesión'}>{yo ? <i>{yo.nombre[0]}</i> : <UserRound size={19} />}<span>{yo ? yo.nombre.split(' ')[0] : 'Iniciar sesión'}</span></button>
      <button type="button" className="sn-cita" onClick={pide}>Agenda tu visita</button>
      <button type="button" className="sn-menu" aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={abierto} onClick={() => setAbierto((x) => !x)}>{abierto ? <X size={23} /> : <Menu size={23} />}</button>
      {abierto && <div className="sn-panel"><Vidrio radio={32} bisel={28} grueso={40} borroso={13} />{alInicio && <button type="button" onClick={() => { setAbierto(false); alInicio(); }}>Inicio</button>}{aElite && <button type="button" onClick={() => { setAbierto(false); aElite(); }}>Elite</button>}{enlaces.map(([a, t]) => <button key={a} type="button" onClick={() => lleva(a)}>{t}</button>)}<div><button type="button" className="sn-pildora" onClick={cuenta}>{yo ? 'Abrir mi app' : 'Iniciar sesión'}</button><button type="button" className="sn-pildora llena" onClick={pide}>Agenda tu visita</button></div></div>}
    </header>
  );
}
