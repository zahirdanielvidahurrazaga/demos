import { ALTO, LETRAS } from './marcaLetras';

// LA MARCA VIVA — las letras de «alma» son trazos con dos medidas (angosta y ancha). Se mezclan en vivo:
// una letra se ensancha mientras la de junto se encoge, así la palabra respira sin cambiar de tamaño.
const AIRE = -14;   // qué tan juntas van
/** Trazo de una letra: k = 0 angosta … 1 ancha; en (x, y) con escala s (la y de la letra va hacia arriba). */
export function trazo(ctx, letra, k, x, y, s, sy = s) {
  const [ops, a, b] = LETRAS[letra]; let i = 0; const X = () => { const v = x + (a[i] + (b[i] - a[i]) * k) * s; i += 1; return v; }; const Y = () => { const v = y - (a[i] + (b[i] - a[i]) * k) * sy; i += 1; return v; };
  for (const o of ops) {
    if (o === 'M') ctx.moveTo(X(), Y()); else if (o === 'L') ctx.lineTo(X(), Y());
    else if (o === 'Q') { const q = [X(), Y(), X(), Y()]; ctx.quadraticCurveTo(...q); } else if (o === 'C') { const q = [X(), Y(), X(), Y(), X(), Y()]; ctx.bezierCurveTo(...q); } else ctx.closePath();
  }
}
const avance = (l, k) => LETRAS[l][3] + (LETRAS[l][4] - LETRAS[l][3]) * k;
/** Acomoda una palabra en un ancho fijo: cada letra pide cuánto quiere abrirse y entre todas cierran justo. */
export function acomoda(palabra, pide, ancho, escala) {
  const n = palabra.length; const k = [...palabra].map((_, i) => pide(i)); const meta = ancho / escala - AIRE * (n - 1);
  for (let v = 0; v < 6; v += 1) { const t = [...palabra].reduce((q, l, i) => q + avance(l, k[i]), 0); const da = [...palabra].reduce((q, l, i) => q + ((t < meta ? k[i] < 1 : k[i] > 0) ? LETRAS[l][4] - LETRAS[l][3] : 0), 0); if (!da || Math.abs(meta - t) < 0.5) break; const d = (meta - t) / da; for (let i = 0; i < n; i += 1) k[i] = Math.max(0, Math.min(1, k[i] + d)); }
  let x = 0; return [...palabra].map((l, i) => { const o = { l, k: k[i], x: x * escala }; x += avance(l, k[i]) + AIRE; return o; });
}
/** Dónde va cada letra de «alma» en su caja. En compu va en dos renglones; en celular, en uno. */
export function letrero(caja, t, dosRenglones, fuerza = 1) {
  const onda = (i) => 0.5 + 0.5 * fuerza * Math.sin(t * 0.9 + i * 2.1);
  if (!dosRenglones) { const s = caja.w / 2380; return { s, h: ALTO * s, letras: acomoda('alma', onda, caja.w, s).map((q) => ({ ...q, y: ALTO * s })) }; }
  const s = caja.w / 1560; const paso = 588 * s; const w1 = 900 * s; const y1 = ALTO * s;
  return { s, h: y1 + paso, w1, letras: [...acomoda('al', onda, w1, s).map((q) => ({ ...q, y: y1 })), ...acomoda('ma', (i) => onda(i + 2), caja.w, s).map((q) => ({ ...q, y: y1 + paso }))] };
}

/** Pinta el letrero en un lienzo del tamaño de la pantalla. `zoom` 0 = en su lugar; 1 = la cámara ya se metió a la letra. */
export function creaMarca(lienzo) {
  const ctx = lienzo.getContext('2d'); let W = 0; let H = 0; let D = 1;
  const mide = () => { D = Math.min(2, window.devicePixelRatio || 1); W = lienzo.clientWidth; H = lienzo.clientHeight; lienzo.width = Math.round(W * D); lienzo.height = Math.round(H * D); };
  mide(); const ro = new ResizeObserver(mide); ro.observe(lienzo);
  return {
    pinta({ caja, t, dos, zoom, color, fuerza }) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, lienzo.width, lienzo.height); if (zoom >= 1) { ctx.fillStyle = color; ctx.fillRect(0, 0, lienzo.width, lienzo.height); return; }
      const L = letrero(caja, t, dos, fuerza); const l = L.letras.find((q) => q.l === 'l'); const [, a, b] = LETRAS.l; const xs = a.map((v, i) => v + (b[i] - v) * l.k); const cx = caja.x + l.x + ((Math.min(...xs.filter((_, i) => i % 2 === 0)) + Math.max(...xs.filter((_, i) => i % 2 === 0))) / 2) * L.s; const cy = caja.y + l.y - ALTO * L.s * 0.5;
      // la cámara entra por el palo de la «l»: crece hasta tapar la pantalla entera
      const grueso = (Math.max(...xs.filter((_, i) => i % 2 === 0)) - Math.min(...xs.filter((_, i) => i % 2 === 0))) * L.s; const lleno = 2.3 * Math.max(W / grueso, H / (ALTO * L.s)); const z = lleno ** zoom; const m = zoom * zoom * (3 - 2 * zoom); const px = cx + (W / 2 - cx) * m; const py = cy + (H / 2 - cy) * m;
      ctx.setTransform(D * z, 0, 0, D * z, D * (px - cx * z), D * (py - cy * z)); ctx.fillStyle = color; ctx.beginPath(); for (const q of L.letras) trazo(ctx, q.l, q.k, caja.x + q.x, caja.y + q.y, L.s); ctx.fill();
    },
    cierra() { ro.disconnect(); },
  };
}
