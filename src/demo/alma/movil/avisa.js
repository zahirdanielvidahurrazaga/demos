import { useEffect, useState } from 'react';
import { EN_TELEFONO } from '../telefono/enlace';
// Un aviso corto de que algo ya quedó. En el teléfono de compu sale de la isla; en un celular de verdad baja una nota.
export const avisa = (titulo, texto = '', mal = false) => window.dispatchEvent(new CustomEvent(EN_TELEFONO ? 'alma-isla' : 'alma-nota', { detail: { titulo, texto, mal } }));

/** Escucha los avisos cortos (`avisa`) y los enseña unos segundos. */
export function useAvisoCorto(evento, ms = 2600) {
  const [a, setA] = useState(null);
  useEffect(() => { let t = 0; const f = (e) => { setA(e.detail); clearTimeout(t); t = setTimeout(() => setA(null), ms); }; window.addEventListener(evento, f); return () => { clearTimeout(t); window.removeEventListener(evento, f); }; }, [evento, ms]);
  return a;
}
