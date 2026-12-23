import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { horaDe } from '../datos';
import { Flama } from '../marca';
import { useReloj } from './usar';
import '../versiones/hojas.css';
import '../versiones/calendario.css';
import './centro.css';

// ─────────────────────────────────────────────────────────────────────────────
// CENTRO DE CONTROL (23-dic-2026) — el marco de Anfitrión y Dueño, con la misma
// voz que «Las fechas» y la taquilla: papel, tinta, Cormorant, cajas blancas.
// A la izquierda cada aspecto del trabajo con su DATO VIVO (en tableta y celular
// es una barra pegada arriba): se sabe cómo va todo sin abrir nada. El punto
// rojo dice dónde hace falta alguien.
// ─────────────────────────────────────────────────────────────────────────────

function Hora() {
  const t = useReloj(1000);
  return <time>{horaDe(t)}</time>;
}

export default function Centro({ quien, nombre, secciones, sec, alCambiar, children }) {
  const riel = useRef(null);
  const ir = (k) => {
    alCambiar(k);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  // en celular la barra se desliza: que el aspecto abierto siempre quede a la vista
  useEffect(() => {
    const nav = riel.current; const b = nav?.querySelector('.on');
    if (b && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
  }, [sec]);
  return (
    <div className="hj ct">
      <div className="ct-riel">
        <header className="ct-quien">
          <Flama alto={34} />
          <div><b>{quien}</b><span>{nombre}, <Hora /></span></div>
        </header>
        <nav ref={riel} aria-label={`Aspectos de ${quien}`}>
          {secciones.map((s) => (
            <button key={s.k} type="button" className={s.k === sec ? 'on' : ''} aria-current={s.k === sec ? 'page' : undefined} onClick={() => ir(s.k)}>
              <b>{s.t}{s.ojo ? <i role="img" aria-label="Falta atender algo" /> : null}</b>
              <span>{s.dato}</span>
            </button>
          ))}
        </nav>
      </div>
      <main key={sec} className="ct-main">{children}</main>
    </div>
  );
}

// ── piezas ───────────────────────────────────────────────────────────────────
// el selector del calendario (Todo · Arte · Neón · Taller), con conteo opcional
export function Segmentos({ de, valor, alCambiar, que, className = '' }) {
  return (
    <div className={`cal-seg ct-seg ${className}`} role="group" aria-label={que}>
      {de.map(([k, t, n]) => (
        <button key={k} type="button" aria-pressed={valor === k} className={valor === k ? 'on' : ''} onClick={() => alCambiar(k)}>{t}{n !== undefined && <small> {n}</small>}</button>
      ))}
    </div>
  );
}

// una cifra con su explicación: el número grande en serif, como los precios
export const Dato = ({ n, children, className = '' }) => <p className={`ct-dato ${className}`}><b>{n}</b><span>{children}</span></p>;

// − n +, el mismo de la taquilla
export function Contador({ valor, alMenos, alMas, min = false, max = false, que }) {
  return (
    <div className="ct-contador" role="group" aria-label={que}>
      <button type="button" disabled={min} onClick={alMenos} aria-label={`Menos ${que}`}>−</button>
      <b aria-live="polite">{valor}</b>
      <button type="button" disabled={max} onClick={alMas} aria-label={`Más ${que}`}>+</button>
    </div>
  );
}

// barra delgada: lo hecho va pintado y lo que falta se queda a lápiz
export const Avance = ({ p, tipo = '' }) => <span className={`ct-avance ${tipo}`} aria-hidden="true"><i style={{ width: `${Math.max(0, Math.min(1, p)) * 100}%` }} /></span>;

// ── la hoja que entra de lado (en celular, de abajo): cobrar, la ficha de un cliente ──
export function Hoja({ titulo, alCerrar, pie, children }) {
  const caja = useRef(null);
  const cerrar = useRef(alCerrar);
  useEffect(() => { cerrar.current = alCerrar; }, [alCerrar]);
  useEffect(() => {
    const antes = document.activeElement; const el = caja.current;
    el.focus({ preventScroll: true });
    document.documentElement.classList.add('ob-quieta');
    const tecla = (ev) => {
      if (ev.key === 'Escape') { ev.stopPropagation(); cerrar.current(); return; }
      if (ev.key !== 'Tab') return;
      const van = [...el.querySelectorAll('button:not(:disabled), a[href], input')].filter((x) => x.getClientRects().length);
      const fin = van.at(-1);
      if (!van.length) return;
      if (ev.shiftKey && (document.activeElement === van[0] || document.activeElement === el)) { ev.preventDefault(); fin.focus(); } else if (!ev.shiftKey && document.activeElement === fin) { ev.preventDefault(); van[0].focus(); }
    };
    window.addEventListener('keydown', tecla, true);
    return () => {
      window.removeEventListener('keydown', tecla, true);
      document.documentElement.classList.remove('ob-quieta');
      antes?.focus?.({ preventScroll: true });
    };
  }, []);
  return createPortal(
    <div className="hj ct-velo" onPointerDown={(ev) => { if (ev.target === ev.currentTarget) alCerrar(); }}>
      <section ref={caja} tabIndex={-1} className="ct-hoja" role="dialog" aria-modal="true" aria-label={titulo}>
        <header><h2>{titulo}</h2><button type="button" className="tq2-cerrar" onClick={alCerrar} aria-label="Cerrar">✕</button></header>
        <div className="ct-hoja-cuerpo">{children}</div>
        {pie && <footer className="tq2-pie">{pie}</footer>}
      </section>
    </div>,
    document.body,
  );
}
