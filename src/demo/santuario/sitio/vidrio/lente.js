// LA LENTE. Cómo se dobla la luz en la orilla de un vidrio de canto redondo, igual que en el Liquid Glass de iPhone: al centro casi no se mueve nada y junto a la orilla lo de atrás se jala hacia adentro.
// El canto es una curva de cuarta potencia (más suave que un círculo) y el desvío sale de la ley de Snell con el índice del vidrio.
const VIDRIO = 1.5; const MUESTRAS = 96;

/** Cuántos puntos se desvía la luz según qué tan cerca de la orilla cae: tabla de 0 (orilla) a 1 (donde ya está plano). */
export function desvio(bisel, grueso) {
  const f = (t) => (1 - (1 - t) ** 4) ** 0.25; const d = 0.0015; const l = new Float32Array(MUESTRAS + 1);
  for (let i = 0; i <= MUESTRAS; i += 1) { const t = Math.min(0.999, Math.max(d * 1.01, i / MUESTRAS)); const pend = ((f(t + d) - f(t - d)) / (2 * d)) * (grueso / bisel); const a = Math.atan(pend); const r = Math.asin(Math.sin(a) / VIDRIO); l[i] = (f(t) * grueso + grueso * 0.35) * Math.tan(a - r); }
  return l;
}
/** Para cada punto del vidrio, hacia dónde se desvía: escribe dx y dy en puntos. w, h y radio en puntos; `k` = resolución. */
export function campo({ w, h, radio, bisel, grueso, k = 1 }) {
  const W = Math.round(w * k); const H = Math.round(h * k); const R = Math.min(radio, w / 2, h / 2); const B = Math.min(bisel, R); const tabla = desvio(B, grueso); const dx = new Float32Array(W * H); const dy = new Float32Array(W * H); let mayor = 0;
  for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) {
    const x = (i + 0.5) / k; const y = (j + 0.5) / k; const cx = x < R ? R : x > w - R ? w - R : x; const cy = y < R ? R : y > h - R ? h - R : y; let nx = x - cx; let ny = y - cy; const m = Math.hypot(nx, ny); const lejos = R - m; // a cuánto queda la orilla
    if (lejos < 0 || lejos >= B || m === 0) continue; nx /= m; ny /= m; const t = (lejos / B) * MUESTRAS; const a = Math.floor(t); const v = tabla[a] + ((tabla[a + 1] ?? tabla[a]) - tabla[a]) * (t - a);
    const o = j * W + i; dx[o] = -nx * v; dy[o] = -ny * v; if (v > mayor) mayor = v;
  }
  return { W, H, dx, dy, mayor };
}
/** El mapa para el filtro de SVG: rojo = desvío a los lados, verde = arriba y abajo. */
export function mapa(q) {
  const { W, H, dx, dy, mayor } = campo(q); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const im = g.createImageData(W, H); const p = im.data; const e = mayor * 2 || 1;
  for (let o = 0, i = 0; o < dx.length; o += 1, i += 4) { p[i] = 128 + (dx[o] / e) * 254; p[i + 1] = 128 + (dy[o] / e) * 254; p[i + 2] = 128; p[i + 3] = 255; }
  g.putImageData(im, 0, 0); return { url: c.toDataURL(), escala: e };
}
/** Solo los navegadores con motor de Chrome doblan de verdad lo que hay detrás con CSS. En Safari y Firefox se pinta con espejo.js. `?vidrio=espejo` lo fuerza para revisarlo. */
export const DOBLA = typeof navigator !== 'undefined' && !!navigator.userAgentData?.brands?.some((b) => /Chromium/i.test(b.brand)) && new URLSearchParams(window.location.search).get('vidrio') !== 'espejo';
