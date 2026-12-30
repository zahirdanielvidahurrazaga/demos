/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef } from 'react';

// Lo que usa la portada: letra, reloj de animación, avance del scroll y encabezado.
export const tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mezcla = (a, b, t) => a + (b - a) * t;
export const suave = (t) => { const x = tope(t); return x * x * x * (x * (x * 6 - 15) + 10); };
export const tramo = (p, a, b) => tope((p - a) / (b - a));
export const QUIETO = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function cargarLetras() {
  if (typeof document === 'undefined' || document.getElementById('letras-santuario')) return;
  const l = document.createElement('link'); l.id = 'letras-santuario'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,300..900&family=Teko:wght@500..600&display=swap'; document.head.appendChild(l);
}

/** Corre `fn(dt, t)` en cada cuadro (dt en segundos). Se detiene con la pestaña oculta. */
export function useCiclo(fn) {
  const ultima = useRef(fn);
  useEffect(() => { ultima.current = fn; });
  useEffect(() => {
    let id = 0; let antes = performance.now(); const t0 = antes;
    const paso = (ahora) => { const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora; ultima.current(dt, (ahora - t0) / 1000); id = requestAnimationFrame(paso); };
    id = requestAnimationFrame(paso); return () => cancelAnimationFrame(id);
  }, []);
}

/** De 0 a 1: cuánto se ha bajado dentro de una sección alta con su escena fija. */
export function avance(el) {
  if (!el) return 0;
  const r = el.getBoundingClientRect(); const largo = r.height - window.innerHeight; return largo > 0 ? tope(-r.top / largo) : 0;
}

/** Para capturas: ?p=0.4 fija cuánto se ha bajado y ?limpio=1 quita la barra de KaiZen. */
const enDireccion = (c) => { const v = new URLSearchParams(window.location.search).get(c); return v === null || v === '' ? null : Number(v) || 0; };
export const fijo = () => { const v = enDireccion('p'); return v === null ? null : tope(v); };
export const limpio = () => enDireccion('limpio') !== null;

/** Lleva a la página de una sucursal (`de`) y, si se pide, a una parte de ella (`a`: horarios, planes, coaches o llegar). */
export const ir = (a, de) => window.dispatchEvent(new CustomEvent('sn-ir', { detail: { a, de } }));

const ENLACES = [['santuario', 'Santuario'], ['elite', 'Elite'], ['cancun', 'Cancún']];
export function Cabeza({ marca, className = '', alIr, alBoton }) {
  return (
    <header className={`sn-cab ${className}`}>
      <span className="sn-marca">{marca}</span>
      <nav>{ENLACES.map(([id, n]) => <button key={id} type="button" onClick={() => alIr(id)}>{n}</button>)}</nav>
      <button type="button" className="sn-cita" onClick={alBoton}>Agenda tu visita</button>
    </header>
  );
}
