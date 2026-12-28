import { QRCodeSVG } from 'qrcode.react';
import { FOTO, grado, iniciales } from './datos';
import { HOJA, HOJAS } from './hojas';
import { MEDIDAS } from './medidas';

// ─────────────────────────────────────────────────────────────────────────────
// Piezas de la marca: el logo (nueve hojas, una por grado, que arman la A de
// Amate), los animales calcados y los retratos recortados.
// ─────────────────────────────────────────────────────────────────────────────

export function Hojas({ size = 28, color = 'currentColor', colores, className, style, titulo }) {
  return (
    <svg viewBox="4 0 92 100" width={size * 0.92} height={size} className={className} style={style} role={titulo ? 'img' : undefined} aria-label={titulo} aria-hidden={titulo ? undefined : true}>
      {HOJAS.map(([x, y, r], i) => <path key={i} d={HOJA} transform={`translate(${x} ${y}) rotate(${r})`} fill={colores ? colores[i] : color} stroke={size < 60 ? (colores ? colores[i] : color) : undefined} strokeWidth={size < 60 ? 3.2 : undefined} strokeLinejoin="round" style={{ '--i': i }} />)}
    </svg>
  );
}

export function Logo({ size = 26, className = '', corto = false }) {
  return (
    <span className={`am-logo ${className}`} style={{ fontSize: size * 0.62 }}>
      <Hojas size={size} />
      <b>{corto ? 'Amate' : 'Colegio Amate'}</b>
    </span>
  );
}

// `capa`: '' completo · '-c' solo color · '-t' solo tinta
export function Animal({ de, capa = '', className = '', style, alt = '' }) {
  const [w, h] = MEDIDAS[de] || [1, 1];
  return <img src={`/escuela/animales/${de}${capa}.svg`} alt={alt} width={Math.round(w / 6)} height={Math.round(h / 6)} className={className} style={style} draggable="false" decoding="async" />;
}

// Retrato recortado. Sin foto: la silueta del animal de su grupo, nunca un hueco gris.
export function Retrato({ a, chico = false, className = '', style, alt }) {
  if (!a) return null;
  if (!a.foto) {
    return a.grado
      ? <Animal de={grado(a.grado).animal} capa={chico ? '' : '-t'} className={`am-sinfoto ${chico ? 'chico' : ''} ${className}`} style={style} />
      : <span className={`am-iniciales ${className}`} style={style} aria-hidden="true">{iniciales(a.nombre)}</span>;
  }
  const f = FOTO(a.foto); const conFondo = f.startsWith('data:image/jpeg');   // tomada sin pared lisa: va en forma de hoja
  return <img src={chico && !f.startsWith('data:') ? f.replace('/retratos/', '/retratos/chico/') : f} alt={alt ?? a.nombre} className={`${className} ${conFondo ? 'am-confondo' : ''}`} style={style} draggable="false" decoding="async" loading={chico ? 'lazy' : undefined} />;
}

export const QR = ({ valor, className, style, color = '#15151A' }) => <QRCodeSVG value={valor} level="M" marginSize={0} fgColor={color} bgColor="transparent" className={className} style={style} />;

// El niño con su animal asomándose atrás, como en su credencial. Se mide en cqw: sirve de cualquier tamaño.
export const Figura = ({ a, className = '' }) => (
  <span className={`am-figura ${className}`}><span><Animal de={grado(a.grado).animal} className={`am-c-asoma ${grado(a.grado).animal}`} />{a.foto && <Retrato a={a} className="am-c-retrato" alt="" />}</span></span>
);

// Firma de la directora (inventada), a pluma
export const Firma = ({ className, style }) => (
  <svg viewBox="0 0 150 52" className={className} style={style} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10 40C18 22 24 6 31 5c7-1 1 14-6 18 9-3 15 1 12 8-3 8-16 10-22 7M41 32c5 0 10-5 7-8-4-3-10 4-8 9 2 6 11 3 15-2l5-7-3 10c3-6 8-11 11-9s-4 9 0 9c5 0 10-9 14-17M62 14h32c-7 9-10 18-10 24 5-9 14-15 17-11 2 4-5 9-9 7 6 3 13 0 18-5 7-7 8-18 5-19-5-1-9 22-3 24 7 2 16-9 26-12-6 5-12 9-10 11 3 2 9-3 12-3M8 48c40-6 88-7 132-4" />
  </svg>
);
