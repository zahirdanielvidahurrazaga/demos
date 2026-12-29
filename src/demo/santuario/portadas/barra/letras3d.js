// Letras de la palabra gigante. Los trazos parados son placas gruesas y los acostados son barras del grueso de una barra de dominadas.
// Los contornos están en `letras.json`; se dibujan con `scripts/santuario/persona/trazos.mjs` y se unen con `une_letras.py`.
import CONTORNOS from './letras.json';

export const ALTO = 2.56; export const BARRA = 0.09; 
export const LETRAS = CONTORNOS; // { w: ancho, p: [{ c: contorno, h: huecos }] }, en metros
export const AIRE = { SA: 0.12, AN: 0.14, NT: 0.17, TU: 0.17, UA: 0.12, AR: 0.14, RI: 0.13, IO: 0.2, EL: 0.2, LI: 0.16, IT: 0.17, TE: 0.17 };
/** Coloca una palabra con su T centrada en x = 0. */
export function acomoda(palabra) {
  let x = 0; const r = []; let xt = 0;
  [...palabra].forEach((l, i) => { r.push({ l, x }); if (l === 'T') xt = x + LETRAS.T.w / 2; x += LETRAS[l].w + (AIRE[l + palabra[i + 1]] ?? 0.16); if (i === palabra.length - 1) x -= 0.16; });
  return { letras: r.map((o) => ({ ...o, x: o.x - xt })), x0: -xt, x1: x - xt };
}
/** En celular la palabra va en renglones de tres. Las dos quedan con la T al principio del segundo, así que él no se mueve de lugar. */
export const RENGLON = ALTO + 0.3;
export function apila(palabra) {
  const filas = palabra.match(/.{1,3}/g); const xt = LETRAS.T.w / 2; const iT = filas.findIndex((f) => f[0] === 'T'); const letras = []; let ancho = 0;
  filas.forEach((f, i) => { let x = f[0] === 'S' ? -0.04 : 0; [...f].forEach((l, k) => { letras.push({ l, x: x - xt, y: (iT - i) * RENGLON }); x += LETRAS[l].w + (AIRE[l + f[k + 1]] ?? 0.16); }); ancho = Math.max(ancho, x - 0.16); });
  return { letras, x0: -xt, x1: ancho - xt, alto: filas.length * RENGLON - 0.3, abajo: (iT - filas.length + 1) * RENGLON };
}
export const ATRAS = 0.2; export const FONDO = 0.12;
/** Piso y muro en una sola curva: [fondo, alto, cuánto se ha recorrido de 0 a 1]. */
export function perfilPiso() {
  const p = [[-12, 0]]; const r = 2.4; const y = 2.6; for (let i = 0; i <= 20; i++) { const a = (i / 20) * (Math.PI / 2); p.push([y + r * Math.sin(a), r - r * Math.cos(a)]); } p.push([y + r, 13]);
  const d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { x0: -15, x1: 17, perfil: p.map((q, i) => [q[0], q[1], d[i] / d[d.length - 1]]) };
}
