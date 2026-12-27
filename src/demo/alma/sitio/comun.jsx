import { LETRAS, LISTONES } from './logo';

export function Marca({ solo = false, ...p }) {
  return (
    <svg viewBox={solo ? '750 30 580 1140' : '190 30 1700 1570'} fill="currentColor" role="img" aria-label="Alma" {...p}>
      <g transform="translate(0,1755) scale(.1,-.1)">{[...LISTONES, ...(solo ? [] : LETRAS)].map((d) => <path key={d.slice(0, 24)} d={d} />)}</g>
    </svg>
  );
}

export function Carga({ v }) {
  return <div className={`as-carga${v >= 1 ? ' lista' : ''}`} aria-hidden={v >= 1}><Marca solo style={{ '--v': v }} /><span>{Math.round(v * 100)}</span></div>;
}
