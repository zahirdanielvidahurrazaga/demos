import { useEffect, useEffectEvent, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, X } from 'lucide-react';
import { arrastre, liga, resorte, toque, useMovil } from './movil/gestos';
import { HojaMovil } from './movil/Capas';
import { onda, orilla, ritmoDe } from './sitio/marcaRitmos';
import { Onda } from './sitio/marcaPiezas';

// Piezas de la app y de los paneles de Alma en el estilo «A tu ritmo» (ver app.css).

/** La foto de una persona; si no tiene, su inicial adentro de un sello (el mismo lenguaje que las coaches del sitio). */
export function Avatar({ src, nombre, tam = 46, ritmo }) {
  const n = (nombre || '?').trim(); const k = [...n].reduce((s, c) => s + c.charCodeAt(0), 0); const l = 8 + (k % 4) * 4;
  return (
    <span className="ak-cara" data-ritmo={ritmo || ['soltar', 'fluir', 'activar'][k % 3]} style={{ '--w': `${tam}px` }} aria-hidden="true">
      {src ? <img src={src} alt="" /> : <svg viewBox="0 0 200 200"><path d={orilla(l, l < 10 ? 9 : 5, l < 10 ? 88 : 93)} /><text x="100" y={136} textAnchor="middle">{n[0]?.toUpperCase()}</text></svg>}
    </span>
  );
}

/** El símbolo de una clase: su onda, en el color de su intensidad. */
export function Simbolo({ titulo }) { const r = ritmoDe(titulo); return <span className="ak-simbolo" data-ritmo={r.id}><Onda r={r} w={32} h={18} grueso={3} /></span>; }

export function Hora({ h }) { return <span className="ak-hora">{h.texto}<small>{h.sufijo}</small></span>; }

/** «Desliza…»: la perilla sigue al dedo, se resiste al pasarse y al final confirma. Si la sueltas antes, regresa. Con teclado: Enter. */
export function Deslizar({ texto, alTerminar }) {
  const pista = useRef(null); const fin = useEffectEvent(() => alTerminar(pista.current));
  useEffect(() => {
    const el = pista.current; let x = 0; let ini = 0; let parar = null; const max = () => Math.max(1, el.offsetWidth - 58);
    const pon = (n) => { x = n; el.style.setProperty('--x', `${n.toFixed(1)}px`); el.style.setProperty('--v', Math.max(0, Math.min(1, n / max())).toFixed(3)); };
    const ir = (a, v = 0, op = {}) => { parar?.(); parar = resorte({ de: x, a, v, respuesta: 0.42, amort: 0.78, mueve: pon, ...op }); };
    let t = 0;
    const quita = arrastre(el, {
      eje: 'x', puede: (d, b) => Boolean(b.closest('i')), inicia: () => { parar?.(); clearTimeout(t); ini = x; },
      mueve: (d) => { const n = ini + d; pon(n < 0 ? -liga(-n, 14) : n > max() ? max() + liga(n - max(), 14) : n); },
      suelta: (d, v) => { if (x + v * 0.1 > max() * 0.78) { ir(max(), Math.max(0, v), { amort: 0.9, respuesta: 0.24 }); toque(24); t = setTimeout(() => { fin(); t = setTimeout(() => ir(0), 420); }, 130); } else ir(0, v); },
    });
    return () => { parar?.(); clearTimeout(t); quita(); };
  }, []);
  return (
    <div ref={pista} className="ak-desliza" role="button" tabIndex={0} aria-label={texto} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alTerminar(e.currentTarget); } }}>
      <span>{texto}</span><i><ArrowRight size={22} strokeWidth={2.6} /></i>
    </div>
  );
}

/** Hoja que sube desde abajo. En la app de la clienta sigue al dedo (movil/Capas.jsx); en los paneles del equipo es esta, fija. */
export function Hoja(p) { return useMovil() ? <HojaMovil {...p} /> : <HojaFija {...p} />; }
function HojaFija({ abierta, alCerrar, titulo, children, desdeArriba }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!abierta) return undefined;
    const previo = document.body.style.overflow; const antes = document.activeElement; document.body.style.overflow = 'hidden'; ref.current?.focus({ preventScroll: true });
    const tecla = (e) => { if (e.key === 'Escape') alCerrar?.(); }; window.addEventListener('keydown', tecla);
    return () => { document.body.style.overflow = previo; window.removeEventListener('keydown', tecla); antes?.focus?.({ preventScroll: true }); };
  }, [abierta]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!abierta) return null;
  const capa = document.getElementById('alma-hojas');
  const hoja = (
    <div className={`ak-velo ${desdeArriba ? 'arriba' : ''}`} onClick={(e) => e.target === e.currentTarget && alCerrar?.()}>
      <div className="ak-hoja" role="dialog" aria-modal="true" aria-label={titulo} ref={ref} tabIndex={-1} style={{ outline: 'none' }}>{children}{!desdeArriba && <button type="button" className="ak-x" aria-label="Cerrar" onClick={alCerrar}><X size={21} strokeWidth={2.4} /></button>}</div>
    </div>
  );
  return capa ? createPortal(hoja, capa) : hoja;
}

export const Aviso = ({ children, tono = 'info' }) => <p className={`ak-aviso ${tono}`} role={tono === 'error' ? 'alert' : 'status'}>{children}</p>;
export const Interruptor = ({ encendido }) => <span className="ak-switch" data-si={encendido} aria-hidden="true" />;

/** El fondo del pase: la onda de tu intensidad repetida. */
export const Trama = ({ r }) => <svg className="ak-trama" viewBox="0 0 360 380" preserveAspectRatio="none" aria-hidden="true">{Array.from({ length: 11 }, (_, i) => <path key={i} d={onda(r, 380, 54, i * 0.5)} transform={`translate(-10 ${i * 38 - 14})`} fill="none" stroke="currentColor" strokeWidth="9" />)}</svg>;
