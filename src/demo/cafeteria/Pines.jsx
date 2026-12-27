import { useId } from 'react';
import { PINES_LARRY } from './larryPinesTrazos';

// Los pines del pasaporte: Larry en cada barra, como el pin del «Larry del mes» del librito.
// UPAEP = estudiante · Medicina = doctor · Paseo Bravo = globero · Huexotitla = entre sauces
// («huexotl» en náhuatl) · Centro = con casco, porque está en obra · completo = el viajero.
// Larry se dibujó plano (Codex, con el Larry final de muestra) y se calcó: scripts/barista/pines.py.
const T = '#151413'; const ORO = '#C9A24B';
export const PIN = {
  upaep: { fondo: '#86CFC6', texto: 'Larry estudiante' },
  medicina: { fondo: '#EDB23B', texto: 'Larry doctor' },
  bravo: { fondo: '#1E6B67', texto: 'Larry globero' },
  huexo: { fondo: '#E8672C', texto: 'Larry entre sauces' },
  centro: { fondo: '#F2EDE2', texto: 'Larry en obra' },
  completo: { fondo: '#F2EDE2', texto: 'Larry viajero' },
};

// Larry solo (para carteles): busto cortado abajo, sin el círculo
// (`borde`: orilla clara de calcomanía, para que la línea negra no se pierda sobre fondo oscuro)
export function LarryDe({ cual, className = '', style, borde }) {
  const p = PINES_LARRY[cual]; if (!p) return null;
  const [x0, y0, x1, y1] = p.caja; const m = borde ? 34 : 14;
  return (
    <svg className={`bc-larryde ${className}`} style={style} viewBox={`${x0 - m} ${y0 - m} ${x1 - x0 + 2 * m} ${y1 - y0 + m}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      {borde && <path transform={`translate(0 ${p.alto}) scale(1 -1)`} d={p.capas[0][1]} fill={borde} stroke={borde} strokeWidth="56" strokeLinejoin="round" />}
      <Capas p={p} />
    </svg>
  );
}
function Capas({ p }) {
  return <g transform={`translate(0 ${p.alto}) scale(1 -1)`}>{p.capas.map(([c, d], i) => <path key={i} d={d} fill={c === 'lana' ? '#FFFDF8' : c === 'tinta' ? T : c} />)}</g>;
}

const R = 42; const CX = 50; const CY = 60;
const corte = `M-20 -20H120V${CY}H${CX + R}A${R} ${R} 0 0 1 ${CX - R} ${CY}H-20Z`;
const mueveA = (p) => { const k = 112 / p.lado; return `translate(${CX - (p.lado * k) / 2} ${5 - p.caja[1] * k}) scale(${k})`; }; // la cabeza sobresale del aro

// `puesto`: ya lo tiene (color y relieve); si no, la sombra de quién falta
export default function Pin({ suc, size = 96, puesto = true, className = '', giro = 0 }) {
  const id = useId().replace(/:/g, '');
  const p = PINES_LARRY[suc]; const d = PIN[suc] || PIN.centro;
  return (
    <svg className={`bc-pin ${puesto ? 'puesto' : 'vacio'} ${className}`} viewBox="0 0 100 110" width={size} height={size * 1.1} style={{ rotate: `${giro}deg` }} aria-hidden="true">
      <clipPath id={`${id}c`}><path d={corte} /></clipPath>
      {puesto ? <>
        <circle cx={CX} cy={CY + 3} r={R + 5} fill="rgba(21,20,19,.26)" />
        <circle cx={CX} cy={CY} r={R + 5} fill={ORO} stroke={T} strokeWidth="1.8" />
        <path d={`M${CX - 39} ${CY - 22}A${R + 2.6} ${R + 2.6} 0 0 1 ${CX - 22} ${CY - 39}`} fill="none" stroke="#FFF3D0" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx={CX} cy={CY} r={R} fill={d.fondo} stroke={T} strokeWidth="2" />
      </> : <circle cx={CX} cy={CY} r={R + 3} fill="none" stroke="currentColor" strokeOpacity=".5" strokeWidth="2.2" strokeDasharray="6 6.2" />}
      {p && <g clipPath={`url(#${id}c)`}><g transform={mueveA(p)}>
        {puesto ? <Capas p={p} /> : <path transform={`translate(0 ${p.alto}) scale(1 -1)`} d={p.capas[0][1]} fill="currentColor" opacity=".16" />}
      </g></g>}
      {puesto && <path d={`M${CX - R} ${CY}A${R} ${R} 0 0 0 ${CX + R} ${CY}`} fill="none" stroke={T} strokeWidth="2" />}
    </svg>
  );
}

// El reverso: el mismo pin en metal, con lo que se graba atrás (dónde, cuándo y de quién)
export function PinReverso({ suc, size = 96, arriba, medio, abajo }) {
  const id = useId().replace(/:/g, ''); const p = PINES_LARRY[suc];
  return (
    <svg className="bc-pin reverso" viewBox="0 0 100 110" width={size} height={size * 1.1} aria-hidden="true">
      <clipPath id={`${id}c`}><path d={corte} /></clipPath>
      <path id={`${id}t`} d={`M${CX - 33.5} ${CY}a33.5 33.5 0 1 1 67 0a33.5 33.5 0 1 1 -67 0`} fill="none" />
      <circle cx={CX} cy={CY + 3} r={R + 5} fill="rgba(21,20,19,.26)" />
      {p && <g clipPath={`url(#${id}c)`} transform={`translate(${CX * 2} 0) scale(-1 1)`}><g transform={mueveA(p)}><path transform={`translate(0 ${p.alto}) scale(1 -1)`} d={p.capas[0][1]} fill="#B78F3B" stroke={T} strokeWidth="38" strokeLinejoin="round" /></g></g>}
      <circle cx={CX} cy={CY} r={R + 5} fill={ORO} stroke={T} strokeWidth="1.8" />
      <circle cx={CX} cy={CY} r={R - 1} fill="#D6B25E" stroke="#8E6B22" strokeWidth=".9" />
      <path d={`M${CX - 39} ${CY - 22}A${R + 2.6} ${R + 2.6} 0 0 1 ${CX - 22} ${CY - 39}`} fill="none" stroke="#FFF3D0" strokeWidth="2.4" strokeLinecap="round" />
      <g fill="#5A430F" fontFamily="Tanker, Impact, sans-serif" textAnchor="middle">
        <text fontSize="7.1" letterSpacing=".72" textAnchor="start"><textPath href={`#${id}t`} startOffset="0">BARISTA COFFEE CLUB · PUEBLA · BARISTA COFFEE CLUB · PUEBLA ·</textPath></text>
        <text x={CX} y={CY - 8} fontSize="7.4">{arriba}</text><text x={CX} y={CY + 6} fontSize="15.5">{medio}</text><text x={CX} y={CY + 15.5} fontSize="7">{abajo}</text>
      </g>
    </svg>
  );
}
