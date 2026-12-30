import { GRUPO } from './nutricion';

// EL PLATO DEL DÍA: medio plato de verduras, un cuarto de proteína y un cuarto de cereales; las grasas buenas, en la orilla. Cada parte se llena conforme registra sus comidas.
const R = 84; const punto = (r, g) => { const a = ((g - 90) * Math.PI) / 180; return `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`; };
const rebanada = (a, b, r) => `M100 100L${punto(r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${punto(r, b)}Z`;
const PARTE = { v: [180, 360], p: [0, 90], c: [90, 180] };
export default function Plato({ van, metas, chico, children }) {
  const f = (k) => Math.min(1, metas[k] ? van[k] / metas[k] : 0);
  return (
    <div className={`np-plato ${chico ? 'chico' : ''}`} role="img" aria-label={GRUPO.map(([k, n]) => `${n}: ${van[k]} de ${metas[k]}`).join('. ')}><svg viewBox="0 0 200 200" aria-hidden="true"><circle className="np-loza" cx="100" cy="100" r="97" />
      {Object.entries(PARTE).map(([k, [a, b]]) => <g key={k} className={`np-${k}`}><path className="np-base" d={rebanada(a + 1.2, b - 1.2, R)} /><path className="np-va" d={rebanada(a + 1.2, b - 1.2, R)} style={{ transform: `scale(${f(k) ? 0.24 + 0.76 * Math.sqrt(f(k)) : 0})` }} /></g>)}
      <circle className="np-g np-aro" cx="100" cy="100" r="92" pathLength="1" transform="rotate(-90 100 100)" style={{ strokeDasharray: `${f('g')} 1` }} /></svg>{children}</div>
  );
}
