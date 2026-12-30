/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef } from 'react';

// Lo que comparten la portada y el sitio: letra, reloj de animación, avance del scroll y cómo se usa el logo.
export const tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mezcla = (a, b, t) => a + (b - a) * t;
export const suave = (t) => { const x = tope(t); return x * x * x * (x * (x * 6 - 15) + 10); };
export const tramo = (p, a, b) => tope((p - a) / (b - a));
export const QUIETO = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Los títulos van en «Templo», una letra propia dibujada con las reglas de las ocho letras del logo (public/santuario/letra, se carga en santuario.css). Lo demás, en Mona Sans.
export function cargarLetras() {
  if (typeof document === 'undefined' || document.getElementById('letras-santuario')) return;
  const l = document.createElement('link'); l.id = 'letras-santuario'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,300..900&display=swap'; document.head.appendChild(l);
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

/** Cómo se usa el logo: integrado en el sitio (portada y cierre) o solo en la barra de arriba. `?logo=barra` enseña la segunda. Se decide al abrir. */
const LOGO = typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('logo');
export const integrado = () => LOGO !== 'barra';
/** Baja hasta una parte de la página que se está viendo. */
export const baja = (a) => document.getElementById(a)?.scrollIntoView({ behavior: QUIETO() ? 'auto' : 'smooth' });
