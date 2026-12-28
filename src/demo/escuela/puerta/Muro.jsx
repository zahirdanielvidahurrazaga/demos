import { useImperativeHandle, useRef } from 'react';
import { GRADOS } from '../datos';
import { ARRIBA, PISO, PORTON, ladrilloDe } from './lugares';

// El castillo de la puerta: un ladrillo por alumno, en la hilada y del color de su grado.
// `grupos`: por grado, [{ a, estado: 'espera' | 'dentro' | 'salio' }] · `oculta`: ids que todavía vienen en camino a su ladrillo
// `nombres`: [{ id, nota }] letreros junto a su ladrillo · `abierto`: el portón
// `ref.donde(id)` y `ref.porton()`: su lugar en la pantalla, { x, y, w, h }
const TORRES = [10, 1088]; const ARCO = ['#3F74DD', '#E5402F', '#FFC629', '#58BE6A'];
const BLOQUES = (() => { const l = []; const r = PORTON.w / 2 + 17; const cy = PORTON.y + PORTON.w / 2; for (let i = 0; i < 11; i += 1) { const t = Math.PI - (Math.PI * (i + 0.5)) / 11; l.push([600 + Math.cos(t) * r, cy - Math.sin(t) * r, 90 - (t * 180) / Math.PI]); } for (let i = 0; i < 4; i += 1) [-1, 1].forEach((s) => l.push([600 + s * r, cy + 16 + i * 28, 0])); return l; })();

export default function Muro({ grupos, oculta = [], nombres = [], abierto = false, ref, alSenalar }) {
  const caja = useRef(null);
  const busca = (id) => { const gi = grupos.findIndex((g) => g.some((x) => x.a.id === id)); return gi < 0 ? null : { gi, a: grupos[gi].find((x) => x.a.id === id).a, l: ladrilloDe(gi, grupos[gi].findIndex((x) => x.a.id === id), grupos[gi].length) }; };
  const lugar = (l) => { const r = caja.current?.getBoundingClientRect(); if (!r || !l) return null; const k = r.width / 1200; return { x: r.left + l.x * k, y: r.top + l.y * k, w: l.w * k, h: l.h * k }; };
  useImperativeHandle(ref, () => ({ donde: (id) => lugar(busca(id)?.l), porton: () => lugar(PORTON) }));
  return (
    <div className="cc-muro" ref={caja}>
      <svg viewBox="0 0 1200 700" aria-hidden="true">
        <path d="M0 664h1200" stroke="#E9CF98" strokeWidth="5" strokeLinecap="round" />
        {TORRES.map((x) => (
          <g key={x}><path d={`M${x + 51} 26v64`} stroke="#1B2559" strokeWidth="4" strokeLinecap="round" /><path d={`M${x + 53} 28q22-6 42 8q-20 8-42 14z`} fill="#FFC629" />
            <path d={`M${x + 51} 74q22 62 66 118q-66 18-132 0q44-56 66-118z`} fill="#E5402F" /><rect x={x} y="190" width="102" height={PISO - 190} fill="#FFF8EA" stroke="#F0E3C8" strokeWidth="2.5" /><path d={`M${x + 33} 306v-36a18 18 0 0 1 36 0v36z`} fill="#1B2559" /></g>
        ))}
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={112 + i * 114.900} y={ARRIBA - 25} width="57" height="26" fill="#FFF8EA" stroke="#F0E3C8" strokeWidth="2.5" />)}
        <rect x="112" y={ARRIBA} width="976" height={PISO - ARRIBA} fill="#F0E3C8" /><rect x="468" y={PISO - 240} width="264" height="240" fill="#FFF8EA" />
        {GRADOS.map((g, gi) => <g key={g.id} style={{ '--p': g.papel, '--f': g.id === 'p6' ? '#D3D7EE' : g.suave }}>{grupos[gi].map((x, i) => { const l = ladrilloDe(gi, i, grupos[gi].length); return <rect key={x.a.id} x={l.x} y={l.y} width={l.w} height={l.h} rx="3" className={`cc-lad ${oculta.includes(x.a.id) ? 'espera' : x.estado}`} style={{ '--d': `${((gi * 5 + i * 7) % 12) * 0.04}s` }} onPointerEnter={() => alSenalar?.(x.a.id)} onPointerLeave={() => alSenalar?.(null)} />; })}</g>)}
        <path d={`M${PORTON.x} ${PISO}V${PORTON.y + 95}a95 95 0 0 1 190 0V${PISO}z`} fill="#FFE7AE" />
        <g className={`cc-muro-hojas ${abierto ? 'abierto' : ''}`}>{[0, 1].map((s) => <g key={s}><path d={s ? `M600 ${PORTON.y}a95 95 0 0 1 95 95V${PISO}h-95z` : `M600 ${PORTON.y}a95 95 0 0 0-95 95V${PISO}h95z`} fill="#fff" /><path d={[1, 2, 3].map((k) => `M${600 + (s ? 1 : -1) * k * 23} ${PORTON.y + 16 + k * 12}V${PISO}`).join('')} stroke="#E3E7F4" strokeWidth="2.5" /><circle cx={600 + (s ? 12 : -12)} cy={PISO - 78} r="5.500" fill="#FFC629" /></g>)}</g>
        {BLOQUES.map(([x, y, g], i) => <rect key={i} x={x - 13} y={y - 13} width="26" height="26" rx="4.500" fill={ARCO[i % 4]} transform={`rotate(${g} ${x} ${y})`} />)}
      </svg>
      {nombres.map(({ id, nota }) => { const b = busca(id); const g = b && GRADOS[b.gi]; return b && <span key={id} className={`cc-muro-nombre ${b.l.x > 620 ? 'izq' : ''}`} style={{ left: `${(b.l.x + (b.l.x > 620 ? 0 : b.l.w)) / 12}%`, top: `${(b.l.y + b.l.h / 2) / 7}%`, background: g.suave, color: g.tinta }}><b>{b.a.nombre}</b>{nota && <small>{nota}</small>}</span>; })}
    </div>
  );
}
