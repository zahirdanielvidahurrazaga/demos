// Letras de la palabra gigante. Los trazos parados son placas gruesas y los acostados son barras del grueso de una barra de dominadas.
export const ALTO = 2.56; export const BARRA = 0.09; export const PLACA = 0.27;
const H = ALTO; const t = BARRA; const g = PLACA;
const bez = (p, n = 26) => { const r = []; for (let i = 0; i <= n; i++) { const s = i / n; const q = 1 - s; r.push([0, 1].map((k) => q * q * q * p[0][k] + 3 * q * q * s * p[1][k] + 3 * q * s * s * p[2][k] + s * s * s * p[3][k])); } return r; };
const recta = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** Un trazo de ancho variable: `linea` es su centro y `ancho(s)` su grueso de 0 a 1. */
function trazo(linea, ancho) {
  const d = [0]; for (let i = 1; i < linea.length; i++) d.push(d[i - 1] + Math.hypot(linea[i][0] - linea[i - 1][0], linea[i][1] - linea[i - 1][1]));
  const L = d[d.length - 1]; const a = []; const b = [];
  linea.forEach((p, i) => {
    const q = linea[Math.max(0, i - 1)]; const r = linea[Math.min(linea.length - 1, i + 1)]; const tx = r[0] - q[0]; const ty = r[1] - q[1]; const m = Math.hypot(tx, ty) || 1; const w = ancho(d[i] / L) / 2;
    a.push([p[0] - (ty / m) * w, p[1] + (tx / m) * w]); b.push([p[0] + (ty / m) * w, p[1] - (tx / m) * w]);
  });
  return a.concat(b.reverse());
}
const curva = (partes) => partes.reduce((r, p) => (r.length ? r.concat(p.slice(1)) : p), []);
const perfil = (ps) => (s) => { let i = 0; while (i < ps.length - 2 && s > ps[i + 1][0]) i += 1; const [a, va] = ps[i]; const [b, vb] = ps[i + 1]; const k = Math.min(1, Math.max(0, (s - a) / (b - a))); const e = k * k * (3 - 2 * k); return va + (vb - va) * e; };
const diag = (x0, x1, w) => [[x0 - w / 2, 0], [x0 + w / 2, 0], [x1 + w / 2, H], [x1 - w / 2, H]];

/** Cada letra: ancho y lista de piezas (contornos cerrados; las piezas con hueco llevan `hueco`). */
export const LETRAS = {
  I: { w: g, p: [recta(0, 0, g, H)] },
  T: { w: 1.36, p: [recta(0.68 - g / 2, 0, 0.68 + g / 2, H - t)], barra: [0, 1.36] },
  L: { w: 0.86, p: [recta(0, 0, g, H), recta(g, 0, 0.86, t)] },
  E: { w: 0.88, p: [recta(0, 0, g, H), recta(g, H - t, 0.88, H), recta(g, 0, 0.88, t), recta(g, H * 0.52 - t / 2, 0.76, H * 0.52 + t / 2)] },
  A: { w: 1.22, p: [diag(t * 0.55, 0.53, t * 1.1), diag(1.22 - g * 0.55, 0.6, g * 1.1), recta(0.22, H * 0.27 - t / 2, 0.92, H * 0.27 + t / 2)] },
  N: { w: 1.06, p: [recta(0, 0, t * 1.1, H), recta(1.06 - t * 1.1, 0, 1.06, H), [[0, H], [g * 1.02, H], [1.06, 0], [1.06 - g * 1.02, 0]]] },
  U: { w: 1.06, p: [trazo(curva([[[g / 2, H], [g / 2, H * 0.6], [g / 2, H * 0.3]], bez([[g / 2, H * 0.3], [g / 2, 0.16], [0.34, t / 2], [0.58, t / 2]]), bez([[0.58, t / 2], [0.86, t / 2], [1.06 - t * 0.55, 0.2], [1.06 - t * 0.55, H * 0.32]]), [[1.06 - t * 0.55, H * 0.32], [1.06 - t * 0.55, H * 0.7], [1.06 - t * 0.55, H]]]), perfil([[0, g], [0.4, g], [0.535, t], [1, t * 1.1]]))] },
  R: { w: 1.12, p: [recta(0, 0, g, H), trazo(curva([[[g * 0.8, H - t / 2], [0.52, H - t / 2]], bez([[0.52, H - t / 2], [0.84, H - t / 2], [1.0 - g / 2, H * 0.9], [1.0 - g / 2, H * 0.755]]), bez([[1.0 - g / 2, H * 0.755], [1.0 - g / 2, H * 0.6], [0.84, H * 0.505], [0.52, H * 0.505]]), [[0.52, H * 0.505], [g * 0.8, H * 0.505]]]), perfil([[0, t], [0.17, t], [0.42, g], [0.58, g], [0.83, t], [1, t]])), [[0.44, H * 0.505], [0.44 + g * 1.05, H * 0.505], [1.12, 0], [1.12 - g * 1.08, 0]]] },
  O: { w: 1.2, p: [trazo(curva([bez([[0.6, H - t / 2], [0.24, H - t / 2], [g / 2, H * 0.84], [g / 2, H / 2]]), bez([[g / 2, H / 2], [g / 2, H * 0.16], [0.24, t / 2], [0.6, t / 2]]), bez([[0.6, t / 2], [0.96, t / 2], [1.2 - g / 2, H * 0.16], [1.2 - g / 2, H / 2]]), bez([[1.2 - g / 2, H / 2], [1.2 - g / 2, H * 0.84], [0.96, H - t / 2], [0.6, H - t / 2]])]), perfil([[0, t], [0.04, t], [0.17, g], [0.33, g], [0.46, t], [0.54, t], [0.67, g], [0.83, g], [0.96, t], [1, t]]))] },
  S: { w: 1.06, p: [trazo(curva([bez([[0.93, H * 0.755], [0.93, H * 0.9], [0.78, H - t / 2], [0.53, H - t / 2]]), bez([[0.53, H - t / 2], [0.26, H - t / 2], [0.125, H * 0.89], [0.125, H * 0.765]]), bez([[0.125, H * 0.765], [0.125, H * 0.56], [0.92, H * 0.47], [0.92, H * 0.245]], 34), bez([[0.92, H * 0.245], [0.92, H * 0.1], [0.78, t / 2], [0.52, t / 2]]), bez([[0.52, t / 2], [0.27, t / 2], [0.115, H * 0.1], [0.115, H * 0.255]])]), perfil([[0, 0.15], [0.13, t], [0.2, t * 1.05], [0.335, 0.2], [0.5, g * 1.12], [0.665, 0.2], [0.8, t * 1.05], [0.87, t], [1, 0.15]]))] },
};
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
