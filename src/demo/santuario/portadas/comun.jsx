/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

// Lo que comparten las tres portadas: letra, reloj de animación, avance del scroll, encabezado y el cambiador de abajo.

export const tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mezcla = (a, b, t) => a + (b - a) * t;
export const suave = (t) => { const x = tope(t); return x * x * x * (x * (x * 6 - 15) + 10); };
export const tramo = (p, a, b) => tope((p - a) / (b - a));
export const QUIETO = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function cargarLetras() {
  if (typeof document === 'undefined' || document.getElementById('letras-santuario')) return;
  const l = document.createElement('link'); l.id = 'letras-santuario'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&family=Geist:wght@300..700&family=Mona+Sans:wdth,wght@75..125,300..900&family=Teko:wght@500..600&display=swap';
  document.head.appendChild(l);
}

/** Corre `fn(dt, t)` en cada cuadro (dt en segundos). Se detiene con la pestaña oculta. */
export function useCiclo(fn) {
  const ultima = useRef(fn);
  useEffect(() => { ultima.current = fn; });
  useEffect(() => {
    let id = 0; let antes = performance.now(); const t0 = antes;
    const k = grabando() || 1;
    const paso = (ahora) => {
      const dt = Math.min(0.05, (ahora - antes) / 1000) * k; antes = ahora; ultima.current(dt, ((ahora - t0) / 1000) * k);
      if (k !== 1) document.getAnimations().forEach((a) => { if (a.playbackRate !== k) a.playbackRate = k; });
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, []);
}

/** De 0 a 1: cuánto se ha bajado dentro de una sección alta con su escena fija. */
export function avance(el) {
  if (!el) return 0;
  const r = el.getBoundingClientRect(); const largo = r.height - window.innerHeight;
  return largo > 0 ? tope(-r.top / largo) : 0;
}

/** El avance también se puede fijar en la dirección (?p=0.4): sirve para tomar capturas de un momento exacto. */
const enDireccion = (c) => { const v = new URLSearchParams(window.location.search).get(c); return v === null || v === '' ? null : Number(v) || 0; };
export const fijo = () => { const v = enDireccion('p'); return v === null ? null : tope(v); };
/** Para grabar: ?grabar=0.08 corre la portada sola y en cámara lenta (8 % de su velocidad). ?limpio=1 quita el cambiador de abajo. */
export const grabando = () => enDireccion('grabar'); export const limpio = () => enDireccion('limpio') !== null || grabando() !== null;
export const recorrido = (t) => tope((t - 0.9) / 5.4);

export function avisar(texto = 'Esta parte se arma cuando escojas la portada') { window.dispatchEvent(new CustomEvent('sn-aviso', { detail: texto })); }

/** Lleva a una parte del sitio: sucursales, horarios, planes o coaches. */
export const ir = (a, de) => window.dispatchEvent(new CustomEvent('sn-ir', { detail: { a, de } }));

export function Cabeza({ marca, enlaces = ['Sucursales', 'Horarios', 'Coaches', 'Planes'], boton = 'Agenda tu visita', className = '', oculto, alIr, alBoton }) {
  return (
    <header className={`sn-cab ${className}`} inert={oculto || undefined}>
      <span className="sn-marca">{marca}</span>
      <nav>{enlaces.map((e) => <button key={e} type="button" onClick={() => (alIr ? alIr(e) : avisar())}>{e}</button>)}</nav>
      <button type="button" className="sn-cita" onClick={() => (alBoton ? alBoton() : avisar())}>{boton}</button>
    </header>
  );
}

export function Elige({ opciones, actual, alEscoger }) {
  const [aviso, setAviso] = useState('');
  useEffect(() => {
    let id; const oir = (e) => { setAviso(e.detail); clearTimeout(id); id = setTimeout(() => setAviso(''), 2600); };
    window.addEventListener('sn-aviso', oir); return () => { clearTimeout(id); window.removeEventListener('sn-aviso', oir); };
  }, []);
  return (
    <div className="sn-elige">
      <p role="status" className={aviso ? 'si' : ''}>{aviso}</p>
      <div>
        <Link to="/" aria-label="Todas las demos"><ArrowLeft size={15} strokeWidth={2.2} /></Link>
        {opciones.map((o, i) => <button key={o.id} type="button" aria-pressed={o.id === actual} onClick={() => alEscoger(o.id)}><i>{i + 1}</i>{o.nombre}</button>)}
      </div>
    </div>
  );
}
