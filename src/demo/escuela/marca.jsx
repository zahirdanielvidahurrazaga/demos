import { useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ESCUELA, FOTO, grado, iniciales } from './datos';
import { CREMA, LADRILLOS, pared } from './ladrillos';
import { MEDIDAS } from './medidas';

// ─────────────────────────────────────────────────────────────────────────────
// Piezas de la marca: el nombre de la escuela, el grillo y sus amigos, los
// ladrillitos y los retratos recortados.
// ─────────────────────────────────────────────────────────────────────────────

// EL ÚNICO LUGAR DEL LOGO. Mientras `ESCUELA.logo` esté vacío se escribe el nombre con la letra de la demo; en cuanto manden
// el suyo se pone la ruta en laescuela.js y sale aquí en la cabecera, las credenciales, los papeles y la app.
export function Logo({ size = 26, className = '', abajo = false, color }) {
  if (ESCUELA.logo) return <img src={ESCUELA.logo} alt={ESCUELA.nombre} className={`cc-logo ${className}`} style={{ height: size * 1.5, width: 'auto' }} />;
  return <span className={`cc-logo ${abajo ? 'abajo' : ''} ${className}`} style={{ fontSize: size, color }}><b>{ESCUELA.nombre}</b>{abajo && <small>{ESCUELA.nivel}</small>}</span>;
}

// Un personaje. `cara`: solo la cabeza, para lo chico · `vivo`: parpadea y se mueve
export function Amigo({ de, cara = false, vivo = false, className = '', style, alt = '' }) {
  const [w, h] = cara ? [1, 1] : MEDIDAS[de] || [1, 1];
  return <img src={`/cricri/amigos/${de}${cara ? '-cara' : vivo ? '-vivo' : ''}.svg`} alt={alt} width={Math.round(cara ? 120 : w)} height={Math.round(cara ? 120 : h)} className={className} style={style} draggable="false" decoding="async" />;
}
export const Grillo = (p) => <Amigo de="grillo" {...p} />;

// Tira de ladrillitos: orilla de ventanas, encabezados y papeles
export function Tira({ filas = 1, ancho = 600, alto = 15, semilla = 3, almenas = false, className = '', style, colores = LADRILLOS, fondo = 'none' }) {
  const l = useMemo(() => pared({ x: 0, y: almenas ? alto : 0, w: ancho, h: filas * alto, alto, semilla, almenas, hueco: Math.min(2, alto * 0.12) }), [filas, ancho, alto, semilla, almenas]);
  return <svg viewBox={`0 0 ${ancho} ${(filas + (almenas ? 1 : 0)) * alto}`} preserveAspectRatio="xMidYMin slice" className={`cc-tira ${className}`} style={style} aria-hidden="true"><rect width="100%" height="100%" fill={fondo} />{l.map((q, i) => <rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} rx={Math.min(3, alto * 0.16)} fill={colores[q.c % colores.length]} />)}</svg>;
}

// Retrato recortado. Sin foto: la cara del amigo de su grupo, nunca un hueco gris.
export function Retrato({ a, chico = false, className = '', style, alt }) {
  if (!a) return null;
  if (!a.foto) {
    return a.grado
      ? <Amigo de={grado(a.grado).animal} cara={chico} className={`cc-sinfoto ${chico ? 'chico' : ''} ${className}`} style={style} />
      : <span className={`cc-iniciales ${className}`} style={style} aria-hidden="true">{iniciales(a.nombre)}</span>;
  }
  const f = FOTO(a.foto); const conFondo = f.startsWith('data:image/jpeg');   // tomada sin pared lisa: va en forma de portón
  return <img src={chico && !f.startsWith('data:') ? f.replace('/retratos/', '/retratos/chico/') : f} alt={alt ?? a.nombre} className={`${className} ${conFondo ? 'cc-confondo' : ''}`} style={style} draggable="false" decoding="async" loading={chico ? 'lazy' : undefined} />;
}

export const QR = ({ valor, className, style, color = '#1B2559' }) => <QRCodeSVG value={valor} level="M" marginSize={0} fgColor={color} bgColor="transparent" className={className} style={style} />;

// El niño con el amigo de su grado asomándose atrás, como en su credencial. Se mide en cqw: sirve de cualquier tamaño.
export const Figura = ({ a, className = '' }) => (
  <span className={`cc-figura ${className}`}><span><Amigo de={grado(a.grado).animal} className={`cc-c-asoma ${grado(a.grado).animal}`} />{a.foto && <Retrato a={a} className="cc-c-retrato" alt="" />}</span></span>
);

// Quien no tiene foto (un adulto sin registrar): silueta de crayón, sin cara de nadie
export const Silueta = ({ color = CREMA, className = '', style }) => (
  <svg viewBox="0 0 200 208" className={className} style={style} fill={color} aria-hidden="true"><path d="M100 14c34 0 54 25 54 58s-21 62-54 62-54-29-54-62 20-58 54-58ZM12 208c2-46 30-68 88-68s86 22 88 68Z" /></svg>
);

// Firma de la directora (inventada), a pluma
export const Firma = ({ className, style }) => (
  <svg viewBox="0 0 150 52" className={className} style={style} fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10 40C18 22 24 6 31 5c7-1 1 14-6 18 9-3 15 1 12 8-3 8-16 10-22 7M41 32c5 0 10-5 7-8-4-3-10 4-8 9 2 6 11 3 15-2l5-7-3 10c3-6 8-11 11-9s-4 9 0 9c5 0 10-9 14-17M62 14h32c-7 9-10 18-10 24 5-9 14-15 17-11 2 4-5 9-9 7 6 3 13 0 18-5 7-7 8-18 5-19-5-1-9 22-3 24 7 2 16-9 26-12-6 5-12 9-10 11 3 2 9-3 12-3M8 48c40-6 88-7 132-4" />
  </svg>
);
