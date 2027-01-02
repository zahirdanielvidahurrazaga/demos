import { LOGOS } from '../marcas';

// EL PDF, hecho aquí mismo y sin bibliotecas: texto de verdad (se puede buscar y copiar), el logo y la firma en trazos. Recibe la misma lista de renglones que Papel.jsx, así lo que se ve en pantalla es lo que se descarga.
// Renglones: { h } título · { p } párrafo · { s } subtítulo · { filas: [[izquierda, derecha]], total } tabla · { firma, pie } · { sello } · { raya } · { chico } letra chica
const W = 612; const H = 792; const M = 56; // carta, en puntos
const ancho = (t) => { const a = {}; t.split(' ').forEach((x, i) => { a[i + 32] = Number(x); }); return a; };
const LETRA = {
  F1: ancho('278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'),
  F2: ancho('278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'),
};
const RAROS = { '•': 0x95, '–': 0x96, '—': 0x97, '“': 0x93, '”': 0x94, '‘': 0x91, '’': 0x92, '…': 0x85, '€': 0x80 };
const mide = (t, f, n) => [...t].reduce((a, c) => a + (LETRA[f][c.normalize('NFD').charCodeAt(0)] || 556), 0) * n / 1000;
const escribe = (t) => [...t].map((c) => { const k = RAROS[c] ?? c.charCodeAt(0); return k > 255 ? '?' : c === '(' || c === ')' || c === '\\' ? `\\${c}` : k < 128 ? c : `\\${k.toString(8).padStart(3, '0')}`; }).join('');
const parte = (t, f, n, w) => { const l = []; let va = ''; for (const p of String(t).split(' ')) { const x = va ? `${va} ${p}` : p; if (mide(x, f, n) > w && va) { l.push(va); va = p; } else va = x; } if (va) l.push(va); return l; };
const num = (n) => Number(n.toFixed(2));
/** Un trazo de SVG (M L Q C Z) como líneas de PDF, puesto en (x, y) y a escala. */
function trazo(d, x, y, e) {
  const o = []; let cx = 0; let cy = 0; const X = (v) => num(x + v * e); const Y = (v) => num(y - v * e);
  for (const [, k, r] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const n = (r.match(/-?[\d.]+/g) || []).map(Number);
    if (k === 'Z') o.push('h'); else if (k === 'M' || k === 'L') for (let i = 0; i < n.length; i += 2) { [cx, cy] = [n[i], n[i + 1]]; o.push(`${X(cx)} ${Y(cy)} ${k === 'M' && !i ? 'm' : 'l'}`); }
    else if (k === 'Q') for (let i = 0; i < n.length; i += 4) { const [a, b, c, f] = n.slice(i, i + 4); o.push(`${X(cx + (a - cx) * 2 / 3)} ${Y(cy + (b - cy) * 2 / 3)} ${X(c + (a - c) * 2 / 3)} ${Y(f + (b - f) * 2 / 3)} ${X(c)} ${Y(f)} c`); [cx, cy] = [c, f]; }
    else for (let i = 0; i < n.length; i += 6) { const q = n.slice(i, i + 6); o.push(`${X(q[0])} ${Y(q[1])} ${X(q[2])} ${Y(q[3])} ${X(q[4])} ${Y(q[5])} c`); [cx, cy] = [q[4], q[5]]; }
  }
  return o.join('\n');
}

/** Arma el archivo. `de` = sucursal, para el logo de arriba. */
export function hazPdf({ titulo, de, renglones }) {
  const hojas = []; let o = []; let y = 0;
  const gris = (v) => o.push(`${v} ${v} ${v} rg`); const pon = (t, x, f, n, c = 0.1) => { gris(c); o.push(`BT /${f} ${n} Tf ${num(x)} ${num(y)} Td (${escribe(t)}) Tj ET`); };
  const logo = () => {
    const e = de === 'elite'; const l = e ? LOGOS.elite : LOGOS.simbolo; const alto = e ? 0 : 34;
    if (e) { const k = 128 / l.w; gris(0.07); [...l.letras, l.rayo].forEach((d) => o.push(trazo(d, M, H - 44, k), 'f*')); o.push('0.69 0.19 0.19 rg', trazo(l.by, M, H - 44, k), 'f*'); } else { const k = alto / l.h; gris(0.07); o.push(trazo(l.aguja, M, H - 40, k), 'f*'); const [px, py, r] = l.punto; o.push('0.69 0.19 0.19 RG', '1 J', `${num(r * 2 * k)} w`, `${num(M + px * k)} ${num(H - 40 - py * k)} m ${num(M + px * k + 0.01)} ${num(H - 40 - py * k)} l S`); y = H - 64; pon(de === 'cancun' ? 'Santuario Cancún' : 'Santuario', M + l.w * k + 9, 'F2', 15); }
  };
  const nueva = () => { o = []; hojas.push(o); logo(); y = H - 116; }; nueva();
  const cabe = (h) => { if (y - h < 66) nueva(); };
  const texto = (t, f, n, { c = 0.1, inter = 1.42, x = M, w = W - M * 2 } = {}) => parte(t, f, n, w).forEach((l) => { cabe(n); y -= n * inter; pon(l, x, f, n, c); });
  for (const r of renglones) {
    if (r.h) { texto(r.h, 'F2', 21, { inter: 1.18 }); y -= 6; }
    if (r.s) { cabe(40); y -= 12; texto(r.s, 'F2', 11.5); y -= 1; }
    if (r.p) { texto(r.p, 'F1', 10.5, { c: 0.2 }); y -= 4; }
    if (r.chico) { texto(r.chico, 'F1', 8.5, { c: 0.42 }); y -= 3; }
    if (r.raya) { y -= 12; o.push('0.85 G 0.7 w', `${M} ${num(y)} m ${W - M} ${num(y)} l S`); y -= 2; }
    if (r.filas) { y -= 4; for (const [a, b] of r.filas) { const der = parte(String(b), 'F2', 10.5, 270); cabe(22 * der.length); y -= 19; pon(a, M, 'F1', 10.5, 0.38); der.forEach((l, i) => { if (i) y -= 14; pon(l, W - M - mide(l, 'F2', 10.5), 'F2', 10.5); }); o.push('0.9 G 0.5 w', `${M} ${num(y - 7)} m ${W - M} ${num(y - 7)} l S`); } y -= 10; if (r.total) { cabe(40); y -= 24; pon(r.total[0], M, 'F2', 13); pon(r.total[1], W - M - mide(r.total[1], 'F2', 19), 'F2', 19); y -= 10; } }
    if (r.firma) {
      cabe(110); y -= 84; const f = r.firma; const k = Math.min(210 / f.w, 78 / f.h); o.push('0.08 0.12 0.3 RG 1 J 1 j 1.5 w'); f.trazos.forEach((t) => { if (t.length) o.push(`${t.map(([a, b], i) => `${num(M + 8 + a * k)} ${num(y + 80 - b * k)} ${i ? 'l' : 'm'}`).join(' ')} S`); });
      o.push('0.3 G 0.8 w', `${M} ${num(y)} m ${M + 230} ${num(y)} l S`); y -= 13; pon(r.pie[0], M, 'F2', 10); if (r.pie[1]) { y -= 13; pon(r.pie[1], M, 'F1', 9, 0.4); }
    }
    if (r.sello) { cabe(50); y -= 34; o.push('0.95 0.97 0.95 rg', `${M} ${num(y - 10)} ${W - M * 2} 32 re f`); pon(r.sello, M + 14, 'F2', 10.5, 0.15); y -= 16; }
  }
  hojas.forEach((h, i) => { h.push('0.5 0.5 0.5 rg', `BT /F1 8 Tf ${M} 36 Td (${escribe(`${titulo}. Documento de ejemplo.`)}) Tj ET`, `BT /F1 8 Tf ${W - M - 50} 36 Td (${escribe(`Hoja ${i + 1} de ${hojas.length}`)}) Tj ET`); });
  // los objetos del archivo
  const obj = []; const mete = (x) => obj.push(x); const n = hojas.length;
  mete('<< /Type /Catalog /Pages 2 0 R >>'); mete(`<< /Type /Pages /Kids [${hojas.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}] /Count ${n} >>`);
  ['Helvetica', 'Helvetica-Bold'].forEach((f) => mete(`<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`));
  hojas.forEach((h, i) => { const s = h.join('\n'); mete(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`); mete(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`); });
  mete(`<< /Title (${escribe(titulo)}) /Producer (Demo de KaiZen) >>`);
  let t = '%PDF-1.4\n'; const va = obj.map((x, i) => { const p = t.length; t += `${i + 1} 0 obj\n${x}\nendobj\n`; return p; }); const ini = t.length;
  t += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${va.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${obj.length + 1} /Root 1 0 R /Info ${obj.length} 0 R >>\nstartxref\n${ini}\n%%EOF`;
  return new Blob([t], { type: 'application/pdf' });
}
/** Descarga el documento. En la computadora también se puede abrir en otra pestaña. */
export function bajaPdf(doc) { const a = document.createElement('a'); a.href = URL.createObjectURL(hazPdf(doc)); a.download = `${doc.archivo || 'documento'}.pdf`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
export function abrePdf(doc) { const u = URL.createObjectURL(hazPdf(doc)); window.open(u, '_blank'); setTimeout(() => URL.revokeObjectURL(u), 60000); }
