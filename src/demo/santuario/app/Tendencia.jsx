/** Una línea de siete días con su promedio punteado y el punto de hoy. Para pulso en reposo y variabilidad. */
export default function Tendencia({ valores, usual, nombre, unidad }) {
  const lo = Math.min(...valores, usual); const hi = Math.max(...valores, usual); const y = (v) => 46 - ((v - lo) / Math.max(1, hi - lo)) * 36; const x = (i) => 6 + (i / (valores.length - 1)) * 148; const p = valores.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(''); const n = valores.length - 1;
  return <svg className="hl-linea" viewBox="0 0 160 56" role="img" aria-label={`${nombre}, últimos siete días: ${valores.join(', ')} ${unidad}`}><line x1="6" x2="154" y1={y(usual)} y2={y(usual)} /><path d={p} /><circle cx={x(n)} cy={y(valores[n])} r="5" /></svg>;
}
