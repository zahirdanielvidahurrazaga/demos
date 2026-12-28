// ─────────────────────────────────────────────────────────────────────────────
// Los ladrillitos de la fachada: el sistema de dibujo de toda la demo. De aquí
// salen el castillo de la portada, el muro de la Puerta y las orillas de las
// ventanas. Puras cuentas: no pinta nada.
// ─────────────────────────────────────────────────────────────────────────────
export const LADRILLOS = ['#3F74DD', '#8ED2F7', '#E5402F', '#FFC629', '#58BE6A', '#F8B4C6', '#FF9A3D', '#C9B6F2', '#33C6B4'];
const PESOS = [5, 5, 5, 5, 5, 5, 2, 2, 2]; const TOTAL = PESOS.reduce((a, b) => a + b, 0);
export const NOCHE = '#1B2559'; export const CREMA = '#FFF8EA'; export const ROJO = '#E5402F'; export const SOL = '#FFC629';

export const azarCon = (n) => { let s = (n * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const color = (r) => { let k = r() * TOTAL; for (let i = 0; i < PESOS.length; i += 1) { k -= PESOS[i]; if (k <= 0) return i; } return 0; };

// Una pared de ladrillos cuatrapeados entre x y x + w, de arriba (y) hacia abajo (y + h). `alto` = el de cada hilada.
// Ningún ladrillo toca a otro de su mismo color. `almenas` = la hilada de arriba va salteada, como en el castillo.
export function pared({ x, y, w, h, alto, semilla = 1, almenas = false, largo = [1.35, 2.5], hueco = 0 }) {
  const r = azarCon(semilla); const l = []; const filas = Math.max(1, Math.round(h / alto)); const a = h / filas; let arriba = [];
  if (almenas) {
    const n = Math.max(3, Math.round(w / (alto * 3)) * 2 + 1) | 1; const b = w / n; let ult = -1;
    for (let i = 0; i < n; i += 2) { let c = color(r); while (c === ult) c = color(r); ult = c; l.push({ x: x + i * b, y: y - a * 0.95, w: b, h: a * 0.95, c, almena: true }); }
  }
  for (let f = 0; f < filas; f += 1) {
    const fila = []; let px = x - (f % 2 ? alto * (0.5 + r() * 0.5) : 0); let ult = -1;
    while (px < x + w - 0.5) {
      const quiere = alto * (largo[0] + r() * (largo[1] - largo[0])); const ini = Math.max(px, x); let fin = Math.min(px + quiere, x + w); if (x + w - fin < alto * 0.6) fin = x + w;
      const vecinos = arriba.filter((q) => q.x < fin && q.x + q.w > ini).map((q) => q.c); let c = color(r); for (let i = 0; i < 12 && (c === ult || vecinos.includes(c)); i += 1) c = color(r);
      ult = c; const q = { x: ini, y: y + f * a, w: fin - ini, h: a, c, f }; fila.push(q); px = Math.max(px + quiere, fin);
    }
    arriba = fila; l.push(...fila);
  }
  return hueco ? l.map((q) => ({ ...q, x: q.x + hueco / 2, y: q.y + hueco / 2, w: q.w - hueco, h: q.h - hueco })) : l;
}

// la puerta de medio punto: rectángulo con arco. Devuelve los puntos del borde, de abajo a la izquierda a abajo a la derecha
export function arco(cx, base, w, h, n = 28) {
  const r = w / 2; const y = base - h + r; const p = [[cx - r, base]];
  for (let i = 0; i <= n; i += 1) { const a = Math.PI - (Math.PI * i) / n; p.push([cx + Math.cos(a) * r, y - Math.sin(a) * r]); }
  p.push([cx + r, base]); return p;
}
