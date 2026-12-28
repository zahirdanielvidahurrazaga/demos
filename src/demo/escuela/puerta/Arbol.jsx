import { useImperativeHandle, useRef } from 'react';
import { GRADOS } from '../datos';
import { HOJA } from '../hojas';
import { lugarDe } from './hoja';

// El árbol de la puerta: una hoja por alumno, en la rama y del color de su grado.
// `grupos`: por grado, [{ a, estado: 'espera' | 'dentro' | 'salio' }] · `oculta`: ids que vienen volando
// `mueve`: grados cuya rama se sacude · `nombres`: [{ id, nota }] etiquetas junto a su hoja
// `ref.donde(id)`: dónde queda su hoja en la pantalla
export default function Arbol({ grupos, oculta = [], mueve = [], nombres = [], ref, alSenalar }) {
  const caja = useRef(null);
  const busca = (id) => { const gi = grupos.findIndex((g) => g.some((x) => x.a.id === id)); return gi < 0 ? null : { gi, a: grupos[gi].find((x) => x.a.id === id).a, l: lugarDe(gi, grupos[gi].findIndex((x) => x.a.id === id)) }; };
  useImperativeHandle(ref, () => ({
    donde(id) {
      const r = caja.current?.getBoundingClientRect(); const b = busca(id); if (!r || !b) return null;
      const k = r.width / 1000; return { x: r.left + b.l.x * k, y: r.top + b.l.y * k, largo: 27.2 * b.l.s * k, giro: b.l.giro };
    },
  }));
  return (
    <div className="am-arbol" ref={caja}>
      <img src="/escuela/arbol.svg" alt="" draggable="false" />
      <svg viewBox="0 0 1000 1500" aria-hidden="true">
        {GRADOS.map((g, gi) => (
          <g key={g.id} fill={g.papel} className={`am-rama ${mueve.includes(g.id) ? 'mueve' : ''}`}>
            {grupos[gi].map((x, i) => {
              const l = lugarDe(gi, i); const r = (l.giro * Math.PI) / 180; const b = 13.6 * l.s;
              return (
                <g key={x.a.id} transform={`translate(${(l.x - Math.cos(r) * b).toFixed(1)} ${(l.y - Math.sin(r) * b).toFixed(1)})`}>
                  <g className={`am-hojita ${oculta.includes(x.a.id) ? 'espera' : x.estado}`} style={{ '--v': `${(i * 37) % 90}px`, '--d': `${((gi * 5 + i * 7) % 12) * 0.05}s` }} onPointerEnter={() => alSenalar?.(x.a.id)} onPointerLeave={() => alSenalar?.(null)}>
                    <path d={HOJA} transform={`rotate(${l.giro}) scale(${l.s}) translate(13.6 0)`} />
                  </g>
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      {nombres.map(({ id, nota }) => { const b = busca(id); const g = b && GRADOS[b.gi]; return b && <span key={id} className={`am-arbol-nombre ${b.l.x > 560 ? 'izq' : ''}`} style={{ left: `${b.l.x / 10}%`, top: `${b.l.y / 15}%`, background: g.papel, color: g.sobre }}><b>{b.a.nombre}</b>{nota && <small>{nota}</small>}</span>; })}
    </div>
  );
}
