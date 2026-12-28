import { useEffect, useId, useRef } from 'react';
import { orilla } from './marcaRitmos';

// LAS ESTAMPAS — cuatro calcomanías troqueladas, una por cada insignia de la app (badges_config). Se arrastran; al acercarte se les
// despega una esquina: el doblez es la misma silueta reflejada sobre la diagonal x + y = K (K chica = más despegada).
const rosa = '#ffa4b9'; const azul = '#3148dc'; const vino = '#6d1a2e'; const jito = '#f8431f'; const sol = '#ffd23f'; const hueso = '#fffaf3';
const aro = (r, id) => <path id={id} d={`M120 120m${-r} 0a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0`} fill="none" />;
const FLAMA = 'M124 14C132 50 182 74 190 124C197 172 164 204 120 204C76 204 43 172 51 126C55 104 70 92 75 68C87 80 94 88 99 98C110 74 119 46 124 14Z';
const CINTA = 'M10 176q27-20 55 0t55 0t55 0t55 0v38q-27 20-55 0t-55 0t-55 0t-55 0z';
const Cinta = ({ id, color, tinta, children, largo }) => <><path d={CINTA} fill={color} /><path id={id} d="M10 203q27-20 55 0t55 0t55 0t55 0" fill="none" /><text fontSize="25" fontWeight="850" fill={tinta} letterSpacing="-.6"><textPath href={`#${id}`} startOffset="50%" textAnchor="middle" textLength={largo}>{children}</textPath></text></>;
const blob = (n, a, r, x, y, s) => <path d={orilla(n, a, r)} transform={`translate(${x} ${y}) scale(${s})`} />;
const ESTAMPAS = [
  { t: 'Primer paso', meta: 'Tu primera clase', x: '6%', y: '9%', giro: -12, sil: () => <path d={orilla(18, 5, 95)} transform="translate(10 10) scale(1.1)" />, arte: (id) => <><path d={orilla(18, 5, 95)} transform="translate(10 10) scale(1.1)" fill={rosa} /><circle cx="120" cy="120" r="66" fill={jito} />{aro(79, `${id}a`)}<text fontSize="20" fontWeight="800" fill="#551022"><textPath href={`#${id}a`} textLength="488">Primer paso ∿ Tu primera clase ∿ </textPath></text><text x="117" y="160" fontSize="116" fontWeight="900" textAnchor="middle" fill={hueso} letterSpacing="-6">1</text></> },
  { t: 'Fuego continuo', meta: 'Tres clases en una semana', x: '61%', y: '3%', giro: 9, sil: () => <><path d={FLAMA} /><path d={CINTA} /></>, arte: (id) => <><path d={FLAMA} fill={vino} /><path d={FLAMA} fill={jito} transform="translate(26 45) scale(.78)" /><path d={FLAMA} fill={sol} transform="translate(56 92) scale(.53)" /><text x="119" y="177" fontSize="62" fontWeight="900" textAnchor="middle" fill={vino}>3</text><Cinta id={`${id}c`} color={azul} tinta={hueso} largo="186">Fuego continuo</Cinta></> },
  { t: 'Constancia', meta: 'Diez clases', x: '34%', y: '22%', giro: -5, sil: () => <circle cx="120" cy="120" r="108" />, arte: (id) => <><circle cx="120" cy="120" r="108" fill={azul} />{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2; return <circle key={i} cx={120 + 88 * Math.cos(a)} cy={120 + 88 * Math.sin(a)} r="12.5" fill={i % 2 ? rosa : sol} />; })}<text x="117" y="139" fontSize="92" fontWeight="900" textAnchor="middle" fill={hueso} letterSpacing="-7">10</text><path id={`${id}b`} d="M66 146a62 62 0 0 0 108 0" fill="none" /><text fontSize="19" fontWeight="800" fill={rosa}><textPath href={`#${id}b`} startOffset="50%" textAnchor="middle">Constancia</textPath></text></> },
  { t: 'Explora', meta: 'Clase con tres coaches', x: '81%', y: '21%', giro: 12, sil: () => <>{blob(8, 9, 88, 14, 62, .62)}{blob(12, 6, 92, 102, 62, .62)}{blob(16, 5, 93, 56, 4, .62)}<path d={CINTA} /></>, arte: (id) => <><g fill={jito}>{blob(8, 9, 88, 14, 62, .62)}</g><g fill={vino}>{blob(12, 6, 92, 102, 62, .62)}</g><g fill={rosa}>{blob(16, 5, 93, 56, 4, .62)}</g>{[['a', 72, 144, hueso], ['s', 168, 144, rosa], ['r', 119, 86, '#551022']].map(([l, x, y, c]) => <text key={l} x={x} y={y} fontSize="74" fontWeight="900" textAnchor="middle" fill={c}>{l}</text>)}<Cinta id={`${id}c`} color={sol} tinta="#551022" largo="92">Explora</Cinta></> },
];

let encima = 5;   // la última que tocas queda arriba de las demás
function Estampa({ e, quieto }) {
  const id = useId().replace(/[^a-z0-9]/gi, ''); const ref = useRef(null); const m = useRef({ x: 0, y: 0, de: null, K: 520, meta: 520, c: 0 });
  const pinta = () => { const q = m.current; q.K += (q.meta - q.K) * (quieto ? 1 : 0.16); const K = q.K; const el = ref.current; if (!el) return; const plana = q.meta > 500 && Math.abs(q.meta - K) < 1; el.querySelector('[data-todo]').setAttribute('clip-path', plana ? 'none' : `url(#${id}k)`); el.querySelectorAll('[data-doblez], [data-sombra]').forEach((z) => { z.style.display = plana ? 'none' : ''; }); el.querySelector('[data-corte]').setAttribute('d', `M-60-60H${K + 60}L-60 ${K + 60}Z`); el.querySelector('[data-doblez]').setAttribute('transform', `matrix(0 -1 -1 0 ${K} ${K})`); el.querySelector('[data-sombra]').setAttribute('transform', `translate(${K / 2 - 120} ${K / 2 - 120})`); if (Math.abs(q.meta - K) > 0.3) q.c = requestAnimationFrame(pinta); else q.c = 0; };
  const va = (k) => { const q = m.current; q.meta = k; if (!q.c) q.c = requestAnimationFrame(pinta); };
  useEffect(() => { const q = m.current; pinta(); return () => { cancelAnimationFrame(q.c); q.c = 0; }; }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const baja = (ev) => { const q = m.current; q.de = [ev.clientX - q.x, ev.clientY - q.y]; ev.currentTarget.setPointerCapture(ev.pointerId); encima += 1; ev.currentTarget.style.zIndex = encima; ev.currentTarget.dataset.arriba = 'true'; va(330); };
  const mueve = (ev) => { const q = m.current; const b = ev.currentTarget.getBoundingClientRect(); ev.currentTarget.style.setProperty('--luz', `${((ev.clientX - b.left) / b.width) * 160 - 80}px`); if (!q.de) return; q.x = ev.clientX - q.de[0]; q.y = ev.clientY - q.de[1]; ref.current.style.translate = `${q.x}px ${q.y}px`; };
  const suelta = (ev) => { m.current.de = null; delete ev.currentTarget.dataset.arriba; va(ev.pointerType === 'mouse' ? 338 : 520); };
  return (
    <div ref={ref} className="mk-estampa" role="img" aria-label={`Estampa ${e.t}: ${e.meta.toLowerCase()}`} style={{ left: e.x, top: e.y, '--giro': `${e.giro}deg` }} onPointerEnter={(ev) => ev.pointerType === 'mouse' && va(338)} onPointerLeave={() => !m.current.de && va(520)} onPointerDown={baja} onPointerMove={mueve} onPointerUp={suelta} onPointerCancel={suelta}>
      <svg viewBox="-12 -12 264 264" aria-hidden="true">
        <defs><clipPath id={`${id}k`}><path data-corte="" /></clipPath><clipPath id={`${id}s`}>{e.sil()}</clipPath><linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop offset=".3" stopColor="#fff" stopOpacity="0" /><stop offset=".47" stopColor="#fff" stopOpacity=".34" /><stop offset=".53" stopColor="#fff" stopOpacity=".1" /><stop offset=".62" stopColor="#fff" stopOpacity="0" /></linearGradient><linearGradient id={`${id}d`} gradientUnits="userSpaceOnUse" x1="120" y1="120" x2="86" y2="86"><stop offset="0" stopColor="#000" stopOpacity=".3" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient></defs>
        <g data-todo="">
          <g fill="#fff" stroke="#fff" strokeWidth="17" strokeLinejoin="round">{e.sil()}</g>{e.arte(id)}
          <g clipPath={`url(#${id}s)`}><rect className="mk-brillo" x="-60" y="-60" width="360" height="360" fill={`url(#${id}g)`} /><g data-sombra=""><path d="M330-90L-90 330L-130 290L290-130Z" fill={`url(#${id}d)`} /></g></g>
          <g data-doblez="" fill="#efe9df" stroke="#efe9df" strokeWidth="17" strokeLinejoin="round">{e.sil()}</g>
        </g>
      </svg>
    </div>
  );
}

export const Estampas = ({ quieto }) => ESTAMPAS.map((e) => <Estampa key={e.t} e={e} quieto={quieto} />);
export const Metas = () => <ul className="mk-metas">{ESTAMPAS.map((e) => <li key={e.t}><b>{e.t}</b><span>{e.meta}</span></li>)}</ul>;

/** Una estampa quieta, para la app: la insignia que ya ganaste o su hueco en el álbum. Las que cree el estudio con otro nombre salen con su dibujo. */
export function EstampaFija({ nombre, dibujo, ganada }) {
  const id = useId().replace(/[^a-z0-9]/gi, ''); const e = ESTAMPAS.find((x) => x.t === nombre); const sil = e ? e.sil() : <path d={orilla(16, 5, 95)} transform="translate(10 10) scale(1.1)" />;
  return (
    <span className="ak-estampa" data-falta={!ganada} aria-hidden="true"><svg viewBox="-12 -12 264 264">
      {ganada ? <><g fill="#fff" stroke="#fff" strokeWidth="17" strokeLinejoin="round">{sil}</g>{e ? e.arte(id) : <><g fill={azul}>{sil}</g><text x="120" y="152" fontSize="90" textAnchor="middle">{dibujo || '★'}</text></>}</>
        : <><g fill="var(--ar)" stroke="var(--ar2)" strokeWidth="9" strokeLinejoin="round">{sil}</g><g fill="none" stroke="var(--s)" strokeWidth="3" strokeDasharray="3 9" strokeLinecap="round">{sil}</g></>}
    </svg></span>
  );
}
