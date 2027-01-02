/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from 'react';
import { elReloj } from './fecha';
import { LOGOS, PALABRAS, ROJO } from '../marcas';

// Lo que comparten las secciones del sitio.

/** SANTUARIO o ELITE en trazos, en grande y sin lo demás del logo. */
export function Marca({ de, className = '' }) {
  const { w, h, letras } = PALABRAS[de];
  return <svg className={`st-marca ${className}`} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={de === 'elite' ? 'Elite' : 'Santuario'}>{letras.map((d, i) => <path key={i} d={d} fillRule="evenodd" style={{ '--i': i }} />)}</svg>;
}
/** La aguja del logo, sola. */
export function Simbolo({ className = '' }) { const { w, h, aguja, punto: [x, y, r] } = LOGOS.simbolo; return <svg className={className} viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><path d={aguja} fill="currentColor" /><circle cx={x} cy={y} r={r} fill={ROJO} /></svg>; }
/** El rayo de su lema, solo. Es la seña de Elite: va en rojo en las portadas de sus historias. */
export function Rayo({ className = '' }) { return <svg className={`st-rayo ${className}`} viewBox="376.9 346.4 68.8 53.1" aria-hidden="true"><path d={LOGOS.elite.rayo} fill={ROJO} /></svg>; }
/** El logo completo, tal como lo usan. */
export function Logo({ de = 'santuario', className = '' }) {
  const l = LOGOS[de]; const e = de === 'elite';
  return (
    <svg className={`st-logo ${className}`} viewBox={`0 0 ${l.w} ${l.h}`} role="img" aria-label={e ? 'Elite by Santuario, build your own temple' : 'Santuario Calisthenics, build your own temple'}>
      <g fill="currentColor">{!e && <path d={l.aguja} />}{l.letras.map((d, i) => <path key={i} d={d} fillRule="evenodd" />)}<path d={l.lema} fillRule="evenodd" /><path d={l.rayo} /></g>
      <g fill={ROJO}>{e ? <path d={l.by} fillRule="evenodd" /> : <><circle cx={l.punto[0]} cy={l.punto[1]} r={l.punto[2]} /><path d={l.calis} fillRule="evenodd" /></>}</g>
    </svg>
  );
}
/** El logo de la barra de arriba: en una línea, para que se lea chico. */
export function LogoBarra({ de }) { return <span className={`st-lb ${de}`}>{de === 'elite' ? <><Rayo /><Marca de="elite" /></> : <><Simbolo /><Marca de="santuario" />{de === 'cancun' && <b>Cancún</b>}</>}</span>; }

/** El encabezado de cada parte del sitio: de qué se trata y un párrafo que lo explica. Todas empiezan igual. */
export function Titulo({ children, texto, nivel = 'h2' }) { const H = nivel; return <header className="st-tit"><H>{children}</H>{texto && <p>{texto}</p>}</header>; }

/** Prende una sección cuando ya se asomó. Una sola vez. */
export function useAsoma(margen = '0px 0px -22% 0px') {
  const ref = useRef(null); const [si, setSi] = useState(false);
  useEffect(() => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSi(true); o.disconnect(); } }, { rootMargin: margen }); o.observe(ref.current); return () => o.disconnect(); }, [margen]);
  return [ref, si ? 'asoma' : ''];
}

// La hora de Puebla, no la del equipo de quien abre la página. Lunes = 0.
export function ahora() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(elReloj()).map((x) => [x.type, x.value]));
  return { dia: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), min: Number(p.hour) * 60 + Number(p.minute) };
}
export function useAhora() { const [v, setV] = useState(ahora); useEffect(() => { const i = setInterval(() => setV(ahora()), 20000); return () => clearInterval(i); }, []); return v; }
export const enMin = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };

/** Las clases de un día: [[entra, sale, qué, nota]]. Los viernes Elite no tiene las de la tarde. */
export function clasesDe(s, dia) {
  if (dia === 6) return s.clases.domingo; if (dia === 5) return s.clases.sabado;
  return s.clases.semana.filter(([, , , nota]) => !(dia === 4 && nota === 'sin viernes'));
}
/** La próxima clase desde este momento, aunque sea otro día. `cierra(d)` dice si dentro de d días está cerrado. */
export function proxima(s, { dia, min }, cierra = () => null) {
  for (let d = 0; d < 8; d += 1) { const k = (dia + d) % 7; const c = !cierra(d) && clasesDe(s, k).find(([e]) => d > 0 || enMin(e) > min); if (c) return { dia: k, faltan: d, clase: c }; }
  return null;
}
