import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { UserRound } from 'lucide-react';
import { baja } from '../portadas/comun';
import { pideEntrar } from './Entrar';
import { pideVisita } from './Visita';
import Vidrio from './vidrio/Vidrio';
import { LogoBarra, Rayo } from './piezas';
import { cuentaDe, useSesion } from '../app/sesion';

// LA BARRA DE ARRIBA. Una sola pieza de vidrio que flota (Zahir, 29-dic: «liquid glass real como el de iPhone») y solo con lo esencial (31-dic: «tiene muchos elementos y la siento muy atascada»): logo, tres enlaces,
// «Agenda tu visita» y el menú. Lo demás vive en el menú, que no es otra ventana: la misma barra crece hacia abajo. En compu, cada renglón enseña su foto. La cuenta va al pie del menú; con sesión abierta, su inicial sale en la barra.
// `enlaces` = todas las partes [id, nombre, foto, de qué lado se recorta]; `fijos` = las que van en la barra. Una gota marca la parte que se está viendo. Las letras se vuelven oscuras cuando lo que pasa por debajo es claro.
const FILA = 62; // alto de la barra cerrada
const claro = (c) => { const m = c.match(/[\d.]+/g)?.map(Number); return m && (m.length < 4 || m[3] > 0.5) ? (m[0] * 0.3 + m[1] * 0.59 + m[2] * 0.11) / 255 : null; };

/** Qué parte se está viendo y si el fondo que pasa por debajo de la barra es claro. */
function useDonde(barra, enlaces) {
  const [v, setV] = useState({ va: '', dia: false });
  useEffect(() => {
    let id = 0; const f = () => {
      id = 0; const r = barra.current?.getBoundingClientRect(); if (!r) return; const y = r.top + FILA / 2; let luz = 0;
      document.querySelectorAll('.sn-rol :is(main, section, footer)').forEach((s) => { const q = s.getBoundingClientRect(); if (q.top <= y && q.bottom >= y) { const l = claro(getComputedStyle(s).backgroundColor); if (l !== null) luz = l; } });
      const mitad = window.innerHeight * 0.45; let va = ''; enlaces.forEach(([a]) => { const q = document.getElementById(a)?.getBoundingClientRect(); if (q && q.top < mitad && q.bottom > r.top + FILA) va = a; });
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
/** La foto del renglón señalado. La nueva sube encima de la anterior. */
function Fotos({ de: [id, , foto, lado = 50] }) {
  const [pila, setPila] = useState([{ id, foto, lado }]); const ultima = pila[pila.length - 1]; if (ultima.id !== id) setPila([ultima, { id, foto, lado }]);
  return <div className="sn-fotos" aria-hidden="true">{pila.map((f) => <img key={f.id} src={f.foto} alt="" draggable="false" style={{ objectPosition: `${f.lado}% 50%` }} />)}</div>;
}

export default function Cabeza({ de = 'santuario', enlaces, fijos, alInicio, aElite, visita }) {
  const [abierto, setAbierto] = useState(false); const [quieta, setQuieta] = useState(true); const [alto, setAlto] = useState(0); const [ve, setVe] = useState(null);
  const barra = useRef(null); const nav = useRef(null); const dentro = useRef(null); const boton = useRef(null); const { va, dia } = useDonde(barra, enlaces); const yo = cuentaDe(useSesion());
  // todos los renglones del menú: el inicio o Elite primero, y luego las partes de la página
  const todos = [alInicio && ['inicio', 'Inicio', '/santuario/secciones/abierto.webp', 50, alInicio], aElite && ['elite', 'Elite', '/santuario/lugares/elite-h.webp', 0, aElite], ...enlaces].filter(Boolean); const ido = ve ?? (va || todos[0][0]);
  const cambia = (x) => { setAbierto(x); setQuieta(false); setVe(null); };
  useEffect(() => { if (abierto || quieta) return undefined; const t = setTimeout(() => setQuieta(true), 620); return () => clearTimeout(t); }, [abierto, quieta]); // el doblez de la luz se apaga mientras crece y vuelve al cerrarse
  useEffect(() => { const o = new ResizeObserver(() => setAlto(dentro.current?.offsetHeight ?? 0)); o.observe(dentro.current); return () => o.disconnect(); }, []);
  useEffect(() => { if (!abierto) return undefined; const k = (e) => { if (e.key === 'Escape') { setAbierto(false); setQuieta(false); boton.current?.focus(); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [abierto]);
  const lleva = (a) => { if (abierto) cambia(false); requestAnimationFrame(() => baja(a)); }; const pide = () => { if (abierto) cambia(false); pideVisita(visita); }; const cuenta = () => { if (abierto) cambia(false); pideEntrar({ de }); };
  return (
    <header ref={barra} className={`sn-cab ${de} ${dia ? 'dia' : ''} ${abierto ? 'abierta' : ''}`} style={{ '--alto': `${alto}px` }}>
      <i className="sn-velo" onClick={() => cambia(false)} />
      <Vidrio radio={31} bisel={26} grueso={44} borroso={abierto ? 26 : 5} vivo={quieta} />
      <div className="sn-fila">
        <button type="button" className="sn-logo" aria-label={alInicio ? 'Ir al inicio de Santuario' : 'Subir al principio'} onClick={() => { if (abierto) cambia(false); if (alInicio) alInicio(); else window.scrollTo({ top: 0, behavior: 'smooth' }); }}><LogoBarra de={de} /></button>
        <nav ref={nav} aria-label="Lo principal"><Gota nav={nav} va={abierto ? '' : va} />{aElite && <button type="button" onClick={aElite}><Rayo />Elite</button>}{enlaces.filter(([a]) => fijos.includes(a)).map(([a, t]) => <button key={a} type="button" data-a={a} aria-current={a === va || undefined} onClick={() => lleva(a)}>{t}</button>)}</nav>
        <div className="sn-der">
          {yo && <button type="button" className="sn-yo" onClick={cuenta} aria-label={`Abrir la app de ${yo.nombre}`}>{yo.nombre[0]}</button>}
          <button type="button" className="sn-cita" onClick={pide}>Agenda tu visita</button>
          <button ref={boton} type="button" className="sn-menu" aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={abierto} aria-controls="sn-abre" onClick={() => cambia(!abierto)}><i /><i /></button>
        </div>
      </div>
      <div id="sn-abre" className="sn-abre" inert={!abierto}>
        <div ref={dentro} className="sn-dentro">
          <div className="sn-lista">
            <ul onPointerLeave={() => setVe(null)}>{todos.map(([a, t, , , ir], i) => <li key={a} style={{ '--i': i }}><button type="button" className={a === ido ? 'va' : ''} aria-current={a === va || undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && setVe(a)} onFocus={() => setVe(a)} onClick={() => { if (ir) { cambia(false); ir(); } else lleva(a); }}>{t}{a === 'elite' && <Rayo />}</button></li>)}</ul>
            <div className="sn-pie"><button type="button" className="sn-pildora" onClick={cuenta}><UserRound size={18} />{yo ? 'Abrir mi app' : 'Iniciar sesión'}</button><button type="button" className="sn-pildora llena" onClick={pide}>Agenda tu visita</button></div>
          </div>
          {!quieta && <Fotos de={todos.find(([a]) => a === ido)} />}
        </div>
      </div>
    </header>
  );
}
