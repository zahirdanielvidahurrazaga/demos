import { useEffect, useEffectEvent, useSyncExternalStore } from 'react';

// EL TELÉFONO DE LA CLIENTA. En compu, «Tu clienta» se ve dentro de un teléfono (Escenario.jsx) y adentro corre la MISMA demo en un
// <iframe> de 393 puntos: así todo lo que mide la pantalla (hojas, barra de abajo, café, eventos) se porta como en un celular de verdad.
// El de adentro se reconoce por el nombre de su ventana, que no se pierde al ir y volver de la pasarela de prueba.
export const NOMBRE = 'alma-telefono';
export const EN_TELEFONO = typeof window !== 'undefined' && window.name === NOMBRE && window.parent !== window;
export const ALTO_ESTADO = 54; // hora, isla y batería

const CEL = '(max-width: 600px)';
const oye = (f) => { const m = window.matchMedia(CEL); m.addEventListener('change', f); return () => m.removeEventListener('change', f); };
export const useCelular = () => useSyncExternalStore(oye, () => window.matchMedia(CEL).matches, () => false);

/** Recados entre la página y el teléfono: { ir: 'agenda' } hacia adentro, { vista, ritmo } hacia afuera. */
export const manda = (ventana, dato) => ventana?.postMessage({ alma: dato }, window.location.origin);
export function useRecados(alLlegar, activo = true) {
  const llega = useEffectEvent((e) => { if (e.origin === window.location.origin && e.data?.alma) alLlegar(e.data.alma, e.source); });
  useEffect(() => { if (!activo) return undefined; window.addEventListener('message', llega); return () => window.removeEventListener('message', llega); }, [activo]);
}

// La clase que se escogió en el sitio viaja al teléfono por aquí (una sola vez).
const CLAVE = 'alma_clase_sitio';
export const guardaClase = (c) => { try { if (c) sessionStorage.setItem(CLAVE, JSON.stringify(c)); else sessionStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ } };
export const leeClase = () => { try { return JSON.parse(sessionStorage.getItem(CLAVE)); } catch { return null; } };
