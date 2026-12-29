/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from 'react';
import { MARCAS } from '../marcas';

// Lo que comparten las secciones del sitio.

/** La palabra SANTUARIO o ELITE en trazos, con las mismas letras de la portada. */
export function Marca({ de, className = '' }) {
  const { w, letras } = MARCAS[de];
  return <svg className={`st-marca ${className}`} viewBox={`0 0 ${w} 100`} role="img" aria-label={de === 'elite' ? 'Elite' : 'Santuario'}>{letras.map((d, i) => <path key={i} d={d} fillRule="evenodd" style={{ '--i': i }} />)}</svg>;
}

/** Prende una sección cuando ya se asomó. Una sola vez. */
export function useAsoma(margen = '0px 0px -22% 0px') {
  const ref = useRef(null); const [si, setSi] = useState(false);
  useEffect(() => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSi(true); o.disconnect(); } }, { rootMargin: margen }); o.observe(ref.current); return () => o.disconnect(); }, [margen]);
  return [ref, si ? 'asoma' : ''];
}

// La hora de Puebla, no la del equipo de quien abre la página. Lunes = 0.
export function ahora() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { dia: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), min: Number(p.hour) * 60 + Number(p.minute) };
}
export function useAhora() { const [v, setV] = useState(ahora); useEffect(() => { const i = setInterval(() => setV(ahora()), 20000); return () => clearInterval(i); }, []); return v; }
export const enMin = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };

/** Las clases de un día: [[entra, sale, qué, nota]]. Los viernes Elite no tiene las de la tarde. */
export function clasesDe(s, dia) {
  if (dia === 6) return s.clases.domingo; if (dia === 5) return s.clases.sabado;
  return s.clases.semana.filter(([, , , nota]) => !(dia === 4 && nota === 'sin viernes'));
}
/** La próxima clase desde este momento, aunque sea otro día. */
export function proxima(s, { dia, min }) {
  for (let d = 0; d < 8; d += 1) { const k = (dia + d) % 7; const c = clasesDe(s, k).find(([e]) => d > 0 || enMin(e) > min); if (c) return { dia: k, faltan: d, clase: c }; }
  return null;
}
