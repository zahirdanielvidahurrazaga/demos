import { RAMAS } from './ramas';

// ─────────────────────────────────────────────────────────────────────────────
// La hoja de la puerta. Cada alumno tiene un lugar fijo en el árbol (ramas.js):
// al entrar, la pantalla de su color se encoge hasta volverse su hoja; al salir,
// la hoja se suelta, crece para despedirse y se va volando.
// Todo es UN trazo de cuatro curvas, así el navegador interpola de uno a otro.
// ─────────────────────────────────────────────────────────────────────────────

export const lugarDe = (gi, i) => { const r = RAMAS[gi]; const k = (i % (r.length / 4)) * 4; return { x: r[k], y: r[k + 1], giro: r[k + 2], s: r[k + 3] }; };

const P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
export function trazoHoja({ x, y, largo, giro }) {
  const a = (giro * Math.PI) / 180; const c = Math.cos(a); const s = Math.sin(a); const l = largo / 2; const h = largo * 0.27;
  const p = (u, v) => P(x + u * c - v * s, y + u * s + v * c);
  return `M${p(-l, 0)}C${p(-l * 0.64, -h * 0.72)} ${p(-l * 0.34, -h)} ${p(0, -h)}C${p(l * 0.4, -h)} ${p(l * 0.74, -h * 0.55)} ${p(l, 0)}C${p(l * 0.74, h * 0.55)} ${p(l * 0.4, h)} ${p(0, h)}C${p(-l * 0.34, h)} ${p(-l * 0.64, h * 0.72)} ${p(-l, 0)}Z`;
}
// la franja i de n que ocupa cada quien (con un poco de más para que no asome la orilla)
export function trazoFranja(w, h, i, n, m = 2) {
  const q = [[(w / n) * i - (i ? 0.5 : m), -m], [(w / n) * (i + 1) + (i < n - 1 ? 0.5 : m), -m], [(w / n) * (i + 1) + (i < n - 1 ? 0.5 : m), h + m], [(w / n) * i - (i ? 0.5 : m), h + m]];
  const va = ([a, b], [c, d]) => `C${P(a + (c - a) / 3, b + (d - b) / 3)} ${P(a + ((c - a) * 2) / 3, b + ((d - b) * 2) / 3)} ${P(c, d)}`;
  return `M${P(...q[0])}${va(q[0], q[1])}${va(q[1], q[2])}${va(q[2], q[3])}${va(q[3], q[0])}Z`;
}
// una hoja es igual al derecho y al revés: se usa el giro que menos vueltas dé viniendo de la diagonal de la pantalla
export const derecha = (h) => { let g = h.giro; while (g > 125) g -= 180; while (g <= -55) g += 180; return { ...h, giro: g }; };
// a medio camino entre la franja y la hojita ya es una hoja grande (si no, se veía encogerse un rectángulo)
export function hojota(r, i, n, h, k) {
  const w = r.width / n; const c = derecha(h); const de = (Math.atan2(r.height, w) * 180) / Math.PI; const lleno = Math.hypot(w, r.height);
  return { x: w * (i + 0.5) + (h.x - w * (i + 0.5)) * k, y: r.height / 2 + (h.y - r.height / 2) * k, largo: lleno * (1 - k) * 0.86 + h.largo * k, giro: de + (c.giro - de) * k };
}
export const recorte = (d) => ({ clipPath: `path("${d}")` });
