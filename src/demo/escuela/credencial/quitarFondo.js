// Quita una pared lisa de atrás de la persona, sin mandar la foto a ningún lado.
// Aprende el color de la pared en la orilla de arriba y los lados, y desde ahí avanza mientras el color se parezca
// (también tolera la sombra, que cambia el brillo pero no el tono). Regresa null si la pared no es lisa.
export function quitarFondo(lienzo, fuerza = 1) {
  const w = lienzo.width; const h = lienzo.height; const c = lienzo.getContext('2d', { willReadFrequently: true }); const im = c.getImageData(0, 0, w, h); const d = im.data;
  const Y = new Float32Array(w * h); const A = new Float32Array(w * h); const B = new Float32Array(w * h);
  for (let i = 0; i < w * h; i += 1) { const r = d[i * 4]; const g = d[i * 4 + 1]; const b = d[i * 4 + 2]; Y[i] = 0.299 * r + 0.587 * g + 0.114 * b; A[i] = r - Y[i]; B[i] = b - Y[i]; }
  const orilla = []; const banda = Math.round(w * 0.05);
  for (let y = 0; y < h * 0.5; y += 3) for (let x = 0; x < w; x += 3) if (y < banda || x < banda || x > w - banda) orilla.push(y * w + x);
  const med = (l) => { const s = l.slice().sort((p, q) => p - q); return s[s.length >> 1]; };
  const my = med(orilla.map((i) => Y[i])); const ma = med(orilla.map((i) => A[i])); const mb = med(orilla.map((i) => B[i]));
  const lisa = orilla.filter((i) => Math.abs(Y[i] - my) < 42 && Math.abs(A[i] - ma) + Math.abs(B[i] - mb) < 26).length / orilla.length;
  if (lisa < 0.62) return null;
  const tono = 21 * fuerza; const luz = 40 * fuerza; const paso = 11 * fuerza;
  const fuera = new Uint8Array(w * h); const cola = new Int32Array(w * h); let n = 0; let k = 0;
  const parece = (i) => Math.abs(A[i] - ma) + Math.abs(B[i] - mb) < tono && Y[i] - my < luz && my - Y[i] < luz * 1.5;
  const mete = (i) => { if (!fuera[i] && parece(i)) { fuera[i] = 1; cola[n] = i; n += 1; } };
  for (let x = 0; x < w; x += 1) mete(x);
  for (let y = 0; y < h * 0.8; y += 1) { mete(y * w); mete(y * w + w - 1); }
  while (k < n) {
    const i = cola[k]; k += 1; const x = i % w; const y = (i / w) | 0;
    const ve = (j) => { if (!fuera[j] && Math.abs(Y[j] - Y[i]) < paso && parece(j)) { fuera[j] = 1; cola[n] = j; n += 1; } };
    if (x > 0) ve(i - 1); if (x < w - 1) ve(i + 1); if (y > 0) ve(i - w); if (y < h - 1) ve(i + w);
  }
  const parte = n / (w * h); if (parte < 0.08 || parte > 0.86) return null;
  // orilla suave: promedio de 5 × 5 y un pixel hacia adentro para no llevarse el borde de la pared
  const suma = new Float32Array(w * h);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { let s = 0; let q = 0; for (let b = -2; b <= 2; b += 1) for (let a = -2; a <= 2; a += 1) { const X = x + a; const YY = y + b; if (X >= 0 && X < w && YY >= 0 && YY < h) { s += fuera[YY * w + X]; q += 1; } } suma[y * w + x] = s / q; }
  for (let i = 0; i < w * h; i += 1) d[i * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0, (0.62 - suma[i]) / 0.5)));
  const sal = document.createElement('canvas'); sal.width = w; sal.height = h; sal.getContext('2d').putImageData(im, 0, 0);
  return sal;
}
