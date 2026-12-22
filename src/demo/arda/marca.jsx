import { FLAMA, PALABRA } from './logo';

// Flama y nombre de Casa Arda, calcados de su logo (logo.js). currentColor.
export function Flama({ alto = 40, className = '', style }) {
  return (
    <svg className={className} style={style} height={alto} viewBox={FLAMA.viewBox} aria-hidden="true">
      <g transform={FLAMA.transform} fill="currentColor">{FLAMA.d.map((d) => <path key={d.slice(0, 24)} d={d} />)}</g>
    </svg>
  );
}

export function Palabra({ alto = 22, className = '', style }) {
  return (
    <svg className={className} style={style} height={alto} viewBox={PALABRA.viewBox} role="img" aria-label="Casa Arda">
      <g transform={PALABRA.transform} fill="currentColor">{PALABRA.d.map((d, i) => <path key={i} d={d} />)}</g>
    </svg>
  );
}

export function Logo({ alto = 64, className = '' }) {
  return (
    <span className={`ar-logo ${className}`}>
      <Flama alto={alto} />
      <Palabra alto={alto * 0.3} />
    </span>
  );
}

// "C🔥lendario": su recurso de sustituir la A por la flama
export function ConFlama({ texto, className = '' }) {
  const i = texto.toLowerCase().indexOf('a');
  if (i < 0) return <span className={className}>{texto}</span>;
  return (
    <span className={className} style={{ whiteSpace: 'nowrap' }}>
      {texto.slice(0, i)}<Flama alto="0.92em" className="ar-a" />{texto.slice(i + 1)}
    </span>
  );
}
